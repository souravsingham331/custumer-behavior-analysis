"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldAlert,
  Users,
  Database,
  Cpu,
  RefreshCw,
  Plus,
  Trash2,
  Edit2,
  CheckCircle,
  FileText,
  Activity,
} from "lucide-react";
import { api } from "@/lib/api";
import { User, SystemStats, AuditLog } from "@/types";
import { formatDate, formatCurrency } from "@/lib/utils";

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [recalculating, setRecalculating] = useState(false);
  const [loading, setLoading] = useState(true);

  // New user form state
  const [showAddUser, setShowAddUser] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("analyst");
  const [creatingUser, setCreatingUser] = useState(false);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [u, s, l] = await Promise.all([
        api.getUsers(),
        api.getSystemStats(),
        api.getAuditLogs(),
      ]);
      setUsers(u);
      setStats(s);
      setLogs(l);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreatingUser(true);
      await api.createUser({
        email: newEmail,
        password: newPassword,
        full_name: newName,
        role: newRole,
      });
      setShowAddUser(false);
      setNewEmail("");
      setNewName("");
      setNewPassword("");
      await loadAdminData();
      alert("User account created successfully!");
    } catch (err: any) {
      alert(err.message || "Failed to create user");
    } finally {
      setCreatingUser(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await api.deleteUser(id);
      await loadAdminData();
    } catch (err) {
      alert("Failed to delete user");
    }
  };

  const handleRecalculateAll = async () => {
    try {
      setRecalculating(true);
      await api.recalculateAllAnalytics();
      await loadAdminData();
      alert("All analytics models, RFM segments, and predictions refreshed!");
    } catch (err) {
      alert("Failed to refresh analytics");
    } finally {
      setRecalculating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Platform Administration & Governance
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage user roles, monitor system infrastructure, trigger pipeline retrains, and inspect audit logs.
          </p>
        </div>

        <button
          onClick={handleRecalculateAll}
          disabled={recalculating}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${recalculating ? "animate-spin" : ""}`} />
          {recalculating ? "Recalculating Pipeline..." : "Trigger Full Pipeline Recalculation"}
        </button>
      </div>

      {/* System Statistics Overview */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">Database Engine</span>
            <div className="text-lg font-bold text-foreground truncate">{stats.db_type}</div>
            <p className="text-[11px] text-emerald-400 mt-1">✓ Connection Healthy</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">ML Model Status</span>
            <div className="text-lg font-bold text-foreground">{stats.ml_model_status}</div>
            <p className="text-[11px] text-emerald-400 mt-1">Random Forest Active</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">Total System Revenue</span>
            <div className="text-lg font-bold text-foreground">{formatCurrency(stats.total_revenue)}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Across {stats.total_orders.toLocaleString()} orders</p>
          </div>

          <div className="p-4 rounded-xl bg-card border border-border shadow-sm">
            <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">Managed Users</span>
            <div className="text-lg font-bold text-foreground">{stats.total_users}</div>
            <p className="text-[11px] text-muted-foreground mt-1">RBAC Accounts</p>
          </div>
        </div>
      )}

      {/* User Management Section */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-foreground">User Management & Role Permissions</h3>
            <p className="text-xs text-muted-foreground">Admin, Analyst, and Viewer security access tiers</p>
          </div>
          <button
            onClick={() => setShowAddUser(!showAddUser)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add User
          </button>
        </div>

        {/* Add User Modal / Form */}
        {showAddUser && (
          <form onSubmit={handleCreateUser} className="p-4 rounded-xl bg-muted/40 border border-border/80 space-y-3">
            <h4 className="text-xs font-bold text-foreground uppercase">Create New User Account</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Full Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                className="text-xs bg-card border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
                className="text-xs bg-card border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <input
                type="password"
                placeholder="Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="text-xs bg-card border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="text-xs bg-card border border-border rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="admin">Admin (Full Access)</option>
                <option value="analyst">Analyst (Uploads & Reports)</option>
                <option value="viewer">Viewer (Read Only)</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddUser(false)}
                className="px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creatingUser}
                className="px-4 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90 disabled:opacity-50"
              >
                {creatingUser ? "Saving..." : "Save User"}
              </button>
            </div>
          </form>
        )}

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                <th className="py-2.5 px-3">Name</th>
                <th className="py-2.5 px-3">Email</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Created</th>
                <th className="py-2.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-foreground">{u.full_name}</td>
                  <td className="py-2.5 px-3 text-muted-foreground">{u.email}</td>
                  <td className="py-2.5 px-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      u.role === "admin" ? "bg-red-500/10 text-red-500 border border-red-500/20" : "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-muted-foreground">{formatDate(u.created_at)}</td>
                  <td className="py-2.5 px-3 text-center">
                    {u.email !== "admin@analytics.com" && (
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1 text-muted-foreground hover:text-red-400 transition-colors"
                        title="Delete user"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="p-6 rounded-2xl bg-card border border-border shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-foreground">Security Audit Trail</h3>
        <p className="text-xs text-muted-foreground">Immutable platform activity logs and data changes</p>

        <div className="overflow-x-auto max-h-60">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                <th className="py-2 px-3">Action</th>
                <th className="py-2 px-3">User</th>
                <th className="py-2 px-3">Details</th>
                <th className="py-2 px-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2 px-3 font-mono text-[11px] font-semibold text-primary">{log.action}</td>
                  <td className="py-2 px-3 text-muted-foreground">{log.user_email || "system"}</td>
                  <td className="py-2 px-3 text-foreground">{log.details}</td>
                  <td className="py-2 px-3 text-muted-foreground whitespace-nowrap">{formatDate(log.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
