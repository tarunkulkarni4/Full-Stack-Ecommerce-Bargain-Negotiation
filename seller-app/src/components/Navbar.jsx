import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Info, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

const Navbar = ({ onMenuClick }) => {
    const { seller } = useAuth();
    const location = useLocation();
    const [showNotifications, setShowNotifications] = useState(false);

    const getPageTitle = () => {
        const path = location.pathname.slice(1);
        if (!path || path === 'dashboard') return 'Dashboard';
        return path.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    };

    const notifications = seller?.notifications || [];
    const unreadCount = notifications.filter(n => !n.read).length;

    const handleMarkAsRead = async () => {
        if (unreadCount === 0) return;
        try {
            await authService.markNotificationsRead();
            notifications.forEach(n => n.read = true);
            setShowNotifications(false);
        } catch (error) {
            console.error('Failed to mark read', error);
        }
    };

    return (
        <nav className="h-14 lg:h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-50 shadow-sm/50 backdrop-blur-md bg-white/95">
            <div className="flex items-center gap-3">
                <button 
                   onClick={onMenuClick}
                   className="lg:hidden p-2 rounded-xl bg-gray-50 border border-gray-100 text-gray-500 hover:bg-gray-100 hover:text-indigo-600 transition-all"
                >
                   <Menu size={20} />
                </button>
                <h2 className="text-base lg:text-lg font-bold text-gray-900 font-outfit truncate max-w-[150px] sm:max-w-none">
                    {getPageTitle()}
                </h2>
            </div>

            <div className="flex items-center gap-2.5 lg:gap-4">
                <div className="relative">
                    <button 
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-indigo-600 transition-all relative"
                    >
                        <Bell className="w-4 h-4 lg:w-5 lg:h-5" />
                        {unreadCount > 0 && (
                            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        )}
                    </button>

                    {/* Notifications Dropdown */}
                    {showNotifications && (
                        <div className="absolute right-0 mt-3 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-[100] transform origin-top-right transition-all">
                            <div className="px-4 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest">Inbox ({unreadCount})</h3>
                                {unreadCount > 0 && (
                                    <button onClick={handleMarkAsRead} className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                                        Mark All
                                    </button>
                                )}
                            </div>
                            <div className="max-h-[350px] overflow-y-auto">
                                {notifications.length > 0 ? (
                                    notifications.slice().reverse().map((notif, idx) => (
                                        <div key={idx} className={`p-4 border-b border-gray-50 transition-colors ${!notif.read ? 'bg-indigo-50/20' : 'hover:bg-gray-50'}`}>
                                            <div className="flex gap-3">
                                                <div className="mt-0.5 w-7 h-7 rounded-lg bg-red-50 text-red-500 flex items-center justify-center flex-shrink-0 border border-red-100">
                                                    <Info size={14} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-[12px] font-bold text-gray-800 leading-tight">{notif.message}</p>
                                                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-2 italic">{notif.reason}</p>
                                                    <p className="text-[9px] text-gray-400 mt-2 font-medium">{new Date(notif.date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-12 px-6 flex flex-col items-center text-center gap-3">
                                        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center text-xl grayscale opacity-50">📫</div>
                                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Zero Inbox</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center border border-indigo-700 shadow-lg shadow-indigo-600/20">
                    {seller?.name?.[0]?.toUpperCase() || 'S'}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
