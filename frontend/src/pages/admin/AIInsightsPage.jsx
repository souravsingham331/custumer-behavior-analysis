import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  TrendingUp,
  ShieldAlert,
  Target,
  RefreshCw,
  Layers,
  ArrowRight,
  CheckCircle2,
  BrainCircuit
} from 'lucide-react';
import { aiAPI } from '../../services/api';

export const AIInsightsPage = () => {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const res = await aiAPI.getBusinessInsights();
      if (res.data.success) {
        setInsights(res.data.insights);
      }
    } catch (err) {
      console.error('Error fetching AI business insights:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-32 text-slate-400 flex items-center justify-center gap-2 text-sm">
        <RefreshCw className="w-5 h-5 animate-spin text-purple-400" />
        <span>Synthesizing natural language executive business intelligence...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              AI Business Strategist
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold shadow-glow">
              Executive AI
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Natural-language strategic insights synthesized directly from customer buying patterns, churn risks, and cross-sell associations.
          </p>
        </div>

        <button
          onClick={fetchInsights}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4 text-purple-400" />
          <span>Regenerate Insights</span>
        </button>
      </div>

      {/* Executive Summary Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-purple-950/80 via-slate-900 to-indigo-950/80 border border-purple-500/30 shadow-2xl space-y-3">
        <div className="flex items-center gap-2 text-purple-300 text-xs font-bold uppercase tracking-wider">
          <BrainCircuit className="w-5 h-5 text-purple-400 animate-pulse" />
          <span>Executive Summary & Commercial Outlook</span>
        </div>
        <p className="text-base sm:text-lg font-semibold text-white leading-relaxed">
          {insights?.executive_summary ||
            "Store revenue is currently propelled by High-Value Champions with strong repeat purchases in Electronics and Fashion."}
        </p>
      </div>

      {/* Grid: Key Findings & Churn Risk */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Key Findings */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-sky-400 text-sm font-bold">
            <TrendingUp className="w-5 h-5" />
            <span>Key Performance Discoveries</span>
          </div>

          <div className="space-y-3">
            {insights?.key_findings && insights.key_findings.map((item, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Churn Risk Analysis */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-rose-500/20 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-rose-400 text-sm font-bold">
              <ShieldAlert className="w-5 h-5" />
              <span>Customer Churn Risk Analysis</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed bg-rose-950/20 p-4 rounded-2xl border border-rose-500/20">
              {insights?.churn_risk_analysis ||
                "RFM monitoring identified inactive customer cohorts that require automated re-engagement workflows."}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 space-y-1">
            <span className="font-semibold text-slate-300 block">Recommended Action:</span>
            <span>Trigger automated email sequences with personalized 15% discount vouchers tailored to each customer's most purchased category.</span>
          </div>
        </div>

      </div>

      {/* Grid: Revenue Drivers & Cross-Sell Opportunities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Revenue Drivers */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold">
            <Target className="w-5 h-5" />
            <span>Revenue Growth Drivers</span>
          </div>

          <div className="space-y-3">
            {insights?.revenue_growth_drivers && insights.revenue_growth_drivers.map((driver, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300 leading-relaxed">{driver}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Cross-Sell & Bundling Opportunities */}
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-indigo-400 text-sm font-bold">
            <Layers className="w-5 h-5" />
            <span>Cross-Selling & Bundle Strategies</span>
          </div>

          <div className="space-y-3">
            {insights?.cross_sell_opportunities && insights.cross_sell_opportunities.map((opp, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300 leading-relaxed">{opp}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Actionable Recommendations Checklist */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-purple-500/30 space-y-4">
        <div className="flex items-center gap-2 text-purple-300 text-sm font-bold">
          <Sparkles className="w-5 h-5 text-purple-400" />
          <span>Actionable Strategic Next Steps</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {insights?.actionable_recommendations && insights.actionable_recommendations.map((rec, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <span className="text-[10px] font-mono font-bold text-purple-400 uppercase">Priority {idx + 1}</span>
              <p className="text-xs text-slate-200 leading-relaxed">{rec}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default AIInsightsPage;
