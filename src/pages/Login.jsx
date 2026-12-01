import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Lock, User, ArrowRight } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await login(username, password);
    setLoading(false);

    if (res.success) {
      showToast('Welcome to Dhanabakiya Pottery ERP!', 'success');
      navigate('/admin/dashboard');
    } else {
      showToast(res.message || 'Invalid login credentials', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2C221E] via-[#3D2C26] to-[#4D352E] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-amber-900/20 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#C85A32] to-[#B3391B] flex items-center justify-center text-3xl text-white mx-auto shadow-lg shadow-amber-900/30">
            🏺
          </div>
          <h1 className="text-2xl font-black tracking-wider text-[#B3391B] uppercase">
            DHANABAKIYA POTTERY
          </h1>
          <p className="text-xs font-bold text-amber-800 tracking-widest uppercase">
            Luxury in Clay · POS & ERP System
          </p>
        </div>

        {/* Clean Login Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-5 text-xs">
          <div>
            <label className="font-bold text-gray-700 block mb-1">Username</label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter Username"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl font-bold text-sm focus:border-[#C85A32] focus:ring-2 focus:ring-[#C85A32]/20"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-gray-700 block mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Password"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl font-bold text-sm focus:border-[#C85A32] focus:ring-2 focus:ring-[#C85A32]/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white font-bold py-3.5 rounded-xl shadow-lg hover:brightness-110 active:scale-98 transition-all text-sm flex items-center justify-center space-x-2 mt-2"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
