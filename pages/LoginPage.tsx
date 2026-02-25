
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X } from 'lucide-react';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  // Auto-format phone number: 90 123 45 67
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, ''); // Remove non-digits
    if (val.length > 9) val = val.slice(0, 9);
    setPhone(val);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 9) {
      setError("Raqamni to'liq kiriting");
      return;
    }
    // For demo purposes, we auto-generate a name or use a default
    login("KFC Mehmoni", `+998 ${phone}`);
  };

  const isFormValid = phone.length === 9;

  return (
    <div className="min-h-screen bg-white flex flex-col px-4 py-4 relative">
      {/* Top Bar with Logo */}
      <div className="flex justify-center mb-8 pt-8">
        <img 
            src="https://upload.wikimedia.org/wikipedia/sco/thumb/b/bf/KFC_logo.svg/2048px-KFC_logo.svg.png" 
            alt="KFC Logo" 
            className="h-20 w-auto object-contain"
        />
      </div>

      <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full -mt-20">
        <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">Tizimga kirish</h2>
        
        <form onSubmit={handleSubmit} className="w-full">
           <div className="flex gap-3 items-center bg-slate-50 rounded-xl px-4 py-4 border transition-colors focus-within:bg-white focus-within:border-[#E4002B] focus-within:ring-1 focus-within:ring-[#E4002B] border-transparent">
             {/* Country Code & Flag */}
             <div className="flex items-center gap-2 pr-3 border-r border-slate-200">
               <img 
                 src="https://upload.wikimedia.org/wikipedia/commons/8/84/Flag_of_Uzbekistan.svg" 
                 alt="UZ" 
                 className="w-6 h-4 object-cover rounded-sm shadow-sm"
               />
               <span className="font-bold text-slate-900 text-lg">+998</span>
             </div>
             
             {/* Phone Input */}
             <input 
               type="tel" 
               value={phone}
               onChange={handlePhoneChange}
               placeholder="00 000-00-00"
               className="flex-1 bg-transparent border-none outline-none text-lg font-bold text-slate-900 placeholder:text-slate-400"
               autoFocus
             />
           </div>
           
           {error && (
            <p className="text-red-500 text-xs mt-2 ml-1 font-medium">{error}</p>
           )}
        </form>

        <div className="mt-8">
          <button 
            onClick={handleSubmit}
            disabled={!isFormValid}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all active:scale-95 uppercase tracking-wide ${
              isFormValid 
                ? 'bg-[#E4002B] text-white shadow-xl shadow-red-200' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            Davom etish
          </button>
        </div>
      </div>
      
      <p className="text-center text-[10px] text-slate-400 mb-4 px-4 leading-tight">
        KFC ga kirish orqali siz <span className="text-slate-900 font-bold">Foydalanish shartlari</span>ga rozilik bildirasiz.
      </p>
    </div>
  );
};

export default LoginPage;
