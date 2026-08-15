"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  PieChart,
  Users,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Clock,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { api } from "@/lib/api";
import { SegmentSummary, CustomerListItem } from "@/types";
import { formatCurrency } from "@/lib/utils";

export default function SegmentsPage() {
  const [segments, setSegments] = useState<SegmentSummary[]>([]);
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);
  const [segmentCustomers, setSegmentCustomers] = useState<CustomerListItem[]>([]);
  const [custLoading, setCustLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSegments = async () => {
      try {
        setLoading(true);
        const data = await api.getSegments();
        setSegments(data);
        if (data.length > 0) {
          setSelectedSegment(data[0].name);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSegments();
  }, []);

  useEffect(() => {
    if (!selectedSegment) return;
    const fetchCustomersForSegment = async () => {
      try {
        setCustLoading(true);
        const res = await api.getSegmentCustomers(selectedSegment, 1, 15);
        setSegmentCustomers(res.items);
      } catch (err) {
        console.error(err);
      } finally {
        setCustLoading(false);
      }
    };
    fetchCustomersForSegment();
  }, [selectedSegment]);

  const activeSegmentData = segments.find((s) => s.name === selectedSegment);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Customer Segmentation (RFM Analysis)
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Automatic quintile scoring across Recency, Frequency, and Monetary value into 9 actionable marketing segments.
        </p>
      </div>

      {/* 9 Segment Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {segments.map((seg) => {
          const isSelected = selectedSegment === seg.name;
          return (
            <div
              key={seg.id || seg.name}
              onClick={() => setSelectedSegment(seg.name)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                isSelected
                  ? "bg-card border-primary ring-2 ring-primary/20 shadow-md scale-[1.01]"
                  : "bg-card/70 border-border/80 hover:border-border hover:bg-card shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: seg.color || "#3b82f6" }}
                  />
                  <h3 className="text-sm font-bold text-foreground truncate">{seg.name}</h3>
                </div>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                  {seg.revenue_share_pct}% revenue
                </span>
              </div>

              <p className="text-[11px] text-muted-foreground line-clamp-2 mb-3 min-h-[32px]">
                {seg.description}
              </p>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/50 text-xs">
                <div>
                  <span className="text-[10px] uppercase text-muted-foreground font-semibold block">Customers</span>
                  <span className="font-bold text-foreground">{seg.customer_count.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-muted-foreground font-semibold block">Total Revenue</span>
                  <span className="font-bold text-foreground">{formatCurrency(seg.total_revenue)}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-muted-foreground font-semibold block">Avg AOV</span>
                  <span className="font-bold text-foreground">{formatCurrency(seg.avg_order_value)}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                <div>
                  <span className="text-[10px] uppercase text-muted-foreground font-semibold block">Avg Orders</span>
                  <span className="font-medium text-foreground">{seg.purchase_frequency.toFixed(1)}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-muted-foreground font-semibold block">Churn Rate</span>
                  <span className={`font-medium ${seg.churn_rate > 50 ? "text-red-400" : "text-emerald-400"}`}>
                    {seg.churn_rate}%
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-muted-foreground font-semibold block">Avg Lifespan</span>
                  <span className="font-medium text-foreground">{Math.round(seg.avg_lifespan_days)}d</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Segment Customer Explorer */}
      {activeSegmentData && (
        <div className="p-5 rounded-2xl bg-card border border-border shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div
                className="w-3.5 h-3.5 rounded-full"
                style={{ backgroundColor: activeSegmentData.color || "#3b82f6" }}
              />
              <div>
                <h3 className="text-base font-bold text-foreground">
                  {activeSegmentData.name} — Customer Explorer
                </h3>
                <p className="text-xs text-muted-foreground">
                  Showing customers belonging to {activeSegmentData.name} segment
                </p>
              </div>
            </div>
            <div className="text-xs font-semibold px-3 py-1 rounded-lg bg-muted text-foreground">
              {activeSegmentData.customer_count} Customers ({formatCurrency(activeSegmentData.total_revenue)} Total Spend)
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Location</th>
                  <th className="py-2.5 px-3 text-center">Orders</th>
                  <th className="py-2.5 px-3 text-right">Total Spend</th>
                  <th className="py-2.5 px-3 text-right">AOV</th>
                  <th className="py-2.5 px-3">Churn Risk</th>
                  <th className="py-2.5 px-3">Channel</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {custLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={8} className="py-3 px-3 bg-muted/20" />
                    </tr>
                  ))
                ) : segmentCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-muted-foreground">
                      No customers currently in this segment.
                    </td>
                  </tr>
                ) : (
                  segmentCustomers.map((c) => (
                    <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-2.5 px-3">
                        <Link href={`/customers/${c.id}`} className="group font-semibold text-foreground group-hover:text-primary">
                          {c.name}
                        </Link>
                        <div className="text-[11px] text-muted-foreground">{c.email}</div>
                      </td>
                      <td className="py-2.5 px-3 text-muted-foreground">{c.country}</td>
                      <td className="py-2.5 px-3 text-center font-semibold text-foreground">{c.total_orders}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-foreground">{formatCurrency(c.total_spend)}</td>
                      <td className="py-2.5 px-3 text-right font-medium text-muted-foreground">{formatCurrency(c.avg_order_value)}</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          c.churn_risk_level === "High" ? "text-red-400 bg-red-500/10" : "text-emerald-400 bg-emerald-500/10"
                        }`}>
                          {c.churn_risk_level} ({(c.churn_probability * 100).toFixed(0)}%)
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-muted-foreground">{c.acquisition_channel}</td>
                      <td className="py-2.5 px-3 text-center">
                        <Link
                          href={`/customers/${c.id}`}
                          className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline font-semibold"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
