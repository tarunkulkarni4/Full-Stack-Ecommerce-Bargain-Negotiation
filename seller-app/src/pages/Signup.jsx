import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Phone, MapPin, Copy, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: '', address: ''
  });
  
  const [showModal, setShowModal] = useState(false);
  const [uniqueLoginId, setUniqueLoginId] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password || !formData.phone || !formData.address) {
      return toast.error('All fields are required');
    }
    if (formData.password.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }

    setLoading(true);
    const result = await signup(formData);
    setLoading(false);

    if (result) {
      setUniqueLoginId(result.uniqueLoginId);
      setShowModal(true);
      toast.success('Registration successful!');
    }
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(uniqueLoginId);
    toast.success('Login ID copied to clipboard!');
  };

  const inputClass = "w-full h-11 px-4 pl-10 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all";

  const fields = [
    { name: 'name', label: 'Full Name', type: 'text', placeholder: 'John Doe', icon: User },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'john@example.com', icon: Mail },
    { name: 'password', label: 'Password', type: 'password', placeholder: '••••••••', icon: Lock },
    { name: 'phone', label: 'Phone', type: 'tel', placeholder: '+91 9999999999', icon: Phone },
  ];

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 font-outfit">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl">
        
        {/* Brand */}
        <div className="text-center mb-6">
          <h2 className="text-base font-bold text-indigo-600 font-outfit">SellerHub</h2>
        </div>

        {/* Title */}
        <h1 className="text-xl font-bold text-gray-900 font-outfit mb-1">Create account</h1>
        <p className="text-xs text-gray-400 mb-6">Register as a merchant and start selling</p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(({ name, label, type, placeholder, icon: Icon }) => (
            <div key={name}>
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block">{label}</label>
              <div className="relative">
                <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <input
                  name={name}
                  type={type}
                  required
                  className={inputClass}
                  placeholder={placeholder}
                  value={formData[name]}
                  onChange={handleChange}
                />
              </div>
            </div>
          ))}

          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block">Store Address</label>
            <div className="relative">
              <MapPin className="absolute left-4 top-3 text-gray-400" size={14} />
              <textarea
                name="address"
                required
                rows="2"
                className="w-full px-4 pl-10 py-3 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all resize-none"
                placeholder="Full street address..."
                value={formData.address}
                onChange={handleChange}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors mt-2 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              <>
                Register as Merchant
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        {/* Bottom Link */}
        <p className="text-xs text-gray-400 text-center mt-4">
          Already have a store?{' '}
          <Link to="/login" className="text-indigo-600 font-medium hover:underline">
            Login to Portal
          </Link>
        </p>
      </div>

      {/* Success Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full mx-4 text-center">
            
            {/* Success Icon */}
            <div className="w-16 h-16 bg-emerald-100 rounded-full mx-auto flex items-center justify-center text-3xl mb-4">
              ✅
            </div>

            <h3 className="text-lg font-bold text-gray-900 font-outfit">Registration Successful!</h3>
            <p className="text-xs text-gray-400 mt-1 mb-4">Save your unique Login ID. You'll need it for every login.</p>

            {/* Unique ID Box */}
            <div className="bg-indigo-50 border-2 border-dashed border-indigo-300 rounded-xl p-4">
              <code className="text-2xl font-bold text-indigo-600 font-mono tracking-widest">{uniqueLoginId}</code>
              <p className="text-xs text-gray-400 mt-1">Your Unique Merchant ID</p>
            </div>

            {/* Copy btn */}
            <button 
              onClick={handleCopyId}
              className="mt-3 px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors inline-flex items-center gap-1.5"
            >
              <Copy size={12} />
              Copy ID
            </button>

            <button
              onClick={() => navigate('/login')}
              className="mt-4 w-full py-3 text-sm font-semibold bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors"
            >
              Continue to Login
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Signup;
