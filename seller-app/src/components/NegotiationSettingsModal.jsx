import React, { useState, useEffect } from 'react';
import { X, Clock, Zap, TrendingUp, Users, BarChart3, ShieldCheck } from 'lucide-react';
import { productService } from '../services/productService';
import toast from 'react-hot-toast';

const hourLabels = [
  '12 AM','1 AM','2 AM','3 AM','4 AM','5 AM','6 AM','7 AM','8 AM','9 AM','10 AM','11 AM',
  '12 PM','1 PM','2 PM','3 PM','4 PM','5 PM','6 PM','7 PM','8 PM','9 PM','10 PM','11 PM'
];

const NegotiationSettingsModal = ({ product, isOpen, onClose, onSaved }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analytics, setAnalytics] = useState(null);

  // Editable settings
  const [dailyCap, setDailyCap] = useState('');
  const [windowEnabled, setWindowEnabled] = useState(false);
  const [startHour, setStartHour] = useState(0);
  const [endHour, setEndHour] = useState(23);

  useEffect(() => {
    if (isOpen && product?._id) {
      fetchAnalytics();
    }
  }, [isOpen, product]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const data = await productService.getProductAnalytics(product._id);
      setAnalytics(data);
      // Pre-fill settings
      setDailyCap(data.dailyNegotiationCap !== null && data.dailyNegotiationCap !== undefined ? String(data.dailyNegotiationCap) : '');
      setWindowEnabled(data.negotiationWindow?.isEnabled || false);
      setStartHour(data.negotiationWindow?.startHour || 0);
      setEndHour(data.negotiationWindow?.endHour || 23);
    } catch (err) {
      console.error('Failed to load analytics:', err);
      // Try with product data directly
      setDailyCap(product.dailyNegotiationCap !== null && product.dailyNegotiationCap !== undefined ? String(product.dailyNegotiationCap) : '');
      setWindowEnabled(product.negotiationWindow?.isEnabled || false);
      setStartHour(product.negotiationWindow?.startHour || 0);
      setEndHour(product.negotiationWindow?.endHour || 23);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (windowEnabled && endHour <= startHour) {
      return toast.error('End hour must be after start hour');
    }

    setSaving(true);
    try {
      await productService.updateNegotiationSettings(product._id, {
        dailyNegotiationCap: dailyCap ? Number(dailyCap) : null,
        negotiationWindow: {
          isEnabled: windowEnabled,
          startHour: windowEnabled ? startHour : 0,
          endHour: windowEnabled ? endHour : 23
        }
      });
      toast.success('Settings updated');
      onSaved?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="bg-white w-full max-w-md rounded-2xl relative z-10 font-outfit shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Negotiation Settings</h3>
            <p className="text-[10px] text-gray-400 mt-0.5 truncate max-w-[250px]">{product?.title}</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
            <X size={14} className="text-gray-400" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 no-scrollbar">
          {loading ? (
            <div className="py-16 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              {/* Analytics Cards */}
              {analytics && (
                <div className="px-6 py-4 border-b border-gray-50">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Performance</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-indigo-50 rounded-xl px-3 py-2.5 border border-indigo-100">
                      <div className="flex items-center gap-1.5 mb-1">
                        <BarChart3 size={12} className="text-indigo-500" />
                        <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Today</span>
                      </div>
                      <p className="text-lg font-bold text-indigo-700">{analytics.negotiationsToday}</p>
                    </div>
                    <div className="bg-emerald-50 rounded-xl px-3 py-2.5 border border-emerald-100">
                      <div className="flex items-center gap-1.5 mb-1">
                        <TrendingUp size={12} className="text-emerald-500" />
                        <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Total</span>
                      </div>
                      <p className="text-lg font-bold text-emerald-700">{analytics.totalNegotiations}</p>
                    </div>
                    <div className="bg-amber-50 rounded-xl px-3 py-2.5 border border-amber-100">
                      <div className="flex items-center gap-1.5 mb-1">
                        <ShieldCheck size={12} className="text-amber-500" />
                        <span className="text-[10px] text-amber-400 font-bold uppercase tracking-widest">Accept Rate</span>
                      </div>
                      <p className="text-lg font-bold text-amber-700">{analytics.acceptRate}%</p>
                    </div>
                    <div className="bg-violet-50 rounded-xl px-3 py-2.5 border border-violet-100">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Users size={12} className="text-violet-500" />
                        <span className="text-[10px] text-violet-400 font-bold uppercase tracking-widest">On Cooldown</span>
                      </div>
                      <p className="text-lg font-bold text-violet-700">{analytics.cooldownCount}</p>
                    </div>
                  </div>

                  {/* Offer insights */}
                  {analytics.totalNegotiations > 0 && (
                    <div className="mt-3 bg-gray-50 rounded-xl px-4 py-3 border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Offer Insights</p>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[11px] text-gray-500">Avg. offered price</p>
                          <p className="text-sm font-bold text-gray-800">₹{analytics.avgOfferedPrice.toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] text-gray-500">Offer range</p>
                          <p className="text-sm font-bold text-gray-800">
                            ₹{analytics.offerRange.min.toLocaleString()} — ₹{analytics.offerRange.max.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Settings Form */}
              <div className="px-6 py-4 space-y-5">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Configuration</p>

                {/* Daily Cap */}
                <div>
                  <label className="text-xs font-semibold text-gray-600 mb-1 block">Max negotiations per day</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    placeholder="Unlimited"
                    className="w-full h-10 px-4 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                    value={dailyCap}
                    onChange={(e) => setDailyCap(e.target.value)}
                  />
                  <p className="text-[11px] text-gray-400 mt-1">Leave empty for unlimited.</p>
                </div>

                {/* Window toggle */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <label className="text-xs font-semibold text-gray-600 block">Negotiation Time Window</label>
                      <p className="text-[11px] text-gray-400 mt-0.5">Restrict negotiation to specific hours</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setWindowEnabled(!windowEnabled)}
                      className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                        windowEnabled ? 'bg-indigo-600' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                          windowEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {windowEnabled && (
                    <div className="bg-indigo-50/50 rounded-xl p-4 border border-indigo-100 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 block">Start</label>
                          <select
                            value={startHour}
                            onChange={(e) => setStartHour(Number(e.target.value))}
                            className="w-full h-9 px-3 text-sm bg-white border border-indigo-200 rounded-lg focus:outline-none focus:border-indigo-500"
                          >
                            {hourLabels.map((label, i) => (
                              <option key={i} value={i}>{label}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 block">End</label>
                          <select
                            value={endHour}
                            onChange={(e) => setEndHour(Number(e.target.value))}
                            className="w-full h-9 px-3 text-sm bg-white border border-indigo-200 rounded-lg focus:outline-none focus:border-indigo-500"
                          >
                            {hourLabels.map((label, i) => (
                              <option key={i} value={i}>{label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-indigo-100">
                        <Clock size={12} className="text-indigo-500 shrink-0" />
                        <p className="text-[11px] text-indigo-700">
                          Open <span className="font-bold">{hourLabels[startHour]}</span> to <span className="font-bold">{hourLabels[endHour]}</span>
                        </p>
                      </div>
                      {endHour <= startHour && (
                        <p className="text-[11px] text-red-500 font-semibold">End hour must be after start hour</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {!loading && (
          <div className="px-6 py-4 border-t border-gray-100 shrink-0">
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full h-10 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
            >
              {saving ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                'Save Settings'
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NegotiationSettingsModal;
