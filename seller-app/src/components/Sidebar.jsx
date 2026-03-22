import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Package, DollarSign, ListOrdered, LogOut, Store, Trash2, Handshake, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
    const { user, logout } = useAuth();
    
    const navItems = [
        { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
        { label: 'Add Product', icon: PlusCircle, path: '/add-product' },
        { label: 'My Products', icon: Package, path: '/my-products' },
        { label: 'Negotiations', icon: Handshake, path: '/negotiations' },
        { label: 'Earnings', icon: DollarSign, path: '/earnings' },
        { label: 'Orders', icon: ListOrdered, path: '/orders' },
        { label: 'Deleted Products', icon: Trash2, path: '/deleted-products' },
        { label: 'Profile', icon: User, path: '/profile' },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-[999] lg:hidden backdrop-blur-sm transition-opacity duration-300"
                    onClick={onClose}
                />
            )}

            <aside className={`fixed lg:static top-0 left-0 z-[1000] w-64 min-h-screen bg-[#0f172a] flex flex-col px-4 py-6 transition-transform duration-300 ease-in-out border-r border-white/5 shadow-2xl lg:shadow-none lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Logo & Close */}
                <div className="flex items-center justify-between px-2 pb-5 mb-4 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                        <Store className="w-6 h-6 text-indigo-400" />
                        <span className="text-lg font-bold text-white font-outfit tracking-tight">SellerHub</span>
                    </div>
                    <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Nav Section */}
                <nav className="flex-1 space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 mt-6 mb-2">
                        Menu
                    </p>
                    <div className="flex flex-col gap-1">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.label}
                                to={item.path}
                                onClick={() => window.innerWidth < 1024 && onClose()}
                                className={({ isActive }) => 
                                    `flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 border border-transparent ${
                                        isActive 
                                            ? 'bg-indigo-600/90 text-white shadow-lg shadow-indigo-600/20 border-white/10' 
                                            : 'text-slate-400 hover:bg-white/5 hover:text-white'
                                    }`
                                }
                            >
                                <item.icon className="w-5 h-5 flex-shrink-0" />
                                <span>{item.label}</span>
                            </NavLink>
                        ))}
                    </div>
                </nav>

                {/* User Info Footbox */}
                <div className="mt-auto pt-6 border-t border-white/10">
                    <div className="flex items-center gap-3 px-3 py-3 bg-white/5 rounded-2xl border border-white/5 group transition-colors hover:border-white/10">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 text-white text-sm font-bold flex items-center justify-center flex-shrink-0 shadow-inner">
                            {user?.name?.[0]?.toUpperCase() || 'S'}
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span className="text-xs font-bold text-white truncate font-outfit">
                                {user?.name || 'Seller'}
                            </span>
                            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-tighter">
                                Verified Seller
                            </span>
                        </div>
                    </div>
                    
                    <button 
                        onClick={logout}
                        className="mt-3 w-full py-3 text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded-xl text-left px-4 transition-all flex items-center gap-3 group"
                    >
                        <LogOut className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
                        LOGOUT ACCOUNT
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
