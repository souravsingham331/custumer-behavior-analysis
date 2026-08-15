"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  DollarSign,
  Award,
  Layers,
  Sparkles,
  RefreshCw,
  ExternalLink,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import { api } from "@/lib/api";
import { CLVSummary, CustomerListItem } from "@/types";
import { formatCurrency } from "@/lib/utils";

export default function CLVPage() {
  const [summary, setSummary] = useState<CLVSummary | null>(null);
  const [topCustomers, setTopCustomers] = useState<CustomerListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCLV = async () => {
    try {
      setLoading(true);
      const sum = await api.getCLVSummary();
      setSummary(sum);

      const top = await api.getCustomers({
        sort_by: "predicted_clv",
        sort_dir: "desc",
        page_size: 10,
      });
      setTopCustomers(top.items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCLV();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Customer Lifetime Value (CLV) Analytics
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Predictive modeling and Customer Acquisition Cost (CAC) efficiency across customer tiers.
        </p>
      </div>

      {/* Summary KPI Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Avg Predicted CLV</span>
              <Sparkles className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-bold text-emerald-500">
              {formatCurrency(summary.avg_predicted_clv)}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">Expected 36-month horizon</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Avg Historical Spend</span>
              <DollarSign className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-foreground">
              {formatCurrency(summary.avg_historical_clv)}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">Realized value per customer</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Average CAC</span>
              <TrendingUp className="w-4 h-4 text-purple-500" />
            </div>
            <div className="text-2xl font-bold text-foreground">
              {formatCurrency(summary.avg_cac)}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">Blended acquisition cost</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>CLV : CAC Ratio</span>
              <Award className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-foreground">
              {summary.overall_clv_cac_ratio.toFixed(1)}x
            </div>
            <p className="text-[11px] text-emerald-400 mt-1">Target benchmark &gt; 3.0x</p>
          </div>
        </div>
      )}

      {/* Two Core Charts: CAC vs CLV by Channel & CLV Distribution */}
      {summary && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: CLV vs CAC by Channel */}
          <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
            <h3 className="text-sm font-bold text-foreground mb-1">CLV vs Customer Acquisition Cost (CAC)</h3>
            <p className="text-xs text-muted-foreground mb-4">Acquisition channel return on investment comparison</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.clv_vs_cac_by_channel} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis dataKey="channel" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickFormatter={(val) => `$${val}`} />
                  <Tooltip
                    formatter={(val: any) => [formatCurrency(Number(val)), ""]}
                    contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                  <Bar dataKey="avg_clv" name="Predicted CLV" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="avg_cac" name="Acquisition Cost (CAC)" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: CLV Distribution Buckets */}
          <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
            <h3 className="text-sm font-bold text-foreground mb-1">Customer Lifetime Value Distribution</h3>
            <p className="text-xs text-muted-foreground mb-4">Customer population count across value tiers</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.clv_distribution} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis dataKey="bucket" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} />
                  <Tooltip
                    formatter={(val: any) => [`${val} customers`, "Count"]}
                    contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }}
                  />
                  <Bar dataKey="count" name="Customers" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Segment Level CLV Table */}
      {summary && (
        <div className="p-5 rounded-2xl bg-card border border-border shadow-sm">
          <h3 className="text-sm font-bold text-foreground mb-1">Average CLV by Customer Segment</h3>
          <p className="text-xs text-muted-foreground mb-4">Historical vs predicted expansion potential per RFM tier</p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                  <th className="py-2.5 px-3">Segment Name</th>
                  <th className="py-2.5 px-3 text-center">Customers</th>
                  <th className="py-2.5 px-3 text-right">Avg Historical Spend</th>
                  <th className="py-2.5 px-3 text-right">Avg Predicted CLV</th>
                  <th className="py-2.5 px-3 text-right">Expansion Multiple</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {summary.clv_by_segment.map((seg) => {
                  const multiple = seg.avg_historical_clv > 0 ? (seg.avg_predicted_clv / seg.avg_historical_clv).toFixed(1) : "1.0";
                  return (
                    <tr key={seg.segment} className="hover:bg-muted/30 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-foreground">{seg.segment}</td>
                      <td className="py-2.5 px-3 text-center text-muted-foreground">{seg.customer_count}</td>
                      <td className="py-2.5 px-3 text-right font-medium text-foreground">{formatCurrency(seg.avg_historical_clv)}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-500">{formatCurrency(seg.avg_predicted_clv)}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-primary">{multiple}x</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Top Highest Value VIP Customers */}
      <div className="p-5 rounded-2xl bg-card border border-border shadow-sm">
        <h3 className="text-sm font-bold text-foreground mb-1">Highest Value VIP Customers</h3>
        <p className="text-xs text-muted-foreground mb-4">Top ranked accounts by predicted lifetime contribution</p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                <th className="py-2.5 px-3">Rank</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3">Segment</th>
                <th className="py-2.5 px-3 text-center">Orders</th>
                <th className="py-2.5 px-3 text-right">Historical Spend</th>
                <th className="py-2.5 px-3 text-right">Predicted CLV</th>
                <th className="py-2.5 px-3">Channel</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {topCustomers.map((c, idx) => (
                <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-primary">#{idx + 1}</td>
                  <td className="py-2.5 px-3">
                    <Link href={`/customers/${c.id}`} className="font-semibold text-foreground hover:text-primary">
                      {c.name}
                    </Link>
                    <div className="text-[11px] text-muted-foreground">{c.email}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/10 text-blue-500">
                      {c.segment}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-medium text-foreground">{c.total_orders}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-foreground">{formatCurrency(c.total_spend)}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-500">{formatCurrency(c.predicted_clv)}</td>
                  <td className="py-2.5 px-3 text-muted-foreground">{c.acquisition_channel}</td>
                  <td className="py-2.5 px-3 text-center">
                    <Link
                      href={`/customers/${c.id}`}
                      className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline font-semibold"
                    >
                      Profile <ExternalLink className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
