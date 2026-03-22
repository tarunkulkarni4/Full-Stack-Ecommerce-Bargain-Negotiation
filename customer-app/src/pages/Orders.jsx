import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Package,
  CreditCard,
  ArrowRight
} from 'lucide-react';
import { orderService } from '../services/portalServices';
import toast from 'react-hot-toast';

import { useSearchParams, useNavigate } from 'react-router-dom';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    const success = searchParams.get('success');

    const handleInitialLoad = async () => {
      if (success === 'true' && sessionId) {
        try {
          await orderService.verifyPayment(sessionId);
          toast.success('Payment successful! Your order is confirmed.');
        } catch (error) {
          toast.error('Payment verification failed');
        }
      }
      
      fetchOrders();
    };

    const fetchOrders = async () => {
      try {
        const data = await orderService.getMyOrders();
        setOrders(data.orders || []);
      } catch (error) {
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    handleInitialLoad();
  }, [searchParams]);

  const stats = {
    total: orders.length,
    spent: orders.reduce((acc, o) => acc + o.finalPrice, 0),
    saved: orders.reduce((acc, o) => acc + ((o.productId?.actualPrice || o.finalPrice) - o.finalPrice), 0)
  };

  const getStatusBadge = (status) => {
    const base = 'text-[10px] px-2 py-0.5 rounded-full font-medium';
    switch(status?.toLowerCase()) {
      case 'placed': return <span className={`${base} bg-violet-50 text-violet-600`}>Placed</span>;
      case 'shipped': return <span className={`${base} bg-amber-50 text-amber-600`}>Shipped</span>;
      case 'delivered': return <span className={`${base} bg-emerald-50 text-emerald-600`}>Delivered</span>;
      default: return <span className={`${base} bg-gray-50 text-gray-500`}>Processing</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-violet-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-900 font-outfit mb-6">My Orders</h1>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
          <p className="text-lg font-bold text-gray-900">{stats.total}</p>
          <p className="text-xs text-gray-400">Orders</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
          <p className="text-lg font-bold text-gray-900">₹{stats.spent.toLocaleString()}</p>
          <p className="text-xs text-gray-400">Total Spent</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
          <p className="text-lg font-bold text-emerald-600">₹{stats.saved.toLocaleString()}</p>
          <p className="text-xs text-gray-400">Saved</p>
        </div>
      </div>

      {/* Orders List */}
      {orders.length > 0 ? (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-xl border border-gray-100 p-4 flex gap-4">
              {/* Image */}
              <img 
                src={order.productId?.images?.[0] ? `http://localhost:5000${order.productId.images[0]}` : 'https://via.placeholder.com/200'} 
                alt={order.productId?.title} 
                className="w-20 h-20 rounded-lg object-cover bg-gray-100 flex-shrink-0"
              />
              
              {/* Details */}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-800 line-clamp-1">{order.productId?.title}</h3>
                
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-base font-bold text-emerald-600">₹{(order.finalPrice || 0).toLocaleString()}</span>
                  <span className="text-xs text-gray-400 line-through">₹{(order.productId?.actualPrice || 0).toLocaleString()}</span>
                </div>
                
                <p className="text-xs text-emerald-500 font-medium">
                  Saved ₹{((order.productId?.actualPrice || 0) - (order.finalPrice || 0)).toLocaleString()}
                </p>

                {/* Bottom Row: badges */}
                <div className="flex gap-2 mt-2 items-center flex-wrap">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 font-medium">
                    {order.paymentMethod}
                  </span>
                  {getStatusBadge(order.orderStatus)}
                  <span className="text-[10px] text-gray-400 ml-auto">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 flex flex-col items-center text-center gap-4">
          <div className="text-4xl">📦</div>
          <h3 className="text-base font-semibold text-gray-800">No orders yet</h3>
          <p className="text-sm text-gray-400 max-w-xs">
            Start shopping and negotiate the best deals!
          </p>
          <Link 
            to="/products" 
            className="px-5 py-2.5 bg-violet-600 text-white text-sm font-semibold rounded-xl hover:bg-violet-700 transition-colors flex items-center gap-2"
          >
            Browse Products
            <ArrowRight size={14} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default Orders;
