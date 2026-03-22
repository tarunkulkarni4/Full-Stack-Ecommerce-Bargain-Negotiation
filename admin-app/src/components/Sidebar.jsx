import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Clock, 
  Package, 
  Users, 
  UserCircle, 
  ListOrdered, 
  Handshake, 
  ShieldCheck,
  Shield,
  Settings,
  LogOut,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose, pendingCount = 0 }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    
    const navItems = [
        { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
        { label: 'Pending Approvals', icon: Clock, path: '/pending-products', badge: pendingCount },
        { label: 'All Products', icon: Package, path: '/all-products' },
        { label: 'Sellers', icon: Users, path: '/sellers' },
        { label: 'Customers', icon: UserCircle, path: '/customers' },
        { label: 'Orders', icon: ListOrdered, path: '/orders' },
        { label: 'Negotiations', icon: Handshake, path: '/negotiations' },
        { label: 'Deleted Items', icon: Package, path: '/deleted-products' },
        { label: 'Admin Profile', icon: UserCircle, path: '/profile' },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-slate-900/60 z-[999] lg:hidden backdrop-blur-sm transition-opacity duration-300"
                    onClick={onClose}
                />
            )}

            <aside className={`fixed lg:static top-0 left-0 z-[1000] w-64 min-h-screen bg-[#1e293b] flex flex-col px-4 py-6 transition-transform duration-300 ease-in-out border-r border-white/5 shadow-2xl lg:shadow-none lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Logo & Close */}
                <div className="flex items-center justify-between px-2 pb-5 mb-4 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                        <Shield className="w-6 h-6 text-emerald-400" />
                        <span className="text-lg font-bold text-white font-outfit tracking-tight">AdminPanel</span>
                    </div>
                    <button onClick={onClose} className="lg:hidden p-1.5 rounded-xl bg-white/5 text-slate-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Nav Section */}
                <nav className="flex-1 overflow-y-auto no-scrollbar space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 mt-6 mb-2">
                        System Admin
                    </p>
                    <div className="flex flex-col gap-1">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.label}
                                to={item.path}
                                onClick={() => window.innerWidth < 1024 && onClose()}
                                className={({ isActive }) => 
                                    `flex items-center px-4 py-3 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 border-l-4 relative ${
                                        isActive 
                                            ? 'bg-emerald-600/10 text-emerald-400 border-emerald-500 shadow-lg shadow-emerald-500/5' 
                                            : 'text-slate-400 hover:bg-white/5 hover:text-white border-transparent hover:border-white/10'
                                    }`
                                }
                            >
                                <item.icon className="w-5 h-5 mr-3 shrink-0" />
                                <span className="truncate">{item.label}</span>
                                {item.label === 'Pending Approvals' && item.badge > 0 && (
                                    <span className="ml-auto text-[10px] font-bold bg-rose-500 text-white min-w-[20px] h-[20px] rounded-full flex items-center justify-center px-1 shadow-md shadow-rose-500/20">
                                        {item.badge}
                                    </span>
                                )}
                            </NavLink>
                        ))}
                    </div>
                </nav>

                {/* Footer Section */}
                <div className="mt-auto space-y-2 pt-6 border-t border-white/10">
                    <NavLink 
                        to="/profile"
                        onClick={() => window.innerWidth < 1024 && onClose()}
                        className={({ isActive }) => 
                            `flex items-center gap-3 px-3 py-3 rounded-2xl transition-all border border-transparent ${
                                isActive ? 'bg-white/10 text-white border-white/5 shadow-inner' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                            }`
                        }
                    >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-lg shadow-emerald-500/10">
                            AD
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">Master Admin</p>
                            <p className="text-[10px] text-slate-500 truncate flex items-center gap-1">
                               <ShieldCheck size={10} className="text-emerald-500" />
                               Verified Account
                            </p>
                        </div>
                    </NavLink>

                    <button 
                      onClick={logout}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all text-xs font-bold uppercase tracking-widest group"
                    >
                        <LogOut size={16} className="transition-transform group-hover:-translate-x-0.5" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
