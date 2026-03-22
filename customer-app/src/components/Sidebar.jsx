import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ShoppingBag, ClipboardList, User, LogOut, Tags } from 'lucide-react';

const Sidebar = () => {
    const navItems = [
        { label: 'Home', icon: Home, path: '/' },
        { label: 'Products', icon: ShoppingBag, path: '/products' },
        { label: 'Orders', icon: ClipboardList, path: '/orders' },
        { label: 'Profile', icon: User, path: '/profile' },
    ];

    const categories = ['All', 'Shoes', 'Fashion', 'Electronics', 'Beauty', 'Sports', 'Home'];

    return (
        <aside className="sidebar">
            <div className="flex items-center gap-2 mb-10 px-4">
                <div className="bg-violet-600 w-10 h-10 rounded-xl flex items-center justify-center text-white">
                    <Tags className="w-6 h-6" />
                </div>
                <h1 className="text-xl font-black text-slate-900 tracking-tighter">BargainHub.</h1>
            </div>

            <nav className="flex-1 overflow-y-auto no-scrollbar">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 px-4">
                    Main Menu
                </p>
                {navItems.map((item) => (
                    <NavLink
                        key={item.label}
                        to={item.path}
                        className={({ isActive }) => 
                            `nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <item.icon className="w-5 h-5" />
                        <span>{item.label}</span>
                    </NavLink>
                ))}

                <div className="my-8">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 px-4">
                        Categories
                    </p>
                    <div className="flex flex-col gap-1 px-2">
                        {categories.map((cat) => (
                            <div
                                key={cat}
                                className={`category-item transition-all ${cat === 'All' ? 'active' : ''}`}
                            >
                                {cat}
                            </div>
                        ))}
                    </div>
                </div>
            </nav>

            <button className="flex items-center gap-3 px-6 py-4 rounded-xl text-rose-500 font-bold hover:bg-rose-50 transition-all mt-auto border border-transparent hover:border-rose-100">
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
            </button>
        </aside>
    );
};

export default Sidebar;
