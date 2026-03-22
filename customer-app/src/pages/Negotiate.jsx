import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Timer, Clock, Hourglass, Lock, ShieldAlert, Zap, AlertTriangle, TrendingUp } from 'lucide-react';
import { negotiationService, productService } from '../services/portalServices';
import TimerBanner from '../components/TimerBanner';
import toast from 'react-hot-toast';

const TypingText = () => {
  const [index, setIndex] = useState(0);
  const messages = [
    "Seller is considering...",
    "Comparing inventory price...",
    "Calculating final deal...",
    "Seller is typing..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return <span>{messages[index]}</span>;
};

// Live countdown hook
const useCountdown = (targetDate) => {
  const [timeLeft, setTimeLeft] = useState('');
  useEffect(() => {
    if (!targetDate) return;
    const tick = () => {
      const now = new Date();
      const target = new Date(targetDate);
      const diff = target - now;
      if (diff <= 0) { setTimeLeft('Now'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${h > 0 ? h + 'h ' : ''}${m}m ${s}s`);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);
  return timeLeft;
};

// Attempt dots component
const AttemptDots = ({ totalAttempts, max = 3 }) => {
  return (
    <div className="flex items-center justify-center gap-2 mt-3">
      {Array.from({ length: max }).map((_, i) => (
        <div
          key={i}
          className={`w-2.5 h-2.5 rounded-full transition-all ${
            i < totalAttempts
              ? 'bg-red-400'
              : i === totalAttempts
              ? 'bg-amber-400 animate-pulse'
              : 'bg-gray-200'
          }`}
        />
      ))}
      <span className="text-xs text-gray-400 ml-2">
        Attempt {Math.min(totalAttempts + 1, max)} of {max}
      </span>
    </div>
  );
};

const Negotiate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const [offeredPrice, setOfferedPrice] = useState('');
  const [status, setStatus] = useState('idle'); // idle, processing, accepted, rejected, gate
  const [result, setResult] = useState(null);

  // Engine v2 states
  const [negoStatus, setNegoStatus] = useState(null);
  const [activeDeals, setActiveDeals] = useState(null);
  const [gateType, setGateType] = useState(null); // WINDOW_CLOSED, COOLDOWN, BLOCKED, DAILY_CAP, CONCURRENT

  // Countdown hooks for gate screens
  const cooldownCountdown = useCountdown(negoStatus?.cooldownEndsAt);

  const fetchEngineState = useCallback(async (productId) => {
    try {
      const [statusRes, activeRes] = await Promise.all([
        negotiationService.getProductNegotiationStatus(productId),
        negotiationService.getActiveNegotiations()
      ]);
      setNegoStatus(statusRes);
      setActiveDeals(activeRes);

      // Determine gate
      if (activeRes.activeCount >= 2) {
        setGateType('CONCURRENT');
        setStatus('gate');
      } else if (statusRes.isBlocked) {
        setGateType('BLOCKED');
        setStatus('gate');
      } else if (statusRes.cooldownEndsAt && new Date(statusRes.cooldownEndsAt) > new Date()) {
        setGateType('COOLDOWN');
        setStatus('gate');
      } else {
        setGateType(null);
        setStatus('idle');
      }
    } catch (err) {
      // If 401/403 or not logged in, still allow idle
      console.error('Engine status fetch failed:', err);
      setStatus('idle');
    }
  }, []);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await productService.getProductById(id);
        setProduct(data.product);
        await fetchEngineState(id);
      } catch (error) {
        toast.error('Product not found');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id, navigate, fetchEngineState]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!offeredPrice || Number(offeredPrice) <= 0) {
      return toast.error('Enter a valid price');
    }
    // Price memory enforcement
    if (negoStatus?.bestAcceptedPrice && Number(offeredPrice) < negoStatus.bestAcceptedPrice) {
      return toast.error(`Cannot offer below your best price ₹${negoStatus.bestAcceptedPrice}`);
    }

    setStatus('processing');
    
    setTimeout(async () => {
      try {
        const data = await negotiationService.startNegotiation(product._id, Number(offeredPrice));
        
        // Handle engine v2 gate responses
        if (data.allowed === false) {
          if (data.reason === 'WINDOW_CLOSED') {
            setGateType('WINDOW_CLOSED');
            setNegoStatus(prev => ({ ...prev, ...data }));
            setStatus('gate');
            return;
          }
          if (data.reason === 'DAILY_CAP_REACHED') {
            setGateType('DAILY_CAP');
            setNegoStatus(prev => ({ ...prev, ...data }));
            setStatus('gate');
            return;
          }
          if (data.reason === 'COOLDOWN_ACTIVE') {
            setGateType('COOLDOWN');
            setNegoStatus(prev => ({ ...prev, cooldownEndsAt: data.cooldownEndsAt }));
            setStatus('gate');
            return;
          }
          if (data.reason === 'CONCURRENT_LIMIT') {
            setGateType('CONCURRENT');
            setStatus('gate');
            return;
          }
          if (data.reason === 'MAX_ATTEMPTS_REACHED' || data.reason === 'PERMANENTLY_BLOCKED') {
            setGateType('BLOCKED');
            setNegoStatus(prev => ({ ...prev, isBlocked: true }));
            setStatus('gate');
            return;
          }
          // Generic gate
          toast.error(data.message || 'Negotiation not allowed');
          setStatus('idle');
          return;
        }

        // Normal result flow
        setResult(data);
        setNegoStatus(prev => ({
          ...prev,
          totalAttempts: data.attemptNumber || (prev?.totalAttempts || 0) + 1,
          attemptsRemaining: data.attemptsRemaining,
          cooldownEndsAt: data.cooldownEndsAt,
        }));

        if (data.accepted) {
          setStatus('accepted');
        } else {
          setStatus('rejected');
        }
      } catch (error) {
        if (error.response?.status === 400) {
           toast.error(error.response.data.message);
        } else {
           toast.error('Negotiation failed. Try again.');
        }
        setStatus('idle');
      }
    }, 4000);
  };

  const handleAcceptCounterOffer = async () => {
    setStatus('processing');
    try {
      const data = await negotiationService.acceptCounterOffer(result._id || result.negotiationId);
      setResult(prev => ({ ...prev, ...data }));
      setStatus('accepted');
      toast.success('Deal accepted!');
    } catch (error) {
      toast.error('Failed to accept offer');
      setStatus('counter-offer');
    }
  };

  const handlePayNow = () => {
    const negoId = result?.negotiationId || result?.negotiation?._id || result?._id;
    navigate(`/checkout/${negoId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center font-outfit">
        <div className="w-10 h-10 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) return null;

  const actualPrice = product.actualPrice || 0;
  const priceInput = Number(offeredPrice) || 0;
  const discountVal = actualPrice > priceInput ? Math.round(((actualPrice - priceInput) / actualPrice) * 100) : 0;
  const savings = actualPrice > priceInput ? actualPrice - priceInput : 0;

  const totalAttempts = negoStatus?.totalAttempts || 0;
  const attemptsRemaining = negoStatus?.attemptsRemaining ?? (3 - totalAttempts);

  return (
    <>
      <style>{`
        @keyframes bounceIn {
          0% { transform: scale(0); }
          60% { transform: scale(1.2); }
          80% { transform: scale(0.9); }
          100% { transform: scale(1); }
        }
        .animate-bounceIn { animation: bounceIn 0.5s ease forwards; }
        .negotiate-btn-shine { position: relative; overflow: hidden; }
        .negotiate-btn-shine::before {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 60%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          transform: skewX(-20deg);
          transition: left 0.5s ease;
        }
        .negotiate-btn-shine:hover::before { left: 150%; }
        
        @keyframes wave {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-wave { animation: wave 2s ease-in-out infinite; }
      `}</style>

      {/* Page Layout */}
      <div className="min-h-screen bg-gray-100 flex items-start sm:items-center justify-center p-4 font-outfit">
        
        <div className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-xl mx-auto flex flex-col pt-safe min-h-[500px]">
          
          {/* ==== GATE SCREENS ==== */}
          {status === 'gate' && gateType === 'WINDOW_CLOSED' && (
            <div className="px-6 py-16 text-center flex flex-col items-center justify-center flex-1">
              <div className="w-20 h-20 rounded-full bg-slate-50 border-2 border-slate-200 flex items-center justify-center mb-6">
                <Clock size={36} className="text-slate-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Negotiation Closed</h3>
              <p className="text-xs text-gray-400 mt-2 max-w-[240px] leading-relaxed">
                This product only accepts negotiations during set hours.
              </p>
              {negoStatus?.nextOpenAt && (
                <div className="mt-6 bg-indigo-50 rounded-2xl px-5 py-4 border border-indigo-100 w-full">
                  <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Opens at</p>
                  <p className="text-2xl font-bold text-indigo-600 font-mono mt-1">
                    {new Date(negoStatus.nextOpenAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              )}
              <button onClick={() => toast.success('Reminder set!')} className="mt-6 w-full py-3.5 rounded-2xl bg-indigo-600 text-white text-xs font-bold uppercase tracking-widest">
                Set Reminder
              </button>
              <button onClick={() => navigate(-1)} className="mt-2 w-full py-3 rounded-2xl border border-gray-200 text-gray-500 text-xs font-semibold">
                Go Back
              </button>
            </div>
          )}

          {status === 'gate' && gateType === 'COOLDOWN' && (
            <div className="px-6 py-16 text-center flex flex-col items-center justify-center flex-1">
              <div className="w-20 h-20 rounded-full bg-amber-50 border-2 border-amber-200 flex items-center justify-center mb-6 animate-pulse">
                <Hourglass size={36} className="text-amber-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Cooldown Active</h3>
              <p className="text-xs text-gray-400 mt-2 max-w-[240px] leading-relaxed">
                You recently negotiated this product. Wait before trying again.
              </p>
              <div className="mt-6 bg-amber-50 rounded-2xl px-5 py-4 border border-amber-100 w-full">
                <p className="text-[10px] text-amber-500 font-bold uppercase tracking-widest">Ends in</p>
                <p className="text-3xl font-bold text-amber-600 font-mono mt-1">{cooldownCountdown}</p>
              </div>
              {/* Progress bar */}
              <div className="w-full h-1.5 bg-gray-100 rounded-full mt-4 overflow-hidden">
                <div className="h-full bg-amber-400 rounded-full animate-pulse" style={{ width: '60%' }}></div>
              </div>
              <button onClick={() => navigate(-1)} className="mt-6 w-full py-3.5 rounded-2xl border border-gray-200 text-gray-500 text-xs font-bold uppercase tracking-widest">
                Browse Other Products
              </button>
            </div>
          )}

          {status === 'gate' && gateType === 'BLOCKED' && (
            <div className="px-6 py-16 text-center flex flex-col items-center justify-center flex-1">
              <div className="w-20 h-20 rounded-full bg-red-50 border-2 border-red-200 flex items-center justify-center mb-6">
                <Lock size={36} className="text-red-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Product Locked</h3>
              <p className="text-xs text-gray-400 mt-2 max-w-[240px] leading-relaxed">
                All 3 negotiation attempts have been used for this product. You cannot negotiate further.
              </p>
              <div className="mt-6 flex items-center justify-center gap-2">
                {[1,2,3].map(i => (
                  <div key={i} className="w-3 h-3 rounded-full bg-red-400"></div>
                ))}
                <span className="text-xs text-red-400 font-bold ml-1">3/3 Used</span>
              </div>
              <button 
                onClick={() => navigate(`/products?category=${product.category}`)} 
                className="mt-8 w-full py-3.5 rounded-2xl bg-violet-600 text-white text-xs font-bold uppercase tracking-widest"
              >
                Browse Similar Products
              </button>
              <button onClick={() => navigate(-1)} className="mt-2 w-full py-3 rounded-2xl border border-gray-200 text-gray-500 text-xs font-semibold">
                Go Back
              </button>
            </div>
          )}

          {status === 'gate' && gateType === 'DAILY_CAP' && (
            <div className="px-6 py-16 text-center flex flex-col items-center justify-center flex-1">
              <div className="w-20 h-20 rounded-full bg-orange-50 border-2 border-orange-200 flex items-center justify-center mb-6">
                <Zap size={36} className="text-orange-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Slots Full</h3>
              <p className="text-xs text-gray-400 mt-2 max-w-[240px] leading-relaxed">
                This product has reached its daily negotiation limit.
              </p>
              <div className="mt-6 bg-orange-50 rounded-2xl px-5 py-4 border border-orange-100 w-full">
                <p className="text-[10px] text-orange-500 font-bold uppercase tracking-widest">Resets at Midnight</p>
                <p className="text-lg font-bold text-orange-600 mt-1">Try again tomorrow</p>
              </div>
              <button onClick={() => navigate(-1)} className="mt-6 w-full py-3.5 rounded-2xl border border-gray-200 text-gray-500 text-xs font-bold uppercase tracking-widest">
                Browse Other Products
              </button>
            </div>
          )}

          {status === 'gate' && gateType === 'CONCURRENT' && (
            <div className="px-6 py-16 text-center flex flex-col items-center justify-center flex-1">
              <div className="w-20 h-20 rounded-full bg-blue-50 border-2 border-blue-200 flex items-center justify-center mb-6">
                <ShieldAlert size={36} className="text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Active Deals Limit</h3>
              <p className="text-xs text-gray-400 mt-2 max-w-[240px] leading-relaxed">
                You have {activeDeals?.activeCount || 2} active deals running. Complete or let them expire first.
              </p>
              {activeDeals?.negotiations?.length > 0 && (
                <div className="mt-5 w-full space-y-2">
                  {activeDeals.negotiations.map((n, i) => (
                    <div key={i} className="flex items-center justify-between bg-blue-50 rounded-xl px-4 py-3 border border-blue-100">
                      <span className="text-xs font-semibold text-gray-800 truncate max-w-[140px]">{n.productId?.title}</span>
                      <span className="text-[10px] font-mono text-blue-600 font-bold">
                        <TimerBanner expiresAt={n.expiresAt} productId={n.productId?._id} mode="inline" />
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <button onClick={() => navigate('/orders')} className="mt-6 w-full py-3.5 rounded-2xl bg-blue-600 text-white text-xs font-bold uppercase tracking-widest">
                View Active Deals
              </button>
              <button onClick={() => navigate(-1)} className="mt-2 w-full py-3 rounded-2xl border border-gray-200 text-gray-500 text-xs font-semibold">
                Go Back
              </button>
            </div>
          )}

          {/* ==== NORMAL FLOW ==== */}

          {/* Nav Header */}
          {status === 'idle' && (
            <div className="px-5 pt-5 pb-3 relative" style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
               <div className="flex items-center gap-3 mb-4">
                  <button 
                    onClick={() => navigate(-1)} 
                    className="w-8 h-8 rounded-full bg-white/20 border-none text-white text-xs cursor-pointer flex items-center justify-center hover:bg-white/30 transition-colors"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <div className="text-[10px] font-medium text-white/60 uppercase tracking-widest leading-none">
                    Make your offer
                  </div>
               </div>
               
               <h3 className="text-xl font-semibold text-white mt-1 leading-tight">
                 Name your price
               </h3>
               <p className="text-sm text-white/60 mt-1">
                 Our engine decides instantly
               </p>
            </div>
          )}

          {/* Product Image */}
          {status === 'idle' && (
            <div className="bg-white border-b border-gray-100 pt-0">
               <div className="relative w-full aspect-[4/3] bg-gray-100">
                  <img 
                    src={product.images?.[0] ? `http://localhost:5000${product.images[0]}` : 'https://via.placeholder.com/300'} 
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-black/50 to-transparent pointer-events-none"></div>
                  <div className="absolute bottom-4 left-4 right-4">
                     <h4 className="text-base font-bold text-white drop-shadow-md line-clamp-2">{product.title}</h4>
                     <p className="text-sm text-white/90 drop-shadow-md mt-0.5">Listed at ₹{actualPrice.toLocaleString()}</p>
                  </div>
               </div>
            </div>
          )}

          {/* STATE 1: FORM STATE */}
          {status === 'idle' && (
            <form onSubmit={handleSubmit} className="px-5 py-6">
              <div className="text-center mb-5">
                <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-3">
                   Enter your offer
                </div>
                
                <div className="relative mx-auto">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-gray-400">
                    ₹
                  </span>
                  <input 
                    type="number"
                    placeholder="0"
                    autoFocus
                    min={negoStatus?.bestAcceptedPrice || 0}
                    className="w-full h-16 pl-10 pr-4 text-3xl font-bold text-center text-gray-900 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:border-violet-500 focus:bg-white transition-all duration-200 font-outfit placeholder-gray-300"
                    value={offeredPrice}
                    onChange={(e) => setOfferedPrice(e.target.value)}
                  />
                </div>

                <div className="flex justify-between mt-3 px-1">
                  <div className="text-[11px] text-gray-400">
                    AI Engine <span className="font-semibold text-violet-600 ml-1">Active</span>
                  </div>
                  <div className="text-[11px] text-gray-400">
                    Listed <span className="font-semibold text-gray-600 ml-1">₹{actualPrice.toLocaleString()}</span>
                  </div>
                </div>

                {/* Attempt Dots */}
                <AttemptDots totalAttempts={totalAttempts} />

                {/* Progressive floor hint */}
                {negoStatus?.progressiveFloor && negoStatus.progressiveFloor > (product.negotiablePrice || 0) && (
                  <div className="mt-3 bg-amber-50 rounded-xl px-4 py-2.5 border border-amber-100 text-left flex items-start gap-2">
                    <AlertTriangle size={14} className="text-amber-500 mt-0.5 shrink-0" />
                    <p className="text-[11px] text-amber-700 leading-relaxed">
                      Previous rejection raised the minimum.<br/>
                      <span className="font-bold">Offer at least ₹{negoStatus.progressiveFloor.toLocaleString()}</span> to succeed.
                    </p>
                  </div>
                )}

                {/* Trust score warning */}
                {negoStatus?.trustScore !== undefined && negoStatus.trustScore < 80 && (
                  <div className="mt-3 bg-slate-50 rounded-xl px-4 py-2.5 border border-slate-100 text-left flex items-start gap-2">
                    <TrendingUp size={14} className="text-slate-400 mt-0.5 shrink-0" />
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Your buyer score is <span className="font-bold text-slate-700">{negoStatus.trustScore}/100</span>. Higher offers recommended for approval.
                    </p>
                  </div>
                )}

                {/* Price memory note */}
                {negoStatus?.bestAcceptedPrice && (
                  <div className="mt-3 bg-indigo-50 rounded-xl px-4 py-2.5 border border-indigo-100 text-left">
                    <p className="text-[11px] text-indigo-600 leading-relaxed">
                      Your previous best price: <span className="font-bold">₹{negoStatus.bestAcceptedPrice.toLocaleString()}</span>. Cannot offer lower.
                    </p>
                  </div>
                )}

                {priceInput > 0 && priceInput < actualPrice && (
                  <div className="mt-4 bg-violet-50 rounded-2xl px-4 py-3 flex items-center justify-between">
                    <span className="text-xs text-violet-600 font-medium">
                      You'll save ₹{savings.toLocaleString()} ({discountVal}% off)
                    </span>
                  </div>
                )}

                <button 
                  type="submit"
                  className="mt-5 w-full h-13 py-4 rounded-2xl border-none cursor-pointer font-bold text-sm text-white uppercase tracking-widest negotiate-btn-shine transition-transform hover:-translate-y-0.5"
                  style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}
                >
                  Negotiate Now
                </button>
                <p className="text-[11px] text-gray-400 text-center mt-2">
                  Response in under a second
                </p>
              </div>
            </form>
          )}

          {/* STATE 2: PROCESSING STATE */}
          {status === 'processing' && (
            <div className="px-5 py-16 flex flex-col items-center justify-center text-center bg-white my-auto flex-1 h-[400px]">
              <div className="w-20 h-20 rounded-full bg-violet-50 flex items-center justify-center mb-6 relative">
                 <div className="absolute inset-0 rounded-full border-4 border-violet-100 border-t-violet-600 animate-spin" />
                 <span className="text-3xl animate-pulse">💬</span>
              </div>
              
              <div className="flex gap-1.5 justify-center mb-6">
                <div className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0s' }}></div>
                <div className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>

              <h3 className="text-lg font-bold text-gray-800">
                <TypingText />
              </h3>
              <p className="mt-2 text-xs text-gray-400 max-w-[220px] mx-auto leading-relaxed">
                The seller is evaluating your offer against current demand...
              </p>
            </div>
          )}

          {/* STATE 3A: ACCEPTED STATE */}
          {status === 'accepted' && (
            <div className="px-5 py-12 text-center bg-white my-auto flex-1">
              <div 
                className="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-3xl text-white animate-bounceIn ring-4 ring-emerald-100 shadow-xl shadow-emerald-200"
                style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
              >
                ✓
              </div>
              <h3 className="mt-4 text-xl font-bold text-gray-900 font-outfit">
                Offer Accepted!
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                Congratulations on your deal
              </p>

              {/* Attempt info */}
              <div className="mt-3">
                <AttemptDots totalAttempts={result?.attemptNumber || totalAttempts} />
              </div>

              {/* Trust score improvement hint */}
              {negoStatus?.trustScore !== undefined && negoStatus.trustScore < 100 && (
                <div className="mt-3 bg-emerald-50 rounded-xl px-4 py-2 border border-emerald-100">
                  <p className="text-[10px] text-emerald-600 font-semibold">
                    Complete this order to improve your buyer score!
                  </p>
                </div>
              )}

              <div className="mt-5 bg-emerald-50 rounded-2xl p-4 flex items-center justify-between">
                <div className="text-left">
                  <div className="text-[10px] text-gray-400 uppercase tracking-wide">Your price</div>
                  <div className="text-2xl font-bold text-emerald-600 font-outfit">₹{(result?.finalPrice || result?.negotiation?.offeredPrice || result?.offeredPrice || 0).toLocaleString()}</div>
                </div>
                <div className="text-right flex flex-col items-end">
                  <div className="text-xs text-gray-400 line-through">₹{actualPrice.toLocaleString()}</div>
                  <div className="text-[11px] font-bold text-white bg-emerald-500 px-2 py-0.5 rounded-full mt-1 flex items-center gap-1 shadow-sm border border-emerald-600">
                    Saved ₹{(actualPrice - (result?.finalPrice || result?.negotiation?.offeredPrice || result?.offeredPrice || 0)).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-2xl px-4 py-3 border bg-emerald-50 border-emerald-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Timer size={14} className="text-emerald-500" />
                  <span className="text-xs font-medium text-emerald-700">Expires in</span>
                </div>
                <div className="text-xl font-bold font-mono text-emerald-700 tracking-wider">
                  <TimerBanner expiresAt={result?.negotiation?.expiresAt || result?.expiresAt} productId={product._id} mode="inline" />
                </div>
              </div>

              <button 
                onClick={handlePayNow}
                className="mt-6 w-full py-4 rounded-2xl border-none bg-emerald-600 text-white text-sm font-bold uppercase tracking-widest cursor-pointer hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
              >
                Pay Now
              </button>
            </div>
          )}

          {/* STATE 3C: COUNTER-OFFER STATE */}
          {status === 'counter-offer' && (
            <div className="px-5 py-12 text-center bg-white my-auto flex-1">
              <div 
                className="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-3xl text-white animate-wave ring-4 ring-amber-100 shadow-xl shadow-amber-200"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
              >
                🤝
              </div>
              <h3 className="mt-4 text-xl font-bold text-gray-900 font-outfit">
                Counter Offer!
              </h3>
              <p className="mt-1 text-xs text-gray-400 px-4">
                The seller can't do ₹{(result?.negotiation?.offeredPrice || result?.offeredPrice || 0).toLocaleString()}, but they sent this deal:
              </p>

              <div className="mt-5 bg-amber-50 rounded-2xl p-5 border border-amber-100">
                  <div className="text-[10px] text-amber-600 font-bold uppercase tracking-widest mb-1">BEST PRICE AVAILABLE</div>
                  <div className="text-3xl font-black text-amber-700 font-outfit">₹{(result?.negotiation?.counterOfferPrice || result?.counterOfferPrice || 0).toLocaleString()}</div>
                  <div className="text-xs text-amber-500 mt-1 font-medium italic">Save ₹{(actualPrice - (result?.negotiation?.counterOfferPrice || result?.counterOfferPrice || 0)).toLocaleString()} off MRP</div>
              </div>

              <div className="mt-8 flex flex-col gap-2">
                <button 
                  onClick={handleAcceptCounterOffer}
                  className="w-full py-4 rounded-2xl font-bold text-sm bg-emerald-600 text-white border-none cursor-pointer hover:bg-emerald-700 uppercase tracking-widest shadow-lg shadow-emerald-200 transition-all active:scale-95"
                >
                  Accept & Pay Now
                </button>
                <div className="flex gap-2 mt-1">
                  <button 
                    onClick={() => { setStatus('idle'); setOfferedPrice(''); }}
                    className="flex-1 py-3 rounded-2xl font-semibold text-[11px] bg-slate-100 text-slate-600 border-none cursor-pointer hover:bg-slate-200 uppercase tracking-widest"
                  >
                    Try Another
                  </button>
                  <button 
                    onClick={() => navigate(-1)}
                    className="flex-1 py-3 rounded-2xl font-semibold text-[11px] bg-white border border-slate-200 text-slate-400 cursor-pointer hover:bg-slate-50 uppercase tracking-widest"
                  >
                    Walk Away
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STATE 3B: REJECTED STATE */}
          {status === 'rejected' && (
            <div className="px-5 py-12 text-center bg-white my-auto flex-1">
              <div className="w-20 h-20 mx-auto rounded-full bg-red-50 border-2 border-red-200 flex items-center justify-center text-3xl font-bold text-red-500 shadow-xl shadow-red-100">
                ✕
              </div>
              <h3 className="mt-4 text-xl font-bold text-gray-900 font-outfit">
                Not Accepted
              </h3>
              <p className="mt-1 text-xs text-gray-400 max-w-[220px] mx-auto">
                Your offer of ₹{priceInput.toLocaleString()} was too low.
              </p>

              {/* Attempts remaining */}
              <div className="mt-4">
                <AttemptDots totalAttempts={result?.attemptNumber || totalAttempts} />
              </div>

              {/* Last attempt warning */}
              {(result?.attemptsRemaining === 1 || attemptsRemaining === 1) && (
                <div className="mt-3 bg-red-50 rounded-xl px-4 py-2.5 border border-red-200 flex items-center gap-2 justify-center">
                  <AlertTriangle size={14} className="text-red-500" />
                  <span className="text-xs font-bold text-red-600">This is your LAST attempt!</span>
                </div>
              )}

              {/* Next floor hint */}
              {result?.nextFloor && (
                <div className="mt-3 bg-amber-50 rounded-xl px-4 py-2.5 border border-amber-100 text-left">
                  <p className="text-[11px] text-amber-700">
                    Offer at least <span className="font-bold">₹{result.nextFloor.toLocaleString()}</span> next time to succeed.
                  </p>
                </div>
              )}

              {/* Cooldown info */}
              {result?.cooldownEndsAt && (
                <div className="mt-3 bg-slate-50 rounded-xl px-4 py-2.5 border border-slate-100">
                  <p className="text-[11px] text-slate-500">
                    Try again after <span className="font-semibold text-slate-700">{new Date(result.cooldownEndsAt).toLocaleString()}</span>
                  </p>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-2">
                {result?.isLastAttempt ? (
                  <button 
                    onClick={() => navigate(`/products?category=${product.category}`)}
                    className="w-full py-3.5 rounded-2xl font-bold text-sm bg-violet-600 text-white border-none cursor-pointer hover:bg-violet-700 uppercase tracking-widest shadow-lg shadow-violet-200 transition-colors"
                  >
                    Find Similar Products
                  </button>
                ) : (
                  <button 
                    onClick={() => { setStatus('idle'); setOfferedPrice(''); }}
                    className="w-full py-3.5 rounded-2xl font-bold text-sm bg-violet-600 text-white border-none cursor-pointer hover:bg-violet-700 uppercase tracking-widest shadow-lg shadow-violet-200 transition-colors"
                  >
                    Try Higher Price
                  </button>
                )}
                <button 
                  onClick={() => navigate(-1)}
                  className="w-full py-3 rounded-2xl font-medium text-sm bg-transparent border border-gray-200 text-gray-500 cursor-pointer hover:bg-gray-50 transition-colors pointer-events-auto"
                >
                  View Product
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Negotiate;
