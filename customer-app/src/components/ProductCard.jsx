import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const ProductCard = ({ product }) => {
  const { _id, title, actualPrice, negotiablePrice, images, category } = product;
  const mainImage = images?.[0] ? `http://localhost:5000${images[0]}` : 'https://via.placeholder.com/300';
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { token } = useAuth();
  const navigate = useNavigate();

  const isWished = isInWishlist(_id);

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!token) return navigate('/login');
    toggleWishlist(_id);
  };

  const discountValue = actualPrice && negotiablePrice && actualPrice > negotiablePrice 
    ? Math.round(((actualPrice - negotiablePrice) / actualPrice) * 100) 
    : 0;

  return (
    <div className="w-full bg-white rounded-lg overflow-hidden cursor-pointer group hover:shadow-md transition-all duration-200 relative border border-gray-100 pb-1">
      <Link to={`/products/${_id}`} className="block relative">
        {/* Image container */}
        <div className="relative w-full aspect-[4/5] overflow-hidden bg-gray-50">
          <img 
            src={mainImage} 
            alt={title}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
          {/* Wishlist icon */}
          <button 
            onClick={handleWishlistClick}
            className={`absolute top-2 right-2 w-7 h-7 rounded-full shadow-sm flex items-center justify-center transition-colors border-none cursor-pointer z-10 ${isWished ? 'bg-red-50 text-red-500' : 'bg-white text-gray-300 hover:text-red-400'}`}
          >
            <Heart size={14} className={isWished ? 'fill-current stroke-current' : 'stroke-current text-gray-400'} />
          </button>
        </div>

        {/* Card body */}
        <div className="p-2">
          {/* Brand/title */}
          <h4 className="text-xs font-medium text-gray-800 line-clamp-1 leading-tight">{title}</h4>
          
          {/* Subtitle/category */}
          <p className="text-[11px] text-gray-400 line-clamp-1 mt-0.5">{category || 'Unisex'}</p>

          {/* Price row */}
          <div className="flex items-center gap-1.5 mt-1 mix-blend-multiply">
             <span className="text-xs font-bold text-gray-900">₹{(actualPrice || 0).toLocaleString()}</span>
          </div>

        </div>
      </Link>

      {/* Hover "ADD TO CART" bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm py-2 text-center text-[11px] font-bold text-violet-700 uppercase tracking-widest border-t border-gray-100 transform translate-y-full group-hover:translate-y-0 transition-transform duration-200">
        ADD TO CART
      </div>
    </div>
  );
};

export default ProductCard;
