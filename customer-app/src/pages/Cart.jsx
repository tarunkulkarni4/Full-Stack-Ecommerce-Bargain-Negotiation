import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Plus, Minus, Tag, Zap, Lock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Cart = () => {
  const { cartItems, removeFromCart, cartSubtotal, cartCount } = useCart();
  const { token } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!token) {
      toast.error('Please login to proceed');
      navigate('/login');
      return;
    }
    if (cartItems.length > 0) {
      navigate(`/products/${cartItems[0].product._id}`);
      toast.success('Negotiate the price for your selection');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-white rounded-xl mx-4 my-8">
        <div className="text-8xl text-gray-100 mb-4">🛍️</div>
        <h2 className="text-lg font-bold text-gray-800 font-outfit">Your bag is empty</h2>
        <p className="text-sm text-gray-400 mt-1">Looks like you haven't added anything to your bag yet.</p>
        <Link 
          to="/products" 
          className="mt-6 px-8 py-3 bg-violet-600 text-white text-sm font-semibold rounded-xl hover:bg-violet-700 transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  // Savings Calculator
  const totalActualPrice = cartItems.reduce((acc, item) => acc + (item.product.actualPrice * item.quantity), 0);
  const totalSavings = totalActualPrice - cartSubtotal;

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
          
          {/* LEFT SIDE - Cart Items */}
          <div>
            {/* Header bar */}
            <div className="bg-white rounded-xl px-5 py-4 mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900 font-outfit">My Bag ({cartCount} items)</h2>
              <span className="text-xs text-gray-500 cursor-pointer">SELECT ALL</span>
            </div>

            {/* Cart Items List */}
            <div>
              {cartItems.map((item) => {
                const p = item.product;
                const currentPrice = p.actualPrice;

                return (
                  <div key={p._id} className="bg-white rounded-xl mb-2 p-4 flex gap-4">
                    {/* Item Image */}
                    <Link to={`/products/${p._id}`} className="flex-shrink-0">
                      <img 
                        src={p.images?.[0] ? `http://localhost:5000${p.images[0]}` : 'https://via.placeholder.com/300'} 
                        alt={p.title} 
                        className="w-28 h-36 rounded-lg object-cover object-top bg-gray-100"
                      />
                    </Link>

                    {/* Item details */}
                    <div className="flex-1 flex flex-col">
                      <Link to={`/products/${p._id}`}>
                         <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{p.sellerId?.name || p.category || 'Brand'}</h4>
                         <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{p.title}</p>
                      </Link>

                      {/* Size Row Static */}
                      <div className="flex items-center gap-2 mt-2">
                         <span className="text-xs text-gray-400">Size:</span>
                         <span className="text-xs border border-gray-300 px-2 py-0.5 rounded font-medium text-gray-700">M</span>
                      </div>

                      {/* Price Section */}
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-900">₹{currentPrice.toLocaleString()}</span>
                      </div>

                      {/* Quantity Selector */}
                      <div className="mt-3 flex items-center gap-0 w-fit">
                        <button className="w-8 h-8 border border-gray-300 rounded-l-lg text-gray-600 text-base flex items-center justify-center hover:bg-gray-50">
                          <Minus size={14} />
                        </button>
                        <div className="w-10 h-8 border-t border-b border-gray-300 text-xs font-semibold text-gray-800 text-center flex items-center justify-center bg-white cursor-default">
                          {item.quantity}
                        </div>
                        <button className="w-8 h-8 border border-gray-300 rounded-r-lg text-gray-600 text-base flex items-center justify-center hover:bg-gray-50">
                          <Plus size={14} />
                        </button>
                      </div>

                      {/* Bottom actions row */}
                      <div className="flex gap-4 mt-3 pt-3 border-t border-gray-50">
                         <button 
                           onClick={() => removeFromCart(p._id)}
                           className="text-xs text-gray-400 hover:text-red-500 transition-colors uppercase tracking-wide font-medium"
                         >
                           REMOVE
                         </button>
                         <span className="text-gray-200 text-xs">|</span>
                         <button 
                           onClick={() => navigate(`/products/${p._id}`)}
                           className="text-xs text-violet-600 hover:text-violet-700 uppercase tracking-wide font-medium"
                         >
                           NEGOTIATE
                         </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT SIDE - Order Summary (Sticky) */}
          <div className="sticky top-20">
             
            {/* Coupon Box */}
            <div className="bg-white rounded-xl p-4 mb-3 flex items-center gap-3 cursor-pointer hover:bg-gray-50 transition-colors border border-transparent hover:border-violet-100">
               <Tag className="text-violet-500 text-base" size={20} />
               <span className="text-sm font-medium text-gray-700">Apply Coupon</span>
               <ChevronRight className="ml-auto text-gray-400 text-sm" size={16} />
            </div>

            {/* Price Details Card */}
            <div className="bg-white rounded-xl p-5 shadow-sm">
               <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-4">Price Details ({cartCount} Items)</h3>
               
               <div className="space-y-3">
                 <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total MRP</span>
                    <span className="text-sm text-gray-800 font-medium">₹{totalActualPrice.toLocaleString()}</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Discount on MRP</span>
                    <span className="text-sm text-emerald-500 font-medium">-₹{totalSavings.toLocaleString()}</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Platform Fee</span>
                    <span className="text-sm text-gray-800 font-medium">₹20</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Shipping Fee</span>
                    <span className="text-sm text-emerald-500 font-medium">FREE</span>
                 </div>
               </div>

               <div className="border-t border-dashed border-gray-200 my-3"></div>

               <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-900">Total Amount</span>
                  <span className="text-sm font-bold text-gray-900 pb-1">₹{(cartSubtotal + 20).toLocaleString()}</span>
               </div>

               {totalSavings > 0 && (
                 <div className="bg-green-50 rounded-lg px-3 py-2 mt-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-emerald-600">You will save ₹{totalSavings.toLocaleString()} on this order</span>
                 </div>
               )}

               {/* Negotiation Highlight Box */}
               <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mt-4 relative overflow-hidden group">
                  <div className="flex items-center gap-2 relative z-10">
                     <Zap className="text-amber-500 text-base fill-current" size={16} />
                     <span className="text-sm font-bold text-amber-800">Negotiate & Save More!</span>
                  </div>
                  <p className="text-xs text-amber-600 mt-1 relative z-10">Use our AI engine to get a better price before placing order.</p>
                  
                  <button 
                    onClick={handleCheckout}
                    className="mt-3 w-full py-2.5 text-xs font-bold bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors uppercase tracking-wide relative z-10"
                  >
                    Negotiate Now
                  </button>
                  <Zap size={64} className="absolute -bottom-4 -right-2 text-amber-500 opacity-10 group-hover:scale-125 transition-transform origin-center" />
               </div>

               {/* Place Order Btn */}
               <button 
                 onClick={handleCheckout}
                 className="mt-4 w-full py-3.5 text-sm font-bold bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors uppercase tracking-wide shadow-lg shadow-violet-200"
               >
                 Place Order
               </button>

               {/* Security Note */}
               <div className="mt-3 flex items-center justify-center gap-1.5">
                  <Lock className="text-gray-400" size={12} />
                  <span className="text-[11px] text-gray-400 font-medium">100% Secure Payments</span>
               </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
