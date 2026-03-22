import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-100 mt-8">
      <div className="max-w-5xl mx-auto px-4 py-10">
        
        {/* Top Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pb-8 border-b border-gray-100">
          
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/">
              <h3 className="text-base font-bold text-violet-600 font-outfit mb-2">BargainHub</h3>
            </Link>
            <p className="text-xs text-gray-400 leading-relaxed max-w-xs">
              India's first marketplace where you set the price. Negotiate directly with sellers and get the best deals.
            </p>
            
            {/* Social Icons */}
            <div className="flex items-center gap-2 mt-4">
              {['𝕏', 'f', '📷', '▶'].map((icon, idx) => (
                <a 
                  key={idx} 
                  href="#" 
                  className="w-8 h-8 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 text-xs hover:bg-violet-50 hover:text-violet-600 hover:border-violet-200 transition-all duration-150"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-3">Shop</h4>
            <div className="flex flex-col gap-2">
              {[
                { label: 'Men', path: '/products?category=Men' },
                { label: 'Women', path: '/products?category=Women' },
                { label: 'Kids', path: '/products?category=Kids' },
                { label: 'Home & Living', path: '/products?category=Home' },
                { label: 'Beauty', path: '/products?category=Beauty' },
              ].map(link => (
                <Link 
                  key={link.label} 
                  to={link.path} 
                  className="text-sm text-gray-500 hover:text-violet-600 transition-colors duration-150"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-3">Account</h4>
            <div className="flex flex-col gap-2">
              {[
                { label: 'My Orders', path: '/orders' },
                { label: 'Profile', path: '/profile' },
                { label: 'Cart', path: '/cart' },
                { label: 'Wishlist', path: '#' },
              ].map(link => (
                <Link 
                  key={link.label} 
                  to={link.path} 
                  className="text-sm text-gray-500 hover:text-violet-600 transition-colors duration-150"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-3">Contact</h4>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Phone size={12} className="text-gray-400 flex-shrink-0" />
                <span className="text-sm text-gray-500">+91 1800-BARGAIN</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={12} className="text-gray-400 flex-shrink-0" />
                <span className="text-sm text-gray-500">support@bargainhub.in</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={12} className="text-gray-400 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-gray-500">Bangalore, India</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-400">
            © 2026 BargainHub. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="text-xs text-gray-400 hover:text-violet-600 transition-colors">Privacy</a>
            <a href="#" className="text-xs text-gray-400 hover:text-violet-600 transition-colors">Terms</a>
            <a href="#" className="text-xs text-gray-400 hover:text-violet-600 transition-colors">Refunds</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
