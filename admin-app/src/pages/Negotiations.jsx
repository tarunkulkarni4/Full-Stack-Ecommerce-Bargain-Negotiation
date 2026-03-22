import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService'; 
import DataTable from '../components/DataTable';
import { ShieldCheck, Unlock, ShieldAlert, AlertTriangle, TrendingDown } from 'lucide-react';
import toast from 'react-hot-toast';

const Negotiations = () => {
  const [activeTab, setActiveTab] = useState('All');
  
  const [negotiations, setNegotiations] = useState([]);
  const [blockedCustomers, setBlockedCustomers] = useState([]);
  const [lowTrustCustomers, setLowTrustCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [negRes, blockedRes, trustRes, prodRes] = await Promise.all([
        adminService.getAllNegotiations(),
        adminService.getBlockedCustomers(),
        adminService.getLowTrustCustomers(),
        adminService.getAllProducts()
      ]);
      setNegotiations(negRes.negotiations || []);
      setBlockedCustomers(blockedRes.blocked || []);
      setLowTrustCustomers(trustRes.customers || []);
      setProducts(prodRes.products || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUnblock = async (customerId, productId) => {
    try {
      await adminService.unblockNegotiation(customerId, productId);
      toast.success('Customer unblocked for this product');
      await fetchData(); // Refresh all tables
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to unblock customer');
    }
  };

  // derived stats
  const stats = {
    total: negotiations.length,
    accepted: negotiations.filter(n => n.status === 'accepted').length,
    rejected: negotiations.filter(n => n.status === 'rejected' || n.status === 'counter-offer').length,
    expired: negotiations.filter(n => n.status === 'expired').length,
    rate: negotiations.length > 0 
      ? ((negotiations.filter(n => n.status === 'accepted').length / negotiations.length) * 100).toFixed(1) + '%' 
      : '0%',
    productsAtCap: products.filter(p => p.dailyNegotiationCap > 0 && p.dailyNegotiationCount >= p.dailyNegotiationCap).length,
    avgAttempts: negotiations.length > 0
      ? (negotiations.reduce((sum, n) => sum + (n.attemptNumber || 1), 0) / negotiations.length).toFixed(1)
      : 0
  };

  const filteredNegotiations = activeTab === 'All' 
    ? negotiations 
    : negotiations.filter(n => n.status?.toLowerCase() === activeTab.toLowerCase());

  const getStatusBadge = (status) => {
    const base = "text-[10px] px-2.5 py-0.5 rounded-full font-semibold capitalize";
    switch(status?.toLowerCase()) {
      case 'accepted': return <span className={`${base} bg-emerald-50 text-emerald-600`}>{status}</span>;
      case 'rejected': return <span className={`${base} bg-red-50 text-red-500`}>{status}</span>;
      case 'expired': return <span className={`${base} bg-orange-50 text-orange-600`}>{status}</span>;
      case 'counter-offer': return <span className={`${base} bg-amber-50 text-amber-600`}>Countered</span>;
      default: return <span className={`${base} bg-gray-100 text-gray-600`}>{status || 'Pending'}</span>;
    }
  };

  const getTrustBadge = (score) => {
    if (score >= 80) return <span className="font-bold text-emerald-600">{score}/100</span>;
    if (score >= 50) return <span className="font-bold text-amber-600">{score}/100</span>;
    return <span className="font-bold text-red-500 flex items-center gap-1"><ShieldAlert size={12}/>{score}/100</span>;
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-full font-outfit pb-16">
      
      {/* Top Stats Cards */}
      <div className="grid grid-cols-6 gap-3 mb-6">
        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <p className="text-2xl font-black text-gray-900">{stats.total}</p>
          <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest font-bold">Total Deals</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <p className="text-2xl font-black text-emerald-600">{stats.accepted}</p>
          <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest font-bold">Accepted</p>
        </div>
        <div className="bg-white border border-gray-100 rounded-xl p-4 text-center shadow-sm">
          <p className="text-2xl font-black text-red-500">{stats.rejected}</p>
          <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest font-bold">Rejected</p>
        </div>
        <div className="bg-white border border-amber-200 rounded-xl p-4 text-center bg-gradient-to-br from-amber-50 to-orange-50 shadow-sm">
          <p className="text-2xl font-black text-orange-600">{stats.expired}</p>
          <p className="text-[10px] text-orange-500 mt-1 uppercase tracking-widest font-bold flex items-center justify-center gap-1"><AlertTriangle size={10}/> Expired</p>
        </div>
        <div className="bg-white border border-indigo-100 rounded-xl p-4 text-center bg-indigo-50 shadow-sm">
          <p className="text-2xl font-black text-indigo-600">{stats.avgAttempts}</p>
          <p className="text-[10px] text-indigo-500 mt-1 uppercase tracking-widest font-bold flex items-center justify-center gap-1"><TrendingDown size={10}/> Avg Attempts</p>
        </div>
        <div className="bg-white border border-purple-100 rounded-xl p-4 text-center bg-purple-50 shadow-sm">
          <p className="text-2xl font-black text-purple-600">{stats.productsAtCap}</p>
          <p className="text-[10px] text-purple-500 mt-1 uppercase tracking-widest font-bold">Cap Reached</p>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2 no-scrollbar">
        {['All', 'Accepted', 'Rejected', 'Expired', 'Blocked', 'Trust Scores'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors shrink-0 ${
              activeTab === tab 
                ? 'bg-gray-900 text-white shadow-md' 
                : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tab}
            {tab === 'Blocked' && blockedCustomers.length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{blockedCustomers.length}</span>
            )}
            {tab === 'Trust Scores' && lowTrustCustomers.length > 0 && (
              <span className="ml-2 bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{lowTrustCustomers.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Blocked Customers Tab */}
      {activeTab === 'Blocked' && (
        <DataTable 
          headers={['Customer Name', 'Product', 'Attempts Used', 'Last Floor Price', 'Blocked Date', 'Action']}
          rows={blockedCustomers.map(meta => [
            <span className="text-sm font-semibold text-gray-900">{meta.customerId?.name}</span>,
            <div className="flex items-center gap-2">
              <img src={meta.productId?.images?.[0] ? `http://localhost:5000${meta.productId.images[0]}` : ''} alt="" className="w-8 h-8 rounded shrink-0 object-cover bg-gray-100" />
              <span className="text-xs text-gray-600 line-clamp-1 max-w-[150px]">{meta.productId?.title}</span>
            </div>,
            <span className="text-xs font-bold text-red-500 pl-4">{meta.totalAttempts} / 3</span>,
            <span className="text-xs font-mono text-gray-500">₹{meta.progressiveFloor?.toLocaleString() || 'N/A'}</span>,
            <span className="text-xs text-gray-400">{new Date(meta.updatedAt).toLocaleDateString()}</span>,
            <button 
              onClick={() => handleUnblock(meta.customerId?._id, meta.productId?._id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors"
            >
              <Unlock size={12} />
              Unblock
            </button>
          ])}
          emptyMessage="No blocked customers right now."
        />
      )}

      {/* Trust Scores Tab */}
      {activeTab === 'Trust Scores' && (
        <DataTable 
          headers={['Customer Name', 'Email', 'Trust Score', 'Abandoned Deals', 'Total Orders']}
          rows={lowTrustCustomers.map(c => [
            <span className="text-sm font-semibold text-gray-900">{c.name}</span>,
            <span className="text-xs font-medium text-gray-500">{c.email}</span>,
            getTrustBadge(c.trustScore),
            <span className="text-sm font-bold text-orange-500 pl-4">{c.abandonedDeals}</span>,
            <span className="text-sm font-bold text-gray-900 pl-4">{c.totalOrdersPlaced}</span>
          ])}
          emptyMessage="No low trust score customers right now."
        />
      )}

      {/* Standard Negotiation List */}
      {['All', 'Accepted', 'Rejected', 'Expired'].includes(activeTab) && (
        <DataTable 
          headers={['Customer', 'Product', 'Seller', 'Offered ₹', 'Actual ₹', 'Min ₹', 'Status', 'Date']}
          rows={filteredNegotiations.map(neg => [
            <span className="text-sm font-semibold text-gray-900">{neg.customerId?.name}</span>,
            <span className="text-xs text-gray-600 line-clamp-1 max-w-[150px]">{neg.productId?.title}</span>,
            <span className="text-xs text-gray-500">{neg.productId?.sellerId?.name || 'Unknown'}</span>,
            <span className="text-sm font-black text-gray-900">₹{neg.offeredPrice.toLocaleString()}</span>,
            <span className="text-sm font-bold text-gray-400 line-through block w-max">₹{neg.productId?.actualPrice.toLocaleString()}</span>,
            <span className="text-sm font-bold text-gray-600 block mt-0.5">₹{neg.productId?.negotiablePrice.toLocaleString()}</span>,
            getStatusBadge(neg.status),
            <span className="text-[11px] font-medium text-gray-400 w-max block">{new Date(neg.createdAt).toLocaleDateString()}</span>
          ])}
          emptyMessage={`No ${activeTab.toLowerCase()} negotiations found.`}
        />
      )}

    </div>
  );
};

export default Negotiations;
