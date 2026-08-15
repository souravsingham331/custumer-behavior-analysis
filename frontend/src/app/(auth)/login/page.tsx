"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  Shield,
  BarChart3,
  Eye,
  Lock,
  Mail,
  User,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login, register, demoLogin } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      if (isRegister) {
        await register(email, password, fullName, "analyst");
      } else {
        await login(email, password);
      }
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role: "admin" | "analyst" | "viewer") => {
    try {
      setLoading(true);
      setError(null);
      await demoLogin(role);
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Failed to log in with demo account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full space-y-6 relative z-10">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-xl shadow-blue-500/20 mb-2">
            <Activity className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            BehaviorIQ Analytics
          </h1>
          <p className="text-xs text-muted-foreground">
            Enterprise Customer Behavior, Segmentation & Churn Intelligence
          </p>
        </div>

        {/* 1-Click Demo Accounts Box */}
        <div className="p-4 rounded-2xl bg-card border border-border shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              1-Click Demo Access
            </span>
            <span className="text-[10px] text-muted-foreground">Instant Login</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickDemo("admin")}
              disabled={loading}
              className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-left transition-all group"
            >
              <Shield className="w-4 h-4 text-red-400 mb-1" />
              <div className="text-xs font-bold text-foreground">Admin</div>
              <div className="text-[10px] text-muted-foreground">Full Control</div>
            </button>

            <button
              onClick={() => handleQuickDemo("analyst")}
              disabled={loading}
              className="p-2.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-left transition-all group"
            >
              <BarChart3 className="w-4 h-4 text-blue-400 mb-1" />
              <div className="text-xs font-bold text-foreground">Analyst</div>
              <div className="text-[10px] text-muted-foreground">ETL & Reports</div>
            </button>

            <button
              onClick={() => handleQuickDemo("viewer")}
              disabled={loading}
              className="p-2.5 rounded-xl bg-muted hover:bg-muted/80 border border-border text-left transition-all group"
            >
              <Eye className="w-4 h-4 text-muted-foreground mb-1" />
              <div className="text-xs font-bold text-foreground">Viewer</div>
              <div className="text-[10px] text-muted-foreground">Read Only</div>
            </button>
          </div>
        </div>

        {/* Standard Form Card */}
        <div className="p-6 rounded-2xl bg-card border border-border shadow-lg space-y-4">
          <div className="flex border-b border-border text-xs font-semibold mb-4">
            <button
              onClick={() => setIsRegister(false)}
              className={`pb-2.5 flex-1 border-b-2 transition-colors ${
                !isRegister ? "border-primary text-primary" : "border-transparent text-muted-foreground"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsRegister(true)}
              className={`pb-2.5 flex-1 border-b-2 transition-colors ${
                isRegister ? "border-primary text-primary" : "border-transparent text-muted-foreground"
              }`}
            >
              Register Account
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            {isRegister && (
              <div>
                <label className="block text-muted-foreground mb-1 font-medium">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    required
                    placeholder="Jane Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-muted/60 border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-muted-foreground mb-1 font-medium">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-muted/60 border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-muted-foreground mb-1 font-medium">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-muted/60 border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs shadow-md shadow-primary/20 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 mt-4"
            >
              <span>{isRegister ? "Create Account" : "Sign In to Platform"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
