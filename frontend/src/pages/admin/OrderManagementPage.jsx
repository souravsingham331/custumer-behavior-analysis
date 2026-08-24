import React, { useState, useEffect } from 'react';
import { ShoppingCart, Search, RefreshCw, CheckCircle, Package, DollarSign } from 'lucide-react';
import { orderAPI } from '../../services/api';

export const OrderManagementPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orderAPI.getAllOrders();
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (err) {
      console.error('Error fetching admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = orders.filter(o =>
    o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (o.customer?.name && o.customer.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (o.customer?.email && o.customer.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-8 pb-16">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Order & Transaction Stream
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time feed of completed customer transactions powering the recommendation training matrix.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4 text-purple-400" />
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-4 glass-card p-4 rounded-2xl">
        <div className="relative max-w-sm w-full">
          <input
            type="text"
            placeholder="Search by order ID or customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800 text-white text-xs rounded-xl pl-8 pr-3 py-2 border border-slate-700 focus:outline-none focus:border-purple-500"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
        </div>
        <span className="text-xs text-slate-400">
          Total Transactions: <span className="text-white font-bold">{orders.length}</span>
        </span>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="text-center py-20 text-slate-400 flex items-center justify-center gap-2 text-sm">
          <RefreshCw className="w-4 h-4 animate-spin text-purple-400" />
          <span>Loading transaction stream...</span>
        </div>
      ) : (
        <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Items Purchased</th>
                  <th className="p-4 text-right">Total Amount</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-4 font-mono font-bold text-sky-400">{order.id}</td>

                    <td className="p-4">
                      <div className="font-semibold text-white">{order.customer?.name || 'Customer'}</div>
                      <div className="text-[10px] text-slate-400">{order.customer?.email || order.customer_id}</div>
                    </td>

                    <td className="p-4 text-slate-300 font-mono text-[11px]">{order.order_date || 'Recent'}</td>

                    <td className="p-4">
                      <div className="space-y-1">
                        {order.items && order.items.map((it, idx) => (
                          <div key={idx} className="text-[11px] text-slate-300 flex items-center gap-1.5">
                            <span className="text-slate-500">•</span>
                            <span className="truncate max-w-xs">{it.product_name || `Product #${it.product_id}`}</span>
                            <span className="font-mono text-slate-500">(&times;{it.quantity})</span>
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="p-4 text-right font-mono font-bold text-emerald-400 text-sm">
                      ${parseFloat(order.total_amount).toFixed(2)}
                    </td>

                    <td className="p-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold uppercase tracking-wider">
                        <CheckCircle className="w-3 h-3" /> Completed
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default OrderManagementPage;
