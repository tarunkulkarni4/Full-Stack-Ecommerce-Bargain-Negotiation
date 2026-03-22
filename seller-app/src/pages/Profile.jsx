import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { productService } from '../services/productService';
import { orderService } from '../services/orderService';
import toast from 'react-hot-toast';
import { 
  Bell, Package, DollarSign, CheckCircle, Clock, 
  Store, PlusCircle, Handshake, Trash2, Edit3, 
  LogOut, Shield, ShieldCheck, ShieldAlert, 
  Camera, Copy, Eye, EyeOff, TrendingUp, ChevronRight
} from 'lucide-react';

const Profile = () => {
  const { seller, logout, updateSellerData, refreshSeller } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    totalProducts: 0,
    approved: 0,
    pending: 0
  });

  const [earningsData, setEarningsData] = useState([]);
  const [hoveredMonth, setHoveredMonth] = useState(null);
  const [graphVisible, setGraphVisible] = useState(false);

  const [showBusinessEdit, setShowBusinessEdit] = useState(false);
  const [showBankEdit, setShowBankEdit] = useState(false);
  const [showAccountFull, setShowAccountFull] = useState(false);

  const [businessForm, setBusinessForm] = useState({
    businessName: seller?.businessName || '',
    gstNumber: seller?.gstNumber || '',
    businessCategory: seller?.businessCategory || '',
    businessAddress: seller?.businessAddress || '',
    city: seller?.city || '',
    state: seller?.state || '',
    pincode: seller?.pincode || ''
  });

  const [bankForm, setBankForm] = useState({
    accountHolder: seller?.bankDetails?.accountHolder || '',
    bankName: seller?.bankDetails?.bankName || '',
    accountNumber: '', // user enters new one if editing
    ifscCode: seller?.bankDetails?.ifscCode || '',
    accountType: seller?.bankDetails?.accountType || 'Savings'
  });

  const fileInputRef = useRef(null);
  const backendUrl = 'http://localhost:5000';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [productsRes, ordersRes, earningsRes] = await Promise.all([
          productService.getMyProducts(),
          orderService.getSellerOrders(),
          authService.getEarningsByMonth()
        ]);

        const products = productsRes.products || [];
        const orders = ordersRes.orders || [];
        
        const totalEarnings = orders.reduce((acc, o) => acc + (o.finalPrice || 0), 0);
        setStats({
          totalEarnings,
          totalProducts: products.length,
          approved: products.filter(p => p.isApproved).length,
          pending: products.filter(p => !p.isApproved).length
        });

        setEarningsData(earningsRes.earnings || []);
        
        // Trigger graph animation
        setTimeout(() => setGraphVisible(true), 100);

      } catch (error) {
        console.error('Failed to fetch profile stats', error);
      } finally {
        setLoading(false);
      }
    };

    if (seller) fetchData();
  }, [seller]);

  if (!seller) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(seller.uniqueLoginId);
    toast.success('ID copied to clipboard');
  };

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('image', file);
      try {
        const res = await authService.uploadAvatar(formData);
        updateSellerData(res.seller);
        toast.success('Avatar updated');
      } catch (error) {
        toast.error('Avatar update failed');
      }
    }
  };

  const handleBusinessUpdate = async (e) => {
    e.preventDefault();
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (businessForm.gstNumber && !gstRegex.test(businessForm.gstNumber)) {
      return toast.error('Invalid GST Format');
    }
    try {
      const res = await authService.updateBusinessInfo(businessForm);
      updateSellerData(res.seller);
      setShowBusinessEdit(false);
      toast.success('Business info updated');
    } catch (error) {
      toast.error('Update failed');
    }
  };

  const handleBankUpdate = async (e) => {
    e.preventDefault();
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (bankForm.ifscCode && !ifscRegex.test(bankForm.ifscCode)) {
      return toast.error('Invalid IFSC Format');
    }
    try {
      const res = await authService.updateBankDetails(bankForm);
      updateSellerData(res.seller);
      setShowBankEdit(false);
      toast.success('Bank details updated');
    } catch (error) {
      toast.error('Update failed');
    }
  };

  const handleRequestVerification = async () => {
    try {
      const res = await authService.requestVerification();
      updateSellerData(res.seller);
      toast.success('Verification request submitted');
    } catch (error) {
      toast.error('Request failed');
    }
  };

  const maxEarnings = Math.max(...earningsData.map(d => d.total), 1);

  return (
    <div className="min-h-screen bg-gray-50 font-outfit">
      <div className="max-w-4xl mx-auto px-4 py-8">
        
        {/* HEADER CARD */}
        <div className="bg-white rounded-[32px] overflow-hidden mb-6 shadow-sm border border-gray-100">
          <div 
            className="h-32 relative" 
            style={{ background: 'linear-gradient(135deg, #4f46e5, #0f172a)' }}
          >
            <div 
              className="absolute -bottom-12 left-8 w-24 h-24 rounded-3xl border-4 border-white bg-indigo-50 overflow-hidden cursor-pointer group shadow-lg"
              onClick={handleAvatarClick}
            >
              {seller.profileImage ? (
                <img src={seller.profileImage.startsWith('http') ? seller.profileImage : `${backendUrl}${seller.profileImage}`} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-indigo-600">
                  {seller.name?.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera size={24} color="white" />
              </div>
              <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
            </div>
          </div>

          <div className="pt-16 pb-6 px-8 flex items-end justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900">{seller.businessName || seller.name}</h1>
                
                {/* Verification Badge */}
                {seller.verificationStatus === 'verified' ? (
                  <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full border border-emerald-100 animate-in fade-in zoom-in-75">
                    <ShieldCheck size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Verified Seller</span>
                  </div>
                ) : seller.verificationStatus === 'requested' ? (
                  <div className="flex items-center gap-1.5 bg-amber-50 text-amber-600 px-3 py-1 rounded-full border border-amber-100">
                    <Clock size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Verification Pending</span>
                  </div>
                ) : seller.verificationStatus === 'rejected' ? (
                  <div className="flex items-center gap-1.5 bg-red-50 text-red-600 px-3 py-1 rounded-full border border-red-100">
                    <ShieldAlert size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Verification Rejected</span>
                  </div>
                ) : null}
              </div>

              <div className="flex items-center gap-2 mt-1.5">
                <span className="bg-gray-50 text-gray-400 text-[10px] font-mono px-2 py-0.5 rounded-lg border border-gray-100">
                  ID: {seller.uniqueLoginId}
                </span>
                <button onClick={handleCopyId} className="p-1 text-gray-400 hover:text-indigo-600 transition-colors">
                  <Copy size={12} />
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={logout}
                className="px-5 py-2.5 rounded-2xl border border-gray-200 text-xs font-semibold text-gray-500 hover:bg-gray-50 flex items-center gap-2 transition-all"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* QUICK STATS & VERIFICATION CALLOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <DollarSign size={20} />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Earnings</p>
              <p className="text-xl font-bold text-gray-900">₹{stats.totalEarnings.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-violet-50 flex items-center justify-center text-violet-600">
              <Package size={20} />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Products</p>
              <p className="text-xl font-bold text-gray-900">{stats.totalProducts}</p>
            </div>
          </div>

           خود{/* Verification Callout */}
          <div className="lg:col-span-2 bg-indigo-600 rounded-3xl p-5 text-white flex items-center justify-between shadow-lg shadow-indigo-100">
            {seller.verificationStatus === 'none' ? (
              <>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
                    <Shield size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">Boost Your Sales</h3>
                    <p className="text-[11px] text-indigo-100">Get verified to unlock the trust badge.</p>
                  </div>
                </div>
                <button 
                  onClick={handleRequestVerification}
                  className="bg-white text-indigo-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-indigo-50 transition-colors shadow-sm"
                >
                  Verify Now
                </button>
              </>
            ) : seller.verificationStatus === 'requested' ? (
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center animate-pulse">
                    <Clock size={22} />
                 </div>
                 <div>
                    <h3 className="font-bold text-sm">Review in Progress</h3>
                    <p className="text-[11px] text-indigo-100">Usually takes 1-2 business days to verify.</p>
                 </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
                    <ShieldCheck size={22} />
                 </div>
                 <div>
                    <h3 className="font-bold text-sm">Verified Professional</h3>
                    <p className="text-[11px] text-indigo-100">You are a trusted BargainHub partner.</p>
                 </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* ANALYTICS & EARNINGS GRAPH */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Earnings Overview</h3>
                  <p className="text-xs text-gray-400">Monthly revenue trends</p>
                </div>
                <div className="flex gap-2">
                   <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
                      <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                      <span className="text-[10px] font-bold text-gray-600">Sales</span>
                   </div>
                </div>
              </div>

              {/* BAR CHART */}
              <div className="h-48 flex items-end justify-between px-2 gap-4 relative">
                {earningsData.length > 0 ? earningsData.map((d, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                       <div className="bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded-lg whitespace-nowrap">
                         ₹{d.total.toLocaleString()}
                       </div>
                       <div className="w-2 h-2 bg-gray-900 rotate-45 mx-auto -mt-1"></div>
                    </div>
                    
                    <div 
                      className="w-full bg-indigo-50 rounded-t-xl group-hover:bg-indigo-100 transition-all duration-700 ease-out cursor-pointer relative overflow-hidden"
                      style={{ height: graphVisible ? `${(d.total / maxEarnings) * 100}%` : '0%' }}
                    >
                       <div className="absolute inset-x-0 top-0 h-1 bg-indigo-500"></div>
                    </div>
                    
                    <p className="text-[10px] font-bold text-gray-400 mt-3 group-hover:text-indigo-600 transition-colors uppercase tracking-widest">{d.month}</p>
                  </div>
                )) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm italic">
                    Not enough data for chart
                  </div>
                )}
              </div>
            </div>

            {/* BUSINESS INFO */}
            <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Business Details</h3>
                  <p className="text-xs text-gray-400">Public profile info</p>
                </div>
                {!showBusinessEdit && (
                  <button 
                    onClick={() => setShowBusinessEdit(true)}
                    className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors"
                  >
                    <Edit3 size={18} />
                  </button>
                )}
              </div>

              {showBusinessEdit ? (
                <form onSubmit={handleBusinessUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="md:col-span-2">
                     <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Store/Business Name</label>
                     <input 
                       className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                       value={businessForm.businessName}
                       onChange={(e) => setBusinessForm({...businessForm, businessName: e.target.value})}
                       placeholder="HyperMart Store"
                     />
                   </div>
                   <div>
                     <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">GST Number</label>
                     <input 
                       className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                       value={businessForm.gstNumber}
                       onChange={(e) => setBusinessForm({...businessForm, gstNumber: e.target.value})}
                       placeholder="22AAAAA0000A1Z5"
                     />
                     <p className="text-[9px] text-gray-400 mt-1 italic">Format: 22AAAAA0000A1Z5</p>
                   </div>
                   <div>
                     <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Category</label>
                     <select 
                       className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                       value={businessForm.businessCategory}
                       onChange={(e) => setBusinessForm({...businessForm, businessCategory: e.target.value})}
                     >
                       <option>Electronics</option>
                       <option>Fashion</option>
                       <option>Home Decore</option>
                       <option>Beauty</option>
                     </select>
                   </div>
                   <div className="md:col-span-2">
                     <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Registered Address</label>
                     <textarea 
                       rows="2"
                       className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                       value={businessForm.businessAddress}
                       onChange={(e) => setBusinessForm({...businessForm, businessAddress: e.target.value})}
                     />
                   </div>
                   <div className="flex gap-2 md:col-span-2 justify-end mt-2">
                      <button type="button" onClick={() => setShowBusinessEdit(false)} className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500">Cancel</button>
                      <button type="submit" className="px-6 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white shadow-lg shadow-indigo-100">Save Business Info</button>
                   </div>
                </form>
              ) : (
                <div className="grid grid-cols-2 gap-y-6">
                  <div>
                    <h4 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">GSTIN</h4>
                    <p className="text-sm font-semibold">{seller.gstNumber || 'Not provided'}</p>
                  </div>
                  <div>
                    <h4 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Category</h4>
                    <p className="text-sm font-semibold">{seller.businessCategory || 'Not provided'}</p>
                  </div>
                  <div className="col-span-2">
                    <h4 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Address</h4>
                    <p className="text-sm font-semibold text-gray-700 leading-relaxed italic">{seller.businessAddress || 'Not provided'}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            
            {/* BANK DETAILS */}
            <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                 <div>
                    <h3 className="text-lg font-bold text-gray-900">Bank Payouts</h3>
                    <p className="text-xs text-gray-400">Where you receive money</p>
                 </div>
                 {!showBankEdit && (
                  <button 
                    onClick={() => setShowBankEdit(true)}
                    className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors"
                  >
                    <Edit3 size={18} />
                  </button>
                )}
              </div>

              {showBankEdit ? (
                <form onSubmit={handleBankUpdate} className="space-y-4">
                   <div>
                     <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Account Holder</label>
                     <input 
                       className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                       value={bankForm.accountHolder}
                       onChange={(e) => setBankForm({...bankForm, accountHolder: e.target.value})}
                     />
                   </div>
                   <div>
                     <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Account Number</label>
                     <input 
                       type="password"
                       className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                       value={bankForm.accountNumber}
                       onChange={(e) => setBankForm({...bankForm, accountNumber: e.target.value})}
                       placeholder="Enter full number"
                     />
                   </div>
                   <div>
                     <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">IFSC Code</label>
                     <input 
                       className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                       value={bankForm.ifscCode}
                       onChange={(e) => setBankForm({...bankForm, ifscCode: e.target.value})}
                     />
                   </div>
                   <div className="flex gap-2 pt-2">
                      <button type="button" onClick={() => setShowBankEdit(false)} className="flex-1 py-3 rounded-xl text-xs font-bold text-gray-400">Cancel</button>
                      <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-100">Save</button>
                   </div>
                </form>
              ) : seller.bankDetails ? (
                <div className="space-y-5">
                   <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Active Account</p>
                        <ShieldCheck size={14} className="text-emerald-500" />
                      </div>
                      <p className="text-sm font-bold text-gray-800">{seller.bankDetails.accountHolder}</p>
                      
                      <div className="flex items-center justify-between mt-3">
                         <p className="text-xs font-mono text-gray-500">
                           {showAccountFull ? bankForm.accountNumber || "Wait..." : seller.bankDetails.accountNumber}
                         </p>
                         <button onClick={() => setShowAccountFull(!showAccountFull)} className="text-indigo-400">
                            {showAccountFull ? <EyeOff size={16} /> : <Eye size={16} />}
                         </button>
                      </div>
                   </div>
                   <div>
                      <h4 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Bank Name</h4>
                      <p className="text-sm font-semibold">{seller.bankDetails.bankName}</p>
                   </div>
                   <div>
                      <h4 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">IFSC</h4>
                      <p className="text-sm font-semibold">{seller.bankDetails.ifscCode}</p>
                   </div>
                </div>
              ) : (
                <div className="text-center py-8">
                   <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center mx-auto mb-3">
                      <DollarSign size={20} className="text-indigo-300" />
                   </div>
                   <p className="text-xs text-gray-400">No bank details added</p>
                   <button onClick={() => setShowBankEdit(true)} className="mt-4 text-xs font-bold text-indigo-600">Add Account Now</button>
                </div>
              )}
            </div>

            {/* DANGER ZONE PREVIEW */}
            <div className="bg-red-50 p-6 rounded-[32px] border border-red-100">
                <h3 className="text-sm font-bold text-red-600 mb-4 flex items-center gap-2">
                   <ShieldAlert size={16} />
                   Account Status
                </h3>
                <div className="space-y-3">
                   <div className="flex items-center justify-between text-xs">
                      <span className="text-red-400">Visibility</span>
                      <span className="font-bold text-red-600">Active</span>
                   </div>
                   <div className="flex items-center justify-between text-xs">
                      <span className="text-red-400">Compliance</span>
                      <span className="font-bold text-red-600">Approved</span>
                   </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
