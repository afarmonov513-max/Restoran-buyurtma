import express from "express";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import db from "./db";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // --- API ROUTES ---

  // Auth
  app.post("/api/auth/login", (req, res) => {
    const { phone, name } = req.body;
    if (!phone) return res.status(400).json({ error: "Phone is required" });

    let user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone) as any;
    if (!user) {
      db.prepare('INSERT INTO users (phone, name, role) VALUES (?, ?, ?)').run(phone, name || 'Foydalanuvchi', 'user');
      user = { phone, name: name || 'Foydalanuvchi', role: 'user', currentAddress: null };
    } else {
      user.currentAddress = user.currentAddress ? JSON.parse(user.currentAddress) : null;
    }
    res.json(user);
  });

  app.put("/api/auth/address", (req, res) => {
    const { phone, address } = req.body;
    db.prepare('UPDATE users SET currentAddress = ? WHERE phone = ?').run(JSON.stringify(address), phone);
    res.json({ success: true });
  });

  // Menu
  app.get("/api/menu", (req, res) => {
    const items = db.prepare('SELECT * FROM menu').all();
    res.json(items);
  });

  app.post("/api/menu", (req, res) => {
    const { id, name, price, category, image, description } = req.body;
    db.prepare('INSERT INTO menu (id, name, price, category, image, description) VALUES (?, ?, ?, ?, ?, ?)').run(id, name, price, category, image, description);
    res.json({ success: true });
  });

  app.put("/api/menu/:id", (req, res) => {
    const { name, price, category, image, description } = req.body;
    db.prepare('UPDATE menu SET name = ?, price = ?, category = ?, image = ?, description = ? WHERE id = ?').run(name, price, category, image, description, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/menu/:id", (req, res) => {
    db.prepare('DELETE FROM menu WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // Orders
  app.get("/api/orders", (req, res) => {
    const orders = db.prepare('SELECT * FROM orders ORDER BY timestamp DESC').all() as any[];
    const formattedOrders = orders.map(o => ({
      ...o,
      customer: { phone: o.customerPhone, location: JSON.parse(o.customerLocation) },
      items: JSON.parse(o.items),
      timestamp: o.timestamp
    }));
    res.json(formattedOrders);
  });

  app.post("/api/orders", (req, res) => {
    const { id, customer, items, total, status, paymentMethod } = req.body;
    db.prepare('INSERT INTO orders (id, customerPhone, customerLocation, items, total, status, paymentMethod) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(id, customer.phone, JSON.stringify(customer.location), JSON.stringify(items), total, status, paymentMethod);
    res.json({ success: true });
  });

  app.put("/api/orders/:id/status", (req, res) => {
    const { status } = req.body;
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
    res.json({ success: true });
  });

  // Knowledge Base
  app.get("/api/knowledge", (req, res) => {
    const row = db.prepare('SELECT content FROM knowledge WHERE id = 1').get() as { content: string };
    res.json({ content: row ? row.content : "" });
  });

  app.put("/api/knowledge", (req, res) => {
    const { content } = req.body;
    db.prepare('UPDATE knowledge SET content = ? WHERE id = 1').run(content);
    res.json({ success: true });
  });

  // Test route
  app.get("/api/test-route", (req, res) => {
    res.json({ message: "Test route works!" });
  });

  // Promotions
  app.get("/api/promotions", (req, res) => {
    const items = db.prepare('SELECT * FROM promotions').all();
    res.json(items);
  });

  app.post("/api/promotions", (req, res) => {
    const { id, title, description, image, color } = req.body;
    db.prepare('INSERT INTO promotions (id, title, description, image, color) VALUES (?, ?, ?, ?, ?)').run(id, title, description, image, color);
    res.json({ success: true });
  });

  app.put("/api/promotions/:id", (req, res) => {
    const { title, description, image, color } = req.body;
    db.prepare('UPDATE promotions SET title = ?, description = ?, image = ?, color = ? WHERE id = ?').run(title, description, image, color, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/promotions/:id", (req, res) => {
    db.prepare('DELETE FROM promotions WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // Categories
  app.get("/api/categories", (req, res) => {
    const items = db.prepare('SELECT * FROM categories').all();
    res.json(items);
  });

  app.post("/api/categories", (req, res) => {
    const { id, name, icon } = req.body;
    db.prepare('INSERT INTO categories (id, name, icon) VALUES (?, ?, ?)').run(id, name, icon);
    res.json({ success: true });
  });

  app.put("/api/categories/:id", (req, res) => {
    const { name, icon } = req.body;
    db.prepare('UPDATE categories SET name = ?, icon = ? WHERE id = ?').run(name, icon, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/categories/:id", (req, res) => {
    db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  // Error handling middleware
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Server Error:", err);
    res.status(500).json({ error: err.message });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
