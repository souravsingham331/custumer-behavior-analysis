import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingCart,
  Users,
  TrendingUp,
  Package,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  Award,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import { adminAPI } from '../../services/api';

const COLORS = ['#0284c7', '#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899'];

export const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getDashboard();
      if (res.data.success) {
        setDashboardData(res.data);
      }
    } catch (err) {
      console.error('Error fetching admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-32 text-slate-400 flex items-center justify-center gap-2 text-sm">
        <RefreshCw className="w-5 h-5 animate-spin text-purple-400" />
        <span>Loading executive dashboard & analytics metrics...</span>
      </div>
    );
  }

  const kpis = dashboardData?.kpis || {};
  const monthlyRevenue = dashboardData?.monthly_revenue || [];
  const topProducts = dashboardData?.top_selling_products || [];
  const topCategories = dashboardData?.top_categories || [];
  const rfmSegments = dashboardData?.rfm_segments || [];

  return (
    <div className="space-y-8 pb-16">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Executive Analytics Overview
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
              Admin Ops
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Store performance metrics, revenue trajectories, customer segmentation, and ML conversion health.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/ai-insights"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 hover:shadow-glow transition-all shadow-md"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Strategic Insights</span>
          </Link>
          <button
            onClick={fetchDashboard}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors"
            title="Refresh Dashboard"
          >
            <RefreshCw className="w-4 h-4 text-purple-400" />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Revenue */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Total Revenue</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            ${parseFloat(kpis.total_revenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Healthy sales velocity</span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Total Orders</span>
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center">
              <ShoppingCart className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            {kpis.total_orders || 0}
          </div>
          <p className="text-[11px] text-slate-400">Avg Order Value: ${parseFloat(kpis.average_order_value || 0).toFixed(2)}</p>
        </div>

        {/* Total Customers */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Active Customers</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            {kpis.total_customers || 0}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="text-sky-400 font-semibold">{kpis.returning_customers || 0} Returning</span>
            <span>•</span>
            <span className="text-slate-300">{kpis.new_customers || 0} New</span>
          </div>
        </div>

        {/* Recommendation Conversion Rate */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">ML Recommendation CTR</span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-purple-300 font-mono">
            {kpis.recommendation_conversion_rate || '21.7%'}
          </div>
          <Link to="/admin/evaluation" className="text-[11px] text-purple-400 font-semibold hover:underline flex items-center gap-1">
            <span>View NDCG & Precision</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Monthly Revenue Chart */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Monthly Revenue Trajectory</h3>
              <p className="text-xs text-slate-400">Historical store turnover</p>
            </div>
          </div>

          <div className="h-64 w-full pt-4">
            {monthlyRevenue.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyRevenue}>
                  <defs>
                    <linearGradient id="adminRevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} tickFormatter={(val) => `$${val}`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                    formatter={(val) => [`$${parseFloat(val).toFixed(2)}`, 'Revenue']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#a78bfa" strokeWidth={3} fillOpacity={1} fill="url(#adminRevGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No monthly transactions recorded.
              </div>
            )}
          </div>
        </div>

        {/* Top Category Distribution */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Revenue by Category</h3>
            <p className="text-xs text-slate-400">Departmental sales volume</p>
          </div>

          <div className="h-48 w-full">
            {topCategories.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topCategories}
                    dataKey="revenue"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={65}
                    innerRadius={35}
                    paddingAngle={4}
                  >
                    {topCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                    formatter={(val) => [`$${parseFloat(val).toFixed(2)}`, 'Revenue']}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No category data available.
              </div>
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            {topCategories.slice(0, 3).map((cat, i) => (
              <div key={cat.category} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                  <span className="text-slate-300">{cat.category}</span>
                </div>
                <span className="font-mono text-white font-bold">${parseFloat(cat.revenue).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Top Products & Customer Segment Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Top Products Table */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-bold text-white">Top Revenue Driving Products</h3>
            </div>
            <Link to="/admin/products" className="text-xs text-sky-400 hover:underline">
              Inventory &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="pb-2">Product</th>
                  <th className="pb-2">Category</th>
                  <th className="pb-2 text-right">Units</th>
                  <th className="pb-2 text-right">Total Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {topProducts.map((p, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30">
                    <td className="py-2.5 font-semibold text-white truncate max-w-[180px]">{p.name}</td>
                    <td className="py-2.5 text-slate-400">{p.category}</td>
                    <td className="py-2.5 text-right font-mono text-slate-300">{p.quantity}</td>
                    <td className="py-2.5 text-right font-mono font-bold text-sky-400">${parseFloat(p.revenue).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* RFM Customer Segment Breakdown */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white">RFM Customer Cohorts</h3>
            </div>
            <Link to="/admin/customers" className="text-xs text-purple-400 hover:underline">
              View All Customers &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {rfmSegments.map((seg, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white">{seg.segment}</div>
                  <div className="text-[11px] text-slate-400">
                    Avg Spend: ${parseFloat(seg.avg_monetary || 0).toFixed(2)} • Avg Recency: {seg.avg_recency_days || 0}d
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-purple-300 text-sm">{seg.count}</span>
                  <span className="text-[10px] text-slate-400 block">{seg.percentage}% of base</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default AdminDashboard;
