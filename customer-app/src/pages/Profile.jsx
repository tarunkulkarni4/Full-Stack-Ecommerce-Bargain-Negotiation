import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { orderService, negotiationService, customerService } from '../services/portalServices';
import toast from 'react-hot-toast';
import AddressModal from '../components/AddressModal';

const Profile = () => {
  const { customer, logout, updateCustomerData } = useAuth();
  const [showEdit, setShowEdit] = useState(false);
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [negotiations, setNegotiations] = useState([]);
  const [addressBook, setAddressBook] = useState([]);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const [formData, setFormData] = useState({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || ''
  });

  const [avatarPreview, setAvatarPreview] = useState(null);
  const fileInputRef = useRef(null);

  const backendUrl = 'http://localhost:5000';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [ordersRes, negRes, addrRes] = await Promise.all([
          orderService.getMyOrders(),
          negotiationService.getMyNegotiations(),
          customerService.getAddresses()
        ]);
        
        setOrders(ordersRes.orders || []);
        setNegotiations(negRes.negotiations || []);
        setAddressBook(addrRes.addresses || []);
      } catch (error) {
        console.error('Failed to fetch profile data', error);
        toast.error('Failed to load some profile details');
      } finally {
        setLoading(false);
      }
    };

    if (customer) {
      fetchData();
    }
  }, [customer]);

  if (!customer) return null;

  // Feature 4: Total Savings logic
  const totalSaved = orders.reduce((acc, order) => {
    // Note: order might have mrpPrice and finalPrice stored
    return acc + ((order.productId?.actualPrice || order.mrpPrice || 0) - (order.finalPrice || 0));
  }, 0);

  const acceptedCount = negotiations.filter(n => n.status === 'accepted').length;
  const rejectedCount = negotiations.filter(n => n.status === 'rejected').length;

  // Feature 3: Smart Shopper Score logic
  const totalOrders = orders.length;
  const getScoreInfo = (count) => {
    if (count >= 10) return { label: 'Gold', color: 'bg-amber-100 text-amber-700', bar: 'bg-amber-400', score: 'Gold' };
    if (count >= 4) return { label: 'Silver', color: 'bg-gray-100 text-gray-600', bar: 'bg-gray-400', score: 'Silver' };
    return { label: 'Bronze', color: 'bg-orange-100 text-orange-700', bar: 'bg-orange-400', score: 'Bronze' };
  };

  const scoreInfo = getScoreInfo(totalOrders);
  const progressWidth = Math.min((totalOrders / 10) * 100, 100);

  // Feature 1: Avatar Upload logic
  const handleAvatarClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Show local preview
      setAvatarPreview(URL.createObjectURL(file));

      // Upload to backend
      const formData = new FormData();
      formData.append('image', file);

      try {
        const res = await customerService.uploadAvatar(formData);
        toast.success('Avatar updated!');
        updateCustomerData(res.customer);
      } catch (error) {
        toast.error('Failed to upload avatar');
      }
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await customerService.updateProfile(formData);
      updateCustomerData(res.customer);
      toast.success('Profile updated');
      setShowEdit(false);
    } catch (error) {
      toast.error('Update failed');
    }
  };

  // Feature 2: Address Book Actions
  const handleSetDefaultAddress = async (id) => {
    try {
      const res = await customerService.setDefaultAddress(id);
      setAddressBook(res.addresses);
      toast.success('Default address updated');
    } catch (error) {
      toast.error('Failed to update default address');
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      const res = await customerService.deleteAddress(id);
      setAddressBook(res.addresses);
      toast.success('Address deleted');
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const refreshAddresses = async () => {
    const res = await customerService.getAddresses();
    setAddressBook(res.addresses);
  };

  const avatarUrl = avatarPreview || (customer.profileImage ? (customer.profileImage.startsWith('http') ? customer.profileImage : `${backendUrl}${customer.profileImage}`) : null);

  return (
    <div className="min-h-screen bg-gray-100 font-outfit">
      <div className="max-w-3xl mx-auto px-4 py-6">
        
        {/* SECTION 1 — PROFILE HEADER CARD */}
        <div className="bg-white rounded-3xl overflow-hidden mb-4 shadow-sm">
          <div 
            className="h-24 relative" 
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
          >
            <div 
              className="absolute -bottom-10 left-6 w-20 h-20 rounded-2xl border-4 border-white bg-violet-100 overflow-hidden relative cursor-pointer group"
              onClick={handleAvatarClick}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-violet-600">
                  {customer.name?.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 0 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange}
              />
            </div>
          </div>

          <div className="pt-14 pb-5 px-6 flex items-end justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{customer.name}</h1>
              <p className="text-xs text-gray-400 mt-0.5">{customer.email}</p>
              <div className="text-[11px] text-gray-300 mt-0.5 flex items-center gap-1">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                Member since {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : 'Mar 2026'}
              </div>
            </div>
            
            <button 
              onClick={() => setShowEdit(!showEdit)}
              className="px-4 py-2 rounded-xl border border-violet-200 text-xs font-semibold text-violet-600 bg-violet-50 hover:bg-violet-100 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              {showEdit ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>
        </div>

        {/* SECTION 2 — STATS ROW */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-white rounded-2xl p-4 text-center border border-gray-100 shadow-sm transition-all hover:border-violet-100">
            <div className="w-9 h-9 rounded-xl bg-violet-50 mx-auto flex items-center justify-center mb-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
            </div>
            <p className="text-xl font-bold text-gray-900">{totalOrders}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Total Orders</p>
          </div>

          <div className="bg-white rounded-2xl p-4 text-center border border-gray-100 shadow-sm transition-all hover:border-emerald-100">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 mx-auto flex items-center justify-center mb-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>
                <line x1="7" y1="7" x2="7.01" y2="7"/>
              </svg>
            </div>
            <p className="text-xl font-bold text-emerald-600">₹{totalSaved.toLocaleString()}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Total Saved</p>
          </div>

          <div className="bg-white rounded-2xl p-4 text-center border border-gray-100 shadow-sm transition-all hover:border-amber-100">
            <div className="w-9 h-9 rounded-xl bg-amber-50 mx-auto flex items-center justify-center mb-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            </div>
            <p className={`text-xl font-bold ${scoreInfo.color.split(' ')[1]}`}>{scoreInfo.score}</p>
            <p className="text-[11px] text-gray-400 mt-0.5">Shopper Score</p>
          </div>
        </div>

        {/* SECTION 3 — SMART SHOPPER SCORE CARD */}
        <div className="bg-white rounded-2xl p-5 mb-4 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="8 21 12 17 16 21"/>
                <line x1="12" y1="17" x2="12" y2="11"/>
                <path d="M7 4H4v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V4h-3"/>
                <line x1="7" y1="4" x2="17" y2="4"/>
              </svg>
              <span className="text-sm font-semibold text-gray-800">Smart Shopper Score</span>
            </div>
            <span className={`text-[11px] font-bold px-3 py-1 rounded-full ${scoreInfo.color}`}>
              {scoreInfo.label}
            </span>
          </div>

          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-gray-400 w-10 text-right">0</span>
            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-700 ${scoreInfo.bar}`}
                style={{ width: `${progressWidth}%` }}
              ></div>
            </div>
            <span className="text-xs text-gray-400">10+</span>
          </div>

          <div className="mt-4 flex gap-2 flex-wrap">
            {["Priority Support", "Deal Alerts", "Early Access"].map((perk, idx) => (
              <div key={idx} className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 rounded-xl border border-gray-100">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <span className="text-[11px] text-gray-600 font-medium">{perk}</span>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 4 — TOTAL SAVINGS DASHBOARD */}
        <div className="bg-white rounded-2xl p-5 mb-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
              <polyline points="17 6 23 6 23 12"/>
            </svg>
            <span className="text-sm font-semibold text-gray-800">Your Savings</span>
          </div>

          <p className="text-3xl font-bold text-emerald-600 font-outfit">₹{totalSaved.toLocaleString()} saved</p>
          <p className="text-xs text-gray-400 mt-1">Across {orders.length} successful negotiations</p>

          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-base font-bold text-gray-900 font-outfit">{negotiations.length}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Negotiations</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-base font-bold text-emerald-600 font-outfit">{acceptedCount}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Accepted</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <p className="text-base font-bold text-red-500 font-outfit">{rejectedCount}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Rejected</p>
            </div>
          </div>
        </div>

        {/* SECTION 5 — EDIT PROFILE FORM */}
        {showEdit && (
          <div className="bg-white rounded-2xl p-5 mb-4 border border-gray-100 shadow-sm animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-gray-800">Edit Profile</span>
              <button 
                onClick={() => setShowEdit(false)}
                className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center cursor-pointer hover:bg-gray-200"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Full Name</label>
                <input 
                  type="text" 
                  className="w-full h-11 px-4 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-violet-500 focus:bg-white transition-all"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Email (Cannot be changed)</label>
                <input 
                  type="email" 
                  disabled
                  className="w-full h-11 px-4 text-sm bg-gray-100 border border-gray-200 rounded-xl text-gray-400 cursor-not-allowed"
                  value={formData.email}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Phone</label>
                <input 
                  type="tel" 
                  className="w-full h-11 px-4 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-violet-500 focus:bg-white transition-all"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>

              <button 
                type="submit"
                className="mt-5 w-full h-11 rounded-xl font-semibold text-sm text-white cursor-pointer hover:opacity-90 transition-opacity shadow-lg shadow-violet-100"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
              >
                Save Changes
              </button>
            </form>
          </div>
        )}

        {/* SECTION 6 — ADDRESS BOOK */}
        <div className="bg-white rounded-2xl p-5 mb-4 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span className="text-sm font-semibold text-gray-800">Address Book</span>
            </div>
            <button 
              onClick={() => { setEditingAddress(null); setIsAddressModalOpen(true); }}
              className="flex items-center gap-1 text-xs font-semibold text-violet-600 bg-violet-50 px-3 py-1.5 rounded-xl hover:bg-violet-100 transition-colors"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add New
            </button>
          </div>

          <div className="space-y-3">
            {addressBook.length > 0 ? addressBook.map((addr) => (
              <div 
                key={addr._id}
                className={`flex gap-3 p-4 rounded-2xl border-2 transition-all ${
                  addr.isDefault 
                    ? 'border-violet-500 bg-violet-50/50 shadow-sm shadow-violet-100' 
                    : 'border-gray-50 bg-white hover:border-violet-100 hover:shadow-sm'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${addr.isDefault ? 'bg-violet-100' : 'bg-gray-100'}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={addr.isDefault ? "#7c3aed" : "#9ca3af"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                    <polyline points="9 22 9 12 15 12 15 22"/>
                  </svg>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-700">{addr.label}</span>
                    {addr.isDefault && (
                      <span className="text-[9px] font-bold bg-violet-600 text-white px-2 py-0.5 rounded-full">DEFAULT</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{addr.fullAddress}, {addr.city}, {addr.state} - {addr.pincode}</p>
                  {!addr.isDefault && (
                    <button 
                      onClick={() => handleSetDefaultAddress(addr._id)}
                      className="text-[10px] font-bold text-violet-500 mt-2 hover:underline"
                    >
                      Set as Default
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-1 text-right">
                  <span 
                    onClick={() => { setEditingAddress(addr); setIsAddressModalOpen(true); }}
                    className="text-[11px] text-violet-600 hover:underline cursor-pointer font-semibold"
                  >
                    Edit
                  </span>
                  <span 
                    onClick={() => handleDeleteAddress(addr._id)}
                    className="text-[11px] text-red-400 hover:text-red-600 cursor-pointer font-semibold"
                  >
                    Delete
                  </span>
                </div>
              </div>
            )) : (
              <div className="text-center py-6 border-2 border-dashed border-gray-100 rounded-2xl">
                 <p className="text-xs text-gray-400">No addresses saved yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* SECTION 7 — NEGOTIATION HISTORY */}
        <div className="bg-white rounded-2xl p-5 mb-4 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            <span className="text-sm font-semibold text-gray-800">Negotiation History</span>
          </div>

          <div className="space-y-0">
            {negotiations.length > 0 ? (
              negotiations.map((neg, idx) => (
                <div key={neg._id || idx} className={`flex items-center gap-3 py-3 ${idx < negotiations.length - 1 ? 'border-b border-gray-50' : ''}`}>
                  <img 
                    src={neg.productId?.images?.[0] ? `${backendUrl}${neg.productId.images[0]}` : 'https://via.placeholder.com/40'} 
                    alt="Product" 
                    className="w-10 h-10 rounded-xl object-cover bg-gray-100" 
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate">{neg.productId?.title || 'Product Details'}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Offered ₹{neg.offeredPrice} · Listed ₹{neg.productId?.actualPrice?.toLocaleString() || 'N/A'}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-widest ${
                      neg.status === 'accepted' ? 'bg-emerald-50 text-emerald-600' : 
                      neg.status === 'rejected' ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-600'
                    }`}>
                      {neg.status}
                    </span>
                    {neg.status === 'accepted' && (
                      <p className="text-[10px] font-bold text-emerald-500 mt-1">
                        Saved ₹{(neg.productId?.actualPrice - neg.offeredPrice)?.toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6">
                <p className="text-xs text-gray-400">No negotiation history yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* SECTION 8 — DANGER ZONE */}
        <div className="bg-white rounded-2xl p-5 mb-4 border border-red-100 shadow-sm">
          <div className="text-sm font-semibold text-red-500 mb-3 flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            Account
          </div>

          <div className="flex gap-3">
            <button 
              onClick={logout}
              className="flex-1 py-2.5 rounded-xl text-xs font-semibold border border-gray-200 text-gray-500 hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Logout
            </button>

            <button className="flex-1 py-2.5 rounded-xl text-xs font-semibold border border-red-200 text-red-500 hover:bg-red-50 flex items-center justify-center gap-2 transition-colors">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14H6L5 6"/>
                <path d="M10 11v6M14 11v6"/>
                <path d="M9 6V4h6v2"/>
              </svg>
              Delete Account
            </button>
          </div>
        </div>

        {/* Address Modal */}
        <AddressModal 
          isOpen={isAddressModalOpen} 
          onClose={() => setIsAddressModalOpen(false)} 
          onAddressAdded={refreshAddresses}
          initialData={editingAddress}
        />

      </div>
    </div>
  );
};

export default Profile;
