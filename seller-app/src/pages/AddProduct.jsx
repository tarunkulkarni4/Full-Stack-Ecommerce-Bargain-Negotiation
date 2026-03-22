import React, { useState } from 'react';
import { productService } from '../services/productService';
import { UploadCloud, Trash2, X, Clock, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const hourLabels = [
  '12 AM','1 AM','2 AM','3 AM','4 AM','5 AM','6 AM','7 AM','8 AM','9 AM','10 AM','11 AM',
  '12 PM','1 PM','2 PM','3 PM','4 PM','5 PM','6 PM','7 PM','8 PM','9 PM','10 PM','11 PM'
];

const AddProduct = () => {
  const [formData, setFormData] = useState({
    title: '', description: '', category: 'Fashion', actualPrice: '', negotiablePrice: ''
  });

  // Negotiation settings state
  const [dailyCap, setDailyCap] = useState('');
  const [windowEnabled, setWindowEnabled] = useState(false);
  const [startHour, setStartHour] = useState(9);
  const [endHour, setEndHour] = useState(21);
  
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);

  const categories = ["Shoes", "Fashion", "Electronics", "Beauty", "Sports", "Home"];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 5) {
      return toast.error('Maximum 5 images allowed');
    }
    setImages([...images, ...files]);
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setPreviews([...previews, ...newPreviews]);
  };

  const removeImage = (index) => {
    URL.revokeObjectURL(previews[index]);
    setImages(images.filter((_, i) => i !== index));
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.actualPrice || !formData.negotiablePrice) {
      return toast.error('Please fill all required fields');
    }
    if (Number(formData.negotiablePrice) >= Number(formData.actualPrice)) {
      return toast.error('Negotiable price must be less than actual price');
    }
    if (images.length === 0) {
      return toast.error('At least one image is required');
    }
    if (windowEnabled && endHour <= startHour) {
      return toast.error('End hour must be after start hour');
    }

    setLoading(true);
    const submitData = new FormData();
    Object.keys(formData).forEach(key => submitData.append(key, formData[key]));
    images.forEach(image => submitData.append('images', image));

    // Append negotiation settings as JSON fields
    if (dailyCap && Number(dailyCap) > 0) {
      submitData.append('dailyNegotiationCap', dailyCap);
    }
    if (windowEnabled) {
      submitData.append('negotiationWindowEnabled', 'true');
      submitData.append('negotiationWindowStart', startHour);
      submitData.append('negotiationWindowEnd', endHour);
    }

    try {
      const result = await productService.addProduct(submitData);

      // If product created, update negotiation settings separately
      if (result.product && (dailyCap || windowEnabled)) {
        try {
          await productService.updateNegotiationSettings(result.product._id, {
            dailyNegotiationCap: dailyCap ? Number(dailyCap) : null,
            negotiationWindow: {
              isEnabled: windowEnabled,
              startHour: windowEnabled ? startHour : 0,
              endHour: windowEnabled ? endHour : 23
            }
          });
        } catch (err) {
          console.error('Failed to update negotiation settings:', err);
        }
      }

      toast.success('Product submitted for approval!');
      setFormData({ title: '', description: '', category: 'Fashion', actualPrice: '', negotiablePrice: '' });
      setImages([]);
      setPreviews([]);
      setDailyCap('');
      setWindowEnabled(false);
      setStartHour(9);
      setEndHour(21);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full h-11 px-4 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all";

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <h1 className="text-xl font-bold text-gray-900 font-outfit mb-6">Add New Product</h1>

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        {/* PRODUCT DETAILS CARD */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block">Product Name *</label>
              <input name="title" type="text" required className={inputClass} placeholder="e.g. Nike Air Max 2026" value={formData.title} onChange={handleChange} />
            </div>

            {/* Description */}
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block">Description *</label>
              <textarea name="description" required rows="3" className="w-full px-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all resize-none min-h-24" placeholder="Describe the product..." value={formData.description} onChange={handleChange} />
            </div>

            {/* Category */}
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block">Category</label>
              <select name="category" className={inputClass} value={formData.category} onChange={handleChange}>
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            {/* Price fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block">MRP (₹) *</label>
                <input name="actualPrice" type="number" required className={inputClass} placeholder="0" value={formData.actualPrice} onChange={handleChange} />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block">Min Negotiable (₹) *</label>
                <input name="negotiablePrice" type="number" required className={inputClass} placeholder="0" value={formData.negotiablePrice} onChange={handleChange} />
              </div>
            </div>

            {/* Image upload area */}
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block">Product Images *</label>
              <div className="relative">
                <input type="file" multiple onChange={handleImageChange} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all duration-200">
                  <div className="text-3xl text-gray-300 mb-2">
                    <UploadCloud size={32} className="mx-auto text-gray-300" />
                  </div>
                  <p className="text-sm text-gray-400">Click to upload images</p>
                  <p className="text-xs text-gray-300 mt-1">PNG, JPG, WebP · Max 5 photos</p>
                </div>
              </div>

              {/* Thumbnails preview */}
              {previews.length > 0 && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {previews.map((preview, idx) => (
                    <div key={idx} className="relative">
                      <img src={preview} alt="" className="w-16 h-16 rounded-lg object-cover border border-gray-200" />
                      <button type="button" onClick={() => removeImage(idx)} className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center hover:bg-red-600">
                        <X size={8} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* NEGOTIATION SETTINGS CARD */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <Zap size={16} className="text-amber-500" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Negotiation Settings</h3>
              <p className="text-[10px] text-gray-400">Optional — control how customers negotiate this product</p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Daily Cap */}
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block">Max negotiations per day</label>
              <input 
                type="number" 
                min="1" 
                max="100" 
                className={inputClass}
                placeholder="Unlimited" 
                value={dailyCap} 
                onChange={(e) => setDailyCap(e.target.value)} 
              />
              <p className="text-xs text-gray-400 mt-1.5">Limit how many customers can negotiate this product daily. Leave empty for unlimited.</p>
            </div>

            {/* Negotiation Window Toggle */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide block">Negotiation Time Window</label>
                  <p className="text-xs text-gray-400 mt-0.5">Outside these hours, negotiate button is disabled</p>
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
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 block">Start Hour</label>
                      <select
                        value={startHour}
                        onChange={(e) => setStartHour(Number(e.target.value))}
                        className="w-full h-10 px-3 text-sm bg-white border border-indigo-200 rounded-lg focus:outline-none focus:border-indigo-500"
                      >
                        {hourLabels.map((label, i) => (
                          <option key={i} value={i}>{label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 block">End Hour</label>
                      <select
                        value={endHour}
                        onChange={(e) => setEndHour(Number(e.target.value))}
                        className="w-full h-10 px-3 text-sm bg-white border border-indigo-200 rounded-lg focus:outline-none focus:border-indigo-500"
                      >
                        {hourLabels.map((label, i) => (
                          <option key={i} value={i}>{label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Preview */}
                  <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-indigo-100">
                    <Clock size={14} className="text-indigo-500 shrink-0" />
                    <p className="text-xs text-indigo-700">
                      Negotiation open from <span className="font-bold">{hourLabels[startHour]}</span> to <span className="font-bold">{hourLabels[endHour]}</span>
                    </p>
                  </div>

                  {endHour <= startHour && (
                    <p className="text-xs text-red-500 font-semibold">End hour must be after start hour</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit */}
        <button type="submit" disabled={loading} className="w-full h-11 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2">
          {loading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
          ) : (
            'Submit for Approval'
          )}
        </button>
      </form>
    </div>
  );
};

export default AddProduct;
