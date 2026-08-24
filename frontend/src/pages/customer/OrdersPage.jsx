import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Calendar, DollarSign, ArrowRight, RefreshCw, ShoppingBag, CheckCircle } from 'lucide-react';
import { orderAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const OrdersPage = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orderAPI.getMyOrders();
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">

      {/* Header */}
      <div className="border-b border-slate-800 pb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Order History</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review your past purchases and track order transactions.
          </p>
        </div>
        <Link
          to="/my-analytics"
          className="text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700"
        >
          <span>Purchase Analytics</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="text-center py-20 text-slate-400 flex items-center justify-center gap-2 text-sm">
          <RefreshCw className="w-4 h-4 animate-spin text-sky-400" />
          <span>Loading your order history...</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800 space-y-4">
          <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No orders placed yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Once you make your first purchase, your items and transaction details will appear here.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 text-white text-xs font-bold hover:bg-sky-400 shadow-glow transition-all"
          >
            Start Shopping &rarr;
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="glass-card rounded-2xl border border-slate-800 overflow-hidden"
            >
              {/* Order Header Bar */}
              <div className="p-4 bg-slate-950/60 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-4">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">Order ID</span>
                    <span className="font-mono font-bold text-white">{order.id}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">Date</span>
                    <span className="text-slate-300">{order.order_date || 'Recent'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block">Total Amount</span>
                    <span className="font-mono font-bold text-sky-400 text-sm">
                      ${parseFloat(order.total_amount).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold text-[11px]">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span className="capitalize">{order.status || 'Delivered'}</span>
                  </div>
                </div>
              </div>

              {/* Order Items Table */}
              <div className="p-4 divide-y divide-slate-800/50">
                {order.items && order.items.map((item, idx) => (
                  <div key={item.id || idx} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 font-mono text-xs shrink-0">
                        <Package className="w-4 h-4 text-sky-400" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-white">{item.product_name || `Product #${item.product_id}`}</h4>
                        <span className="text-[10px] text-slate-400">{item.category || 'General'}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-bold text-white font-mono">
                        ${parseFloat(item.price).toFixed(2)} &times; {item.quantity}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        = ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default OrdersPage;
