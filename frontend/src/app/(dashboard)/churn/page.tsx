"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ShieldCheck,
  TrendingDown,
  DollarSign,
  RefreshCw,
  Sliders,
  ExternalLink,
  Info,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { api } from "@/lib/api";
import { ChurnSummary, CustomerListItem } from "@/types";
import { formatCurrency } from "@/lib/utils";

export default function ChurnAnalysisPage() {
  const [summary, setSummary] = useState<ChurnSummary | null>(null);
  const [customers, setCustomers] = useState<CustomerListItem[]>([]);
  const [riskFilter, setRiskFilter] = useState("High");
  const [retraining, setRetraining] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadChurnData = async () => {
    try {
      setLoading(true);
      const sum = await api.getChurnSummary();
      setSummary(sum);

      const custList = await api.getCustomers({
        risk_level: riskFilter,
        sort_by: "churn_probability",
        sort_dir: "desc",
        page_size: 20,
      });
      setCustomers(custList.items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChurnData();
  }, [riskFilter]);

  const handleRetrain = async () => {
    try {
      setRetraining(true);
      await api.retrainChurnModel();
      await loadChurnData();
      alert("Random Forest Churn Model retrained successfully!");
    } catch (err) {
      alert("Failed to retrain model");
    } finally {
      setRetraining(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Machine Learning Churn Prediction
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Supervised Random Forest classification predicting customer churn probability and financial exposure.
          </p>
        </div>
        <button
          onClick={handleRetrain}
          disabled={retraining}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 text-xs font-semibold transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${retraining ? "animate-spin" : ""}`} />
          {retraining ? "Training Random Forest..." : "Retrain ML Model"}
        </button>
      </div>

      {/* Summary KPI Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Revenue at Risk</span>
              <DollarSign className="w-4 h-4 text-red-500" />
            </div>
            <div className="text-2xl font-bold text-red-500">
              {formatCurrency(summary.estimated_revenue_at_risk)}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">High & medium risk total</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>High Churn Risk</span>
              <AlertTriangle className="w-4 h-4 text-red-500" />
            </div>
            <div className="text-2xl font-bold text-foreground">
              {summary.high_risk_count.toLocaleString()}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                ({((summary.high_risk_count / summary.total_customers) * 100).toFixed(0)}%)
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">Probability &gt; 65%</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Medium Churn Risk</span>
              <TrendingDown className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-foreground">
              {summary.medium_risk_count.toLocaleString()}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                ({((summary.medium_risk_count / summary.total_customers) * 100).toFixed(0)}%)
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">Probability 35% - 65%</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Low Churn Risk</span>
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-bold text-emerald-500">
              {summary.low_risk_count.toLocaleString()}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                ({((summary.low_risk_count / summary.total_customers) * 100).toFixed(0)}%)
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">Healthy recurring accounts</p>
          </div>
        </div>
      )}

      {/* Visual Risk Breakdown & Top Factors */}
      {summary && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Donut Chart: Risk Distribution */}
          <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
            <h3 className="text-sm font-bold text-foreground mb-1">Churn Risk Tier Distribution</h3>
            <p className="text-xs text-muted-foreground mb-4">Customer population breakdown by predicted risk</p>
            <div className="h-60 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.risk_distribution}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={4}
                    label={({ name, count }) => `${name.split(' ')[0]}: ${count}`}
                  >
                    {summary.risk_distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar Chart: Feature Importances / Top Churn Drivers */}
          <div className="p-5 rounded-xl bg-card border border-border shadow-sm">
            <h3 className="text-sm font-bold text-foreground mb-1">Top Churn Risk Drivers (Feature Importance)</h3>
            <p className="text-xs text-muted-foreground mb-4">Random forest behavioral factors contributing to customer loss</p>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.top_churn_factors} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "#9ca3af" }} unit="%" />
                  <YAxis dataKey="factor" type="category" tick={{ fontSize: 9, fill: "#9ca3af" }} width={120} />
                  <Tooltip contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }} />
                  <Bar dataKey="importance" name="Importance %" fill="#ef4444" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Customer Risk List */}
      <div className="p-5 rounded-2xl bg-card border border-border shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
          <div>
            <h3 className="text-base font-bold text-foreground">
              Customers by Churn Probability
            </h3>
            <p className="text-xs text-muted-foreground">
              Prioritized accounts for immediate retention workflows and outreach
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-medium">Risk Tier:</span>
            <div className="flex rounded-lg border border-border overflow-hidden text-xs">
              {["High", "Medium", "Low"].map((tier) => (
                <button
                  key={tier}
                  onClick={() => setRiskFilter(tier)}
                  className={`px-3 py-1.5 font-semibold transition-colors ${
                    riskFilter === tier
                      ? "bg-primary text-white"
                      : "bg-muted hover:bg-muted/80 text-muted-foreground"
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3">Segment</th>
                <th className="py-2.5 px-3 text-right">Total Spend</th>
                <th className="py-2.5 px-3 text-center">Orders</th>
                <th className="py-2.5 px-3">Churn Probability</th>
                <th className="py-2.5 px-3">Channel</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={7} className="py-3 px-3 bg-muted/20" />
                  </tr>
                ))
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    No customers found in this risk tier.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-2.5 px-3">
                      <Link href={`/customers/${c.id}`} className="font-semibold text-foreground hover:text-primary">
                        {c.name}
                      </Link>
                      <div className="text-[11px] text-muted-foreground">{c.email}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-muted text-foreground">
                        {c.segment}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-foreground">
                      {formatCurrency(c.total_spend)}
                    </td>
                    <td className="py-2.5 px-3 text-center font-medium text-muted-foreground">
                      {c.total_orders}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-muted rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full ${
                              c.churn_probability >= 0.65 ? "bg-red-500" : c.churn_probability >= 0.35 ? "bg-amber-500" : "bg-emerald-500"
                            }`}
                            style={{ width: `${c.churn_probability * 100}%` }}
                          />
                        </div>
                        <span className="font-bold text-foreground">
                          {(c.churn_probability * 100).toFixed(1)}%
                        </span>
                      </div>
                    </td>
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
