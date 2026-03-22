import React, { useState, useEffect } from 'react';
import { Trash2, Calendar, FileText, Search } from 'lucide-react';
import { adminService } from '../services/adminService';
import toast from 'react-hot-toast';

const DeletedProducts = () => {
  const [deletedProducts, setDeletedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchDeleted = async () => {
      try {
        const data = await adminService.getDeletedProducts();
        setDeletedProducts(data.deletedProducts || []);
      } catch (error) {
        toast.error('Failed to load deleted products');
      } finally {
        setLoading(false);
      }
    };
    fetchDeleted();
  }, []);

  const filtered = deletedProducts.filter(dp => 
    dp.title.toLowerCase().includes(search.toLowerCase()) ||
    dp.sellerId?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 font-outfit max-w-6xl mx-auto min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
             <Trash2 className="text-rose-500" />
             Archived Logs
          </h1>
          <p className="text-sm text-slate-500 mt-1">Records of products removed from the platform</p>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search logs..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-50 w-full md:w-64 transition-all"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 rounded-full border-4 border-rose-100 border-t-rose-500 animate-spin"></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
           <Trash2 size={48} className="mx-auto text-slate-200 mb-4" />
           <h3 className="text-lg font-bold text-slate-700">No logs found</h3>
           <p className="text-sm text-slate-400">The archive is empty.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(item => (
            <div key={item._id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row gap-6">
                
                <img 
                  src={item.images?.[0] ? `http://localhost:5000${item.images[0]}` : 'https://via.placeholder.com/150'} 
                  alt={item.title} 
                  className="w-24 h-24 rounded-bl-3xl rounded-tr-3xl object-cover bg-slate-50 border border-slate-100 shrink-0"
                />

                <div className="flex-1 min-w-0 flex flex-col gap-3">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-slate-800 text-lg leading-tight">{item.title}</h4>
                      <p className="text-xs font-semibold text-rose-500 uppercase tracking-widest mt-1">MRP ₹{item.actualPrice.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded-lg w-fit shrink-0">
                      <Calendar size={12} className="text-slate-400" />
                      Archived: {new Date(item.deletedAt).toLocaleString()}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-2">
                    <div className="bg-rose-50/50 rounded-xl p-3 border border-rose-100/50">
                      <p className="text-[10px] text-rose-400 font-bold uppercase tracking-widest mb-1 flex items-center gap-1.5">
                         <Trash2 size={10} /> Enforcement Reason
                      </p>
                      <p className="text-xs text-rose-900 font-medium whitespace-pre-wrap">{item.deleteReason}</p>
                    </div>
                    
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col gap-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Seller Liability</p>
                      <p className="text-xs font-semibold text-slate-700">{item.sellerId?.name} <span className="text-[10px] text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded font-mono ml-1">{item.sellerId?.uniqueLoginId}</span></p>
                      <p className="text-[11px] text-slate-500">{item.sellerId?.email} • {item.sellerId?.phone}</p>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1 flex items-center gap-1.5">
                       <FileText size={10} /> Original Description
                    </p>
                    <p className="text-[11px] text-slate-500 line-clamp-2 md:line-clamp-none">{item.description}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DeletedProducts;
