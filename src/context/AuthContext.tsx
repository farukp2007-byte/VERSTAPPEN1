import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  isParent: boolean;
  isChild: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('familyguard_token'));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function verifyAuth() {
      const storedToken = localStorage.getItem('familyguard_token');
      if (storedToken) {
        try {
          const res = await api.getMe();
          setUser(res.user);
        } catch (err) {
          console.error('Failed to verify token', err);
          localStorage.removeItem('familyguard_token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    }
    verifyAuth();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    setLoading(true);
    try {
      const res = await api.login(email, password);
      localStorage.setItem('familyguard_token', res.token);
      setToken(res.token);
      setUser(res.user);
      setLoading(false);
      return res.user;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      if (token) {
        await api.logout();
      }
    } catch (err) {
      // Ignore error on logout
    } finally {
      localStorage.removeItem('familyguard_token');
      setToken(null);
      setUser(null);
    }
  };

  const isParent = user?.role === 'PARENT';
  const isChild = user?.role === 'CHILD';

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isParent, isChild }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
