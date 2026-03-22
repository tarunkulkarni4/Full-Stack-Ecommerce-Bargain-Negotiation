import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingCart, 
  Handshake, 
  Star, 
  ArrowLeft,
  Truck,
  RotateCcw,
  CheckCircle2,
  Heart,
  Timer
} from 'lucide-react';
import { productService, negotiationService } from '../services/portalServices';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import NegotiationModal from '../components/NegotiationModal';
import TimerBanner from '../components/TimerBanner';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [negoStatus, setNegoStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { addToCart } = useCart();
  const { token } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { product: prodData } = await productService.getProductById(id);
        setProduct(prodData);
        if (token) {
          try {
            const status = await negotiationService.getProductNegotiationStatus(id);
            setNegoStatus(status);
          } catch (err) {
            console.error('Failed to get negotiation status', err);
          }
        }
      } catch (error) {
        toast.error('Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, token]);

  const handleNegotiate = () => {
    if (!token) {
      toast.error('Please login to negotiate');
      return;
    }
    setIsModalOpen(true);
  };

  const handlePayNow = () => {
    navigate(`/checkout/${negoStatus.negotiationId}`);
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-violet-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!product) return null;

  const isAcceptedDeal = negoStatus && negoStatus.status === 'accepted' && new Date(negoStatus.expiresAt) > new Date();

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 font-outfit">
      
      {/* Back */}
      <Link to="/products" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-violet-600 transition-colors mb-4">
        <ArrowLeft size={16} />
        Back to products
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        
        {/* Left: Images */}
        <div>
          <div className="rounded-2xl overflow-hidden aspect-square border border-gray-100 bg-gray-50">
            <img 
              src={product.images?.[activeImage] ? `http://localhost:5000${product.images[activeImage]}` : 'https://via.placeholder.com/600'} 
              alt={product.title} 
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Thumbnails */}
          {product.images?.length > 1 && (
            <div className="flex gap-2 mt-3">
              {product.images.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    activeImage === idx ? 'border-violet-600 shadow-md transform scale-105' : 'border-gray-200 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={`http://localhost:5000${img}`} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details */}
        <div className="flex flex-col gap-3">
          {/* Category */}
          <span className="text-[10px] font-bold tracking-widest uppercase bg-violet-50 text-violet-600 px-3 py-1 rounded-full inline-block w-fit">
            {product.category}
          </span>
          
          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-900 mt-1">{product.title}</h1>
          
          {/* Rating */}
          <div className="flex items-center gap-1">
            {[1,2,3,4,5].map((i) => (
              <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
            ))}
            <span className="text-xs text-gray-400 ml-1 font-medium">4.9 (128 reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2 mt-3">
            {isAcceptedDeal ? (
              <>
                <span className="text-3xl font-black text-emerald-600">₹{negoStatus.bestAcceptedPrice.toLocaleString()}</span>
                <span className="text-lg text-gray-400 line-through font-semibold">₹{product.actualPrice.toLocaleString()}</span>
              </>
            ) : (
              <span className="text-3xl font-black text-gray-900">₹{product.actualPrice.toLocaleString()}</span>
            )}
          </div>

          {/* Value Props */}
          <div className="flex items-center gap-4 mt-1 text-xs text-gray-400 font-medium">
            <span className="flex items-center gap-1"><Truck size={14} /> Free Delivery</span>
            <span className="flex items-center gap-1"><RotateCcw size={14} /> Easy Returns</span>
            <span className="flex items-center gap-1"><CheckCircle2 size={14} /> Warranty</span>
          </div>

          {/* Accepted Deal Banner */}
          {isAcceptedDeal && (
             <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex justify-between items-center">
                   <div className="flex items-center gap-2">
                       <CheckCircle2 size={18} className="text-emerald-500" />
                       <span className="text-sm font-bold text-emerald-700">Deal Accepted!</span>
                   </div>
                   <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
                     <Timer size={14} />
                     <TimerBanner expiresAt={negoStatus.expiresAt} productId={product._id} mode="inline" />
                   </div>
                </div>
                <p className="text-xs text-emerald-600 pl-7 font-medium">
                  You successfully negotiated this product down to ₹{negoStatus.bestAcceptedPrice.toLocaleString()}. Complete your payment before the timer runs out!
                </p>
             </div>
          )}

          {/* Negotiable badge */}
          {!isAcceptedDeal && product.negotiablePrice < product.actualPrice && (
            <div className="flex flex-col gap-2 mt-4 bg-gray-50 border border-gray-100 rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full inline-block w-fit font-bold border border-emerald-100 flex items-center gap-1.5">
                     <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                     PRICE NEGOTIABLE
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-medium tracking-wide">
                     <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                     </span>
                     {Math.floor(Math.random() * 5) + 2} people bargaining
                  </div>
                </div>
            </div>
          )}

          {/* Description */}
          <div className="mt-4">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-2">Description</h3>
            <p className="text-sm text-gray-500 leading-relaxed font-medium">{product.description}</p>
          </div>

          {/* Buttons */}
          <div className="mt-auto pt-6 flex flex-col gap-3">
            {isAcceptedDeal ? (
              <button 
                onClick={handlePayNow}
                className="w-full h-12 text-sm font-bold uppercase tracking-widest bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors duration-200 shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
              >
                <ShoppingCart size={16} />
                Place Order Now
              </button>
            ) : (
              <>
                <button 
                  onClick={() => addToCart(product)}
                  className="w-full h-12 text-sm font-bold border border-gray-200 text-gray-700 bg-white rounded-xl hover:bg-gray-50 transition-colors duration-200 flex items-center justify-center gap-2 uppercase tracking-widest hover:border-violet-300"
                >
                  <ShoppingCart size={16} />
                  Add to Cart
                </button>
                <button 
                  onClick={handleNegotiate}
                  className="w-full h-12 text-sm font-bold bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors duration-200 shadow-lg shadow-violet-200 flex items-center justify-center gap-2 uppercase tracking-widest"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
                >
                  <Handshake size={16} />
                  Negotiate Price
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* REVIEWS SECTION */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 mt-10 border-t border-gray-100">
        <div className="flex items-center gap-2 mb-6">
          <Star size={24} className="text-yellow-400 fill-current" />
          <h2 className="text-xl font-bold text-gray-900 font-outfit">
            Customer Reviews ({product?.reviews?.length || 0})
          </h2>
          {product.averageRating > 0 && (
            <span className="ml-3 px-3 py-1 bg-yellow-50 text-yellow-700 font-bold text-sm rounded-full border border-yellow-200">
              Avg: {product.averageRating.toFixed(1)} / 5
            </span>
          )}
        </div>

        {/* Add Review Form */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-8">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-widest mb-3">Write a Review</h3>
          {token ? (
            <div className="flex flex-col gap-3">
              <select 
                id="reviewRating" 
                className="w-full sm:w-32 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:border-violet-500"
              >
                <option value="5">5 Stars - Excellent</option>
                <option value="4">4 Stars - Good</option>
                <option value="3">3 Stars - Average</option>
                <option value="2">2 Stars - Poor</option>
                <option value="1">1 Star - Terrible</option>
              </select>
              <textarea 
                id="reviewComment"
                rows="3" 
                placeholder="Share your thoughts about this product..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-violet-500 resize-none"
              ></textarea>
              <button 
                onClick={async () => {
                   const rating = document.getElementById('reviewRating').value;
                   const comment = document.getElementById('reviewComment').value;
                   if(!comment.trim()) return toast.error('Please write a comment');
                   try {
                     const updated = await productService.addReview(product._id, rating, comment);
                     setProduct(updated.product);
                     document.getElementById('reviewComment').value = '';
                     toast.success('Review added perfectly!');
                   } catch(e) {
                     toast.error(e.response?.data?.message || 'Failed to add review');
                   }
                }}
                className="bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 px-6 rounded-xl text-sm uppercase tracking-widest w-max transition-colors"
              >
                Submit Review
              </button>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Please <Link to="/login" className="text-violet-600 font-bold hover:underline">login</Link> to write a review.</p>
          )}
        </div>

        {/* Review List */}
        <div className="space-y-4">
          {product?.reviews?.length > 0 ? (
            product.reviews.slice().reverse().map((review, i) => (
              <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-violet-100 text-violet-700 font-bold rounded-full flex items-center justify-center text-xs">
                      {review.userName?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-800">{review.userName || 'Anonymous'}</h4>
                      <p className="text-[10px] text-gray-400">{new Date(review.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} size={14} className={star <= review.rating ? 'text-yellow-400 fill-current' : 'text-gray-200 fill-current'} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-2">{review.comment}</p>
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-gray-400 text-sm bg-gray-50 rounded-2xl border border-dashed border-gray-200">
              No reviews yet. Be the first to review!
            </div>
          )}
        </div>
      </div>

      <NegotiationModal 
        product={product} 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
};

export default ProductDetail;
