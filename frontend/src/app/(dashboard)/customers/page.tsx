"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  ArrowUpDown,
} from "lucide-react";
import { api } from "@/lib/api";
import { CustomerListItem } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [segmentFilter, setSegmentFilter] = useState("");
  const [riskFilter, setRiskFilter] = useState("");
  const [sortBy, setSortBy] = useState("total_spend");
  const [sortDir, setSortDir] = useState("desc");
  const [loading, setLoading] = useState(true);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await api.getCustomers({
        search,
        segment: segmentFilter,
        risk_level: riskFilter,
        sort_by: sortBy,
        sort_dir: sortDir,
        page,
        page_size: 15,
      });
      setCustomers(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [page, segmentFilter, riskFilter, sortBy, sortDir]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  };

  const getRiskBadge = (level: string, prob: number) => {
    if (level === "High") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-500/10 text-red-500 border border-red-500/20">
          <AlertTriangle className="w-3 h-3" />
          High ({(prob * 100).toFixed(0)}%)
        </span>
      );
    } else if (level === "Medium") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20">
          Medium ({(prob * 100).toFixed(0)}%)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
        <ShieldCheck className="w-3 h-3" />
        Low ({(prob * 100).toFixed(0)}%)
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Customer Directory
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Explore customer behavioral metrics, RFM classifications, and predictive churn risk.
          </p>
        </div>
        <div className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-card border border-border text-muted-foreground shadow-sm">
          Total: <span className="text-foreground font-bold">{total.toLocaleString()}</span> customers
        </div>
      </div>

      {/* Search & Filtering Bar */}
      <div className="p-3 bg-card border border-border rounded-xl shadow-sm flex flex-wrap items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by name, email, or ID (e.g. CUST-1001)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-muted/60 border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Segment Filter */}
          <select
            value={segmentFilter}
            onChange={(e) => {
              setSegmentFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs bg-muted/60 border border-border rounded-lg px-2.5 py-1.5 text-foreground font-medium cursor-pointer"
          >
            <option value="">All Segments</option>
            <option value="Champions">Champions</option>
            <option value="Loyal Customers">Loyal Customers</option>
            <option value="Potential Loyalists">Potential Loyalists</option>
            <option value="New Customers">New Customers</option>
            <option value="At Risk">At Risk</option>
            <option value="Can't Lose Them">Can't Lose Them</option>
            <option value="Hibernating">Hibernating</option>
            <option value="Lost Customers">Lost Customers</option>
          </select>

          {/* Churn Risk Filter */}
          <select
            value={riskFilter}
            onChange={(e) => {
              setRiskFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs bg-muted/60 border border-border rounded-lg px-2.5 py-1.5 text-foreground font-medium cursor-pointer"
          >
            <option value="">All Churn Risk</option>
            <option value="High">High Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="Low">Low Risk</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-xs bg-muted/60 border border-border rounded-lg px-2.5 py-1.5 text-foreground font-medium cursor-pointer"
          >
            <option value="total_spend">Sort by Spend</option>
            <option value="predicted_clv">Sort by Predicted CLV</option>
            <option value="churn_probability">Sort by Churn Risk</option>
            <option value="total_orders">Sort by Orders</option>
            <option value="signup_date">Sort by Signup Date</option>
          </select>
        </div>
      </div>

      {/* Customer Data Table */}
      <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Segment</th>
                <th className="py-3 px-3 text-center">Orders</th>
                <th className="py-3 px-3 text-right">Total Spend</th>
                <th className="py-3 px-3 text-right">Predicted CLV</th>
                <th className="py-3 px-3">Churn Risk</th>
                <th className="py-3 px-3">Channel</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={9} className="py-4 px-4 bg-muted/20" />
                  </tr>
                ))
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-muted-foreground">
                    No customers found matching the search criteria.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4">
                      <Link href={`/customers/${c.id}`} className="group">
                        <div className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {c.name}
                        </div>
                        <div className="text-[11px] text-muted-foreground">{c.email}</div>
                      </Link>
                    </td>
                    <td className="py-3 px-3 text-muted-foreground">
                      {c.city ? `${c.city}, ` : ""}{c.country}
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-500/10 text-blue-500 border border-blue-500/20">
                        {c.segment}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-semibold text-foreground">
                      {c.total_orders}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-foreground">
                      {formatCurrency(c.total_spend)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-emerald-500">
                      {formatCurrency(c.predicted_clv)}
                    </td>
                    <td className="py-3 px-3">
                      {getRiskBadge(c.churn_risk_level, c.churn_probability)}
                    </td>
                    <td className="py-3 px-3 text-muted-foreground">
                      {c.acquisition_channel}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Link
                        href={`/customers/${c.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-muted hover:bg-primary hover:text-white transition-colors text-[11px] font-medium"
                      >
                        Profile
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <div>
            Page <span className="font-semibold text-foreground">{page}</span> of{" "}
            <span className="font-semibold text-foreground">{totalPages || 1}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded-lg border border-border hover:bg-muted disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="p-1.5 rounded-lg border border-border hover:bg-muted disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
