"use client";

import React, { useEffect, useState } from "react";
import {
  Package,
  ShoppingCart,
  TrendingUp,
  Percent,
  Sparkles,
  ArrowRight,
  Zap,
} from "lucide-react";
import { api } from "@/lib/api";
import { ProductAnalytics } from "@/types";
import { formatCurrency } from "@/lib/utils";

export default function ProductsPage() {
  const [data, setData] = useState<ProductAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await api.getProductAnalytics();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Product Analytics & Market Basket Association Rules
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Frequently purchased combinations, cross-sell recommendations, and product profitability.
        </p>
      </div>

      {/* KPI Overview */}
      {data && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <span className="text-xs text-muted-foreground font-semibold block mb-1">Average Basket Size</span>
            <div className="text-2xl font-bold text-foreground">{data.avg_basket_size} items</div>
            <p className="text-[11px] text-muted-foreground mt-1">Average units per checkout</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <span className="text-xs text-muted-foreground font-semibold block mb-1">Repeat Purchase Rate</span>
            <div className="text-2xl font-bold text-emerald-500">{data.repeat_purchase_rate}%</div>
            <p className="text-[11px] text-muted-foreground mt-1">Customers with 2+ completed orders</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <span className="text-xs text-muted-foreground font-semibold block mb-1">Association Rules Discovered</span>
            <div className="text-2xl font-bold text-blue-500">{data.association_rules.length} High-Lift Pairs</div>
            <p className="text-[11px] text-muted-foreground mt-1">Cross-selling opportunities with Lift &gt; 1.1</p>
          </div>
        </div>
      )}

      {/* Market Basket Association Rules (Cross-Selling Engine) */}
      {data && data.association_rules.length > 0 && (
        <div className="p-5 rounded-2xl bg-card border border-border shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Market Basket Analysis (Apriori Association Rules)
              </h3>
              <p className="text-xs text-muted-foreground">
                Statistical co-occurrence patterns mined from multi-item order baskets
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">
              Cross-Sell AI
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.association_rules.map((rule, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-muted/40 border border-border/80 space-y-3 hover:border-primary/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-foreground">
                  <div className="flex items-center gap-2 flex-1 truncate">
                    <span className="text-primary font-semibold truncate">{rule.item_a}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                    <span className="text-emerald-500 font-semibold truncate">{rule.item_b}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-primary/20 text-primary font-bold text-xs">
                    {rule.lift}x Lift
                  </span>
                </div>

                <p className="text-xs text-muted-foreground">
                  {rule.recommendation_text}
                </p>

                <div className="flex items-center gap-4 text-[11px] text-muted-foreground pt-1 border-t border-border/40">
                  <span>Support: <strong className="text-foreground">{rule.support}%</strong></span>
                  <span>Confidence: <strong className="text-foreground">{rule.confidence}%</strong></span>
                  <span>Lift: <strong className="text-emerald-400">{rule.lift}x</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Products Performance Table */}
      {data && (
        <div className="p-5 rounded-2xl bg-card border border-border shadow-sm">
          <h3 className="text-sm font-bold text-foreground mb-1">Top Performing Products</h3>
          <p className="text-xs text-muted-foreground mb-4">Ranked by revenue contribution and gross profit margin</p>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                  <th className="py-2.5 px-3">Product Name</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3 text-right">Unit Price</th>
                  <th className="py-2.5 px-3 text-center">Units Sold</th>
                  <th className="py-2.5 px-3 text-right">Total Revenue</th>
                  <th className="py-2.5 px-3 text-right">Estimated Profit</th>
                  <th className="py-2.5 px-3 text-center">Orders</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {data.top_products.map((p) => (
                  <tr key={p.product_key} className="hover:bg-muted/30 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-foreground">{p.name}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground">
                        {p.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-medium text-foreground">{formatCurrency(p.unit_price)}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-foreground">{p.total_units_sold}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-foreground">{formatCurrency(p.total_revenue)}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-emerald-500">{formatCurrency(p.total_profit)}</td>
                    <td className="py-2.5 px-3 text-center text-muted-foreground">{p.order_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
