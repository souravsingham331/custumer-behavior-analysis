"use client";

import React from "react";
import { Filter, X, Calendar, Globe, Layers, Share2, Tag } from "lucide-react";
import { useFilters } from "@/context/FilterContext";

const COUNTRIES = [
  "United States", "United Kingdom", "Germany", "France",
  "Canada", "Australia", "Japan", "Netherlands"
];

const SEGMENTS = [
  "Champions", "Loyal Customers", "Potential Loyalists", "New Customers",
  "Promising", "At Risk", "Can't Lose Them", "Hibernating", "Lost Customers"
];

const CHANNELS = ["Organic", "Paid Search", "Social", "Referral", "Email", "Direct"];

const CATEGORIES = [
  "Electronics", "Apparel & Fashion", "Home & Kitchen",
  "Health & Wellness", "Beauty & Skincare", "Sports & Outdoors"
];

export function FilterBar() {
  const { filters, setFilter, resetFilters } = useFilters();

  const hasActiveFilters =
    filters.country || filters.segment || filters.channel || filters.category;

  return (
    <div className="bg-card/50 border border-border/80 rounded-xl p-3 mb-6 shadow-sm flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mr-1">
          <Filter className="w-3.5 h-3.5 text-primary" />
          <span>Filters:</span>
        </div>

        {/* Country Filter */}
        <div className="relative">
          <select
            value={filters.country}
            onChange={(e) => setFilter("country", e.target.value)}
            className="appearance-none text-xs bg-muted/60 hover:bg-muted border border-border rounded-lg pl-2.5 pr-7 py-1.5 font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer transition-colors"
          >
            <option value="">All Countries</option>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <Globe className="w-3 h-3 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Segment Filter */}
        <div className="relative">
          <select
            value={filters.segment}
            onChange={(e) => setFilter("segment", e.target.value)}
            className="appearance-none text-xs bg-muted/60 hover:bg-muted border border-border rounded-lg pl-2.5 pr-7 py-1.5 font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer transition-colors"
          >
            <option value="">All Segments</option>
            {SEGMENTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <Layers className="w-3 h-3 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Channel Filter */}
        <div className="relative">
          <select
            value={filters.channel}
            onChange={(e) => setFilter("channel", e.target.value)}
            className="appearance-none text-xs bg-muted/60 hover:bg-muted border border-border rounded-lg pl-2.5 pr-7 py-1.5 font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer transition-colors"
          >
            <option value="">All Channels</option>
            {CHANNELS.map((ch) => (
              <option key={ch} value={ch}>{ch}</option>
            ))}
          </select>
          <Share2 className="w-3 h-3 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <select
            value={filters.category}
            onChange={(e) => setFilter("category", e.target.value)}
            className="appearance-none text-xs bg-muted/60 hover:bg-muted border border-border rounded-lg pl-2.5 pr-7 py-1.5 font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer transition-colors"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <Tag className="w-3 h-3 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Reset Button */}
      {hasActiveFilters && (
        <button
          onClick={resetFilters}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-red-400 hover:bg-red-500/10 px-2.5 py-1.5 rounded-lg transition-colors font-medium border border-transparent hover:border-red-500/20"
        >
          <X className="w-3.5 h-3.5" />
          <span>Clear Filters</span>
        </button>
      )}
    </div>
  );
}
