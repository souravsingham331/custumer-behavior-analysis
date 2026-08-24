import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Star,
  ShoppingBag,
  Check,
  Plus,
  Minus,
  Sparkles,
  ArrowLeft,
  Package,
  Layers,
  RefreshCw,
  Zap,
  TrendingUp
} from 'lucide-react';
import { productAPI, aiAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import ProductCard from '../../components/ProductCard';

export const ProductDetailsPage = () => {
  const { id } = useParams();
  const { addToCart, cartItems } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [bundle, setBundle] = useState({ frequently_bought_together: [], similar_products: [] });
  const [quantity, setQuantity] = useState(1);
  const [aiExplanation, setAiExplanation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bundleAdded, setBundleAdded] = useState(false);

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const fetchProductDetails = async () => {
    setLoading(true);
    setBundleAdded(false);
    try {
      const res = await productAPI.getProductById(id);
      if (res.data.success) {
        setProduct(res.data.product);
        if (res.data.bundle) {
          setBundle(res.data.bundle);
        }

        // Fetch AI Explanation for this product
        try {
          const expRes = await aiAPI.explainRecommendation({
            customerId: user?.id,
            productId: id
          });
          if (expRes.data.success) {
            setAiExplanation(expRes.data);
          }
        } catch (e) {
          console.warn('AI explanation fetch notice:', e.message);
        }
      }
    } catch (err) {
      console.error('Error fetching product details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBundleToCart = () => {
    if (!product) return;
    addToCart(product, 1);
    bundle.frequently_bought_together.forEach(item => {
      addToCart({
        id: item.id || item.product_id,
        product_id: item.id || item.product_id,
        name: item.name,
        price: item.price,
        category: item.category,
        image_url: item.image_url
      }, 1);
    });
    setBundleAdded(true);
  };

  if (loading) {
    return (
      <div className="text-center py-28 text-slate-400 flex items-center justify-center gap-2 text-sm">
        <RefreshCw className="w-5 h-5 animate-spin text-sky-400" />
        <span>Loading product details & AI associations...</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20 space-y-4">
        <h2 className="text-xl font-bold text-white">Product Not Found</h2>
        <Link to="/products" className="text-xs text-sky-400 font-semibold hover:underline">
          &larr; Back to Catalog
        </Link>
      </div>
    );
  }

  const isCurrentInCart = cartItems.some(it => it.id === product.id || it.product_id === product.id);

  // Bundle Total calculation
  const bundleItems = [product, ...bundle.frequently_bought_together.slice(0, 2)];
  const bundlePriceTotal = bundleItems.reduce((s, it) => s + parseFloat(it.price || 0), 0);
  const bundleDiscounted = bundlePriceTotal * 0.90; // 10% bundle discount

  return (
    <div className="space-y-12 pb-16">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link to="/products" className="hover:text-white flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Catalog
        </Link>
        <span>/</span>
        <span className="text-slate-500">{product.category}</span>
        <span>/</span>
        <span className="text-slate-300 truncate max-w-xs">{product.name}</span>
      </div>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

        {/* Product Image Gallery */}
        <div className="relative aspect-square rounded-3xl overflow-hidden bg-slate-800 border border-slate-700/80 shadow-2xl">
          <img
            src={product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600'}
            alt={product.name}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute top-4 left-4">
            <span className="text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-slate-950/80 text-sky-400 border border-slate-700 backdrop-blur-md">
              {product.category}
            </span>
          </div>
        </div>

        {/* Product Details & Purchasing */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {product.brand || 'Nexus Brand'}
              </span>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-amber-400 text-xs font-bold">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{product.rating ? Number(product.rating).toFixed(1) : '4.8'}</span>
                <span className="text-slate-500 font-normal">/ 5.0</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-white">
                ${parseFloat(product.price).toFixed(2)}
              </span>
              <span className="text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                In Stock ({product.stock} available)
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-2">
              {product.description}
            </p>

            {product.tags && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {product.tags.split(' ').map((tag, i) => (
                  <span key={i} className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800/80 text-slate-400 border border-slate-700">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* AI Explanation Callout */}
          {aiExplanation && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/60 to-purple-950/60 border border-indigo-500/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Why This Matches Your Profile:</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {aiExplanation.explanation}
              </p>
            </div>
          )}

          {/* Quantity & CTA */}
          <div className="pt-4 border-t border-slate-800 space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center bg-slate-800 rounded-xl p-1 border border-slate-700">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 text-slate-400 hover:text-white"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-mono font-bold text-white">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock || 10, quantity + 1))}
                  className="p-2 text-slate-400 hover:text-white"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => addToCart(product, quantity)}
                className={`flex-1 py-3.5 px-6 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-glow ${
                  isCurrentInCart
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                    : 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white hover:from-sky-400 hover:to-indigo-500'
                }`}
              >
                {isCurrentInCart ? (
                  <>
                    <Check className="w-5 h-5" /> Added to Cart ({quantity})
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5" /> Add to Cart • ${(product.price * quantity).toFixed(2)}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Frequently Bought Together Bundle */}
      {bundle.frequently_bought_together && bundle.frequently_bought_together.length > 0 && (
        <section className="glass-card p-6 sm:p-8 rounded-3xl border border-indigo-500/20 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Frequently Bought Together</h3>
                <p className="text-xs text-slate-400">Discovered via Market Basket Association Rule Mining</p>
              </div>
            </div>

            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
              Bundle & Save 10%
            </span>
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-between gap-6 pt-2">
            {/* Bundle Items Flow */}
            <div className="flex flex-wrap items-center gap-3">
              {bundleItems.map((item, idx) => (
                <React.Fragment key={item.id || item.product_id || idx}>
                  {idx > 0 && <span className="text-slate-500 font-bold text-lg">+</span>}
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-900/80 border border-slate-700/80 max-w-xs">
                    <img
                      src={item.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300'}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover bg-slate-800"
                    />
                    <div>
                      <h4 className="text-xs font-semibold text-white line-clamp-1">{item.name}</h4>
                      <span className="text-xs font-bold text-sky-400 font-mono">
                        ${parseFloat(item.price).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </React.Fragment>
              ))}
            </div>

            {/* Bundle Price & 1-Click Buy */}
            <div className="flex items-center gap-4 bg-slate-900/90 p-4 rounded-2xl border border-slate-700 shrink-0">
              <div>
                <span className="text-[10px] text-slate-400 line-through block">
                  Total: ${bundlePriceTotal.toFixed(2)}
                </span>
                <span className="text-lg font-bold text-emerald-400 font-mono">
                  ${bundleDiscounted.toFixed(2)}
                </span>
              </div>
              <button
                onClick={handleAddBundleToCart}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold hover:from-emerald-400 hover:to-teal-500 transition-all shadow-md flex items-center gap-1.5"
              >
                {bundleAdded ? (
                  <>
                    <Check className="w-4 h-4" /> Bundle Added!
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> Add All {bundleItems.length} to Cart
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Similar Products */}
      {bundle.similar_products && bundle.similar_products.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            <h3 className="text-lg font-bold text-white">Similar Products You Might Like</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {bundle.similar_products.map(prod => (
              <ProductCard key={prod.id || prod.product_id} product={prod} />
            ))}
          </div>
        </section>
      )}

    </div>
  );
};

export default ProductDetailsPage;
