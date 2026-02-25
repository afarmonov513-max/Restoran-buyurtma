
import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import BottomNav from './components/BottomNav';
import DesktopHeader from './components/DesktopHeader'; // Import Desktop Header
import LiveAgent from './components/LiveAgent';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import CartPage from './pages/CartPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrders from './pages/admin/AdminOrders';
import AdminMenu from './pages/admin/AdminMenu';
import AdminKnowledge from './pages/admin/AdminKnowledge';
import AdminPromotions from './pages/admin/AdminPromotions';
import AdminCategories from './pages/admin/AdminCategories';
import { User, Shield, LogOut, Clock, CheckCircle } from 'lucide-react';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const { orders } = useAdmin();
  
  const userOrders = orders.filter(o => o.customer.phone === user?.phone);
  
  return (
    <div className="p-6 pt-10 min-h-screen bg-slate-50 pb-24 md:pb-10">
      <div className="max-w-md mx-auto w-full"> {/* Center content on desktop */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 text-center mb-6">
           <div className="w-20 h-20 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center text-blue-600">
             <User size={32} />
           </div>
           <h2 className="text-xl font-bold text-slate-900">{user?.name || 'Foydalanuvchi'}</h2>
           <p className="text-slate-400 text-sm">{user?.phone || '+998 -- --- -- --'}</p>
        </div>
        
        <Link to="/admin" className="block w-full bg-slate-900 text-white p-4 rounded-xl mb-4 flex items-center justify-center gap-2 shadow-lg shadow-slate-300">
          <Shield size={18} /> Admin Panelga Kirish
        </Link>

        <button 
          onClick={logout}
          className="w-full bg-red-50 text-red-600 p-4 rounded-xl mb-6 flex items-center justify-center gap-2 font-semibold border border-red-100"
        >
          <LogOut size={18} /> Hisobdan chiqish
        </button>

        <h3 className="font-bold text-slate-900 mb-4 px-2">Buyurtmalar tarixi</h3>
        <div className="space-y-3">
           {userOrders.length === 0 ? (
             <div className="bg-white p-8 rounded-2xl border border-slate-100 text-center text-slate-400 text-sm">
                Tarix bo'sh
             </div>
           ) : (
             userOrders.map(order => (
               <div key={order.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                 <div className="flex justify-between items-center mb-2">
                   <span className="font-bold text-slate-900">#{order.id.slice(-4)}</span>
                   <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${
                     order.status === 'completed' ? 'bg-green-100 text-green-700' :
                     order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                     'bg-blue-100 text-blue-700'
                   }`}>
                     {order.status === 'completed' ? 'Yetkazildi' : 
                      order.status === 'cancelled' ? 'Bekor qilindi' : 'Jarayonda'}
                   </span>
                 </div>
                 <div className="text-xs text-slate-500 mb-3">
                   {order.timestamp.toLocaleDateString()} {order.timestamp.toLocaleTimeString()}
                 </div>
                 <div className="space-y-1 mb-3">
                   {order.items.map((item, idx) => (
                     <div key={idx} className="flex justify-between text-sm">
                       <span className="text-slate-600">{item.quantity}x {item.name}</span>
                       <span className="font-medium">{(item.price * item.quantity).toLocaleString()}</span>
                     </div>
                   ))}
                 </div>
                 <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                   <span className="text-xs font-bold text-slate-400 uppercase">Jami</span>
                   <span className="font-bold text-[#E4002B]">{order.total.toLocaleString()} so'm</span>
                 </div>
               </div>
             ))
           )}
        </div>
      </div>
    </div>
  );
};

const MainApp: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [isTelegram, setIsTelegram] = useState(false);

  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      setIsTelegram(true);
      tg.MainButton.hide(); 
    }
  }, []);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <AdminProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen bg-slate-50 text-slate-900 font-sans relative flex flex-col">
            <DesktopHeader />
            
            <div className="flex-1 w-full max-w-7xl mx-auto md:px-6">
              <Routes>
                {/* Customer Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/menu" element={<MenuPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                
                {/* Admin Routes */}
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/orders" element={<AdminOrders />} />
                <Route path="/admin/menu" element={<AdminMenu />} />
                <Route path="/admin/knowledge" element={<AdminKnowledge />} />
                <Route path="/admin/promotions" element={<AdminPromotions />} />
                <Route path="/admin/categories" element={<AdminCategories />} />
                
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            
            {/* Global Floating Components */}
            <LiveAgent /> 
            <BottomNav />
          </div>
        </Router>
      </CartProvider>
    </AdminProvider>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
};

export default App;
