import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { KeyRound, Lock, ArrowRight, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const [uniqueLoginId, setUniqueLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!uniqueLoginId || !password) {
      return toast.error('Please enter both fields');
    }

    setLoading(true);
    const success = await login(uniqueLoginId, password);
    setLoading(false);

    if (success) {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 font-outfit">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl">
        
        {/* Brand */}
        <div className="text-center mb-6">
          <h2 className="text-base font-bold text-indigo-600 font-outfit">SellerHub</h2>
        </div>

        {/* Title */}
        <h1 className="text-xl font-bold text-gray-900 font-outfit mb-1">Welcome back</h1>
        <p className="text-xs text-gray-400 mb-6">Sign in to manage your store and products</p>

        {/* Helper Box */}
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 mb-5 flex items-start gap-2">
          <HelpCircle size={14} className="text-indigo-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-indigo-700 font-medium">
            Use the Unique ID you received during signup
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block">Merchant ID</label>
            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              <input
                type="text"
                required
                className="w-full h-11 px-4 pl-10 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all font-medium tracking-widest placeholder:tracking-normal placeholder:font-normal"
                placeholder="e.g. A1B2C3D4"
                value={uniqueLoginId}
                onChange={(e) => setUniqueLoginId(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1 block">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              <input
                type="password"
                required
                className="w-full h-11 px-4 pl-10 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
                Sign In
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        {/* Bottom Link */}
        <p className="text-xs text-gray-400 text-center mt-4">
          Don't have a store?{' '}
          <Link to="/signup" className="text-indigo-600 font-medium hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
