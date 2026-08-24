import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Eye, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const ProductCard = ({ product }) => {
  const { addToCart, cartItems } = useCart();

  const isItemInCart = cartItems.some(
    it => it.id === product.id || it.product_id === product.id
  );

  return (
    <div className="group glass-card rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1">
      {/* Image & Badges */}
      <div className="relative aspect-square overflow-hidden bg-slate-800">
        <img
          src={product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-900/80 text-sky-400 border border-slate-700/80 backdrop-blur-md">
            {product.category}
          </span>
          {product.stock <= 5 && product.stock > 0 && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/80 text-white backdrop-blur-md">
              Only {product.stock} left
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3">
          <div className="flex items-center gap-1 bg-slate-900/80 backdrop-blur-md px-2 py-1 rounded-full border border-slate-700/80 text-amber-400 text-xs font-bold">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span>{product.rating ? Number(product.rating).toFixed(1) : '4.5'}</span>
          </div>
        </div>

        {/* Quick View overlay */}
        <Link
          to={`/products/${product.id}`}
          className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white text-xs font-semibold"
        >
          <span className="px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700 backdrop-blur-md flex items-center gap-1.5 hover:bg-sky-600 transition-colors">
            <Eye className="w-4 h-4" /> View Details
          </span>
        </Link>
      </div>

      {/* Info & CTA */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="text-[11px] text-slate-400 font-medium mb-1">{product.brand || 'Nexus'}</div>
          <Link to={`/products/${product.id}`} className="block">
            <h3 className="text-sm font-semibold text-slate-100 line-clamp-2 group-hover:text-sky-400 transition-colors leading-snug">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400">Price</span>
            <div className="text-lg font-bold text-white tracking-tight">
              ${parseFloat(product.price).toFixed(2)}
            </div>
          </div>

          <button
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm ${
              product.stock === 0
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : isItemInCart
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-sky-500 text-white hover:bg-sky-400 hover:shadow-glow'
            }`}
          >
            {isItemInCart ? (
              <>
                <Check className="w-4 h-4" /> Added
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

export default ProductCard;
