import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const storedUser = localStorage.getItem('miletrack_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const loginWithGoogle = async () => {
    setIsLoading(true);
    // Simulate Google Login Network Request delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock User Data simulating a Google Profile
    const mockUser: User = {
      id: 'user_' + Math.random().toString(36).substr(2, 9),
      name: 'Alex Johnson',
      email: 'alex.johnson@example.com',
      photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
    };

    localStorage.setItem('miletrack_user', JSON.stringify(mockUser));
    setUser(mockUser);
    setIsLoading(false);
  };

  const loginWithEmail = async (email: string, password: string) => {
    setIsLoading(true);
    // Simulate Network Request
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock User
    const mockUser: User = {
      id: 'user_' + Math.random().toString(36).substr(2, 9),
      name: email.split('@')[0], // Fallback name
      email: email,
      // No photo for email login
    };

    localStorage.setItem('miletrack_user', JSON.stringify(mockUser));
    setUser(mockUser);
    setIsLoading(false);
  };

  const register = async (name: string, email: string, password: string) => {
    setIsLoading(true);
    // Simulate Network Request
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock User
    const mockUser: User = {
      id: 'user_' + Math.random().toString(36).substr(2, 9),
      name: name,
      email: email,
    };

    localStorage.setItem('miletrack_user', JSON.stringify(mockUser));
    setUser(mockUser);
    setIsLoading(false);
  };

  const logout = () => {
    localStorage.removeItem('miletrack_user');
    setUser(null);
  };

  const updateUser = (updates: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem('miletrack_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, loginWithGoogle, loginWithEmail, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};