import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { ArrowRight, Package, Truck, CheckCircle, XCircle, Clock, Search, ChevronDown, Phone, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await orderService.getOrders();
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await orderService.updateOrderStatus(orderId, newStatus);
      toast.success(`Order marked as ${newStatus}`);
      // Refresh local state
      setOrders(orders.map(o => o._id === orderId ? { ...o, orderStatus: newStatus } : o));
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter(order => 
    order.productId?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customerId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order._id.slice(-6).includes(searchTerm)
  );

  const getStatusConfig = (status) => {
    switch(status?.toLowerCase()) {
      case 'placed': return { color: 'text-blue-600 bg-blue-50 border-blue-100', icon: <Clock size={12} /> };
      case 'processing': return { color: 'text-indigo-600 bg-indigo-50 border-indigo-100', icon: <Package size={12} /> };
      case 'shipped': return { color: 'text-amber-600 bg-amber-50 border-amber-100', icon: <Truck size={12} /> };
      case 'delivered': return { color: 'text-emerald-600 bg-emerald-50 border-emerald-100', icon: <CheckCircle size={12} /> };
      case 'cancelled': return { color: 'text-red-600 bg-red-50 border-red-100', icon: <XCircle size={12} /> };
      default: return { color: 'text-gray-600 bg-gray-50 border-gray-100', icon: <Clock size={12} /> };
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
    <div className="p-6 bg-gray-50 min-h-screen font-outfit">
      
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Orders</h1>
          <p className="text-sm text-gray-500 mt-1">Track fulfillment and manage customer deliveries</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search ID, product or customer..."
              className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 min-w-[280px] shadow-sm transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => {
            const statusConfig = getStatusConfig(order.orderStatus);
            return (
              <div key={order._id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow group">
                <div className="p-5 flex flex-col lg:flex-row gap-6">
                  
                  {/* Product Info Section */}
                  <div className="flex gap-4 lg:w-1/3">
                    <div className="relative w-24 h-24 flex-shrink-0">
                      <img 
                        src={order.productId?.images?.[0] ? `http://localhost:5000${order.productId.images[0]}` : 'https://via.placeholder.com/100'} 
                        alt={order.productId?.title} 
                        className="w-full h-full rounded-2xl object-cover bg-gray-50 border border-gray-100"
                      />
                      <div className="absolute -top-2 -right-2 bg-white text-[10px] font-bold px-1.5 py-0.5 rounded-lg border border-gray-100 shadow-sm text-gray-500">
                        #{order._id.slice(-6).toUpperCase()}
                      </div>
                    </div>
                    <div className="flex flex-col justify-center min-w-0">
                      <h3 className="text-base font-bold text-gray-900 line-clamp-1 group-hover:text-violet-600 transition-colors">{order.productId?.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-lg font-bold text-emerald-600">₹{order.finalPrice?.toLocaleString()}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white bg-emerald-500 px-2 py-0.5 rounded-full">Negotiated</span>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest font-bold">{new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                    </div>
                  </div>

                  {/* Customer & Shipping Section */}
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50/50 rounded-2xl p-4 border border-gray-50">
                    <div className="space-y-2">
                       <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                          Customer
                       </div>
                       <div className="flex items-center gap-2 px-1">
                          <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center font-bold text-xs uppercase">
                            {order.customerId?.name?.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-800">{order.customerId?.name}</p>
                            <div className="flex items-center gap-1 text-gray-400">
                               <Phone size={10} />
                               <span className="text-[10px] font-medium">{order.customerId?.phone || 'No phone'}</span>
                            </div>
                          </div>
                       </div>
                    </div>

                    <div className="space-y-2">
                       <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest px-1">
                          Shipping Address
                       </div>
                       <div className="flex items-start gap-2 px-1">
                          <MapPin size={12} className="text-gray-400 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-gray-600 leading-relaxed line-clamp-2 italic">
                            {order.customerId?.address || 'Address not provided'}
                          </p>
                       </div>
                    </div>
                  </div>

                  {/* Status & Actions Section */}
                  <div className="lg:w-1/4 flex flex-col justify-between items-end gap-4 min-w-[200px]">
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold uppercase tracking-wide ${statusConfig.color}`}>
                       {statusConfig.icon}
                       {order.orderStatus}
                    </div>

                    <div className="w-full relative group/menu">
                      <select 
                        className="w-full h-11 pl-4 pr-10 appearance-none bg-white border border-gray-200 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500/20 hover:border-violet-200 shadow-sm"
                        value={order.orderStatus}
                        onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                        disabled={updatingId === order._id}
                      >
                        <option value="placed">Mark as Placed</option>
                        <option value="processing">Mark as Processing</option>
                        <option value="shipped">Mark as Shipped</option>
                        <option value="delivered">Mark as Delivered</option>
                        <option value="cancelled">Mark as Cancelled</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none transition-transform group-hover/menu:translate-y-[-40%]" size={14} />
                      {updatingId === order._id && (
                        <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center rounded-xl">
                          <div className="w-4 h-4 border-2 border-violet-600 border-t-transparent animate-spin rounded-full"></div>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            );
          })
        ) : (
          <div className="py-32 flex flex-col items-center text-center gap-4 bg-white rounded-3xl border border-dashed border-gray-200">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-3xl">📦</div>
            <h3 className="text-xl font-bold text-gray-800">No orders found</h3>
            <p className="text-sm text-gray-400 max-w-xs">
              {searchTerm ? "Try searching with different terms" : "Your orders will appear here once customers start buying!"}
            </p>
            {!searchTerm && (
              <Link 
                to="/add-product" 
                className="mt-4 px-8 py-3 bg-violet-600 text-white text-xs font-bold rounded-2xl hover:bg-violet-700 transition-all uppercase tracking-widest shadow-lg shadow-violet-200"
              >
                Add My First Product
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
