import React, { useState } from 'react';
import { Search, ShoppingBag, User, Heart, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import AuthModal from './AuthModal';

const Navbar = () => {
  const { customer, logout } = useAuth();
  const { cartCount } = useCart();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Men', path: '/products?category=Men' },
    { label: 'Women', path: '/products?category=Women' },
    { label: 'Kids', path: '/products?category=Kids' },
    { label: 'Home', path: '/products?category=Home' },
    { label: 'Beauty', path: '/products?category=Beauty' },
  ];

  return (
    <>
      <nav className="sticky top-0 z-[100] bg-white border-b border-gray-100 px-4 md:px-8 flex items-center justify-between h-14">
        
        {/* Left: Logo + Nav Links */}
        <div className="flex items-center gap-8 h-full">
          <Link to="/" className="flex items-center">
            <span className="text-base font-semibold text-violet-600 font-outfit tracking-tight">
              Bargain<span className="text-gray-800">Hub</span>
            </span>
          </Link>
          
          <div className="hidden lg:flex items-center gap-6 h-full">
            {navLinks.map(link => (
              <Link 
                key={link.label} 
                to={link.path} 
                className="text-sm font-medium text-gray-500 hover:text-violet-600 transition-colors duration-150"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Center: Search */}
        <div className="hidden md:block">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input 
              type="text" 
              placeholder="Search products..." 
              className="w-64 h-9 text-sm bg-gray-50 border border-gray-200 rounded-full px-4 pl-9 placeholder:text-gray-400 focus:outline-none focus:border-violet-400 transition-colors"
            />
          </div>
        </div>

          {/* Right: Icons */}
        <div className="flex items-center gap-3">
          <Link to="/wishlist" className="flex items-center justify-center cursor-pointer text-gray-600 hover:text-red-500 transition-colors duration-150 relative">
            <Heart size={18} />
          </Link>

          <div 
            className="flex items-center justify-center cursor-pointer hover:text-violet-600 transition-colors duration-150" 
            onClick={() => customer ? logout() : setIsAuthOpen(true)}
          >
            {customer ? (
              <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-600 text-xs font-semibold flex items-center justify-center">
                {customer.name.charAt(0).toUpperCase()}
              </div>
            ) : (
              <User size={18} className="text-gray-600" />
            )}
          </div>

          <Link to="/cart" className="relative flex items-center justify-center">
            <ShoppingBag size={18} className="text-gray-600 hover:text-violet-600 transition-colors duration-150" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 w-4 h-4 text-[10px] bg-violet-600 text-white rounded-full flex items-center justify-center font-semibold">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Mobile Hamburger */}
          <button 
            className="lg:hidden w-8 h-8 flex items-center justify-center text-gray-600"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-gray-100 px-4 py-3 space-y-2">
          {navLinks.map(link => (
            <Link 
              key={link.label} 
              to={link.path} 
              className="block text-sm font-medium text-gray-600 hover:text-violet-600 py-1.5 transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
};

export default Navbar;
