import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Award,
  Sparkles,
  Calendar,
  Layers,
  PieChart as PieIcon,
  RefreshCw,
  Zap,
  Target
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
import { customerAPI, aiAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import CustomerAnalysisModal from '../../components/CustomerAnalysisModal';

const COLORS = ['#0284c7', '#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6'];

export const PurchaseAnalyticsPage = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    fetchMyAnalytics();
  }, [user]);

  const fetchMyAnalytics = async () => {
    setLoading(true);
    try {
      const res = await customerAPI.getMyAnalytics();
      if (res.data.success) {
        setAnalytics(res.data.analytics);
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAIInsight = async () => {
    setIsAIModalOpen(true);
    if (aiAnalysis) return;

    setAiLoading(true);
    try {
      const res = await aiAPI.analyzeCustomer({ customerId: user?.id });
      if (res.data.success) {
        setAiAnalysis(res.data.analysis);
      }
    } catch (err) {
      console.error('AI analysis error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-28 text-slate-400 flex items-center justify-center gap-2 text-sm">
        <RefreshCw className="w-5 h-5 animate-spin text-sky-400" />
        <span>Computing your personalized RFM & purchase analytics...</span>
      </div>
    );
  }

  const rfm = analytics?.rfm_profile || {
    recency: 0,
    frequency: 0,
    monetary: 0,
    segment: 'Active Buyer',
    rfm_score: '333',
    clv: 0
  };

  const spendingTrends = analytics?.monthly_spending_trends || [];
  const topCategories = analytics?.top_categories || [];
  const topProducts = analytics?.top_products || [];

  return (
    <div className="space-y-8 pb-16">

      {/* Header with AI Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              My Purchase Analytics
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 font-bold">
              RFM Profile
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time behavioral metrics, spending habits, category preferences, and AI lifetime valuation.
          </p>
        </div>

        <button
          onClick={handleGenerateAIInsight}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-500 text-white text-xs font-bold flex items-center gap-2 hover:scale-105 transition-all shadow-glow shrink-0"
        >
          <Sparkles className="w-4 h-4 text-white animate-pulse" />
          <span>Generate AI Behavior Analysis</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Spent */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Total Spending</span>
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            ${parseFloat(analytics?.total_spent || 0).toFixed(2)}
          </div>
          <p className="text-[11px] text-slate-400">Across {analytics?.total_orders || 0} completed orders</p>
        </div>

        {/* Average Order Value */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Average Order Value (AOV)</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            ${parseFloat(analytics?.average_order_value || 0).toFixed(2)}
          </div>
          <p className="text-[11px] text-slate-400">{analytics?.preferred_price_range || 'Standard'}</p>
        </div>

        {/* RFM Segment */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Customer Segment</span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-bold text-purple-300 truncate">
            {rfm.segment}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <span>RFM Score:</span>
            <span className="font-mono text-sky-400 font-bold bg-slate-800 px-1.5 py-0.5 rounded">
              {rfm.rfm_score}
            </span>
          </div>
        </div>

        {/* Customer Lifetime Value (CLV) */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Estimated Lifetime Value</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 font-mono">
            ${parseFloat(rfm.clv || 0).toFixed(2)}
          </div>
          <p className="text-[11px] text-slate-400">Based on frequency & margin forecast</p>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Spending Trend Area Chart */}
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Monthly Spending Trend</h3>
              <p className="text-xs text-slate-400">Historical transaction velocity</p>
            </div>
          </div>

          <div className="h-64 w-full pt-4">
            {spendingTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={spendingTrends}>
                  <defs>
                    <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} tickFormatter={(val) => `$${val}`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                    formatter={(val) => [`$${parseFloat(val).toFixed(2)}`, 'Spending']}
                  />
                  <Area type="monotone" dataKey="spending" stroke="#38bdf8" strokeWidth={3} fillOpacity={1} fill="url(#spendGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No monthly spending data yet.
              </div>
            )}
          </div>
        </div>

        {/* Category Share Pie Chart */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Category Preference Share</h3>
            <p className="text-xs text-slate-400">Proportion of purchased items</p>
          </div>

          <div className="h-48 w-full">
            {topCategories.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topCategories}
                    dataKey="quantity"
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
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No category data yet.
              </div>
            )}
          </div>

          {/* Category Legend */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            {topCategories.slice(0, 3).map((cat, i) => (
              <div key={cat.category} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                  <span className="text-slate-300">{cat.category}</span>
                </div>
                <span className="font-mono text-slate-400">{cat.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Top Products & Buying Habits Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Most Purchased Products */}
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-bold text-white">Most Purchased Items</h3>
          </div>

          <div className="space-y-2.5">
            {topProducts.length > 0 ? (
              topProducts.map((p, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-500 font-bold">{idx + 1}.</span>
                    <span className="font-semibold text-white truncate max-w-xs">{p.product_name}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-slate-400 block">{p.quantity} units</span>
                    <span className="font-mono text-sky-400 font-bold">${parseFloat(p.total_spend).toFixed(2)}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-slate-500">
                No items ordered yet.
              </div>
            )}
          </div>
        </div>

        {/* AI Habit Synthesis */}
        <div className="glass-card p-6 rounded-3xl border border-indigo-500/20 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-indigo-400 text-sm font-bold">
              <Sparkles className="w-4 h-4" />
              <span>AI Behavioral Summary</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed bg-indigo-950/30 p-4 rounded-2xl border border-indigo-500/20">
              {analytics?.buying_habits_summary ||
                "Customer exhibits strong engagement with standard shopping cadence and preference for verified quality items."}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Last Purchase:</span>
              <span className="text-white font-medium">{analytics?.last_purchase_date || 'N/A'}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Recency Interval:</span>
              <span className="text-sky-400 font-medium">{analytics?.recency_days || 0} days ago</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Discount Usage Rate:</span>
              <span className="text-emerald-400 font-medium">{analytics?.discount_usage_rate || 0}%</span>
            </div>
          </div>
        </div>

      </div>

      {/* Customer Analysis Modal */}
      <CustomerAnalysisModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        analysis={aiAnalysis}
        customerName={user?.name}
        rfmProfile={rfm}
      />

    </div>
  );
};

export default PurchaseAnalyticsPage;
