"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sun,
  Moon,
  Database,
  RefreshCw,
  LogOut,
  UserCheck,
  ChevronDown,
  Sparkles,
  Search,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout, demoLogin } = useAuth();
  const [seeding, setSeeding] = useState(false);
  const [seedSuccess, setSeedSuccess] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const handleSeedDemo = async () => {
    try {
      setSeeding(true);
      await api.seedDemoData();
      setSeedSuccess(true);
      setTimeout(() => {
        setSeedSuccess(false);
        window.location.reload();
      }, 1000);
    } catch (err) {
      alert("Failed to seed demo data");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-card/80 backdrop-blur-md border-b border-border px-6 flex items-center justify-between">
      {/* Search / Context */}
      <div className="flex items-center gap-3 w-72">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search customers, segments, orders..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-muted/60 border border-border focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all text-foreground"
          />
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3">
        {/* Seed Demo Data Button */}
        <button
          onClick={handleSeedDemo}
          disabled={seeding}
          className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-blue-600/10 hover:bg-blue-600/20 text-blue-500 border border-blue-500/20 transition-colors disabled:opacity-50"
          title="Regenerate realistic demo dataset"
        >
          <Database className={`w-3.5 h-3.5 ${seeding ? "animate-spin" : ""}`} />
          {seeding ? "Generating Data..." : seedSuccess ? "✓ Seeded!" : "Reload Demo Data"}
        </button>

        {/* Demo Role Switcher Dropdown */}
        <div className="relative">
          <button
            onClick={() => setRoleMenuOpen(!roleMenuOpen)}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-foreground border border-border transition-colors"
          >
            <UserCheck className="w-3.5 h-3.5 text-primary" />
            <span className="capitalize">{user?.role || "Role"}</span>
            <ChevronDown className="w-3 h-3 text-muted-foreground" />
          </button>

          {roleMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-lg bg-card border border-border shadow-xl p-1.5 z-50 animate-in fade-in slide-in-from-top-1">
              <div className="px-2 py-1 text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                Switch Demo Role
              </div>
              <button
                onClick={() => {
                  demoLogin("admin");
                  setRoleMenuOpen(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-center justify-between ${
                  user?.role === "admin" ? "bg-primary/10 text-primary font-semibold" : "hover:bg-muted text-foreground"
                }`}
              >
                <span>Admin (Full Access)</span>
                {user?.role === "admin" && <span className="text-[10px]">●</span>}
              </button>
              <button
                onClick={() => {
                  demoLogin("analyst");
                  setRoleMenuOpen(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-center justify-between ${
                  user?.role === "analyst" ? "bg-primary/10 text-primary font-semibold" : "hover:bg-muted text-foreground"
                }`}
              >
                <span>Analyst (Uploads & Reports)</span>
                {user?.role === "analyst" && <span className="text-[10px]">●</span>}
              </button>
              <button
                onClick={() => {
                  demoLogin("viewer");
                  setRoleMenuOpen(false);
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded text-xs transition-colors flex items-center justify-between ${
                  user?.role === "viewer" ? "bg-primary/10 text-primary font-semibold" : "hover:bg-muted text-foreground"
                }`}
              >
                <span>Viewer (Read-Only)</span>
                {user?.role === "viewer" && <span className="text-[10px]">●</span>}
              </button>
            </div>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Logout */}
        <button
          onClick={logout}
          className="p-2 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
