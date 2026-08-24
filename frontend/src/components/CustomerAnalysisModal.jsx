import React, { useState } from 'react';
import { Sparkles, X, User, DollarSign, Calendar, TrendingUp, CheckCircle, ShieldAlert, Code } from 'lucide-react';

export const CustomerAnalysisModal = ({ isOpen, onClose, analysis, customerName, rfmProfile }) => {
  const [showRawJson, setShowRawJson] = useState(false);

  if (!isOpen || !analysis) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-fade-in">

        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/70 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-glow">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">AI Customer Intelligence Profile</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Requirement 17 Schema
                </span>
              </div>
              <p className="text-xs text-slate-400">Deep behavioral analysis for {customerName || 'Customer'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowRawJson(!showRawJson)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1.5 border border-slate-700"
            >
              <Code className="w-3.5 h-3.5" />
              <span>{showRawJson ? 'Formatted View' : 'Raw JSON'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {showRawJson ? (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-400 overflow-x-auto">
              <pre>{JSON.stringify(analysis, null, 2)}</pre>
            </div>
          ) : (
            <>
              {/* Executive Summary */}
              {analysis.executive_summary && (
                <div className="p-4 rounded-xl bg-gradient-to-r from-sky-950/40 to-indigo-950/40 border border-sky-500/30">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 block mb-1">
                    Executive Summary
                  </span>
                  <p className="text-sm font-semibold text-white leading-relaxed">
                    {analysis.executive_summary}
                  </p>
                </div>
              )}

              {/* Grid Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Buying Behavior */}
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                  <div className="flex items-center gap-2 text-sky-400 text-xs font-bold">
                    <User className="w-4 h-4" />
                    <span>1. Customer Buying Behavior</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {analysis.customer_buying_behavior}
                  </p>
                </div>

                {/* 2. Spending Pattern */}
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                    <DollarSign className="w-4 h-4" />
                    <span>2. Spending Pattern</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {analysis.spending_pattern}
                  </p>
                </div>

                {/* 3. Preferred Categories */}
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                  <div className="flex items-center gap-2 text-purple-400 text-xs font-bold">
                    <TrendingUp className="w-4 h-4" />
                    <span>3. Preferred Product Categories</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {Array.isArray(analysis.preferred_product_categories) ? (
                      analysis.preferred_product_categories.map((cat, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30 font-medium">
                          {cat}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-300">{analysis.preferred_product_categories}</span>
                    )}
                  </div>
                </div>

                {/* 4. Purchase Frequency */}
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
                    <Calendar className="w-4 h-4" />
                    <span>4. Purchase Frequency Analysis</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {analysis.purchase_frequency_analysis}
                  </p>
                </div>
              </div>

              {/* 5. Potential Next Purchase & Retention Strategy */}
              <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60 space-y-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                    5. Predicted Next Purchase
                  </span>
                  <h4 className="text-sm font-bold text-white mt-0.5">
                    {analysis.potential_next_purchase || 'High-affinity complementary items'}
                  </h4>
                </div>

                <div className="pt-3 border-t border-slate-700">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                    6. Retention & Growth Strategy
                  </span>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {analysis.customer_retention_strategy}
                  </p>
                </div>
              </div>

              {/* 7. Recommended Products with Rationale */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  7. Tailored Product Recommendations & AI Rationales
                </h4>
                <div className="space-y-2.5">
                  {analysis.recommended_products && analysis.recommended_products.map((rec, i) => (
                    <div key={i} className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50 flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-bold text-white">{rec.product_name}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{rec.reason}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
          >
            Close Insight
          </button>
        </div>

      </div>
    </div>
  );
};

export default CustomerAnalysisModal;
