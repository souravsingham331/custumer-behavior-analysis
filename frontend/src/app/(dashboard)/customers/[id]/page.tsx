"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  MapPin,
  Calendar,
  Share2,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Clock,
  AlertTriangle,
  ShieldCheck,
  Package,
  Headphones,
  CheckCircle2,
  Receipt,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api";
import { CustomerDetail } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const data = await api.getCustomerDetail(id);
        setCustomer(data);
      } catch (err: any) {
        setError(err.message || "Failed to load customer profile");
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-32 bg-muted rounded animate-pulse" />
        <div className="h-44 bg-card rounded-xl border border-border animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 bg-card rounded-xl border border-border animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="p-12 text-center">
        <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-2" />
        <h2 className="text-lg font-bold text-foreground">Customer Not Found</h2>
        <p className="text-xs text-muted-foreground mb-4">{error || "The requested customer profile could not be located."}</p>
        <Link
          href="/customers"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Directory
        </Link>
      </div>
    );
  }

  const getRiskColor = (level: string) => {
    if (level === "High") return "bg-red-500/10 text-red-500 border-red-500/20";
    if (level === "Medium") return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
  };

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        href="/customers"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Customer Directory
      </Link>

      {/* Customer Profile Header Banner */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 flex-shrink-0">
            {customer.name[0]}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold text-foreground">{customer.name}</h1>
              <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
                {customer.customer_key}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-500 border border-blue-500/20">
                {customer.segment}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getRiskColor(customer.churn_risk_level)}`}>
                {customer.churn_risk_level} Churn Risk ({(customer.churn_probability * 100).toFixed(0)}%)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span>{customer.email}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                {customer.city ? `${customer.city}, ` : ""}{customer.country}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                Joined {formatDate(customer.signup_date)}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Share2 className="w-3.5 h-3.5 text-muted-foreground" />
                Channel: <strong className="text-foreground">{customer.acquisition_channel}</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Behavioral Metrics Grid */}
      <div>
        <h3 className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-3">
          Behavioral & Financial Performance Metrics
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Total Orders</span>
              <ShoppingCart className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-xl font-bold text-foreground">{customer.total_orders}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Lifetime completed orders</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Total Spend</span>
              <DollarSign className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-xl font-bold text-foreground">{formatCurrency(customer.total_spend)}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Cumulative revenue</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Average Order Value</span>
              <Receipt className="w-4 h-4 text-purple-500" />
            </div>
            <div className="text-xl font-bold text-foreground">{formatCurrency(customer.avg_order_value)}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Avg basket spend</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Purchase Frequency</span>
              <Clock className="w-4 h-4 text-cyan-500" />
            </div>
            <div className="text-xl font-bold text-foreground">{customer.purchase_frequency.toFixed(2)}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Orders per active month</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Historical CLV</span>
              <TrendingUp className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-xl font-bold text-foreground">{formatCurrency(customer.historical_clv)}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Realized value to date</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Predicted CLV</span>
              <Sparkles className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-xl font-bold text-emerald-500">{formatCurrency(customer.predicted_clv)}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Expected 3-year value</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Last Order Date</span>
              <Calendar className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-base font-bold text-foreground truncate">{formatDate(customer.last_order_date)}</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {customer.days_since_last_order !== null ? `${customer.days_since_last_order} days ago` : "No orders yet"}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Churn Risk Factors</span>
              <AlertTriangle className="w-4 h-4 text-red-500" />
            </div>
            <div className="space-y-1 mt-1">
              {customer.churn_factors && customer.churn_factors.length > 0 ? (
                customer.churn_factors.map((f, i) => (
                  <div key={i} className="text-[11px] flex items-center justify-between">
                    <span className="text-muted-foreground truncate">{f.factor}</span>
                    <span className="font-semibold text-red-400">{f.impact}</span>
                  </div>
                ))
              ) : (
                <span className="text-xs text-emerald-500 font-medium">Healthy engagement</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Section: Timeline & Purchase History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Interactive Timeline */}
        <div className="lg:col-span-1 p-5 rounded-2xl bg-card border border-border shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Customer Activity Timeline</h3>
              <p className="text-xs text-muted-foreground">Touchpoints, orders & support history</p>
            </div>
            <Clock className="w-4 h-4 text-primary" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 max-h-[480px] pr-2">
            {customer.timeline && customer.timeline.length > 0 ? (
              customer.timeline.map((event, idx) => (
                <div key={event.id || idx} className="relative pl-6 pb-4 border-l-2 border-border last:border-l-0">
                  <div className="absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-primary ring-4 ring-card" />
                  <div className="text-[11px] text-muted-foreground">{formatDate(event.event_date)}</div>
                  <div className="text-xs font-bold text-foreground mt-0.5">{event.title}</div>
                  {event.description && (
                    <div className="text-[11px] text-muted-foreground mt-0.5">{event.description}</div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center text-xs text-muted-foreground py-8">
                No timeline events logged.
              </div>
            )}
          </div>
        </div>

        {/* Purchase History */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-card border border-border shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Order & Purchase History</h3>
              <p className="text-xs text-muted-foreground">Itemized orders, categories, and payment details</p>
            </div>
            <Package className="w-4 h-4 text-primary" />
          </div>

          <div className="flex-1 overflow-y-auto max-h-[480px]">
            {customer.orders && customer.orders.length > 0 ? (
              <div className="space-y-3">
                {customer.orders.map((order) => (
                  <div
                    key={order.id}
                    className="p-3.5 rounded-xl bg-muted/40 border border-border/80 space-y-2 hover:border-border transition-colors"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">#{order.order_key}</span>
                        <span className="text-muted-foreground">{formatDate(order.order_date)}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-500">
                          {order.status}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-foreground text-sm">
                          {formatCurrency(order.total_amount)}
                        </span>
                        <span className="text-[11px] text-muted-foreground ml-2">
                          via {order.payment_method}
                        </span>
                      </div>
                    </div>

                    {/* Order Items Breakdown */}
                    {order.items && order.items.length > 0 && (
                      <div className="pt-2 border-t border-border/50 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {order.items.map((item) => (
                          <div key={item.id} className="text-[11px] flex items-center justify-between p-1.5 rounded bg-card/60">
                            <span className="text-foreground font-medium truncate pr-2">
                              {item.product_name} <span className="text-muted-foreground">({item.category})</span>
                            </span>
                            <span className="font-semibold text-muted-foreground whitespace-nowrap">
                              {item.quantity}x {formatCurrency(item.unit_price)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-xs text-muted-foreground py-12">
                No completed orders for this customer yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
