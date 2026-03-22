import React, { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';
import { Package } from 'lucide-react';
import toast from 'react-hot-toast';

const PendingProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPending = async () => {
      try {
        const data = await adminService.getPendingProducts();
        setProducts(data.products || []);
      } catch (error) {
        console.error('Error fetching pending products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPending();
  }, []);

  const handleAction = async (id, action) => {
    try {
      if (action === 'approve') {
        await adminService.approveProduct(id);
        toast.success('Product approved and live');
      } else {
        await adminService.rejectProduct(id);
        toast.error('Product rejected');
      }
      setProducts(prev => prev.filter(p => p._id !== id));
    } catch (error) {
      toast.error('Action failed');
    }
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
      <div className="flex justify-between items-center mb-6">
         <h1 className="text-xl font-bold text-gray-900 font-outfit">Verification Queue</h1>
         <span className="bg-amber-50 text-amber-600 text-xs font-semibold px-3 py-1 rounded-full border border-amber-200">
           {products.length} awaiting approval
         </span>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {products.map((product) => (
            <div key={product._id} className="bg-white rounded-xl border border-gray-100 p-4 mb-3 flex gap-4 items-start">
              <img 
                src={product.images?.[0] ? `http://localhost:5000${product.images[0]}` : 'https://via.placeholder.com/150'} 
                alt="" 
                className="w-24 h-24 rounded-xl object-cover bg-gray-100 flex-shrink-0"
              />

              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h3 className="text-base font-semibold text-gray-800 font-outfit truncate pr-2">{product.title}</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-50 text-violet-600 font-medium whitespace-nowrap">
                    {product.category}
                  </span>
                </div>

                <div className="mt-2 bg-gray-50 rounded-lg p-2.5 border border-gray-100 flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Seller Info</span>
                  <p className="text-xs font-semibold text-gray-800 flex items-center gap-1.5">
                    {product.sellerId?.name} 
                    <span className="text-[10px] text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded font-mono">{product.sellerId?.uniqueLoginId}</span>
                  </p>
                  <p className="text-[11px] text-gray-500 select-all">{product.sellerId?.email}</p>
                  {product.sellerId?.phone && <p className="text-[11px] text-gray-500 select-all">{product.sellerId?.phone}</p>}
                  <p className="text-[10px] text-gray-400 mt-1">Listed: {new Date(product.createdAt).toLocaleDateString()}</p>
                </div>

                <div className="flex gap-4 mt-3">
                  <div>
                     <span className="text-[10px] text-gray-400 block">Actual</span>

                     <span className="text-sm font-bold text-gray-900">₹{product.actualPrice.toLocaleString()}</span>
                  </div>
                  <div>
                     <span className="text-[10px] text-gray-400 block">Negotiable</span>
                     <span className="text-sm font-bold text-emerald-600">₹{product.negotiablePrice.toLocaleString()}</span>
                  </div>
                </div>

                <p className="text-xs text-gray-500 mt-2 line-clamp-2">{product.description}</p>

                <div className="flex gap-2 mt-3">
                  <button 
                    onClick={() => handleAction(product._id, 'approve')}
                    className="flex-1 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    Approve
                  </button>
                  <button 
                    onClick={() => handleAction(product._id, 'reject')}
                    className="flex-1 py-1.5 text-xs font-semibold bg-white text-red-500 border border-red-200 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center">
           <div className="text-4xl text-gray-200 mb-3 flex justify-center"><Package /></div>
           <p className="text-sm font-medium text-gray-400">Queue Depleted</p>
           <p className="text-xs text-gray-300 mt-1">
             All caught up! No products.
           </p>
        </div>
      )}
    </div>
  );
};

export default PendingProducts;
