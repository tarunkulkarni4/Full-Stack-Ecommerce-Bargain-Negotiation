import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import DataTable from '../components/DataTable';
import toast from 'react-hot-toast';
import { ShieldCheck, ShieldAlert, Clock, UserCheck, UserX } from 'lucide-react';

const AllSellers = () => {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSellers = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAllSellers();
      setSellers(data.sellers || []);
    } catch (error) {
      console.error('Error fetching sellers:', error);
      toast.error('Failed to load sellers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSellers();
  }, []);

  const handleVerify = async (id) => {
    try {
      await adminService.verifySeller(id);
      toast.success('Seller verified successfully');
      fetchSellers();
    } catch (error) {
      toast.error('Verification failed');
    }
  };

  const handleReject = async (id) => {
    try {
      await adminService.rejectSellerVerification(id);
      toast.error('Seller verification rejected');
      fetchSellers();
    } catch (error) {
      toast.error('Rejection failed');
    }
  };

  const maskId = (id) => id ? `XXXX${id.slice(-4)}` : 'N/A';

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-full font-outfit">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Verified Merchants</h1>
          <p className="text-xs text-gray-400 mt-1">Manage seller accounts and verification status</p>
        </div>
        <span className="bg-amber-50 text-amber-600 text-xs font-semibold px-3 py-1 rounded-full border border-amber-200">
          {sellers.length} active
        </span>
      </div>

      <DataTable 
        headers={['Name', 'Unique ID', 'Status', 'Products', 'Earnings', 'Actions']}
        rows={sellers.map(s => [
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-gray-900">{s.name}</span>
            <span className="text-[10px] text-gray-400">{s.email}</span>
          </div>,
          <span className="font-mono text-xs bg-gray-50 px-2 py-1 rounded border border-gray-100">{maskId(s.uniqueLoginId)}</span>,
          <div>
             {s.verificationStatus === 'verified' ? (
                <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] font-bold border border-emerald-100">
                   <ShieldCheck size={10} /> VERIFIED
                </div>
             ) : s.verificationStatus === 'requested' ? (
                <div className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full text-[10px] font-bold border border-amber-100">
                   <Clock size={10} /> REQUESTED
                </div>
             ) : s.verificationStatus === 'rejected' ? (
                <div className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-0.5 rounded-full text-[10px] font-bold border border-red-100">
                   <ShieldAlert size={10} /> REJECTED
                </div>
             ) : (
                <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Unverified</div>
             )}
          </div>,
          <span className="text-sm font-bold text-gray-900">{s.productCount || 0}</span>,
          <span className="text-sm font-semibold text-emerald-600">₹{s.totalEarnings?.toLocaleString()}</span>,
          <div className="flex items-center gap-2">
             {s.verificationStatus === 'requested' && (
               <>
                 <button 
                   onClick={() => handleVerify(s._id)}
                   className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                   title="Approve Verification"
                 >
                   <UserCheck size={16} />
                 </button>
                 <button 
                  onClick={() => handleReject(s._id)}
                  className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                  title="Reject Verification"
                 >
                   <UserX size={16} />
                 </button>
               </>
             )}
             <button className="px-2 py-1 text-[10px] font-bold text-gray-400 hover:text-indigo-600">Details</button>
          </div>
        ])}
        emptyMessage="No sellers connected."
      />
    </div>
  );
};

export default AllSellers;
