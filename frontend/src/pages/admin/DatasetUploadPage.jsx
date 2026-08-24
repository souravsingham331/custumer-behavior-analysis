import React, { useState } from 'react';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Download,
  Database,
  Layers,
  Zap
} from 'lucide-react';
import { adminAPI } from '../../services/api';

export const DatasetUploadPage = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const dropped = e.dataTransfer.files[0];
      if (dropped.name.endsWith('.csv')) {
        setFile(dropped);
        setErrorMsg('');
      } else {
        setErrorMsg('Please upload a valid .csv file.');
      }
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (selected.name.endsWith('.csv')) {
        setFile(selected);
        setErrorMsg('');
      } else {
        setErrorMsg('Please select a valid .csv file.');
      }
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setErrorMsg('');
    setResult(null);

    const formData = new FormData();
    formData.append('dataset', file);

    try {
      const res = await adminAPI.uploadDataset(formData);
      if (res.data.success) {
        setResult(res.data);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Dataset upload failed');
    } finally {
      setUploading(false);
    }
  };

  const downloadSampleTemplate = () => {
    const csvContent =
      "customer_id,product_id,product_name,category,brand,price,quantity,order_id,order_date\n" +
      '"usr_1","prod_1","Sony WH-1000XM5 Wireless Headphones","Electronics","Sony",349.99,1,"ord_901","2026-08-15"\n' +
      '"usr_1","prod_4","Anker 7-in-1 USB-C Multiport Hub","Electronics","Anker",49.99,1,"ord_901","2026-08-15"\n' +
      '"usr_2","prod_2","Logitech MX Master 3S Wireless Mouse","Electronics","Logitech",99.99,1,"ord_902","2026-08-16"\n' +
      '"usr_3","prod_9","Nike Air Zoom Pegasus 40 Running Shoes","Fashion","Nike",130.00,1,"ord_903","2026-08-18"\n' +
      '"usr_4","prod_22","Atomic Habits by James Clear","Books & Stationery","Penguin",18.99,2,"ord_904","2026-08-20"';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'sample_purchases_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 pb-16">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Dataset Ingestion & ML Pipeline
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
              Requirement 16
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Upload transactional purchase data. The system validates fields, removes duplicates, recalibrates RFM scoring, and retrains all recommendation models.
          </p>
        </div>

        <button
          onClick={downloadSampleTemplate}
          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-sky-400" />
          <span>Download Sample CSV</span>
        </button>
      </div>

      {/* Upload Zone */}
      <div className="glass-card p-8 rounded-3xl border border-slate-800 space-y-6">
        <form onSubmit={handleUploadSubmit} className="space-y-6">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleFileDrop}
            className={`border-2 border-dashed rounded-3xl p-10 text-center transition-all cursor-pointer ${
              file
                ? 'border-emerald-500/50 bg-emerald-950/10'
                : 'border-slate-700 hover:border-sky-500 bg-slate-900/40 hover:bg-slate-900/60'
            }`}
            onClick={() => document.getElementById('csv-upload-input').click()}
          >
            <input
              id="csv-upload-input"
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="hidden"
            />

            <div className="max-w-md mx-auto space-y-3">
              <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center shadow-lg ${
                file ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-sky-400'
              }`}>
                {file ? <FileText className="w-7 h-7" /> : <UploadCloud className="w-7 h-7" />}
              </div>

              {file ? (
                <div>
                  <h4 className="text-sm font-bold text-white">{file.name}</h4>
                  <span className="text-xs text-slate-400">
                    {(file.size / 1024).toFixed(1)} KB • Ready to Ingest & Retrain
                  </span>
                </div>
              ) : (
                <div>
                  <h4 className="text-sm font-bold text-white">
                    Drag and drop your transaction CSV here, or <span className="text-sky-400 underline">browse</span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Supports <span className="font-mono text-slate-300">customer_id, product_id, product_name, category, price, quantity, order_date</span>
                  </p>
                </div>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!file || uploading}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-bold text-xs flex items-center gap-2 hover:from-sky-400 hover:to-indigo-500 shadow-glow disabled:opacity-50 transition-all"
            >
              {uploading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Processing & Retraining Models...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Ingest Dataset & Retrain ML Pipeline</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Ingestion & Pipeline Report */}
      {result && (
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-emerald-500/30 space-y-6 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Pipeline Execution Completed</h3>
              <p className="text-xs text-emerald-300">{result.message}</p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-400">Rows Processed</span>
              <div className="text-xl font-bold text-white font-mono">{result.stats?.rows_processed || 0}</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-400">New Products Added</span>
              <div className="text-xl font-bold text-sky-400 font-mono">{result.stats?.new_products_created || 0}</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-400">Total Store Orders</span>
              <div className="text-xl font-bold text-purple-300 font-mono">{result.stats?.total_orders || 0}</div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-400">ML Engine Status</span>
              <div className="text-sm font-bold text-emerald-400 uppercase font-mono mt-1">
                {result.stats?.ml_pipeline_status || 'Trained & Synced'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Automated Pipeline Workflow Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl glass-card border border-slate-800 space-y-2">
          <span className="font-mono text-xs text-sky-400 font-bold">Step 1</span>
          <h4 className="text-sm font-bold text-white">Validation & Deduplication</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Detects missing identifiers, validates price and quantity formats, handles null records, and filters duplicate baskets.
          </p>
        </div>

        <div className="p-5 rounded-2xl glass-card border border-slate-800 space-y-2">
          <span className="font-mono text-xs text-purple-400 font-bold">Step 2</span>
          <h4 className="text-sm font-bold text-white">RFM Recalibration</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Recomputes customer recency, order frequency, monetary value, and updates segment memberships (Champions, At-Risk).
          </p>
        </div>

        <div className="p-5 rounded-2xl glass-card border border-slate-800 space-y-2">
          <span className="font-mono text-xs text-emerald-400 font-bold">Step 3</span>
          <h4 className="text-sm font-bold text-white">Model Matrix Retraining</h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Updates Collaborative interaction matrices, TF-IDF feature corpora, and Apriori association rules in real time.
          </p>
        </div>
      </div>

    </div>
  );
};

export default DatasetUploadPage;
