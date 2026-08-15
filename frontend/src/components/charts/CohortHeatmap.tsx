"use client";

import React from "react";
import { CohortRow } from "@/types";

interface CohortHeatmapProps {
  cohorts: CohortRow[];
  avgRetention: number[];
}

function getRetentionColor(rate: number | null): string {
  if (rate === null) return "bg-transparent text-muted-foreground/30";
  if (rate >= 80) return "bg-blue-600/80 text-white font-semibold";
  if (rate >= 60) return "bg-blue-500/70 text-white font-medium";
  if (rate >= 45) return "bg-blue-400/50 text-foreground font-medium";
  if (rate >= 30) return "bg-blue-300/40 text-foreground";
  if (rate >= 20) return "bg-blue-200/30 text-foreground";
  return "bg-muted/40 text-muted-foreground";
}

export function CohortHeatmap({ cohorts, avgRetention }: CohortHeatmapProps) {
  if (!cohorts || cohorts.length === 0) {
    return (
      <div className="p-8 text-center text-muted-foreground text-sm">
        No cohort data available yet. Please seed demo data or import orders.
      </div>
    );
  }

  const maxMonths = Math.max(...cohorts.map((c) => c.months.length), 6);

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-xs text-left border-collapse">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
            <th className="py-3 px-4">Cohort Month</th>
            <th className="py-3 px-4 text-center">Customers</th>
            {Array.from({ length: maxMonths }).map((_, idx) => (
              <th key={idx} className="py-3 px-3 text-center min-w-[70px]">
                Month {idx}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {cohorts.map((row) => (
            <tr key={row.cohort_month} className="hover:bg-muted/20 transition-colors">
              <td className="py-2.5 px-4 font-semibold text-foreground whitespace-nowrap">
                {row.cohort_month}
              </td>
              <td className="py-2.5 px-4 text-center font-medium text-muted-foreground">
                {row.cohort_size.toLocaleString()}
              </td>
              {row.months.map((rate, mIdx) => (
                <td key={mIdx} className="py-1 px-1.5 text-center">
                  <div
                    className={`py-1.5 px-2 rounded-md transition-all ${getRetentionColor(
                      rate
                    )}`}
                  >
                    {rate !== null ? `${rate.toFixed(0)}%` : "—"}
                  </div>
                </td>
              ))}
            </tr>
          ))}

          {/* Average Row */}
          {avgRetention && avgRetention.length > 0 && (
            <tr className="border-t-2 border-border bg-primary/5 font-bold">
              <td className="py-3 px-4 text-primary">All Cohorts Avg</td>
              <td className="py-3 px-4 text-center text-primary">—</td>
              {avgRetention.map((avgRate, aIdx) => (
                <td key={aIdx} className="py-2 px-1.5 text-center">
                  <div className="py-1.5 px-2 rounded-md bg-primary/20 text-primary border border-primary/30 font-bold">
                    {avgRate.toFixed(1)}%
                  </div>
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
