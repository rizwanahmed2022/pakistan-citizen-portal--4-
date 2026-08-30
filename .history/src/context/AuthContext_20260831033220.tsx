import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  isOfficer: boolean;
  isCitizen: boolean;
  login: (email: string, password: string) => Promise<User>;
  signup: (name: string, email: string, password: string, role?: UserRole) => Promise<User>;
  logout: () => void;
  quickLogin: (role: 'citizen' | 'officer') => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('civic_auth_token'));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadUser() {
      const storedToken = localStorage.getItem('civic_auth_token');
      if (storedToken) {
        try {
          const data = await api.getMe();
          setUser(data.user);
        } catch (err) {
          console.warn('Session expired or invalid token:', err);
          localStorage.removeItem('civic_auth_token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    }
    loadUser();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const data = await api.login({ email, password });
    localStorage.setItem('civic_auth_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const signup = async (name: string, email: string, password: string, role: UserRole = 'citizen'): Promise<User> => {
    const data = await api.signup({ name, email, password, role });
    localStorage.setItem('civic_auth_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('civic_auth_token');
    setToken(null);
    setUser(null);
  };

  const quickLogin = async (role: 'citizen' | 'officer'): Promise<User> => {
    if (role === 'officer') {
      return login('irizwanms@gmail.com', 'Rizwan123');
    } else {
      return login('citizen@example.com', 'Citizen123!');
    }
  };

  const isAuthenticated = !!user;
  const isOfficer = user?.role === 'officer';
  const isCitizen = user?.role === 'citizen';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isOfficer,
        isCitizen,
        login,
        signup,
        logout,
        quickLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
