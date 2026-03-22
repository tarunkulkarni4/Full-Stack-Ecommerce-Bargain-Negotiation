import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import { Users, Package, ShoppingCart, IndianRupee, Clock, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalSellers: 0,
        totalCustomers: 0,
        totalProducts: 0,
        pendingApprovals: 0,
        totalOrders: 0,
        totalRevenue: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [pendingProducts, setPendingProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStatsData = async () => {
            try {
                const [sellersRes, customersRes, ordersRes, pendingRes] = await Promise.all([
                    adminService.getAllSellers(),
                    adminService.getAllCustomers(),
                    adminService.getAllOrders(),
                    adminService.getPendingProducts()
                ]);

                const sellers = sellersRes.sellers || [];
                const customers = customersRes.customers || [];
                const orders = ordersRes.orders || [];
                const pending = pendingRes.products || [];

                setStats({
                    totalSellers: sellers.length,
                    totalCustomers: customers.length,
                    totalProducts: sellers.reduce((acc, s) => acc + (s.productCount || 0), 0),
                    pendingApprovals: pending.length,
                    totalOrders: orders.length,
                    totalRevenue: orders.reduce((acc, o) => acc + o.finalPrice, 0)
                });

                setRecentOrders(orders.slice(0, 5));
                setPendingProducts(pending.slice(0, 5));
            } catch (error) {
                console.error('Admin dashboard error:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStatsData();
    }, []);

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent"></div>
            </div>
        );
    }

    const quickApprove = async (id) => {
        try {
            await adminService.approveProduct(id);
            setPendingProducts(prev => prev.filter(p => p._id !== id));
            setStats(prev => ({ ...prev, pendingApprovals: prev.pendingApprovals - 1, totalProducts: prev.totalProducts + 1 }));
        } catch (error) {
            console.error('Approve failed', error);
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-full">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-xl font-bold text-gray-900 font-outfit">Dashboard Snapshot</h1>
                <p className="text-xs text-gray-400">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <StatCard label="Total Sellers" value={stats.totalSellers} icon={<Users size={16} />} colorClass="blue" />
                <StatCard label="Customers" value={stats.totalCustomers} icon={<Users size={16} />} colorClass="violet" />
                <StatCard label="Total Products" value={stats.totalProducts} icon={<Package size={16} />} colorClass="amber" />
                <StatCard label="Pending Apps" value={stats.pendingApprovals} icon={<AlertCircle size={16} />} colorClass="red" ring={stats.pendingApprovals > 0} />
                <StatCard label="Total Orders" value={stats.totalOrders} icon={<ShoppingCart size={16} />} colorClass="emerald" />
                <StatCard label="Revenue" value={`₹${stats.totalRevenue.toLocaleString()}`} icon={<IndianRupee size={16} />} colorClass="indigo" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                
                {/* Recent Orders Table */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-gray-50 flex justify-between items-center">
                        <h3 className="text-sm font-semibold text-gray-800">Recent Transactions</h3>
                        <Link to="/orders" className="text-xs text-emerald-600 hover:underline">View All</Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold px-4 py-3 text-left">Product</th>
                                    <th className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold px-4 py-3 text-left">Customer</th>
                                    <th className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold px-4 py-3 text-left">Value</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentOrders.length > 0 ? recentOrders.map((o) => (
                                    <tr key={o._id}>
                                        <td className="px-4 py-3 text-xs text-gray-600 border-b border-gray-50 line-clamp-1">{o.productId?.title}</td>
                                        <td className="px-4 py-3 text-xs text-gray-600 border-b border-gray-50">{o.customerId?.name}</td>
                                        <td className="px-4 py-3 text-xs font-semibold text-gray-900 border-b border-gray-50">₹{o.finalPrice}</td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="3" className="px-4 py-6 text-center text-xs text-gray-400 border-b border-gray-50">No orders yet</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pending Products Table */}
                <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-gray-50 flex justify-between items-center">
                        <h3 className="text-sm font-semibold text-gray-800">Pending Review queue</h3>
                        <Link to="/pending-products" className="text-xs text-emerald-600 hover:underline">Process Queue</Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold px-4 py-3 text-left">Item</th>
                                    <th className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold px-4 py-3 text-left">Seller</th>
                                    <th className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold px-4 py-3 text-left">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingProducts.length > 0 ? pendingProducts.map((p) => (
                                    <tr key={p._id}>
                                        <td className="px-4 py-3 text-xs text-gray-600 border-b border-gray-50 line-clamp-1 max-w-[150px]">{p.title}</td>
                                        <td className="px-4 py-3 text-xs text-gray-600 border-b border-gray-50">{p.sellerId?.name}</td>
                                        <td className="px-4 py-3 text-xs border-b border-gray-50">
                                            <button 
                                                onClick={() => quickApprove(p._id)}
                                                className="text-[10px] px-2 py-1 bg-emerald-50 text-emerald-600 rounded-lg font-medium hover:bg-emerald-600 hover:text-white transition-colors"
                                            >
                                                Approve
                                            </button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="3" className="px-4 py-6 text-center text-xs text-gray-400 border-b border-gray-50">Queue is empty</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;
