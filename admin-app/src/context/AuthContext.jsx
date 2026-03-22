import React, { createContext, useContext, useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        // Since admin is hardcoded in .env, we just trust the token for now
        // or we could add a verify endpoint if needed
        setAdmin({ role: 'admin' });
        setToken(storedToken);
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const data = await adminService.login(email, password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', 'admin');
      
      setAdmin({ role: 'admin' });
      setToken(data.token);
      
      toast.success('Admin login successful!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid admin credentials');
      return false;
    }
  };

  const logout = () => {
    localStorage.clear();
    setAdmin(null);
    setToken(null);
    toast.success('Admin logged out successfully');
  };

  return (
    <AuthContext.Provider value={{ admin, token, isLoading, login, logout }}>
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
