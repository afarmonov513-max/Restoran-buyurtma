
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, Product, OrderStatus, Promotion, Category } from '../types';

interface AdminContextType {
  menuItems: Product[];
  orders: Order[];
  knowledgeBase: string;
  promotions: Promotion[];
  categories: Category[];
  addOrder: (order: Order) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  addMenuItem: (item: Product) => Promise<void>;
  updateMenuItem: (item: Product) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;
  findProductByName: (name: string) => Product | undefined;
  updateKnowledgeBase: (text: string) => Promise<void>;
  addPromotion: (promo: Promotion) => Promise<void>;
  updatePromotion: (promo: Promotion) => Promise<void>;
  deletePromotion: (id: string) => Promise<void>;
  addCategory: (cat: Category) => Promise<void>;
  updateCategory: (cat: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [menuItems, setMenuItems] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [knowledgeBase, setKnowledgeBase] = useState<string>("");
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [menuRes, ordersRes, kbRes, promoRes, catRes] = await Promise.all([
          fetch('/api/menu'),
          fetch('/api/orders'),
          fetch('/api/knowledge'),
          fetch('/api/promotions'),
          fetch('/api/categories')
        ]);
        
        if (menuRes.ok && menuRes.headers.get('content-type')?.includes('application/json')) {
          setMenuItems(await menuRes.json());
        }
        if (ordersRes.ok && ordersRes.headers.get('content-type')?.includes('application/json')) {
          const fetchedOrders = await ordersRes.json();
          const parsedOrders = fetchedOrders.map((o: any) => ({
            ...o,
            timestamp: new Date(o.timestamp)
          }));
          setOrders(parsedOrders);
        }
        if (kbRes.ok && kbRes.headers.get('content-type')?.includes('application/json')) {
          const kbData = await kbRes.json();
          setKnowledgeBase(kbData.content);
        }
        if (promoRes.ok && promoRes.headers.get('content-type')?.includes('application/json')) {
          setPromotions(await promoRes.json());
        }
        if (catRes.ok && catRes.headers.get('content-type')?.includes('application/json')) {
          setCategories(await catRes.json());
        }
      } catch (error) {
        console.error("Failed to fetch admin data", error);
      }
    };
    
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const addOrder = async (order: Order) => {
    try {
      await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      setOrders(prev => [order, ...prev]);
    } catch (error) {
      console.error("Failed to add order", error);
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    } catch (error) {
      console.error("Failed to update order status", error);
    }
  };

  const addMenuItem = async (item: Product) => {
    try {
      await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      setMenuItems(prev => [...prev, item]);
    } catch (error) {
      console.error("Failed to add menu item", error);
    }
  };

  const updateMenuItem = async (item: Product) => {
    try {
      await fetch(`/api/menu/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      setMenuItems(prev => prev.map(i => i.id === item.id ? item : i));
    } catch (error) {
      console.error("Failed to update menu item", error);
    }
  };

  const deleteMenuItem = async (id: string) => {
    try {
      await fetch(`/api/menu/${id}`, { method: 'DELETE' });
      setMenuItems(prev => prev.filter(i => i.id !== id));
    } catch (error) {
      console.error("Failed to delete menu item", error);
    }
  };

  const updateKnowledgeBase = async (text: string) => {
    try {
      await fetch('/api/knowledge', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text })
      });
      setKnowledgeBase(text);
    } catch (error) {
      console.error("Failed to update knowledge base", error);
    }
  };

  const addPromotion = async (promo: Promotion) => {
    try {
      await fetch('/api/promotions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(promo)
      });
      setPromotions(prev => [...prev, promo]);
    } catch (error) {
      console.error("Failed to add promotion", error);
    }
  };

  const updatePromotion = async (promo: Promotion) => {
    try {
      await fetch(`/api/promotions/${promo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(promo)
      });
      setPromotions(prev => prev.map(p => p.id === promo.id ? promo : p));
    } catch (error) {
      console.error("Failed to update promotion", error);
    }
  };

  const deletePromotion = async (id: string) => {
    try {
      await fetch(`/api/promotions/${id}`, { method: 'DELETE' });
      setPromotions(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error("Failed to delete promotion", error);
    }
  };

  const addCategory = async (cat: Category) => {
    try {
      await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cat)
      });
      setCategories(prev => [...prev, cat]);
    } catch (error) {
      console.error("Failed to add category", error);
    }
  };

  const updateCategory = async (cat: Category) => {
    try {
      await fetch(`/api/categories/${cat.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cat)
      });
      setCategories(prev => prev.map(c => c.id === cat.id ? cat : c));
    } catch (error) {
      console.error("Failed to update category", error);
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      setCategories(prev => prev.filter(c => c.id !== id));
    } catch (error) {
      console.error("Failed to delete category", error);
    }
  };

  const findProductByName = (name: string): Product | undefined => {
    if (!name || typeof name !== 'string') return undefined;
    
    // Helper to clean strings
    const clean = (str: string) => str.replace(/[^a-z0-9\u0400-\u04FF\s]/gi, '').toLowerCase().trim();
    let cleanSearch = clean(name);

    // --- SYNONYM MAPPING ---
    // Maps common spoken words to specific menu keywords
    const synonyms: Record<string, string> = {
      'cola': 'pepsi',
      'koka': 'pepsi',
      'coke': 'pepsi',
      'fanta': 'pepsi', // fallback if store only has pepsi
      'sprite': 'pepsi',
      'suv': 'pepsi', // suggest drink
      'ichimlik': 'pepsi',
      'fries': 'fri',
      'kartoshka': 'fri',
      'free': 'fri',
      'tovuq': 'basket', // generic chicken -> basket
      'chicken': 'basket',
      'kanat': 'basket', 
      'qanot': 'basket',
      'krilishki': 'basket',
      'krilishka': 'basket',
      'strips': 'strips',
      'stripes': 'strips',
      'burger': 'shefburger', 
      'cheeseburger': 'shefburger',
      'lavash': 'tvister', 
      'roll': 'tvister',
      'shirinlik': 'ponchik',
      'desert': 'ponchik',
      'donut': 'ponchik',
      'longer': 'longer',
      'boxmaster': 'boxmaster',
      'boks': 'boxmaster'
    };

    // Replace synonyms in the search string
    Object.keys(synonyms).forEach(key => {
        // Simple replace, can be improved with word boundary checks
        if (cleanSearch.includes(key)) {
            cleanSearch = cleanSearch.replace(key, synonyms[key]);
        }
    });

    // --- SCORING SYSTEM ---
    let bestMatch: Product | undefined = undefined;
    let maxScore = 0;

    // Filter out very short words (filler words) from tokens
    const searchTokens = cleanSearch.split(/\s+/).filter(t => t.length > 2); 

    menuItems.forEach(item => {
        const pName = clean(item.name);
        const pCategory = clean(item.category);
        let score = 0;

        // 1. Exact match gets highest score
        if (pName === cleanSearch) score += 100;
        
        // 2. Starts with gets high score
        if (pName.startsWith(cleanSearch)) score += 50;
        
        // 3. Contains the whole search phrase
        if (pName.includes(cleanSearch)) score += 30;

        // 4. Token matching (robust against filler words)
        searchTokens.forEach(token => {
            if (pName.includes(token)) score += 10;
            if (pCategory.includes(token)) score += 5;
        });

        if (score > maxScore) {
            maxScore = score;
            bestMatch = item;
        }
    });

    // Only return if we found a reasonable match (score > 0)
    return maxScore > 0 ? bestMatch : undefined;
  };

  return (
    <AdminContext.Provider value={{ 
      menuItems, 
      orders, 
      knowledgeBase,
      promotions,
      categories,
      addOrder, 
      updateOrderStatus, 
      addMenuItem, 
      updateMenuItem, 
      deleteMenuItem, 
      findProductByName,
      updateKnowledgeBase,
      addPromotion,
      updatePromotion,
      deletePromotion,
      addCategory,
      updateCategory,
      deleteCategory
    }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) throw new Error('useAdmin must be used within an AdminProvider');
  return context;
};
