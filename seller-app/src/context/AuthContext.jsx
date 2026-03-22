import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [seller, setSeller] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const { seller: profile } = await authService.getProfile();
          setSeller(profile);
          setToken(storedToken);
        } catch (error) {
          console.error('Auth init failed:', error);
          logout();
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const login = async (uniqueLoginId, password) => {
    try {
      const data = await authService.login(uniqueLoginId, password);
      localStorage.setItem('token', data.token);
      setToken(data.token);
      
      // Fetch profile after login to get seller details
      const { seller: profile } = await authService.getProfile();
      setSeller(profile);
      
      toast.success('Successfully logged in!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      return false;
    }
  };

  const signup = async (formData) => {
    try {
      const data = await authService.signup(formData);
      return data; // contains uniqueLoginId
    } catch (error) {
      toast.error(error.response?.data?.message || 'Signup failed');
      return null;
    }
  };

  const logout = () => {
    localStorage.clear();
    setSeller(null);
    setToken(null);
    toast.success('Logged out successfully');
  };

  const updateSellerData = (newSeller) => {
    setSeller(newSeller);
  };

  const refreshSeller = async () => {
    try {
      const { seller: profile } = await authService.getProfile();
      setSeller(profile);
    } catch (error) {
      console.error('Refresh failed', error);
    }
  };

  return (
    <AuthContext.Provider value={{ seller, token, isLoading, login, signup, logout, updateSellerData, refreshSeller }}>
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
