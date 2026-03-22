import React, { useState, useEffect, useRef } from 'react';
import { Bell, Check, Clock, Package, User, Info, X } from 'lucide-react';
import { adminService } from '../services/adminService';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const res = await adminService.getNotifications();
      setNotifications(res.notifications);
      setUnreadCount(res.notifications.filter(n => !n.isRead).length);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAsRead = async (id) => {
    try {
      await adminService.markNotificationAsRead(id);
      setNotifications(prev => 
        prev.map(n => n._id === id ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      toast.error('Failed to mark as read');
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'product_submission': return <Package size={14} className="text-blue-500" />;
      case 'seller_verification': return <User size={14} className="text-emerald-500" />;
      default: return <Info size={14} className="text-slate-400" />;
    }
  };

  const getLink = (type) => {
    switch (type) {
      case 'product_submission': return '/pending-products';
      case 'seller_verification': return '/sellers';
      default: return '/dashboard';
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-500 hover:bg-slate-100 transition-all relative group"
      >
        <Bell size={18} className="group-hover:rotate-12 transition-transform" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white animate-in zoom-in duration-300">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl border border-slate-100 shadow-2xl shadow-slate-200/50 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-4 py-3 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Notifications</h3>
            {unreadCount > 0 && <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full">{unreadCount} New</span>}
          </div>

          <div className="max-h-[400px] overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <div 
                  key={n._id} 
                  className={`px-4 py-4 border-b border-slate-50 transition-colors flex gap-3 relative group ${!n.isRead ? 'bg-slate-50/30' : 'hover:bg-slate-50/20'}`}
                >
                  <div className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${!n.isRead ? 'bg-white border border-slate-100 shadow-sm' : 'bg-slate-50 border border-slate-100'}`}>
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link 
                      to={getLink(n.type)} 
                      onClick={() => {
                        setIsOpen(false);
                        if (!n.isRead) markAsRead(n._id);
                      }}
                      className="block"
                    >
                      <p className={`text-[12px] leading-relaxed mb-1 ${!n.isRead ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>
                        {n.message}
                      </p>
                    </Link>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <Clock size={10} />
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {!n.isRead && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            markAsRead(n._id);
                          }}
                          className="ml-auto text-emerald-500 font-bold hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                  </div>
                  {!n.isRead && <div className="absolute right-4 top-4 w-1.5 h-1.5 bg-rose-500 rounded-full"></div>}
                </div>
              ))
            ) : (
              <div className="px-4 py-10 text-center">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Bell size={20} className="text-slate-300" />
                </div>
                <p className="text-xs text-slate-400 font-medium font-outfit">All caught up!</p>
              </div>
            )}
          </div>
          
          <div className="p-3 bg-slate-50/50 border-t border-slate-100">
            <Link 
              to="/pending-products" 
              onClick={() => setIsOpen(false)}
              className="block w-full text-center py-2 text-[11px] font-bold text-slate-500 hover:text-emerald-600 transition-colors"
            >
              View Process Queue
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
