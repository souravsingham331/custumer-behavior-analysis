"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  AlertCircle,
  Award,
  Zap,
  RefreshCw,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import { api } from "@/lib/api";
import { Recommendation } from "@/types";

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRecs = async () => {
    try {
      setLoading(true);
      const res = await api.getRecommendations();
      setRecommendations(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecs();
  }, []);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      const res = await api.refreshRecommendations();
      setRecommendations(res);
    } catch (err) {
      alert("Failed to refresh recommendations");
    } finally {
      setRefreshing(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    if (priority === "High") return "bg-red-500/10 text-red-500 border-red-500/20";
    if (priority === "Medium") return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    return "bg-blue-500/10 text-blue-500 border-blue-500/20";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Prescriptive Recommendation Engine
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Operational marketing campaigns, retention playbooks, and VIP cross-sell directives generated from customer behavioral scoring.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card hover:bg-muted text-foreground border border-border text-xs font-semibold transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Generating..." : "Refresh Actions"}
        </button>
      </div>

      {/* Recommendations Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-44 bg-card rounded-xl border border-border animate-pulse" />
          ))
        ) : recommendations.length === 0 ? (
          <div className="col-span-2 p-12 text-center text-muted-foreground">
            No recommendations generated. Click Refresh Actions.
          </div>
        ) : (
          recommendations.map((rec) => (
            <div
              key={rec.id}
              className="p-5 rounded-2xl bg-card border border-border/90 shadow-sm space-y-4 hover:border-primary/40 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${getPriorityColor(rec.priority)}`}>
                      {rec.priority} Priority
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-muted text-muted-foreground">
                      {rec.action_type}
                    </span>
                  </div>

                  {rec.customer_name && (
                    <span className="text-xs font-semibold text-primary truncate">
                      {rec.customer_name} ({rec.segment_name})
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-foreground">
                  {rec.title}
                </h3>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {rec.description}
                </p>
              </div>

              <div className="pt-3 border-t border-border/50 flex items-center justify-between text-xs">
                {rec.estimated_impact && (
                  <span className="text-[11px] text-emerald-400 font-semibold">
                    Expected Impact: {rec.estimated_impact}
                  </span>
                )}
                {rec.customer_id && (
                  <Link
                    href={`/customers/${rec.customer_id}`}
                    className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline font-semibold ml-auto"
                  >
                    View Account <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
