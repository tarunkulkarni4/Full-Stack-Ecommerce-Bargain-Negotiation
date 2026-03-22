import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { Wallet, TrendingUp, CreditCard, CheckCircle } from 'lucide-react';

const Earnings = () => {
  const { seller } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await orderService.getSellerOrders();
        setOrders(data.orders || []);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const totalEarnings = seller?.totalEarnings || 0;
  const totalOrders = orders.length;
  const avgOrder = totalOrders > 0 ? Math.round(totalEarnings / totalOrders) : 0;

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      
      {/* Big earnings card */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 mb-6 text-white">
        <p className="text-xs font-medium text-indigo-200 uppercase tracking-wide">Total Revenue</p>
        <p className="text-4xl font-bold font-outfit mt-1">₹{totalEarnings.toLocaleString()}</p>
        <p className="text-xs text-indigo-200 mt-1">
          <TrendingUp size={12} className="inline mr-1" />
          From {totalOrders} completed orders
        </p>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 p-4 text-center">
          <p className="text-xl font-bold text-gray-900 font-outfit">{totalOrders}</p>
          <p className="text-xs text-gray-400 mt-1">Total Orders</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 text-center">
          <p className="text-xl font-bold text-gray-900 font-outfit">₹{avgOrder.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-1">Avg Order Value</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4 text-center">
          <p className="text-xl font-bold text-emerald-600 font-outfit">₹{Math.round(totalEarnings * 0.95).toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-1">Net After Commission</p>
        </div>
      </div>

      {/* Orders table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="flex justify-between items-center px-5 py-4 border-b border-gray-50">
          <h3 className="text-sm font-semibold text-gray-800">Transaction History</h3>
          <span className="text-xs text-gray-400">{orders.length} transactions</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Product</th>
                <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">MRP Price</th>
                <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Negotiated</th>
                <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Bargained</th>
                <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Earned</th>
                <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.length > 0 ? (
                orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3.5 border-b border-gray-50">
                      <div className="flex items-center gap-3">
                        <img 
                          src={order.productId?.images?.[0] ? `http://localhost:5000${order.productId.images[0]}` : 'https://via.placeholder.com/60'} 
                          alt="" 
                          className="w-10 h-10 rounded-lg object-cover bg-gray-100"
                        />
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-gray-800 line-clamp-1">{order.productId?.title || 'Unknown'}</span>
                          <span className="text-[10px] text-gray-400">{new Date(order.createdAt).toLocaleDateString()} • {order.paymentMethod}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-400 font-medium border-b border-gray-50">₹{order.mrpPrice?.toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-sm font-bold text-indigo-600 border-b border-gray-50">₹{order.finalPrice?.toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-sm font-bold text-amber-600 border-b border-gray-50">₹{(order.mrpPrice - order.finalPrice).toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-sm font-bold text-emerald-600 border-b border-gray-50">₹{order.earnedAmount?.toLocaleString()}</td>
                    <td className="px-5 py-3.5 border-b border-gray-50">
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 inline-flex items-center gap-1">
                        <CheckCircle size={10} />
                        Settled
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="py-16 text-center">
                    <div className="text-4xl text-gray-200 mb-3">💰</div>
                    <p className="text-sm text-gray-400">No transactions yet. Start selling to earn!</p>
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

export default Earnings;
