import React, { useState, useEffect } from 'react';
import { productService } from '../services/productService';
import { Package, Plus, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import NegotiationSettingsModal from '../components/NegotiationSettingsModal';

const ProductRow = ({ product, onOpenSettings }) => {
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await productService.getProductAnalytics(product._id);
        setStats(data);
      } catch (err) {
        console.error('Failed to load stats for', product._id);
      } finally {
        setLoadingStats(false);
      }
    };
    fetchStats();
  }, [product._id]);

  const getStatusBadge = (isApproved) => {
    const base = 'text-[10px] font-semibold px-2.5 py-0.5 rounded-full';
    return isApproved 
      ? <span className={`${base} bg-emerald-50 text-emerald-600`}>Approved</span>
      : <span className={`${base} bg-amber-50 text-amber-600`}>Pending</span>;
  };

  return (
    <tr className="hover:bg-gray-50/50 transition-colors">
      <td className="px-5 py-3.5 border-b border-gray-50">
        <div className="flex items-center gap-3">
          <img 
            src={product.images?.[0] ? `http://localhost:5000${product.images[0]}` : 'https://via.placeholder.com/100'} 
            alt={product.title}
            className="w-12 h-12 rounded-lg object-cover bg-gray-100"
          />
          <span className="text-sm font-medium text-gray-800 line-clamp-1">{product.title}</span>
        </div>
      </td>
      <td className="px-5 py-3.5 text-xs text-gray-400 border-b border-gray-50">{product.category}</td>
      <td className="px-5 py-3.5 text-sm font-semibold text-gray-900 border-b border-gray-50">₹{product.actualPrice.toLocaleString()}</td>
      <td className="px-5 py-3.5 border-b border-gray-50">{getStatusBadge(product.isApproved)}</td>
      
      {/* Stats Columns */}
      <td className="px-5 py-3.5 border-b border-gray-50">
        {loadingStats ? (
          <div className="h-4 w-12 bg-gray-100 rounded animate-pulse"></div>
        ) : (
          <span className="text-sm font-semibold text-gray-800">{stats?.negotiationsToday || 0}</span>
        )}
      </td>
      <td className="px-5 py-3.5 border-b border-gray-50">
        {loadingStats ? (
          <div className="h-4 w-12 bg-gray-100 rounded animate-pulse"></div>
        ) : (
           <span className="text-sm font-semibold text-gray-800">{stats?.totalNegotiations || 0}</span>
        )}
      </td>
      <td className="px-5 py-3.5 border-b border-gray-50">
        {loadingStats ? (
          <div className="h-4 w-12 bg-gray-100 rounded animate-pulse"></div>
        ) : (
          <span className={`text-sm font-bold ${stats?.acceptRate > 0 ? 'text-emerald-600' : 'text-gray-400'}`}>
            {stats?.acceptRate || 0}%
          </span>
        )}
      </td>
      <td className="px-5 py-3.5 border-b border-gray-50 text-right">
        <button 
          onClick={() => onOpenSettings(product)}
          className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
          title="Negotiation Settings"
        >
          <Settings size={16} />
        </button>
      </td>
    </tr>
  );
};

const MyProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const fetchProducts = async () => {
    try {
      const data = await productService.getMyProducts();
      setProducts(data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openSettings = (product) => {
    setSelectedProduct(product);
    setIsSettingsOpen(true);
  };

  const handleSettingsClosed = () => {
    setIsSettingsOpen(false);
    setSelectedProduct(null);
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 bg-gray-50 min-h-full font-outfit">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold text-gray-900 font-outfit">My Products</h1>
          <span className="text-xs bg-indigo-50 text-indigo-600 font-semibold px-3 py-1 rounded-full">
            {products.length} items
          </span>
        </div>

        {products.length > 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Product</th>
                    <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Category</th>
                    <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">MRP</th>
                    <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-left">Status</th>
                    <th className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider px-5 py-3 text-left">Nego Today</th>
                    <th className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider px-5 py-3 text-left">Total Nego</th>
                    <th className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider px-5 py-3 text-left">Accept Rate</th>
                    <th className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <ProductRow 
                      key={product._id} 
                      product={product} 
                      onOpenSettings={openSettings} 
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="py-16 text-center">
            <div className="text-4xl text-gray-200 mb-3">📦</div>
            <p className="text-sm text-gray-400 mb-4">No products listed yet</p>
            <Link to="/add-product" className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
              <Plus size={14} />
              Add First Product
            </Link>
          </div>
        )}
      </div>

      <NegotiationSettingsModal 
        isOpen={isSettingsOpen} 
        onClose={handleSettingsClosed} 
        product={selectedProduct}
        onSaved={fetchProducts}
      />
    </>
  );
};

export default MyProducts;
