"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  TrendingDown,
  Users,
  Activity,
  Layers,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { api } from "@/lib/api";
import { CohortAnalysis } from "@/types";
import { CohortHeatmap } from "@/components/charts/CohortHeatmap";

export default function CohortsPage() {
  const [data, setData] = useState<CohortAnalysis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCohorts = async () => {
      try {
        setLoading(true);
        const res = await api.getCohorts();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCohorts();
  }, []);

  const retentionCurveData = data?.avg_retention_by_month?.map((rate, idx) => ({
    month: `Month ${idx}`,
    rate: rate,
  })) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Cohort Retention Matrix Analysis
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Track customer retention decay rates by first acquisition month across progressive monthly milestones.
        </p>
      </div>

      {/* Retention Curve Line Chart */}
      {retentionCurveData.length > 0 && (
        <div className="p-5 rounded-2xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Average Cohort Retention Curve</h3>
              <p className="text-xs text-muted-foreground">Decay curve across all cohort groups from Month 0 to Month 5+</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded bg-blue-500/10 text-blue-500 border border-blue-500/20">
              Benchmark Curve
            </span>
          </div>

          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={retentionCurveData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} unit="%" domain={[0, 100]} />
                <Tooltip
                  formatter={(val: any) => [`${val}%`, "Retention Rate"]}
                  contentStyle={{ backgroundColor: "#1f2937", borderColor: "#374151", borderRadius: "8px", fontSize: "12px" }}
                />
                <Line
                  type="monotone"
                  dataKey="rate"
                  name="Retention Rate"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#3b82f6" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Cohort Heatmap Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-foreground">Cohort Retention Heatmap Matrix</h3>
          <span className="text-xs text-muted-foreground">Darker blue indicates higher customer retention</span>
        </div>

        {loading ? (
          <div className="h-64 bg-card rounded-xl border border-border animate-pulse" />
        ) : (
          <CohortHeatmap
            cohorts={data?.cohorts || []}
            avgRetention={data?.avg_retention_by_month || []}
          />
        )}
      </div>
    </div>
  );
}
