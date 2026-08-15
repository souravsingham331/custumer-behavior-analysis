"use client";

import React, { useEffect, useState } from "react";
import {
  GitFork,
  ArrowRight,
  TrendingDown,
  Clock,
  Users,
  Filter,
  Layers,
} from "lucide-react";
import { api } from "@/lib/api";
import { JourneyFunnel } from "@/types";

export default function JourneyPage() {
  const [funnel, setFunnel] = useState<JourneyFunnel | null>(null);
  const [channel, setChannel] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(true);

  const loadFunnel = async () => {
    try {
      setLoading(true);
      const res = await api.getJourneyFunnel({ channel, country });
      setFunnel(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFunnel();
  }, [channel, country]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Customer Journey & Funnel Analytics
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Stage conversion rates, funnel drop-offs, and velocity between lifecycle milestones.
          </p>
        </div>

        {/* Funnel Filters */}
        <div className="flex items-center gap-2">
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            className="text-xs bg-card border border-border rounded-lg px-2.5 py-1.5 text-foreground font-medium cursor-pointer"
          >
            <option value="">All Channels</option>
            <option value="Organic">Organic</option>
            <option value="Paid Search">Paid Search</option>
            <option value="Social">Social</option>
            <option value="Referral">Referral</option>
            <option value="Email">Email</option>
            <option value="Direct">Direct</option>
          </select>

          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="text-xs bg-card border border-border rounded-lg px-2.5 py-1.5 text-foreground font-medium cursor-pointer"
          >
            <option value="">All Countries</option>
            <option value="United States">United States</option>
            <option value="United Kingdom">United Kingdom</option>
            <option value="Germany">Germany</option>
            <option value="France">France</option>
            <option value="Canada">Canada</option>
          </select>
        </div>
      </div>

      {/* Funnel Overview Cards */}
      {funnel && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <span className="text-xs text-muted-foreground font-semibold block mb-1">Total Top-of-Funnel Traffic</span>
            <div className="text-2xl font-bold text-foreground">{funnel.total_visitors.toLocaleString()}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Unique visitors tracked</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <span className="text-xs text-muted-foreground font-semibold block mb-1">Overall Loyal Conversion</span>
            <div className="text-2xl font-bold text-emerald-500">{funnel.overall_conversion_rate.toFixed(2)}%</div>
            <p className="text-[11px] text-muted-foreground mt-1">Visitors who become 3+ order champions</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <span className="text-xs text-muted-foreground font-semibold block mb-1">Funnel Drop-Off Points</span>
            <div className="text-2xl font-bold text-amber-500">Stage 1 → 2</div>
            <p className="text-[11px] text-muted-foreground mt-1">Primary drop occurs at initial account signup</p>
          </div>
        </div>
      )}

      {/* Visual Step-by-Step Funnel */}
      {funnel && (
        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm space-y-6">
          <h3 className="text-sm font-bold text-foreground">End-to-End Customer Lifecycle Funnel</h3>

          <div className="space-y-4">
            {funnel.stages.map((stage, idx) => {
              const widthPct = Math.max(15, stage.conversion_rate);
              const isLast = idx === funnel.stages.length - 1;

              return (
                <div key={stage.stage_name} className="relative">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary font-bold text-[11px] flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <strong className="text-foreground text-sm">{stage.stage_name}</strong>
                      <span className="text-muted-foreground font-mono">({stage.count.toLocaleString()} users)</span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-semibold">
                      <span className="text-primary">{stage.conversion_rate.toFixed(1)}% of total</span>
                      <span className="text-muted-foreground">({stage.step_conversion_rate.toFixed(1)}% step rate)</span>
                      {stage.avg_days_to_next_stage !== null && stage.avg_days_to_next_stage !== undefined && (
                        <span className="flex items-center gap-1 text-muted-foreground font-normal">
                          <Clock className="w-3.5 h-3.5 text-primary" />
                          ~{stage.avg_days_to_next_stage} days
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Funnel Bar */}
                  <div className="w-full bg-muted/60 rounded-xl h-10 overflow-hidden p-1 border border-border/60 relative flex items-center">
                    <div
                      className="bg-gradient-to-r from-blue-600 to-indigo-500 h-full rounded-lg transition-all duration-500 flex items-center justify-end px-3"
                      style={{ width: `${widthPct}%` }}
                    >
                      <span className="text-[11px] font-bold text-white drop-shadow-sm">
                        {stage.conversion_rate.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Drop-off Callout */}
                  {!isLast && stage.drop_off_rate > 0 && (
                    <div className="my-1.5 pl-6 flex items-center gap-1 text-[11px] text-red-400">
                      <TrendingDown className="w-3.5 h-3.5" />
                      <span>{stage.drop_off_rate.toFixed(1)}% drop-off before next stage</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
