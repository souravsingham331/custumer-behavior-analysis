"use client";

import React from "react";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { KPICardData } from "@/types";

interface KpiCardProps {
  data: KPICardData;
  icon?: React.ReactNode;
  subtitle?: string;
}

export function KpiCard({ data, icon, subtitle }: KpiCardProps) {
  const isPositive = data.trend === "up" && data.title !== "Churn Rate";
  const isNegative = data.trend === "down" && data.title !== "Churn Rate";
  const isGood = data.title === "Churn Rate" ? data.change_pct < 0 : data.change_pct > 0;

  return (
    <div className="p-4 rounded-xl bg-card border border-border/80 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider truncate">
          {data.title}
        </span>
        {icon && (
          <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:scale-110 transition-transform">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-baseline justify-between mt-1">
        <div className="text-2xl font-bold tracking-tight text-foreground">
          {data.formatted_value}
        </div>

        {/* Change Badge */}
        <div
          className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full border ${
            isGood
              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
              : "bg-red-500/10 text-red-500 border-red-500/20"
          }`}
        >
          {data.change_pct > 0 ? (
            <ArrowUpRight className="w-3.5 h-3.5" />
          ) : data.change_pct < 0 ? (
            <ArrowDownRight className="w-3.5 h-3.5" />
          ) : (
            <Minus className="w-3.5 h-3.5" />
          )}
          <span>{Math.abs(data.change_pct)}%</span>
        </div>
      </div>

      {/* Mini Sparkline Visualization */}
      <div className="flex items-end gap-1 h-3 mt-3 pt-1">
        {(data.sparkline && data.sparkline.length > 0 ? data.sparkline : [40, 60, 80, 100]).map((val, idx) => {
          const maxVal = Math.max(...(data.sparkline || [100]));
          const heightPct = maxVal > 0 ? Math.max(25, (val / maxVal) * 100) : 50;
          return (
            <div
              key={idx}
              className={`flex-1 rounded-sm transition-all ${
                isGood ? "bg-emerald-500/40 group-hover:bg-emerald-500" : "bg-red-500/40 group-hover:bg-red-500"
              }`}
              style={{ height: `${heightPct}%` }}
            />
          );
        })}
      </div>
    </div>
  );
}
