import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import DataTable from '../components/DataTable';
import { Trash2, X, Clock, Zap, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

const AllProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  // Deletion modal state
  const [deleteModal, setDeleteModal] = useState({ show: false, productId: null, reason: '' });
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        const data = await adminService.getAllProducts();
        setProducts(data.products || []);
      } catch (error) {
        console.error('Error fetching all products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllProducts();
  }, []);

  const categories = ["Shoes", "Fashion", "Electronics", "Beauty", "Sports", "Home"];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'approved' && p.isApproved && p.isActive) ||
      (statusFilter === 'pending' && !p.isApproved && p.isActive) ||
      (statusFilter === 'rejected' && !p.isActive);
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusBadge = (product) => {
    const base = "text-[10px] font-semibold px-2.5 py-0.5 rounded-full";
    if (!product.isActive) return <span className={`${base} bg-red-50 text-red-500`}>Rejected</span>;
    if (product.isApproved) return <span className={`${base} bg-emerald-50 text-emerald-600`}>Approved</span>;
    return <span className={`${base} bg-amber-50 text-amber-600`}>Pending</span>;
  };

  const openDeleteModal = (productId) => {
    setDeleteModal({ show: true, productId, reason: '' });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ show: false, productId: null, reason: '' });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.reason.trim()) {
      return toast.error('A deletion reason is required to notify the seller.');
    }
    
    setDeleting(true);
    try {
      await adminService.deleteProduct(deleteModal.productId, deleteModal.reason);
      setProducts(prev => prev.filter(p => p._id !== deleteModal.productId));
      toast.success('Product deleted and seller notified');
      closeDeleteModal();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete product');
    } finally {
      setDeleting(false);
    }
  };

  const renderNegotiationStatus = (p) => {
    // Determine Window Status
    let windowBadge = null;
    if (p.negotiationWindow?.isEnabled) {
      const currentHour = new Date().getHours();
      const isOpen = currentHour >= p.negotiationWindow.startHour && currentHour < p.negotiationWindow.endHour;
      if (isOpen) {
        windowBadge = <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 mt-0.5 rounded flex items-center gap-1 w-max block"><Clock size={10} /> Open</span>;
      } else {
        windowBadge = <span className="text-[10px] bg-gray-100 text-gray-500 px-2 mt-0.5 rounded flex items-center gap-1 w-max block"><Clock size={10} /> Closed</span>;
      }
    } else {
      windowBadge = <span className="text-[10px] bg-blue-50 text-blue-600 px-2 mt-0.5 rounded flex items-center gap-1 w-max block"><Clock size={10} /> Always</span>;
    }

    // Determine Daily Cap
    let capBadge = null;
    if (p.dailyNegotiationCap > 0) {
      capBadge = <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2 mt-0.5 rounded flex items-center gap-1 w-max block"><Zap size={10} /> {p.dailyNegotiationCount || 0}/{p.dailyNegotiationCap} today</span>;
    } else {
      capBadge = <span className="text-[10px] bg-indigo-50 text-indigo-400 px-2 mt-0.5 rounded flex items-center gap-1 w-max block"><Zap size={10} /> Unlimited</span>;
    }

    // Determine Decay badge
    const daysOld = Math.floor((new Date() - new Date(p.createdAt || Date.now())) / (1000 * 60 * 60 * 24));
    let decayBadge = null;
    if (daysOld >= 30 && (!p.totalOrders || p.totalOrders === 0)) {
       decayBadge = <span className="text-[10px] bg-amber-50 text-amber-600 px-2 mt-0.5 rounded flex items-center gap-1 w-max block font-bold border border-amber-200 mt-1"><AlertTriangle size={10} /> Auto-Decay Active</span>;
    }

    return (
      <div className="flex flex-col gap-0.5 py-1">
        <div className="flex items-center gap-1 flex-wrap">
          {windowBadge}
          {capBadge}
        </div>
        {decayBadge}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-full font-outfit">
      <div className="flex gap-3 mb-5">
        <select 
          className="h-9 px-3 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 cursor-pointer"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">Category: All</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
        <select 
          className="h-9 px-3 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 cursor-pointer"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">Status: All</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
        <input 
          type="text" 
          placeholder="Search items..." 
          className="h-9 px-3 text-xs bg-white border border-gray-200 rounded-lg w-48 focus:outline-none focus:border-emerald-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <DataTable 
        headers={['Image', 'Title', 'Category', 'Seller', 'Actual Price', 'Negotiable', 'Negotiation Status', 'Status', 'Action']}
        rows={filteredProducts.map(p => [
          <img src={p.images?.[0] ? `http://localhost:5000${p.images[0]}` : 'https://via.placeholder.com/50'} alt="" className="w-10 h-10 rounded-lg object-cover bg-gray-100" />,
          <span className="text-sm font-semibold text-gray-800 line-clamp-1 max-w-[150px]">{p.title}</span>,
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-50 text-violet-600 font-medium whitespace-nowrap">{p.category}</span>,
          <span className="text-[11px] text-gray-600 font-medium">{p.sellerId?.name}</span>,
          <span className="text-sm font-bold text-gray-500 line-through">₹{p.actualPrice.toLocaleString()}</span>,
          <span className="text-sm font-bold text-emerald-600">₹{p.negotiablePrice.toLocaleString()}</span>,
          renderNegotiationStatus(p),
          getStatusBadge(p),
          <button 
            onClick={() => openDeleteModal(p._id)}
            className="p-1.5 text-red-500 bg-red-50 hover:bg-red-500 hover:text-white rounded-lg transition-colors group"
            title="Delete & Notify Seller"
          >
            <Trash2 size={16} />
          </button>
        ])}
        emptyMessage="No products match."
      />

      {/* Deletion Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full relative shadow-2xl">
            <button 
              onClick={closeDeleteModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
            
            <div className="flex items-center gap-3 mb-4 text-red-500">
              <Trash2 size={24} />
              <h2 className="text-lg font-bold font-outfit text-gray-900">Delete Product</h2>
            </div>
            
            <p className="text-sm text-gray-600 mb-4">
              This action will permanently delete the product from the platform. 
              Please provide a reason to notify the seller.
            </p>

            <textarea
              className="w-full text-sm p-3 border border-gray-200 rounded-xl focus:outline-none focus:border-red-500 mb-4 resize-none h-24"
              placeholder="E.g., Violates terms of service, offensive content..."
              value={deleteModal.reason}
              onChange={(e) => setDeleteModal({ ...deleteModal, reason: e.target.value })}
            ></textarea>

            <div className="flex gap-3 justify-end">
              <button 
                onClick={closeDeleteModal}
                className="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                disabled={deleting}
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors disabled:opacity-50"
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete & Notify'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllProducts;
