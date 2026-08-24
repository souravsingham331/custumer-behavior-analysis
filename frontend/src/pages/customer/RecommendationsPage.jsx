import React, { useState, useEffect } from 'react';
import { Sparkles, Sliders, RefreshCw, Layers, Zap, Info } from 'lucide-react';
import { recommendationAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import RecommendationCard from '../../components/RecommendationCard';

export const RecommendationsPage = () => {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [weights, setWeights] = useState({
    collaborative: 0.40,
    content: 0.30,
    association: 0.20,
    popularity: 0.10
  });
  const [showWeightSliders, setShowWeightSliders] = useState(false);

  useEffect(() => {
    fetchRecommendations();
  }, [user]);

  const fetchRecommendations = async (customWeights = null) => {
    setLoading(true);
    try {
      if (customWeights) {
        const res = await recommendationAPI.generateRecommendations({
          customerId: user?.id,
          weights: customWeights,
          top_k: 12
        });
        if (res.data.success) {
          setRecommendations(res.data.recommendations);
        }
      } else {
        const res = await recommendationAPI.getRecommendations(user?.id, { top_k: 12 });
        if (res.data.success) {
          setRecommendations(res.data.recommendations || []);
        }
      }
    } catch (err) {
      console.error('Error fetching recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleWeightChange = (key, val) => {
    const newWeights = { ...weights, [key]: parseFloat(val) };
    setWeights(newWeights);
  };

  const applyCustomWeights = () => {
    fetchRecommendations(weights);
  };

  const resetWeights = () => {
    const defaultW = { collaborative: 0.40, content: 0.30, association: 0.20, popularity: 0.10 };
    setWeights(defaultW);
    fetchRecommendations(defaultW);
  };

  return (
    <div className="space-y-8 pb-16">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Recommended for You
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-bold">
              AI Engine
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Personalized product discoveries synthesized across collaborative, content, and market basket algorithms.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowWeightSliders(!showWeightSliders)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <Sliders className="w-3.5 h-3.5 text-sky-400" />
            <span>{showWeightSliders ? 'Hide Model Tuning' : 'Tune Model Weights'}</span>
          </button>
          <button
            onClick={() => fetchRecommendations()}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors"
            title="Refresh Recommendations"
          >
            <RefreshCw className="w-4 h-4 text-sky-400" />
          </button>
        </div>
      </div>

      {/* Interactive Hybrid Model Tuning Panel */}
      {showWeightSliders && (
        <div className="glass-card p-6 rounded-3xl border border-sky-500/30 space-y-6 animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-bold text-white">Hybrid Recommendation Formula Tuning</h3>
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              Score = w₁·Collab + w₂·Content + w₃·Assoc + w₄·Pop
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Collaborative */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Collaborative (Peer Shoppers)</span>
                <span className="font-mono text-sky-400 font-bold">{(weights.collaborative * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={weights.collaborative}
                onChange={(e) => handleWeightChange('collaborative', e.target.value)}
                className="w-full accent-sky-500"
              />
            </div>

            {/* Content-Based */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Content Similarity (Features)</span>
                <span className="font-mono text-purple-400 font-bold">{(weights.content * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={weights.content}
                onChange={(e) => handleWeightChange('content', e.target.value)}
                className="w-full accent-purple-500"
              />
            </div>

            {/* Association Rules */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Association (Basket Lift)</span>
                <span className="font-mono text-emerald-400 font-bold">{(weights.association * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={weights.association}
                onChange={(e) => handleWeightChange('association', e.target.value)}
                className="w-full accent-emerald-500"
              />
            </div>

            {/* Popularity */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300 font-medium">Popularity / Velocity</span>
                <span className="font-mono text-amber-400 font-bold">{(weights.popularity * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={weights.popularity}
                onChange={(e) => handleWeightChange('popularity', e.target.value)}
                className="w-full accent-amber-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={resetWeights}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white text-xs font-semibold"
            >
              Reset Defaults
            </button>
            <button
              onClick={applyCustomWeights}
              className="px-4 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold shadow-glow"
            >
              Recalculate Picks
            </button>
          </div>
        </div>
      )}

      {/* Recommendations Grid */}
      {loading ? (
        <div className="text-center py-24 text-slate-400 flex items-center justify-center gap-2 text-sm">
          <RefreshCw className="w-5 h-5 animate-spin text-sky-400" />
          <span>Generating multi-algorithm hybrid recommendations...</span>
        </div>
      ) : recommendations.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800 space-y-3">
          <Sparkles className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-white">No recommendations available yet</h3>
          <p className="text-xs text-slate-400">Add products to your cart or place an order to train your model.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {recommendations.map((rec) => (
            <RecommendationCard key={rec.product_id} recommendation={rec} />
          ))}
        </div>
      )}

    </div>
  );
};

export default RecommendationsPage;
