import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  Sparkles,
  Award,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
  ArrowUpDown,
  Mail
} from 'lucide-react';
import { customerAPI, aiAPI } from '../../services/api';
import CustomerAnalysisModal from '../../components/CustomerAnalysisModal';

export const CustomerSegmentationPage = () => {
  const [customers, setCustomers] = useState([]);
  const [selectedSegment, setSelectedSegment] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // AI Modal State
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await customerAPI.getAllCustomers();
      if (res.data.success) {
        setCustomers(res.data.customers);
      }
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const segments = [
    'All',
    'High-Value Champion',
    'Frequent Buyer',
    'Potential Loyalist',
    'New Customer',
    'Occasional Buyer',
    'At-Risk Customer',
    'Inactive / Occasional'
  ];

  const handleInspectAI = async (cust) => {
    setSelectedCustomer(cust);
    setIsAIModalOpen(true);
    setAiLoading(true);
    setAiAnalysis(null);

    try {
      const res = await aiAPI.analyzeCustomer({ customerId: cust.id });
      if (res.data.success) {
        setAiAnalysis(res.data.analysis);
      }
    } catch (err) {
      console.error('Error analyzing customer profile:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const filtered = customers.filter(c => {
    const matchesSegment = selectedSegment === 'All' || c.customer_segment === selectedSegment;
    const matchesSearch = !searchQuery.trim() ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(c.id).toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSegment && matchesSearch;
  });

  const getSegmentBadgeStyle = (segment) => {
    switch (segment) {
      case 'High-Value Champion':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'Frequent Buyer':
        return 'bg-sky-500/20 text-sky-300 border-sky-500/30';
      case 'Potential Loyalist':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';
      case 'New Customer':
        return 'bg-teal-500/20 text-teal-300 border-teal-500/30';
      case 'At-Risk Customer':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30 animate-pulse';
      default:
        return 'bg-slate-700/50 text-slate-300 border-slate-600/50';
    }
  };

  return (
    <div className="space-y-8 pb-16">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Customer Segmentation (RFM Matrix)
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
              Machine Learning
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time clustering based on Recency, Frequency, and Monetary scoring algorithms with automated churn detection.
          </p>
        </div>

        <button
          onClick={fetchCustomers}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors self-start sm:self-auto"
          title="Refresh Customer Segments"
        >
          <RefreshCw className="w-4 h-4 text-purple-400" />
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 glass-card p-4 rounded-2xl">
        {/* Segment Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0">
          {segments.map((seg) => (
            <button
              key={seg}
              onClick={() => setSelectedSegment(seg)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedSegment === seg
                  ? 'bg-purple-600 text-white shadow-glow'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
              }`}
            >
              {seg}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-xs w-full">
          <input
            type="text"
            placeholder="Search customers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800 text-white text-xs rounded-xl pl-8 pr-3 py-2 border border-slate-700 focus:outline-none focus:border-purple-500"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
        </div>
      </div>

      {/* Customers Table */}
      {loading ? (
        <div className="text-center py-20 text-slate-400 flex items-center justify-center gap-2 text-sm">
          <RefreshCw className="w-4 h-4 animate-spin text-purple-400" />
          <span>Computing customer RFM segments...</span>
        </div>
      ) : (
        <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-4">Customer</th>
                  <th className="p-4">RFM Segment</th>
                  <th className="p-4 text-center">RFM Score</th>
                  <th className="p-4 text-right">Orders</th>
                  <th className="p-4 text-right">Total Spent</th>
                  <th className="p-4 text-right">Recency</th>
                  <th className="p-4 text-right">Est. CLV</th>
                  <th className="p-4 text-center">AI Analysis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((cust) => (
                  <tr key={cust.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={cust.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                          alt={cust.name}
                          className="w-8 h-8 rounded-full border border-slate-700 object-cover"
                        />
                        <div>
                          <div className="font-bold text-white text-xs">{cust.name}</div>
                          <div className="text-[10px] text-slate-400">{cust.email}</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${getSegmentBadgeStyle(cust.customer_segment)}`}>
                        {cust.customer_segment}
                      </span>
                    </td>

                    <td className="p-4 text-center">
                      <span className="font-mono font-bold text-sky-400 bg-slate-900 px-2 py-1 rounded border border-slate-700">
                        {cust.rfm_score}
                      </span>
                    </td>

                    <td className="p-4 text-right font-mono font-semibold text-slate-200">
                      {cust.total_orders}
                    </td>

                    <td className="p-4 text-right font-mono font-bold text-emerald-400">
                      ${parseFloat(cust.total_spent).toFixed(2)}
                    </td>

                    <td className="p-4 text-right font-mono text-slate-400">
                      {cust.recency_days}d ago
                    </td>

                    <td className="p-4 text-right font-mono font-bold text-purple-300">
                      ${parseFloat(cust.clv).toFixed(2)}
                    </td>

                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleInspectAI(cust)}
                        className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[11px] font-semibold hover:shadow-glow transition-all flex items-center gap-1 mx-auto"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Inspect AI Profile</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Analysis Modal */}
      <CustomerAnalysisModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        analysis={aiAnalysis}
        customerName={selectedCustomer?.name}
        rfmProfile={selectedCustomer ? {
          recency: selectedCustomer.recency_days,
          frequency: selectedCustomer.total_orders,
          monetary: selectedCustomer.total_spent,
          segment: selectedCustomer.customer_segment,
          rfm_score: selectedCustomer.rfm_score,
          clv: selectedCustomer.clv
        } : null}
      />

    </div>
  );
};

export default CustomerSegmentationPage;
