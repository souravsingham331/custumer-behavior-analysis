import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Star, ShoppingBag, Check, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const RecommendationCard = ({ recommendation }) => {
  const { addToCart, cartItems } = useCart();
  const [showBreakdown, setShowBreakdown] = useState(false);

  const isItemInCart = cartItems.some(
    it => it.id === recommendation.product_id || it.product_id === recommendation.product_id
  );

  const matchPercent = Math.min(99, Math.max(65, Math.round((recommendation.score || 0.85) * 100)));
  const breakdown = recommendation.algorithm_breakdown || {
    collaborative: 0.4,
    content: 0.3,
    association: 0.2,
    popularity: 0.1
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden border border-indigo-500/20 hover:border-indigo-400/50 transition-all flex flex-col justify-between group">
      <div>
        {/* Top Header & AI Match Badge */}
        <div className="relative aspect-video sm:aspect-square overflow-hidden bg-slate-800">
          <img
            src={recommendation.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'}
            alt={recommendation.product_name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent"></div>

          {/* AI Score Badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{matchPercent}% AI Match</span>
          </div>

          <div className="absolute top-3 right-3 flex items-center gap-1 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-full text-amber-400 text-xs font-bold border border-slate-700">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span>{recommendation.rating || 4.8}</span>
          </div>

          {/* Bottom Title Overlay on Mobile/Card */}
          <div className="absolute bottom-3 left-3 right-3">
            <span className="text-[10px] uppercase font-bold text-sky-400 tracking-wider">
              {recommendation.category || 'Featured'}
            </span>
            <Link to={`/products/${recommendation.product_id}`}>
              <h4 className="text-sm font-bold text-white line-clamp-1 group-hover:text-sky-300 transition-colors">
                {recommendation.product_name}
              </h4>
            </Link>
          </div>
        </div>

        {/* AI Explanation Box */}
        <div className="p-4 space-y-3">
          <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/20 text-xs text-indigo-200">
            <div className="flex items-center gap-1.5 text-indigo-300 font-semibold mb-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Why We Recommend This:</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {recommendation.explanation ||
                "Based on similar customers' purchase journeys and your affinity for high-performance accessories."}
            </p>
          </div>

          {/* Collapsible Hybrid Breakdown */}
          <div>
            <button
              onClick={() => setShowBreakdown(!showBreakdown)}
              className="flex items-center justify-between w-full text-[11px] font-semibold text-slate-400 hover:text-slate-200 transition-colors"
            >
              <span>Hybrid Model Contribution</span>
              {showBreakdown ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showBreakdown && (
              <div className="mt-2 space-y-1.5 p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px]">
                <div className="flex justify-between text-slate-400">
                  <span>Collaborative Filtering:</span>
                  <span className="text-sky-400 font-mono">{(breakdown.collaborative * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Content Similarity:</span>
                  <span className="text-purple-400 font-mono">{(breakdown.content * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Association Rules:</span>
                  <span className="text-emerald-400 font-mono">{(breakdown.association * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Popularity Momentum:</span>
                  <span className="text-amber-400 font-mono">{(breakdown.popularity * 100).toFixed(0)}%</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer / Price & Add to Cart */}
      <div className="p-4 pt-0">
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block">Price</span>
            <span className="text-base font-bold text-white">
              ${parseFloat(recommendation.price || 49.99).toFixed(2)}
            </span>
          </div>

          <button
            onClick={() => addToCart({
              id: recommendation.product_id,
              product_id: recommendation.product_id,
              name: recommendation.product_name,
              price: recommendation.price,
              category: recommendation.category,
              image_url: recommendation.image_url
            })}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md ${
              isItemInCart
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-gradient-to-r from-indigo-600 to-sky-500 text-white hover:from-indigo-500 hover:to-sky-400 hover:shadow-glow'
            }`}
          >
            {isItemInCart ? (
              <>
                <Check className="w-4 h-4" /> In Cart
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" /> Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecommendationCard;
