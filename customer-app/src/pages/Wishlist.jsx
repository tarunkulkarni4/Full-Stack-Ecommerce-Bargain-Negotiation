import React from 'react';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';

const Wishlist = () => {
  const { wishlist, loading } = useWishlist();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-outfit">
      
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-6 sticky top-0 z-10 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <Heart size={28} className="text-red-500 fill-current" />
          My Wishlist
          <span className="text-sm font-medium bg-red-50 text-red-600 px-3 py-1 rounded-full ml-2 border border-red-100">
            {wishlist.length} Items
          </span>
        </h1>
        <p className="text-sm text-gray-500 mt-1">Review your saved items and start negotiating anytime.</p>
      </div>

      <div className="flex-1 p-6 md:px-10 lg:px-20 mx-auto w-full max-w-7xl">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="bg-white rounded-lg aspect-[3/4] animate-pulse border border-gray-100"></div>
            ))}
          </div>
        ) : wishlist.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {wishlist.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-3xl border border-gray-100 shadow-sm">
            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-5 border-4 border-white shadow-lg">
              <Heart size={40} className="text-red-400 stroke-[1.5]" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 font-outfit">Your wishlist is empty</h3>
            <p className="text-gray-400 max-w-sm mt-2 text-sm">Saving items you like allows you to easily negotiate prices whenever you are ready.</p>
            <button 
              onClick={() => navigate('/products')}
              className="mt-8 px-8 py-3.5 bg-violet-600 text-white font-bold rounded-2xl hover:bg-violet-700 hover:shadow-lg transition-all border-none cursor-pointer uppercase tracking-wider text-xs"
            >
              Start Exploring
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

export default Wishlist;
