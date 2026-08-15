"use client";

import React, { useState, useEffect } from "react";
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Database,
  RefreshCw,
  Clock,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { api } from "@/lib/api";
import { CSVValidationReport } from "@/types";
import { formatDate } from "@/lib/utils";

export default function DataImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [validation, setValidation] = useState<CSVValidationReport | null>(null);
  const [validating, setValidating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [imports, setImports] = useState<any[]>([]);

  const loadHistory = async () => {
    try {
      const hist = await api.getImportHistory();
      setImports(hist);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setImportSuccess(false);

    try {
      setValidating(true);
      const rep = await api.validateCSV(selectedFile);
      setValidation(rep);
    } catch (err) {
      alert("Failed to validate CSV structure");
    } finally {
      setValidating(false);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    try {
      setImporting(true);
      await api.uploadCSV(file);
      setImportSuccess(true);
      setFile(null);
      setValidation(null);
      await loadHistory();
      alert("CSV Dataset successfully ingested and analytics recalculated!");
    } catch (err) {
      alert("Failed to upload dataset");
    } finally {
      setImporting(false);
    }
  };

  const handleSeedDemo = async () => {
    try {
      setSeeding(true);
      await api.seedDemoData();
      await loadHistory();
      alert("250+ Customers & 2,500+ Orders Demo Dataset seeded successfully!");
    } catch (err) {
      alert("Failed to generate demo dataset");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Data Ingestion & ETL Studio
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Upload custom CSV transaction exports, validate schemas, handle duplicates, and refresh behavioral models.
          </p>
        </div>

        <button
          onClick={handleSeedDemo}
          disabled={seeding}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
        >
          <Database className={`w-3.5 h-3.5 ${seeding ? "animate-spin" : ""}`} />
          {seeding ? "Populating Database..." : "Load Instant Demo Dataset"}
        </button>
      </div>

      {/* CSV File Upload Drag & Drop Area */}
      <div className="p-8 rounded-2xl bg-card border-2 border-dashed border-border hover:border-primary/50 transition-colors text-center relative">
        <input
          type="file"
          accept=".csv,.txt"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex flex-col items-center gap-3 pointer-events-none">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground">
              {file ? file.name : "Click or drag & drop a customer transaction CSV"}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Supports columns: customer_id, customer_name, email, country, signup_date, order_id, order_date, product_name, category, unit_price, quantity, discount
            </p>
          </div>
        </div>
      </div>

      {/* Validation Report */}
      {validating && (
        <div className="p-6 rounded-xl bg-card border border-border text-center text-xs text-muted-foreground">
          <RefreshCw className="w-5 h-5 animate-spin mx-auto text-primary mb-2" />
          Validating CSV schema and checking for duplicate records...
        </div>
      )}

      {validation && (
        <div className="p-6 rounded-2xl bg-card border border-border shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {validation.is_valid ? (
                <div className="p-1.5 rounded-full bg-emerald-500/10 text-emerald-500">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              ) : (
                <div className="p-1.5 rounded-full bg-red-500/10 text-red-500">
                  <AlertTriangle className="w-5 h-5" />
                </div>
              )}
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  {validation.is_valid ? "CSV Schema Validated Successfully" : "Validation Warnings Detected"}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {validation.total_rows.toLocaleString()} total rows detected ({validation.duplicate_rows} duplicate rows filtered)
                </p>
              </div>
            </div>

            {validation.is_valid && (
              <button
                onClick={handleUpload}
                disabled={importing}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
              >
                <Database className={`w-3.5 h-3.5 ${importing ? "animate-spin" : ""}`} />
                {importing ? "Ingesting & Calculating..." : "Commit Ingestion & Refresh Analytics"}
              </button>
            )}
          </div>

          {/* Validation Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-muted/40 border border-border/60">
              <span className="text-muted-foreground block text-[10px] uppercase font-bold">Total Rows</span>
              <strong className="text-foreground text-sm">{validation.total_rows.toLocaleString()}</strong>
            </div>
            <div className="p-3 rounded-lg bg-muted/40 border border-border/60">
              <span className="text-muted-foreground block text-[10px] uppercase font-bold">Valid Ingestible Rows</span>
              <strong className="text-emerald-500 text-sm">{validation.valid_rows.toLocaleString()}</strong>
            </div>
            <div className="p-3 rounded-lg bg-muted/40 border border-border/60">
              <span className="text-muted-foreground block text-[10px] uppercase font-bold">Duplicates Removed</span>
              <strong className="text-amber-500 text-sm">{validation.duplicate_rows}</strong>
            </div>
            <div className="p-3 rounded-lg bg-muted/40 border border-border/60">
              <span className="text-muted-foreground block text-[10px] uppercase font-bold">Missing Values</span>
              <strong className="text-foreground text-sm">{validation.missing_fields_count}</strong>
            </div>
          </div>

          {/* Sample Preview */}
          {validation.sample_preview.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-muted-foreground uppercase mb-2">Sample Preview (First 5 Rows)</h4>
              <div className="overflow-x-auto rounded-lg border border-border bg-card">
                <table className="w-full text-[11px] text-left">
                  <thead>
                    <tr className="border-b border-border bg-muted/40 font-semibold text-muted-foreground">
                      {Object.keys(validation.sample_preview[0]).map((col) => (
                        <th key={col} className="py-2 px-2.5 whitespace-nowrap">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {validation.sample_preview.map((row, idx) => (
                      <tr key={idx} className="hover:bg-muted/20">
                        {Object.values(row).map((val: any, vIdx) => (
                          <td key={vIdx} className="py-1.5 px-2.5 whitespace-nowrap text-foreground">
                            {String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Ingestion History */}
      <div className="p-5 rounded-2xl bg-card border border-border shadow-sm">
        <h3 className="text-sm font-bold text-foreground mb-1">Dataset Ingestion History</h3>
        <p className="text-xs text-muted-foreground mb-4">Historical audit logs of CSV datasets loaded into PostgreSQL/SQLite</p>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-semibold">
                <th className="py-2.5 px-3">Filename</th>
                <th className="py-2.5 px-3 text-center">Rows</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Import Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {imports.map((item) => (
                <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-foreground flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-primary" />
                    {item.filename}
                  </td>
                  <td className="py-2.5 px-3 text-center font-medium text-foreground">{item.imported_rows}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-500">
                      {item.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-muted-foreground">{formatDate(item.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
