import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import DataTable from '../components/DataTable';
import { Users, Mail, Phone, ShoppingBag, IndianRupee, MapPin } from 'lucide-react';

const AllCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const data = await adminService.getAllCustomers();
        setCustomers(data.customers || []);
      } catch (error) {
        console.error('Error fetching customers:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold text-gray-900 font-outfit">Consumer Registry</h1>
        <span className="bg-amber-50 text-amber-600 text-xs font-semibold px-3 py-1 rounded-full border border-amber-200">
          {customers.length} total customers
        </span>
      </div>

      <DataTable 
        headers={['Customer Name', 'Email', 'Phone', 'Total Orders', 'Amount Spent', 'Joined']}
        rows={customers.map(c => [
          <span className="text-sm font-semibold text-gray-900">{c.name}</span>,
          <span className="text-xs text-gray-500">{c.email}</span>,
          <span className="text-xs text-gray-500">{c.phone || 'N/A'}</span>,
          <span className="text-sm font-bold text-gray-900">{c.orderCount || 0}</span>,
          <span className="text-sm font-semibold text-indigo-600">₹{Number(c.totalSpent || 0).toLocaleString()}</span>,
          <span className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</span>
        ])}
        onRowClick={(idx) => setSelectedCustomer(customers[idx])}
        emptyMessage="No customers found."
      />

      {/* Simplified Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto relative">
            <button 
              onClick={() => setSelectedCustomer(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 text-gray-500 text-sm flex items-center justify-center hover:bg-gray-200"
            >
              ✕
            </button>
            <h2 className="text-base font-semibold text-gray-900 font-outfit mb-4">{selectedCustomer.name}'s History</h2>
            
            <div className="space-y-3">
              {(selectedCustomer.orderHistory || []).map((o, i) => (
                <div key={i} className="flex justify-between items-center p-3 border border-gray-100 rounded-xl">
                  <div>
                    <p className="text-sm font-semibold text-gray-800 line-clamp-1 max-w-[200px]">{o.productId?.title}</p>
                    <p className="text-xs text-gray-400">{new Date(o.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-600">₹{o.finalPrice}</p>
                    <p className="text-[10px] text-gray-400 uppercase">{o.paymentMethod}</p>
                  </div>
                </div>
              ))}
              {!(selectedCustomer.orderHistory?.length > 0) && (
                <p className="text-sm text-gray-400 text-center py-4">No order history available.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllCustomers;
