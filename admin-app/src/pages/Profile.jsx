import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  Activity, 
  TrendingUp, 
  Users, 
  Package, 
  ShoppingCart, 
  IndianRupee, 
  ShieldCheck, 
  ShieldAlert, 
  Clock, 
  Lock, 
  Eye, 
  EyeOff, 
  ChevronRight, 
  ArrowRight,
  Handshake,
  AlertCircle
} from 'lucide-react';

const Profile = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [counts, setCounts] = useState({
      pending: 0,
      orders: 0,
      sellers: 0,
      negotiations: 0
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPwd, setShowPwd] = useState({ current: false, new: false, confirm: false });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, logsRes, pendingRes, ordersRes, sellersRes, negosRes] = await Promise.all([
        adminService.getPlatformStats(),
        adminService.getActivityLog(),
        adminService.getPendingProducts(),
        adminService.getAllOrders(),
        adminService.getAllSellers(),
        adminService.getPlatformStats() // Use existing for negotiation count if available or fetch separately
      ]);

      setStats(statsRes.stats);
      setActivities(logsRes.logs || []);
      setCounts({
          pending: (pendingRes.products || []).length,
          orders: (ordersRes.orders || []).length,
          sellers: (sellersRes.sellers || []).length,
          negotiations: statsRes.stats.totalOrders // Using orders as proxy if not explicit
      });

    } catch (error) {
      console.error('Failed to fetch admin data', error);
      toast.error('Could not load profile data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (passwordForm.newPassword.length < 8) {
      return toast.error('New password must be at least 8 characters');
    }

    try {
      await adminService.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      toast.success('Password updated successfully. Logging out...');
      setTimeout(() => {
        logout();
        navigate('/login');
      }, 2000);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Password update failed');
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    return date.toLocaleDateString();
  };

  if (loading && !stats) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12 font-outfit">
      
      {/* HEADER SECTION */}
      <div className="bg-[#1e293b] text-white px-8 pt-10 pb-20 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
         <div className="relative z-10 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold font-outfit">Admin Overview</h1>
              <p className="text-slate-400 text-sm mt-1">Platform-wide health and activity monitoring</p>
            </div>
            <div className="flex gap-3">
               <button onClick={fetchData} className="p-2.5 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-all">
                  <Clock size={20} />
               </button>
            </div>
         </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 -mt-10 relative z-20">
        
        {/* QUICK STATS - HEALTH DASHBOARD */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
           <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total GMV</p>
                 <IndianRupee size={16} className="text-emerald-500" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900">₹{stats.totalGMV.toLocaleString()}</h4>
              <p className="text-[10px] text-emerald-600 mt-1 font-bold">₹{stats.monthlyRevenue.toLocaleString()} this month</p>
           </div>

           <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Pending Ops</p>
                 <AlertCircle size={16} className="text-amber-500" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900">{stats.pendingApprovals}</h4>
              <button 
                onClick={() => navigate('/pending-products')}
                className="text-[10px] text-amber-600 mt-1 font-bold flex items-center gap-1 hover:underline cursor-pointer"
              >
                Needs action <ChevronRight size={10} />
              </button>
           </div>

           <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Growth</p>
                 <TrendingUp size={16} className="text-indigo-500" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900">{stats.totalSellers + stats.totalCustomers}</h4>
              <p className="text-[10px] text-indigo-600 mt-1 font-bold">Verified: {stats.totalSellers} sellers</p>
           </div>

           <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Nego. Rate</p>
                 <Handshake size={16} className="text-violet-500" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900">{stats.negotiationAcceptRate}%</h4>
              <div className="w-full h-1 bg-gray-100 rounded-full mt-2.5 overflow-hidden">
                 <div className="h-full bg-violet-500 rounded-full" style={{ width: `${stats.negotiationAcceptRate}%` }}></div>
              </div>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           
           {/* ACTIVITY LOGS */}
           <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
                 <div className="px-6 py-5 border-b border-gray-50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <Activity size={20} className="text-emerald-600" />
                       <h3 className="text-lg font-bold text-gray-900">Activity Log</h3>
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Recent 20</span>
                 </div>
                 <div className="divide-y divide-gray-50 overflow-y-auto max-h-[600px] no-scrollbar">
                    {activities.length > 0 ? activities.map((log, i) => (
                      <div key={log._id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                         <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                               log.action.includes('Approved') ? 'bg-emerald-50 text-emerald-600' :
                               log.action.includes('Rejected') ? 'bg-red-50 text-red-600' : 
                               log.action.includes('Verified') ? 'bg-blue-50 text-blue-600' :
                               'bg-gray-50 text-gray-600'
                            }`}>
                               {log.action.includes('Approved') ? <ShieldCheck size={16} /> :
                                log.action.includes('Rejected') ? <ShieldAlert size={16} /> :
                                log.action.includes('Verified') ? <Users size={16} /> : 
                                <Activity size={16} />}
                            </div>
                            <div>
                               <p className="text-xs font-bold text-gray-900">{log.action}: <span className="text-slate-400">{log.targetName}</span></p>
                               <p className="text-[10px] text-gray-400 font-mono mt-0.5">ID: {log.targetId ? log.targetId.slice(-6) : 'N/A'}</p>
                            </div>
                         </div>
                         <div className="text-right">
                            <span className="text-[10px] font-bold text-gray-400">{formatTimeAgo(log.createdAt)}</span>
                         </div>
                      </div>
                    )) : (
                      <div className="p-12 text-center">
                         <p className="text-sm text-gray-400">No activity logged yet.</p>
                      </div>
                    )}
                 </div>
              </div>
           </div>

           <div className="space-y-6">
              
              {/* QUICK ACTIONS */}
              <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
                 <h3 className="text-sm font-bold text-gray-900 mb-6 uppercase tracking-widest text-center">Quick Actions</h3>
                 <div className="grid grid-cols-1 gap-3">
                    <button 
                      onClick={() => navigate('/pending-products')}
                      className="group flex items-center justify-between p-4 bg-amber-50 rounded-2xl border border-amber-100 hover:bg-amber-100 transition-all text-left"
                    >
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white text-amber-600 flex items-center justify-center shadow-sm">
                             <Clock size={16} />
                          </div>
                          <div>
                             <p className="text-xs font-bold text-amber-800">Review Queue</p>
                             <p className="text-[10px] text-amber-600">{counts.pending} pending items</p>
                          </div>
                       </div>
                       <ChevronRight size={14} className="text-amber-400 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <button 
                      onClick={() => navigate('/orders')}
                      className="group flex items-center justify-between p-4 bg-emerald-50 rounded-2xl border border-emerald-100 hover:bg-emerald-100 transition-all text-left"
                    >
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white text-emerald-600 flex items-center justify-center shadow-sm">
                             <ShoppingCart size={16} />
                          </div>
                          <div>
                             <p className="text-xs font-bold text-emerald-800">Sales Records</p>
                             <p className="text-[10px] text-emerald-600">{counts.orders} total orders</p>
                          </div>
                       </div>
                       <ChevronRight size={14} className="text-emerald-400 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <button 
                      onClick={() => navigate('/sellers')}
                      className="group flex items-center justify-between p-4 bg-indigo-50 rounded-2xl border border-indigo-100 hover:bg-indigo-100 transition-all text-left"
                    >
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white text-indigo-600 flex items-center justify-center shadow-sm">
                             <Users size={16} />
                          </div>
                          <div>
                             <p className="text-xs font-bold text-indigo-800">Manage Sellers</p>
                             <p className="text-[10px] text-indigo-600">{counts.sellers} partners</p>
                          </div>
                       </div>
                       <ChevronRight size={14} className="text-indigo-400 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <button 
                      onClick={() => navigate('/negotiations')}
                      className="group flex items-center justify-between p-4 bg-violet-50 rounded-2xl border border-violet-100 hover:bg-violet-100 transition-all text-left"
                    >
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white text-violet-600 flex items-center justify-center shadow-sm">
                             <Handshake size={16} />
                          </div>
                          <div>
                             <p className="text-xs font-bold text-violet-800">Live Negotiations</p>
                             <p className="text-[10px] text-violet-600">Analyze bargaining rates</p>
                          </div>
                       </div>
                       <ChevronRight size={14} className="text-violet-400 group-hover:translate-x-1 transition-transform" />
                    </button>
                 </div>
              </div>

              {/* CHANGE PASSWORD */}
              <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2 mb-6">
                     <Lock size={18} className="text-gray-400" />
                     <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Update Security</h3>
                  </div>
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                     <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Current Password</label>
                        <div className="relative">
                           <input 
                             type={showPwd.current ? "text" : "password"}
                             className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                             value={passwordForm.currentPassword}
                             onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                             placeholder="••••••••"
                             required
                           />
                           <button type="button" onClick={() => setShowPwd({...showPwd, current: !showPwd.current})} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                              {showPwd.current ? <EyeOff size={14} /> : <Eye size={14} />}
                           </button>
                        </div>
                     </div>
                     <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">New Password</label>
                        <div className="relative">
                           <input 
                             type={showPwd.new ? "text" : "password"}
                             className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                             value={passwordForm.newPassword}
                             onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                             placeholder="Min 8 chars"
                             required
                           />
                           <button type="button" onClick={() => setShowPwd({...showPwd, new: !showPwd.new})} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                              {showPwd.new ? <EyeOff size={14} /> : <Eye size={14} />}
                           </button>
                        </div>
                     </div>
                     <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">Confirm Password</label>
                        <div className="relative">
                           <input 
                             type={showPwd.confirm ? "text" : "password"}
                             className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                             value={passwordForm.confirmPassword}
                             onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                             placeholder="Repeat new password"
                             required
                           />
                           <button type="button" onClick={() => setShowPwd({...showPwd, confirm: !showPwd.confirm})} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                              {showPwd.confirm ? <EyeOff size={14} /> : <Eye size={14} />}
                           </button>
                        </div>
                     </div>
                     <button 
                       type="submit"
                       className="w-full py-3 bg-gray-900 text-white rounded-xl text-xs font-bold shadow-lg shadow-gray-200 mt-2 flex items-center justify-center gap-2"
                     >
                        Update Credentials <ArrowRight size={14} />
                     </button>
                  </form>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
