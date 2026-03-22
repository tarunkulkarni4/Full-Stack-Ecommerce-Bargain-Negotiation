import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { customerService } from '../services/portalServices';
import toast from 'react-hot-toast';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    if (token) {
      fetchWishlist();
    } else {
      setWishlist([]);
    }
  }, [token]);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const data = await customerService.getWishlist();
      setWishlist(data.wishlist || []);
    } catch (error) {
      console.error('Failed to fetch wishlist', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleWishlist = async (productId) => {
    if (!token) {
      return toast.error('Please login to add to wishlist');
    }
    
    // Optimistic update
    const isWished = wishlist.some(item => item._id === productId || item === productId);
    const originalWishlist = [...wishlist];
    
    if (isWished) {
      setWishlist(wishlist.filter(item => item._id !== productId && item !== productId));
      toast.success('Removed from wishlist');
    } else {
      // Just adding ID for fast visual update
      setWishlist([...wishlist, { _id: productId }]);
      toast.success('Added to wishlist');
    }
    
    try {
      const data = await customerService.toggleWishlist(productId);
      // sync with server populated data
      setWishlist(data.wishlist);
    } catch (error) {
      toast.error('Failed to update wishlist');
      setWishlist(originalWishlist);
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some(item => item._id === productId || item === productId);
  };

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, isInWishlist, loading }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
