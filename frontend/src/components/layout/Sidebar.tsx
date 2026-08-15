"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  PieChart,
  AlertTriangle,
  TrendingUp,
  GitFork,
  Package,
  Calendar,
  Lightbulb,
  Sparkles,
  FileText,
  UploadCloud,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Activity,
  Layers,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { user, isAdmin, isAnalyst } = useAuth();

  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Customers", href: "/customers", icon: Users },
    { label: "Segments (RFM)", href: "/segments", icon: PieChart },
    { label: "Churn Analysis", href: "/churn", icon: AlertTriangle, badge: "ML" },
    { label: "CLV Analytics", href: "/clv", icon: TrendingUp },
    { label: "Customer Journey", href: "/journey", icon: GitFork },
    { label: "Products & Basket", href: "/products", icon: Package },
    { label: "Cohort Retention", href: "/cohorts", icon: Calendar },
    { label: "Business Insights", href: "/insights", icon: Lightbulb, badge: "AI" },
    { label: "Recommendations", href: "/recommendations", icon: Sparkles },
    { label: "Reports & Export", href: "/reports", icon: FileText },
    ...(isAnalyst ? [{ label: "Data Import", href: "/data-import", icon: UploadCloud }] : []),
    ...(isAdmin ? [{ label: "Admin Panel", href: "/admin", icon: ShieldAlert, badge: "Admin" }] : []),
  ];

  return (
    <aside
      className={`fixed left-0 top-0 bottom-0 z-40 flex flex-col bg-card border-r border-border transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        {!collapsed && (
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight bg-gradient-to-r from-blue-500 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                BehaviorIQ
              </span>
              <span className="block text-[10px] text-muted-foreground uppercase font-medium tracking-wider">
                Analytics SaaS
              </span>
            </div>
          </Link>
        )}
        {collapsed && (
          <div className="mx-auto w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md">
            <Activity className="w-5 h-5" />
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors hidden md:block"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-primary-foreground" : "text-muted-foreground"}`} />
              {!collapsed && (
                <span className="flex-1 truncate">{item.label}</span>
              )}
              {!collapsed && item.badge && (
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* User Role Footer */}
      <div className="p-3 border-t border-border">
        {!collapsed ? (
          <div className="p-2.5 rounded-lg bg-muted/50 border border-border/50 flex items-center justify-between">
            <div className="truncate">
              <p className="text-xs font-semibold text-foreground truncate">{user?.full_name || "Guest User"}</p>
              <p className="text-[11px] text-muted-foreground truncate">{user?.email || "anonymous"}</p>
            </div>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-primary/20 text-primary border border-primary/30">
              {user?.role || "viewer"}
            </span>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary font-bold text-xs flex items-center justify-center">
              {(user?.full_name || "U")[0]}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
