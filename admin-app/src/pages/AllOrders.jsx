import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import DataTable from '../components/DataTable';

const AllOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await adminService.getAllOrders();
        setOrders(data.orders || []);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filteredOrders = orders.filter(o => 
    statusFilter === 'all' || o.orderStatus.toLowerCase() === statusFilter
  );

  const getStatusBadge = (status) => {
    const base = "text-[10px] font-semibold px-2.5 py-0.5 rounded-full";
    switch(status?.toLowerCase()) {
      case 'placed': return <span className={`${base} bg-blue-50 text-blue-600`}>Placed</span>;
      case 'processing': return <span className={`${base} bg-amber-50 text-amber-600`}>Processing</span>;
      case 'shipped': return <span className={`${base} bg-violet-50 text-violet-600`}>Shipped</span>;
      case 'delivered': return <span className={`${base} bg-emerald-50 text-emerald-600`}>Delivered</span>;
      case 'cancelled': return <span className={`${base} bg-red-50 text-red-500`}>Cancelled</span>;
      default: return <span className={`${base} bg-gray-50 text-gray-500`}>Processing</span>;
    }
  };

  const getPaymentBadge = (method) => {
    const base = "text-[10px] px-2 py-0.5 rounded-full font-medium inline-block";
    return method === 'COD' 
      ? <span className={`${base} bg-orange-50 text-orange-600`}>COD</span>
      : <span className={`${base} bg-blue-50 text-blue-600`}>Online</span>;
  };

  const stats = {
    total: orders?.length || 0,
    revenue: (orders || []).reduce((acc, o) => acc + (o.finalPrice || 0), 0),
    cod: (orders || []).filter(o => o.paymentMethod === 'COD').length,
    online: (orders || []).filter(o => o.paymentMethod === 'Online').length
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      
      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
         <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
            <p className="text-lg font-bold text-gray-900 font-outfit">{stats.total}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Total Flow</p>
         </div>
         <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
            <p className="text-lg font-bold text-gray-900 font-outfit">₹{stats.revenue.toLocaleString()}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Revenue</p>
         </div>
         <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
            <p className="text-lg font-bold text-gray-900 font-outfit">{stats.cod}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">COD</p>
         </div>
         <div className="bg-white rounded-xl border border-gray-100 p-3 text-center">
            <p className="text-lg font-bold text-gray-900 font-outfit">{stats.online}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Online</p>
         </div>
      </div>

      <div className="flex gap-3 mb-4 items-center">
         <select 
           className="h-9 px-3 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 cursor-pointer"
           value={statusFilter}
           onChange={(e) => setStatusFilter(e.target.value)}
         >
           <option value="all">Status: All</option>
           <option value="placed">Placed</option>
           <option value="processing">Processing</option>
           <option value="shipped">Shipped</option>
           <option value="delivered">Delivered</option>
           <option value="cancelled">Cancelled</option>
         </select>
         <span className="text-xs text-gray-400 ml-auto">{filteredOrders.length} records</span>
      </div>

      <DataTable 
        headers={['ID', 'Product', 'Value', 'Customer', 'Seller', 'Method', 'Status', 'Date']}
        rows={filteredOrders.map(order => [
          <span className="text-xs font-mono text-gray-500">{order._id?.slice(-8).toUpperCase()}</span>,
          <span className="text-sm font-semibold text-gray-900 line-clamp-1 max-w-[150px]">{order.productId?.title}</span>,
          <span className="text-sm font-bold text-emerald-600 font-outfit">₹{order.finalPrice.toLocaleString()}</span>,
          <span className="text-xs font-medium text-gray-600 line-clamp-1 max-w-[120px]">{order.customerId?.name}</span>,
          <span className="text-xs font-medium text-gray-600 line-clamp-1 max-w-[120px]">{order.sellerId?.name}</span>,
          getPaymentBadge(order.paymentMethod),
          getStatusBadge(order.orderStatus),
          <span className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</span>
        ])}
        emptyMessage="No orders found."
      />
    </div>
  );
};

export default AllOrders;
