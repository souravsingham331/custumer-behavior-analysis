"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  UserPlus,
  Repeat,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Clock,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { FilterBar } from "@/components/layout/FilterBar";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { useFilters } from "@/context/FilterContext";
import { api } from "@/lib/api";
import { DashboardSummary } from "@/types";
import { formatCurrency, formatNumber } from "@/lib/utils";
import Link from "next/link";

const COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ec4899", "#06b6d4", "#ef4444", "#6b7280"];

export default function DashboardPage() {
  const { filters, getQueryParams } = useFilters();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const queryParams = getQueryParams();
      const res = await api.getDashboardSummary(queryParams);
      setData(res);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard metrics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filters]);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <FilterBar />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-card border border-border animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 rounded-xl bg-card border border-border animate-pulse" />
          <div className="h-80 rounded-xl bg-card border border-border animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-12 text-center">
        <div className="inline-flex p-3 rounded-full bg-red-500/10 text-red-500 mb-3">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-1">Could Not Load Analytics</h3>
        <p className="text-xs text-muted-foreground mb-4">{error || "Backend server may still be initializing."}</p>
        <button
          onClick={loadData}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      </div>
    );
  }

  const { kpis } = data;

  return (
    <div className="space-y-6">
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Executive Behavior Dashboard
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real-time customer segmentation, revenue momentum, and predictive behavioral analytics.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card hover:bg-muted text-xs font-medium border border-border text-foreground transition-colors shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link
            href="/reports"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-xs font-semibold text-primary-foreground transition-colors shadow-sm shadow-primary/20"
          >
            <span>Export Report</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Global Filter Bar */}
      <FilterBar />

      {/* 10 KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <KpiCard data={kpis.total_customers} icon={<Users className="w-4 h-4" />} />
        <KpiCard data={kpis.active_customers} icon={<UserCheck className="w-4 h-4" />} />
        <KpiCard data={kpis.new_customers} icon={<UserPlus className="w-4 h-4" />} />
        <KpiCard data={kpis.returning_customers} icon={<Repeat className="w-4 h-4" />} />
        <KpiCard data={kpis.total_revenue} icon={<DollarSign className="w-4 h-4" />} />
        <KpiCard data={kpis.average_order_value} icon={<ShoppingCart className="w-4 h-4" />} />
        <KpiCard data={kpis.customer_lifetime_value} icon={<TrendingUp className="w-4 h-4" />} />
        <KpiCard data={kpis.retention_rate} icon={<ShieldCheck className="w-4 h-4" />} />
        <KpiCard data={kpis.churn_rate} icon={<AlertTriangle className="w-4 h-4" />} />
        <KpiCard data={kpis.purchase_frequency} icon={<Clock className="w-4 h-4" />} />
      </div>

      {/* 10 Core Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Revenue Over Time */}
        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Revenue & Order Trend</h3>
              <p className="text-xs text-muted-foreground">Historical monthly sales trajectory</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 border border-blue-500/20">
              Monthly
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.revenue_over_time} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickFormatter={(val) => `$${val > 999 ? (val/1000).toFixed(0) + 'k' : val}`} />
                <Tooltip
                  formatter={(val: any) => [formatCurrency(Number(val)), "Revenue"]}
                  contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: New vs Returning Customers */}
        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">New vs Returning Customers</h3>
              <p className="text-xs text-muted-foreground">Acquisition vs Retention balance over time</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.customer_types} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <Tooltip contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }} />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                <Bar dataKey="new" name="New Customers" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="returning" name="Returning Customers" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Customer Retention & Churn Trend */}
        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Retention & Churn Trajectory</h3>
              <p className="text-xs text-muted-foreground">Monthly customer retention rate vs baseline</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.retention_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} unit="%" />
                <Tooltip
                  formatter={(val: any) => [`${val}%`, "Rate"]}
                  contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }}
                />
                <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
                <Line type="monotone" dataKey="retention_rate" name="Retention Rate" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="benchmark" name="Target Benchmark" stroke="#94a3b8" strokeDasharray="5 5" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Average Order Value Over Time */}
        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Average Order Value (AOV) Trend</h3>
              <p className="text-xs text-muted-foreground">Basket size value growth across periods</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.aov_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="aovGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickFormatter={(val) => `$${val}`} />
                <Tooltip
                  formatter={(val: any) => [formatCurrency(Number(val)), "AOV"]}
                  contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }}
                />
                <Area type="monotone" dataKey="aov" stroke="#ec4899" strokeWidth={2.5} fillOpacity={1} fill="url(#aovGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 5: Revenue by Customer Segment */}
        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Revenue by Customer Segment</h3>
              <p className="text-xs text-muted-foreground">RFM behavioral segment distribution</p>
            </div>
            <Link href="/segments" className="text-xs text-primary hover:underline font-semibold">
              Explore Segments →
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenue_by_segment} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis type="number" tick={{ fontSize: 10, fill: "#9ca3af" }} tickFormatter={(val) => `$${(val/1000).toFixed(0)}k`} />
                <YAxis dataKey="segment" type="category" tick={{ fontSize: 10, fill: "#9ca3af" }} width={90} />
                <Tooltip
                  formatter={(val: any) => [formatCurrency(Number(val)), "Revenue"]}
                  contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }}
                />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[0, 4, 4, 0]}>
                  {data.revenue_by_segment.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 6: Revenue by Product Category */}
        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Revenue by Product Category</h3>
              <p className="text-xs text-muted-foreground">Sales volume distribution across catalog</p>
            </div>
            <Link href="/products" className="text-xs text-primary hover:underline font-semibold">
              Products & Basket →
            </Link>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.revenue_by_category}
                  dataKey="revenue"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={3}
                  label={({ name, percent }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {data.revenue_by_category.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => [formatCurrency(Number(val)), "Revenue"]}
                  contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 7: Customer Acquisition by Channel */}
        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Acquisition Channel Performance</h3>
              <p className="text-xs text-muted-foreground">Where your highest volume customers originate</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.acquisition_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="channel" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <Tooltip
                  formatter={(val: any) => [`${val} customers`, "Acquired"]}
                  contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }}
                />
                <Bar dataKey="customers" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 8: Purchase Frequency Distribution */}
        <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Purchase Frequency Distribution</h3>
              <p className="text-xs text-muted-foreground">Customer order count tier breakdown</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.purchase_frequency_dist} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <Tooltip
                  formatter={(val: any, name: any, item: any) => [`${val} customers (${item.payload.share_pct}%)`, "Count"]}
                  contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }}
                />
                <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Geographic Distribution Summary Table */}
      <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-foreground">Geographic Customer & Revenue Distribution</h3>
            <p className="text-xs text-muted-foreground">Global sales penetration across key country markets</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2.5 px-3">Country</th>
                <th className="py-2.5 px-3 text-right">Customers</th>
                <th className="py-2.5 px-3 text-right">Total Revenue</th>
                <th className="py-2.5 px-3 text-right">Customer Share</th>
                <th className="py-2.5 px-3">Market Share Bar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {data.geographic_distribution.map((geo) => (
                <tr key={geo.country} className="hover:bg-muted/30 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-foreground">{geo.country}</td>
                  <td className="py-2.5 px-3 text-right font-medium text-foreground">{geo.customers.toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-foreground">{formatCurrency(geo.revenue)}</td>
                  <td className="py-2.5 px-3 text-right text-muted-foreground">{geo.share_pct}%</td>
                  <td className="py-2.5 px-3 w-48">
                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${Math.min(100, Math.max(5, geo.share_pct * 2))}%` }}
                      />
                    </div>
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
