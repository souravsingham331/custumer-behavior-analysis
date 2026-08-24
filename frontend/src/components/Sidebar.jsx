import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Cpu,
  UploadCloud,
  Sparkles,
  ArrowLeft,
  Activity,
  Zap
} from 'lucide-react';

export const Sidebar = () => {
  const adminNav = [
    { name: 'Executive Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Customer Segmentation (RFM)', path: '/admin/customers', icon: Users },
    { name: 'Product Inventory', path: '/admin/products', icon: Package },
    { name: 'Order Transactions', path: '/admin/orders', icon: ShoppingCart },
    { name: 'ML Model Evaluation', path: '/admin/evaluation', icon: Cpu, badge: 'ML' },
    { name: 'Dataset Pipeline', path: '/admin/dataset', icon: UploadCloud },
    { name: 'AI Business Strategist', path: '/admin/ai-insights', icon: Sparkles, badge: 'AI' },
  ];

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col shrink-0 min-h-screen">
      {/* Sidebar Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/30">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide">Admin Portal</h2>
            <p className="text-[11px] text-purple-400 font-mono">Analytics & ML Ops</p>
          </div>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Management & Intelligence
        </div>
        {adminNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-purple-500/30 text-purple-200 border border-purple-400/40">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer Return link */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/50">
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Storefront</span>
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
