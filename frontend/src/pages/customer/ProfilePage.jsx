import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, ShieldCheck, Calendar, Award, LogOut, ArrowRight, DollarSign } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { customerAPI } from '../../services/api';

export const ProfilePage = () => {
  const { user, logout, switchDemoRole } = useAuth();
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    if (user?.id) {
      customerAPI.getMyAnalytics().then(res => {
        if (res.data.success) {
          setAnalytics(res.data.analytics);
        }
      }).catch(() => {});
    }
  }, [user]);

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">

      {/* Header Profile Card */}
      <div className="glass-card p-8 rounded-3xl border border-slate-800 flex flex-col sm:flex-row items-center gap-6">
        <img
          src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
          alt={user?.name}
          className="w-24 h-24 rounded-full border-2 border-sky-500 object-cover shadow-glow"
        />
        <div className="space-y-2 text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-2xl font-bold text-white">{user?.name || 'Customer'}</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-bold border border-sky-500/30 uppercase">
              {user?.role || 'Customer'}
            </span>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-slate-400">
            <Mail className="w-3.5 h-3.5" />
            <span>{user?.email}</span>
          </div>
          <p className="text-xs text-slate-400">
            Member ID: <span className="font-mono text-slate-300">{user?.id}</span>
          </p>
        </div>
      </div>

      {/* Account Behavioral Metrics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400">Orders Completed</span>
          <div className="text-2xl font-bold text-white font-mono">
            {analytics?.total_orders || 0}
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400">Total Spend</span>
          <div className="text-2xl font-bold text-sky-400 font-mono">
            ${parseFloat(analytics?.total_spent || 0).toFixed(2)}
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400">RFM Segment</span>
          <div className="text-base font-bold text-purple-300 truncate">
            {analytics?.rfm_profile?.segment || 'New Customer'}
          </div>
        </div>
      </div>

      {/* Quick Nav Links */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white">Account Shortcuts</h3>
        <div className="space-y-2">
          <Link
            to="/my-analytics"
            className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-white transition-colors"
          >
            <span>View Detailed RFM & Purchase Analytics</span>
            <ArrowRight className="w-4 h-4 text-sky-400" />
          </Link>
          <Link
            to="/orders"
            className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-white transition-colors"
          >
            <span>View Order History</span>
            <ArrowRight className="w-4 h-4 text-sky-400" />
          </Link>
        </div>
      </div>

      {/* Demo Switcher & Logout */}
      <div className="p-6 rounded-3xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-slate-300 block">Switch Role for Demo</span>
          <span className="text-[11px] text-slate-500">Quickly toggle between Customer and Admin portals</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => switchDemoRole(user?.role === 'admin' ? 'customer' : 'admin')}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-sm"
          >
            Switch to {user?.role === 'admin' ? 'Customer' : 'Admin'}
          </button>
          <button
            onClick={logout}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 text-xs font-semibold border border-slate-700 transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

    </div>
  );
};

export default ProfilePage;
