import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { negotiationService, orderService } from '../services/portalServices';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { negotiationId } = useParams();
  const [negotiation, setNegotiation] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [placing, setPlacing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchNegotiation = async () => {
      try {
        const data = await negotiationService.getNegotiationStatus(negotiationId);
        if (data.negotiation.status !== 'accepted' || data.isExpired) {
          toast.error('Deal is expired or invalid');
          navigate('/products');
          return;
        }
        setNegotiation(data.negotiation);
        
        // Init timer value
        const remaining = new Date(data.negotiation.expiresAt).getTime() - Date.now();
        setTimeLeft(Math.max(0, remaining));
      } catch (error) {
        toast.error('Registry inaccessible');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchNegotiation();
  }, [negotiationId, navigate]);

  useEffect(() => {
    if (!negotiation?.expiresAt || isSuccess) return;
    const interval = setInterval(() => {
      const remaining = new Date(negotiation.expiresAt).getTime() - Date.now();
      if (remaining <= 0) {
         clearInterval(interval);
         toast.error('Timer expired. Deal cancelled.');
         navigate('/products');
      } else {
         setTimeLeft(remaining);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [negotiation, navigate, isSuccess]);

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      const res = await orderService.placeOrder(negotiationId, paymentMethod);
      
      if (res.url) {
        window.location.href = res.url; // Redirect to Stripe
        return;
      }

      setOrderId(res.order?._id || 'ORD-' + Math.floor(Math.random()*1000000));
      
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#7c3aed', '#f59e0b', '#10b981']
      });

      setIsSuccess(true);
      toast.success('Order placed successfully.');
    } catch (error) {
      toast.error('Fulfillment flow failed');
      setPlacing(false);
    }
  };

  if (loading || placing && !isSuccess) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center gap-4 p-4 font-outfit">
        <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-violet-600 animate-spin"></div>
        <div className="text-sm text-gray-400 font-medium">{placing ? 'Processing order...' : 'Loading your deal...'}</div>
      </div>
    );
  }

  if (!negotiation && !isSuccess) return null;

  const product = negotiation?.productId || {};
  const actualPrice = product.actualPrice || 0;
  const offeredPrice = negotiation?.offeredPrice || 0;
  const isDiscounted = actualPrice > offeredPrice;
  const discountVal = isDiscounted ? Math.round(((actualPrice - offeredPrice) / actualPrice) * 100) : 0;
  const savings = isDiscounted ? actualPrice - offeredPrice : 0;

  const minutes = Math.floor(timeLeft / 60000);
  const seconds = Math.floor((timeLeft % 60000) / 1000).toString().padStart(2, '0');

  return (
    <>
      <style>{`
        @keyframes bounceIn {
          0% { transform: scale(0) rotate(-10deg); }
          60% { transform: scale(1.2) rotate(3deg); }
          80% { transform: scale(0.9) rotate(0deg); }
          100% { transform: scale(1) rotate(0deg); }
        }
        .animate-bounceIn { animation: bounceIn 0.6s ease forwards; }
      `}</style>
      
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-outfit">
        
        {!isSuccess ? (
          // STATE 2: CHECKOUT FORM
          <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-xl relative animate-in fade-in duration-500">
            
            {/* TOP HEADER */}
            <div className="px-6 py-5 relative" style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
              
              <button onClick={() => navigate(-1)} className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center border-none cursor-pointer mb-4 hover:bg-white/30 transition-colors">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 5l-7 7 7 7"/>
                </svg>
              </button>
              
              <div className="absolute top-5 right-6 flex items-center gap-1.5 bg-black/20 px-2.5 py-1.5 rounded-lg text-white font-mono text-xs font-bold shadow-inner">
                 <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                 {minutes}:{seconds}
              </div>

              <div className="text-[10px] text-white/60 uppercase tracking-widest">
                Almost there
              </div>
              <h1 className="text-xl font-bold text-white font-outfit mt-1">
                Complete your order
              </h1>
            </div>

            {/* PRODUCT SUMMARY STRIP */}
            <div className="flex items-center gap-3 px-5 py-4 bg-gray-50 border-b border-gray-100">
              <img 
                src={product.images?.[0] ? `http://localhost:5000${product.images[0]}` : 'https://via.placeholder.com/100'} 
                alt={product.title} 
                className="w-14 h-14 rounded-2xl object-cover object-top bg-gray-200"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-gray-800 line-clamp-1">{product.title}</h4>
                <p className="text-xs text-gray-400 mt-0.5">{product.category || 'Product'}</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5 text-right flex-shrink-0 shadow-sm">
                <span className="text-[9px] text-emerald-600 uppercase tracking-wide block">Your price</span>
                <span className="text-base font-bold text-emerald-600 font-outfit">₹{offeredPrice.toLocaleString()}</span>
              </div>
            </div>

            {/* SAVINGS ROW */}
            {isDiscounted && (
              <div className="mx-5 mt-4 bg-emerald-50 rounded-2xl px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700">
                    You saved ₹{savings.toLocaleString()} on this order
                  </span>
                </div>
                <div className="text-xs font-bold text-emerald-600">
                  ({discountVal}% off)
                </div>
              </div>
            )}

            {/* PRICE BREAKDOWN */}
            <div className="mx-5 mt-5">
              <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
                Price details
              </div>
              <div className="flex justify-between py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">MRP</span>
                <span className="text-sm text-gray-400 line-through">₹{actualPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">Negotiated price</span>
                <span className="text-sm font-semibold text-emerald-600">₹{offeredPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">Discount</span>
                <span className="text-sm text-emerald-500">- ₹{savings.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">Delivery</span>
                <span className="text-sm font-semibold text-emerald-500">FREE</span>
              </div>
              
              <div className="border-t border-dashed border-gray-200 mt-2 pt-3 flex justify-between items-center">
                <span className="text-sm font-bold text-gray-900">Total Payable</span>
                <span className="text-lg font-bold text-gray-900 font-outfit">₹{offeredPrice.toLocaleString()}</span>
              </div>
            </div>

            {/* PAYMENT METHOD SECTION */}
            <div className="mx-5 mt-5">
              <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
                Select payment method
              </div>
              
              <div className="flex flex-col gap-2">
                {/* CARD 1 - COD */}
                <div 
                  onClick={() => setPaymentMethod('COD')}
                  className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-150 ${paymentMethod === 'COD' ? 'border-violet-500 bg-violet-50' : 'border-gray-200 bg-white hover:border-violet-200'}`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center flex-shrink-0">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="1" y="3" width="15" height="13" rx="2"/>
                      <path d="M16 8h4l3 4v4h-7V8z"/>
                      <circle cx="5.5" cy="18.5" r="2.5"/>
                      <circle cx="18.5" cy="18.5" r="2.5"/>
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-gray-800">Cash on Delivery</h4>
                    <p className="text-xs text-gray-400 mt-0.5">Pay when you receive</p>
                  </div>
                  {paymentMethod === 'COD' && (
                    <div className="w-5 h-5 rounded-full bg-violet-600 flex items-center justify-center animate-in zoom-in slide-in-from-right-2">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    </div>
                  )}
                </div>

                {/* CARD 2 - Online */}
                <div 
                  onClick={() => setPaymentMethod('Online')}
                  className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-150 flex-col sm:flex-row items-start sm:items-center ${paymentMethod === 'Online' ? 'border-violet-500 bg-violet-50' : 'border-gray-200 bg-white hover:border-violet-200'}`}
                >
                  <div className="flex items-center gap-4 w-full">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="1" y="4" width="22" height="16" rx="3"/>
                        <line x1="1" y1="10" x2="23" y2="10"/>
                        <line x1="6" y1="15" x2="10" y2="15" strokeWidth="2.5" strokeLinecap="round"/>
                        <line x1="13" y1="15" x2="16" y2="15" strokeWidth="2.5" strokeLinecap="round"/>
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-gray-800">Online Payment</h4>
                      <p className="text-xs text-gray-400 mt-0.5">UPI · Cards · Netbanking</p>
                      
                      {paymentMethod === 'Online' && (
                        <div className="flex items-center gap-2 mt-2 flex-wrap animate-in slide-in-from-top-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-green-100 text-green-700 border border-green-200">UPI</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700 border border-blue-200">VISA</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-700 border border-red-200">Mastercard</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-100 text-orange-700 border border-orange-200">RuPay</span>
                        </div>
                      )}
                    </div>
                    {paymentMethod === 'Online' && (
                      <div className="w-5 h-5 rounded-full bg-violet-600 flex items-center justify-center self-start sm:self-center animate-in zoom-in">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* SECURE BADGES */}
            <div className="mx-5 mt-4 flex items-center gap-2 flex-wrap mb-4">
              <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <span className="text-[10px] text-gray-500 font-medium">SSL Secure</span>
              </div>
              <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                <span className="text-[10px] text-gray-500 font-medium">100% Safe</span>
              </div>
              <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="1 4 1 10 7 10"/>
                  <path d="M3.51 15a9 9 0 1 0 .49-4.95"/>
                </svg>
                <span className="text-[10px] text-gray-500 font-medium">Easy Returns</span>
              </div>
            </div>

            {/* BUTTON */}
            <div className="px-5 mt-5 pb-6">
              <button 
                onClick={handlePlaceOrder}
                className="w-full py-4 rounded-2xl border-none cursor-pointer font-bold text-sm text-white uppercase tracking-widest hover:opacity-90 transition-opacity relative overflow-hidden shadow-lg shadow-violet-200/50"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
              >
                Place Order →
              </button>
            </div>
          </div>
        ) : (
          // STATE 3: SUCCESS
          <div className="bg-white w-full max-w-sm rounded-3xl overflow-hidden text-center shadow-2xl animate-in zoom-in-95 duration-500">
            {/* Top green area */}
            <div className="h-40 flex items-center justify-center relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
              <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center animate-bounceIn border-4 border-emerald-300/30">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
            </div>

            {/* Body */}
            <div className="px-6 py-6">
              <h2 className="text-2xl font-bold text-gray-900 font-outfit mt-2">Order Placed!</h2>
              <p className="text-sm text-gray-400 mt-1">Your order has been confirmed</p>

              {/* Order ID box */}
              <div className="mt-5 bg-gray-50 rounded-2xl px-4 py-3 flex items-center justify-between shadow-sm border border-gray-100">
                <div className="flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                  </svg>
                  <span className="text-xs text-gray-400">Order ID</span>
                </div>
                <div className="text-xs font-bold font-mono text-gray-700 uppercase">
                  #{orderId?.slice(-6) || Math.random().toString(36).substr(2, 6)}
                </div>
              </div>

              {/* Delivery box */}
              <div className="mt-3 bg-blue-50 rounded-2xl px-4 py-3 flex items-center gap-3">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="3" width="15" height="13" rx="2"/>
                  <path d="M16 8h4l3 4v4h-7V8z"/>
                  <circle cx="5.5" cy="18.5" r="2.5"/>
                  <circle cx="18.5" cy="18.5" r="2.5"/>
                </svg>
                <div className="text-left">
                  <div className="text-xs font-semibold text-blue-800">Estimated delivery: 3-5 days</div>
                  <div className="text-[11px] text-blue-500 mt-0.5">We'll notify you with updates</div>
                </div>
              </div>

              {/* Payment row */}
              <div className="mt-3 flex justify-center">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-50 border border-gray-200 rounded-full shadow-sm">
                  {paymentMethod === 'COD' ? (
                     <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="1" y="3" width="15" height="13" rx="2"/>
                        <path d="M16 8h4l3 4v4h-7V8z"/>
                        <circle cx="5.5" cy="18.5" r="2.5"/>
                        <circle cx="18.5" cy="18.5" r="2.5"/>
                     </svg>
                  ) : (
                     <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="1" y="4" width="22" height="16" rx="3"/>
                        <line x1="1" y1="10" x2="23" y2="10"/>
                        <line x1="6" y1="15" x2="10" y2="15" strokeWidth="2.5" strokeLinecap="round"/>
                        <line x1="13" y1="15" x2="16" y2="15" strokeWidth="2.5" strokeLinecap="round"/>
                     </svg>
                  )}
                  <span className="text-xs font-medium text-gray-600">{paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online Payment'}</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-6 flex flex-col gap-3 pb-2">
                <button 
                  onClick={() => navigate('/orders')} 
                  className="w-full py-4 rounded-2xl font-bold text-sm bg-violet-600 text-white border-none cursor-pointer uppercase tracking-widest hover:bg-violet-700 flex items-center justify-center gap-2 transition-colors shadow-lg shadow-violet-200"
                >
                  Track Order
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </button>
                <button 
                  onClick={() => navigate('/products')} 
                  className="w-full py-3 rounded-2xl font-medium text-sm bg-transparent border border-gray-200 text-gray-500 cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Checkout;
