"use client";

import React, { useEffect, useState } from "react";
import {
  Lightbulb,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { api } from "@/lib/api";
import { Insight } from "@/types";

export default function InsightsPage() {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const res = await api.getInsights();
      setInsights(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      const res = await api.refreshInsights();
      setInsights(res);
    } catch (err) {
      alert("Failed to refresh insights");
    } finally {
      setRefreshing(false);
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "Acquisition": return "bg-cyan-500/10 text-cyan-500 border-cyan-500/20";
      case "Churn": return "bg-red-500/10 text-red-500 border-red-500/20";
      case "Revenue": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "Product": return "bg-purple-500/10 text-purple-500 border-purple-500/20";
      default: return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Automated Business Insights Center
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Statistical behavioral discoveries and growth opportunities computed directly from live customer datasets.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card hover:bg-muted text-foreground border border-border text-xs font-semibold transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Computing Insights..." : "Refresh Insights"}
        </button>
      </div>

      {/* Insights Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-48 bg-card rounded-xl border border-border animate-pulse" />
          ))
        ) : insights.length === 0 ? (
          <div className="col-span-2 p-12 text-center text-muted-foreground">
            No insights currently generated. Click Refresh Insights or load demo data.
          </div>
        ) : (
          insights.map((ins) => (
            <div
              key={ins.id}
              className="p-5 rounded-2xl bg-card border border-border/90 shadow-sm space-y-4 hover:border-primary/40 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getCategoryColor(ins.category)}`}>
                    {ins.category} Discovery
                  </span>
                  <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-muted text-foreground">
                    {ins.supporting_metric}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-foreground leading-snug">
                  {ins.title}
                </h3>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {ins.explanation}
                </p>
              </div>

              <div className="pt-3 border-t border-border/60 space-y-2">
                <div className="text-xs text-muted-foreground">
                  <strong className="text-foreground">Business Impact: </strong>
                  {ins.business_impact}
                </div>

                <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 flex items-start gap-2">
                  <Zap className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <span className="font-bold text-primary block">Recommended Action:</span>
                    <span className="text-foreground">{ins.suggested_action}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
