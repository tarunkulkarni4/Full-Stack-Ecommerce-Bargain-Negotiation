import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Clock as ClockIcon, Shield } from 'lucide-react';
import NotificationBell from './NotificationBell';

const Navbar = ({ onMenuClick }) => {
    const [time, setTime] = useState(new Date());
    const location = useLocation();

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const getPageTitle = () => {
        const path = location.pathname.slice(1);
        if (!path || path === 'dashboard') return 'Dashboard';
        return path.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    };

    return (
        <nav className="h-14 lg:h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-50 backdrop-blur-md bg-white/95">
            <div className="flex items-center gap-3">
                <button 
                   onClick={onMenuClick}
                   className="lg:hidden p-2 rounded-xl bg-slate-50 border border-slate-100 text-slate-500 hover:bg-slate-100 transition-all"
                >
                   <Menu size={20} />
                </button>
                <div className="flex flex-col">
                   <h2 className="text-sm lg:text-base font-bold text-slate-800 font-outfit uppercase tracking-wider">
                       {getPageTitle()}
                   </h2>
                </div>
            </div>

            <div className="flex items-center gap-3 lg:gap-6">
                <div className="hidden md:flex items-center gap-2 text-[11px] font-bold text-slate-400 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl tabular-nums">
                    <ClockIcon size={12} className="text-emerald-500" />
                    {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>

                <div className="flex items-center gap-3">
                    <NotificationBell />
                    <div className="hidden sm:flex flex-col items-end mr-1">
                       <span className="text-[10px] font-black text-slate-800 leading-none">ROOT ACCESS</span>
                       <span className="text-[8px] font-bold text-emerald-500 tracking-widest uppercase">system_admin</span>
                    </div>
                    <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-slate-800 text-white flex items-center justify-center shadow-lg shadow-slate-200 border border-slate-700 font-black text-xs">
                        AD
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
