import React, { useState, useEffect } from 'react';
import { Handshake, TrendingUp, TrendingDown, Users, Search, Filter, MessageCircle, MoreHorizontal } from 'lucide-react';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';

const Negotiations = () => {
    const [negotiations, setNegotiations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        total: 0,
        accepted: 0,
        rejected: 0,
        counters: 0,
        avgDiscount: 0
    });

    useEffect(() => {
        fetchNegotiations();
    }, []);

    const fetchNegotiations = async () => {
        try {
            const data = await authService.getNegotiations();
            setNegotiations(data.negotiations);
            calculateStats(data.negotiations);
        } catch (error) {
            toast.error('Failed to load negotiations');
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        const total = data.length;
        const accepted = data.filter(n => n.status === 'accepted').length;
        const rejected = data.filter(n => n.status === 'rejected').length;
        const counters = data.filter(n => n.status === 'counter-offer').length;
        
        // Avg discount on accepted offers
        const acceptedOffers = data.filter(n => n.status === 'accepted' && n.productId);
        let totalDiscount = 0;
        acceptedOffers.forEach(n => {
            const original = n.productId.actualPrice;
            const final = n.offeredPrice;
            totalDiscount += ((original - final) / original) * 100;
        });
        const avgDiscount = acceptedOffers.length > 0 ? Math.round(totalDiscount / acceptedOffers.length) : 0;

        setStats({ total, accepted, rejected, counters, avgDiscount });
    };

    if (loading) {
        return (
            <div className="p-8 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="p-8 space-y-8 font-outfit max-w-7xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                    Negotiation Analytics
                </h1>
                <p className="text-gray-400 text-sm mt-1">Insignts into how customers are bargaining for your products</p>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600">
                        <Users size={20} />
                    </div>
                    <div>
                        <div className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Total Bids</div>
                        <div className="text-xl font-bold text-gray-800">{stats.total}</div>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                        <TrendingUp size={20} />
                    </div>
                    <div>
                        <div className="text-[10px] text-emerald-400 uppercase font-bold tracking-widest">Accepted</div>
                        <div className="text-xl font-bold text-emerald-600">{stats.accepted}</div>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                        <Handshake size={20} />
                    </div>
                    <div>
                        <div className="text-[10px] text-amber-500 uppercase font-bold tracking-widest">Counters</div>
                        <div className="text-xl font-bold text-amber-600">{stats.counters}</div>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
                        <TrendingDown size={20} />
                    </div>
                    <div>
                        <div className="text-[10px] text-red-400 uppercase font-bold tracking-widest">Rejected</div>
                        <div className="text-xl font-bold text-red-600">{stats.rejected}</div>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <TrendingDown size={20} className="rotate-180" />
                    </div>
                    <div>
                        <div className="text-[10px] text-indigo-400 uppercase font-bold tracking-widest">Avg. Discount</div>
                        <div className="text-xl font-bold text-indigo-600">{stats.avgDiscount}%</div>
                    </div>
                </div>
            </div>

            {/* List */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-bold text-gray-800">Negotiation History</h3>
                    <div className="flex gap-2">
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input 
                                type="text" 
                                placeholder="Search products..." 
                                className="pl-9 pr-4 py-2 bg-gray-50 border-none rounded-xl text-xs focus:ring-1 focus:ring-violet-500 outline-none w-48"
                            />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/50">
                            <tr>
                                <th className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Product</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Customer</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Price Point</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</th>
                                <th className="px-5 py-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {negotiations.length > 0 ? negotiations.map((n) => (
                                <tr key={n._id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <img 
                                                src={n.productId?.images?.[0] ? `http://localhost:5000${n.productId.images[0]}` : 'https://via.placeholder.com/64'} 
                                                className="w-10 h-10 rounded-lg object-cover"
                                            />
                                            <div className="min-w-0">
                                                <div className="text-sm font-semibold text-gray-800 line-clamp-1">{n.productId?.title || 'Unknown Product'}</div>
                                                <div className="text-[10px] text-gray-400">Listed: ₹{n.productId?.actualPrice?.toLocaleString()}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="text-sm font-medium text-gray-800">{n.customerId?.name}</div>
                                        <div className="text-[10px] text-gray-400">{n.customerId?.email}</div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="text-sm font-bold text-violet-600">₹{n.offeredPrice.toLocaleString()}</div>
                                        {n.counterOfferPrice && (
                                            <div className="text-[10px] text-amber-500 font-medium">Counter: ₹{n.counterOfferPrice.toLocaleString()}</div>
                                        )}
                                        <div className="text-[10px] text-gray-400">{Math.round(((n.productId?.actualPrice - n.offeredPrice) / n.productId?.actualPrice) * 100)}% Discount</div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-widest ${
                                            n.status === 'accepted' ? 'bg-emerald-50 text-emerald-600' :
                                            n.status === 'counter-offer' ? 'bg-amber-50 text-amber-600' :
                                            'bg-red-50 text-red-600'
                                        }`}>
                                            {n.status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors">
                                            <MoreHorizontal size={16} />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" className="px-5 py-10 text-center text-gray-400 text-sm">
                                        No bargaining attempts found yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Negotiations;
