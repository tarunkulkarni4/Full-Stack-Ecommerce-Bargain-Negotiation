import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/portalServices';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [customer, setCustomer] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      if (storedToken && storedUser && storedUser !== 'undefined') {
        try {
          setToken(storedToken);
          setCustomer(JSON.parse(storedUser));
        } catch (e) {
          console.error("Failed to parse stored user", e);
          localStorage.removeItem('user');
          localStorage.removeItem('token');
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const data = await authService.login(email, password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.customer));
      localStorage.setItem('role', 'customer');
      
      setToken(data.token);
      setCustomer(data.customer);
      toast.success(`Welcome back, ${data.customer.name}!`);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      return false;
    }
  };

  const signup = async (formData) => {
    try {
      const data = await authService.signup(formData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.customer));
      localStorage.setItem('role', 'customer');
      
      setToken(data.token);
      setCustomer(data.customer);
      toast.success('Account created successfully!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Signup failed');
      return false;
    }
  };

  const refreshUser = async () => {
    try {
      const { authService } = await import('../services/portalServices'); // use portalServices instead if that's where getProfile is
      // Actually we have customerService in portalServices. Let's use it.
      const { customerService } = await import('../services/portalServices');
      const data = await customerService.getProfile();
      setCustomer(data.customer);
      localStorage.setItem('user', JSON.stringify(data.customer));
    } catch (error) {
       console.error("Refresh failed", error);
    }
  };

  const updateCustomerData = (newCustomer) => {
    setCustomer(newCustomer);
    localStorage.setItem('user', JSON.stringify(newCustomer));
  };

  const logout = () => {
    localStorage.clear();
    setCustomer(null);
    setToken(null);
    toast.success('Logged out successfully');
  };

  return (
    <AuthContext.Provider value={{ customer, token, isLoading, login, signup, logout, refreshUser, updateCustomerData }}>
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
