import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, TrendingUp, ShieldCheck, Zap, Layers, RefreshCw } from 'lucide-react';
import { productAPI, recommendationAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ProductCard from '../../components/ProductCard';
import RecommendationCard from '../../components/RecommendationCard';

export const HomePage = ({ onOpenAIChat }) => {
  const { user, isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState(['All']);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, [user]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      // Fetch Products
      const prodRes = await productAPI.getProducts();
      if (prodRes.data.success) {
        setProducts(prodRes.data.products);
        setCategories(prodRes.data.categories || ['All']);
      }

      // Fetch Personalized Recommendations (or Cold Start if new user)
      const recRes = await recommendationAPI.getRecommendations(user?.id, { top_k: 4 });
      if (recRes.data.success && recRes.data.recommendations) {
        setRecommendations(recRes.data.recommendations);
      }
    } catch (err) {
      console.error('Error fetching home data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="space-y-12 pb-16">

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-900 border border-slate-800 p-8 sm:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-96 h-96 rounded-full bg-sky-500/10 blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl pointer-events-none"></div>

        <div className="relative max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-sky-400 animate-pulse" />
            <span>Next-Generation AI & ML Recommendation Engine</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Intelligent E-Commerce, <br />
            <span className="bg-gradient-to-r from-sky-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
              Personalized for Every Shopper.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Powered by a 4-way hybrid machine learning algorithm (Collaborative Filtering, Content-Based TF-IDF, Market Basket Association Rules, and Trend Velocity) with real-time AI explanations.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/products"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-bold flex items-center gap-2 hover:from-sky-400 hover:to-indigo-500 transition-all shadow-glow hover:scale-105"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              onClick={onOpenAIChat}
              className="px-5 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 text-sm font-semibold flex items-center gap-2 transition-all"
            >
              <Sparkles className="w-4 h-4 text-sky-400" />
              <span>Ask AI Assistant</span>
            </button>

            <Link
              to="/my-analytics"
              className="px-5 py-3 rounded-xl bg-indigo-950/40 hover:bg-indigo-900/40 border border-indigo-500/30 text-indigo-200 text-sm font-semibold transition-all"
            >
              <span>View My RFM Analytics</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Recommended For You Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600/30 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-xl font-bold text-white tracking-tight">Recommended For You</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold">
                Hybrid AI
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Personalized suggestions computed using collaborative patterns, category affinities, and association rules.
            </p>
          </div>

          <Link
            to="/recommendations"
            className="text-xs text-sky-400 font-semibold hover:text-sky-300 flex items-center gap-1"
          >
            <span>View All AI Picks</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400 flex items-center justify-center gap-2 text-sm">
            <RefreshCw className="w-4 h-4 animate-spin text-sky-400" />
            <span>Computing personalized recommendations...</span>
          </div>
        ) : recommendations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendations.slice(0, 4).map((rec) => (
              <RecommendationCard key={rec.product_id} recommendation={rec} />
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-400">
            No recommendations generated yet. Browse products to calibrate your personalized engine!
          </div>
        )}
      </section>

      {/* Catalog & Category Explorer */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Explore Catalog</h2>
            <p className="text-xs text-slate-400 mt-1">
              High quality electronics, apparel, lifestyle, fitness, and productivity essentials.
            </p>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory.toLowerCase() === cat.toLowerCase()
                    ? 'bg-sky-500 text-white shadow-glow'
                    : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {filteredProducts.length > 8 && (
          <div className="text-center pt-4">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-bold transition-all"
            >
              <span>View All {filteredProducts.length} Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </section>

      {/* Architecture Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        <div className="p-6 rounded-2xl glass-card border border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-white">Hybrid Recommendation Engine</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Blends Collaborative Filtering, Content-Based TF-IDF, Apriori Association Rules, and Trend Velocity with configurable weights.
          </p>
        </div>

        <div className="p-6 rounded-2xl glass-card border border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-white">RFM Behavioral Analytics</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Real-time scoring of Recency, Frequency, and Monetary parameters to segment users and calculate Customer Lifetime Value (CLV).
          </p>
        </div>

        <div className="p-6 rounded-2xl glass-card border border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-white">Transparent AI Reasoning</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Every product recommendation and executive intelligence report includes natural-language rationale grounded in historical data.
          </p>
        </div>
      </section>

    </div>
  );
};

export default HomePage;
