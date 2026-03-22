import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { productService } from '../services/productService';
import { orderService } from '../services/orderService';
import { Wallet, Package, CheckCircle, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalEarnings: 0,
        totalProducts: 0,
        approved: 0,
        pending: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [productsRes, ordersRes] = await Promise.all([
                    productService.getMyProducts(),
                    orderService.getSellerOrders()
                ]);
                
                const products = productsRes.products || [];
                const orders = ordersRes.orders || [];

                setStats({
                    totalEarnings: user?.totalEarnings || 0,
                    totalProducts: products.length,
                    approved: products.filter(p => p.isApproved).length,
                    pending: products.filter(p => !p.isApproved).length
                });
                setRecentOrders(orders.slice(0, 5));
            } catch (error) {
                console.error('Dashboard data error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, [user]);

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
            </div>
        );
    }

    const now = new Date();
    const hour = now.getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

    const cards = [
        { label: 'Total Earnings', value: `₹${stats.totalEarnings.toLocaleString()}`, iconBg: 'bg-indigo-50', iconColor: 'text-indigo-600', icon: Wallet, sub: 'Revenue' },
        { label: 'Total Products', value: stats.totalProducts, iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600', icon: Package, sub: 'Listed' },
        { label: 'Approved', value: stats.approved, iconBg: 'bg-amber-50', iconColor: 'text-amber-600', icon: CheckCircle, sub: 'Live' },
        { label: 'Pending', value: stats.pending, iconBg: 'bg-red-50', iconColor: 'text-red-500', icon: Clock, sub: 'Awaiting review' },
    ];

    const getStatusBadge = (status) => {
        const base = 'text-[10px] font-semibold px-2.5 py-0.5 rounded-full';
        switch(status?.toLowerCase()) {
            case 'placed': return <span className={`${base} bg-blue-50 text-blue-600`}>Placed</span>;
            case 'delivered': return <span className={`${base} bg-emerald-50 text-emerald-600`}>Delivered</span>;
            case 'cancelled': return <span className={`${base} bg-red-50 text-red-500`}>Cancelled</span>;
            default: return <span className={`${base} bg-emerald-50 text-emerald-600`}>Settled</span>;
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-full">
            {/* Welcome bar */}
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-xl font-bold text-gray-900 font-outfit">
                    {greeting}, {user?.name?.split(' ')[0] || 'Seller'} 👋
                </h1>
                <span className="text-xs text-gray-400">
                    {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
            </div>

            {/* Stat cards row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {cards.map((card, i) => (
                    <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 relative overflow-hidden">
                        <div className="flex justify-between items-start">
                            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{card.label}</p>
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${card.iconBg} ${card.iconColor}`}>
                                <card.icon className="w-4 h-4" />
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-gray-900 font-outfit mt-3">{card.value}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{card.sub}</p>
                    </div>
                ))}
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="flex justify-between items-center px-5 py-4 border-b border-gray-50">
                    <h3 className="text-sm font-semibold text-gray-800">Recent Orders</h3>
                    <Link to="/orders" className="text-xs text-indigo-600 font-medium hover:underline flex items-center gap-1">
                        View all <ArrowRight size={12} />
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Product</th>
                                <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Customer</th>
                                <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Price</th>
                                <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Date</th>
                                <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders.length > 0 ? recentOrders.map((order) => (
                                <tr key={order._id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-5 py-3.5 text-sm text-gray-800 font-medium border-b border-gray-50">{order.productId?.title || order.productId?.name}</td>
                                    <td className="px-5 py-3.5 text-sm text-gray-600 border-b border-gray-50">{order.customerId?.name}</td>
                                    <td className="px-5 py-3.5 text-sm font-semibold text-gray-900 border-b border-gray-50">₹{order.finalPrice?.toLocaleString()}</td>
                                    <td className="px-5 py-3.5 text-xs text-gray-400 border-b border-gray-50">{new Date(order.createdAt).toLocaleDateString()}</td>
                                    <td className="px-5 py-3.5 border-b border-gray-50">{getStatusBadge(order.orderStatus)}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" className="py-12 text-center text-sm text-gray-400">No recent orders yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
