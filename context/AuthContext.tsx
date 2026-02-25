
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Address } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (name: string, phone: string) => Promise<void>;
  logout: () => void;
  updateAddress: (address: Address) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check localStorage on mount with sanitization
    const savedUser = localStorage.getItem('ovozli_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        // Safety fix: If addressName was saved as object due to previous bugs, fix it
        if (parsed?.currentAddress?.addressName && typeof parsed.currentAddress.addressName !== 'string') {
           parsed.currentAddress.addressName = String(parsed.currentAddress.addressName);
           // If it became "[object Object]", clear it to force re-selection
           if (parsed.currentAddress.addressName.includes("object Object")) {
             parsed.currentAddress.addressName = "Belgilanmagan manzil";
           }
        }
        setUser(parsed);
      } catch (e) {
        console.error("Failed to parse user data", e);
        localStorage.removeItem('ovozli_user');
      }
    }
  }, []);

  const login = async (name: string, phone: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone })
      });
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const userData = await res.json();
        setUser(userData);
        localStorage.setItem('ovozli_user', JSON.stringify(userData));
      }
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ovozli_user');
  };

  const updateAddress = async (address: Address) => {
    if (user) {
      try {
        await fetch('/api/auth/address', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: user.phone, address })
        });
        const updatedUser = { ...user, currentAddress: address };
        setUser(updatedUser);
        localStorage.setItem('ovozli_user', JSON.stringify(updatedUser));
      } catch (error) {
        console.error("Failed to update address", error);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, updateAddress }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
