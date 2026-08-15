"use client";

import React, { useEffect, useState } from "react";
import {
  FileText,
  Download,
  Printer,
  TrendingUp,
  DollarSign,
  Users,
  AlertTriangle,
  Sparkles,
  Zap,
} from "lucide-react";
import { api } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function ReportsPage() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const data = await api.getExecutiveReport();
        setReport(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCsv = () => {
    window.open(api.getExportCsvUrl(), "_blank");
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-card rounded-lg animate-pulse" />
        <div className="h-96 bg-card rounded-2xl border border-border animate-pulse" />
      </div>
    );
  }

  const { executive_summary, segments, top_products, key_insights, priority_recommendations } = report || {};

  return (
    <div className="space-y-6">
      {/* Header with Export Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Executive Analytics & Intelligence Report
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Complete executive briefing document with KPIs, behavioral segmentation, product momentum, and prescriptive actions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleDownloadCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-card hover:bg-muted border border-border text-foreground text-xs font-semibold shadow-sm transition-colors"
          >
            <Download className="w-4 h-4 text-primary" />
            Export Raw CSV
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold shadow-sm transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Printable Report Document Card */}
      <div className="p-8 rounded-2xl bg-card border border-border shadow-md space-y-8 print:border-none print:shadow-none">
        {/* Document Header */}
        <div className="flex items-center justify-between border-b border-border pb-6">
          <div>
            <div className="text-xl font-bold text-foreground">BehaviorIQ Analytics Briefing</div>
            <div className="text-xs text-muted-foreground mt-0.5">Customer Lifecycle & Revenue Intelligence</div>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            <div>Generated on: <strong className="text-foreground">{formatDate(report?.generated_at)}</strong></div>
            <div>Status: <span className="text-emerald-500 font-semibold">Production Ready</span></div>
          </div>
        </div>

        {/* Section 1: Executive Summary */}
        {executive_summary && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              1. Executive Performance Summary
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Customers</span>
                <strong className="text-base text-foreground">{executive_summary.total_customers.toLocaleString()}</strong>
              </div>
              <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Orders</span>
                <strong className="text-base text-foreground">{executive_summary.total_orders.toLocaleString()}</strong>
              </div>
              <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Total Revenue</span>
                <strong className="text-base text-foreground">{formatCurrency(executive_summary.total_revenue)}</strong>
              </div>
              <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Avg AOV</span>
                <strong className="text-base text-foreground">{formatCurrency(executive_summary.average_order_value)}</strong>
              </div>
              <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">Avg CLV</span>
                <strong className="text-base text-emerald-500">{formatCurrency(executive_summary.avg_customer_lifetime_value)}</strong>
              </div>
              <div className="p-3 rounded-xl bg-muted/40 border border-border/60">
                <span className="text-[10px] uppercase font-bold text-muted-foreground block">At Risk</span>
                <strong className="text-base text-red-500">{executive_summary.high_risk_churn_customers}</strong>
              </div>
            </div>
          </div>
        )}

        {/* Section 2: RFM Customer Segments Breakdown */}
        {segments && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              2. RFM Customer Segmentation Summary
            </h3>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                    <th className="py-2.5 px-3">Segment</th>
                    <th className="py-2.5 px-3 text-center">Customers</th>
                    <th className="py-2.5 px-3 text-right">Revenue</th>
                    <th className="py-2.5 px-3 text-right">Avg AOV</th>
                    <th className="py-2.5 px-3 text-right">Churn Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {segments.map((s: any) => (
                    <tr key={s.name}>
                      <td className="py-2 px-3 font-semibold text-foreground">{s.name}</td>
                      <td className="py-2 px-3 text-center text-muted-foreground">{s.customer_count}</td>
                      <td className="py-2 px-3 text-right font-bold text-foreground">{formatCurrency(s.total_revenue)}</td>
                      <td className="py-2 px-3 text-right text-muted-foreground">{formatCurrency(s.avg_order_value)}</td>
                      <td className="py-2 px-3 text-right font-semibold text-red-400">{s.churn_rate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Section 3: Key Data-Driven Insights */}
        {key_insights && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              3. Data-Driven Business Discoveries
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {key_insights.map((ins: any, idx: number) => (
                <div key={idx} className="p-3.5 rounded-xl bg-muted/30 border border-border/70 space-y-1.5 text-xs">
                  <div className="font-bold text-foreground">{ins.title}</div>
                  <div className="text-muted-foreground">{ins.explanation}</div>
                  <div className="text-primary font-medium text-[11px]">Action: {ins.action}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 4: Operational Action Plan */}
        {priority_recommendations && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              4. Immediate Prescriptive Playbook
            </h3>
            <div className="space-y-2">
              {priority_recommendations.map((rec: any, idx: number) => (
                <div key={idx} className="p-3 rounded-lg bg-muted/40 border border-border flex items-start justify-between gap-3 text-xs">
                  <div>
                    <strong className="text-foreground block">{rec.title}</strong>
                    <span className="text-muted-foreground">{rec.description}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary/20 text-primary flex-shrink-0">
                    {rec.priority}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
