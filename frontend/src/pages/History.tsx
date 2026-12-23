import React, { useState, useEffect } from 'react';
import {
  History as HistoryIcon,
  Search,
  Filter,
  Trash2,
  Calendar,
  Clock,
  ArrowUpDown,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { getClassificationHistory, clearClassificationHistory } from '../services/api';
import { HistoryItem, WasteCategory } from '../types';

const CATEGORY_COLORS: Record<WasteCategory, { bg: string; text: string; border: string }> = {
  Plastic: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30' },
  Paper: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  Glass: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  Metal: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
  Organic: { bg: 'bg-lime-500/10', text: 'text-lime-400', border: 'border-lime-500/30' }
};

export const History: React.FC = () => {
  const [records, setRecords] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await getClassificationHistory({
        category: selectedCategory,
        search: search.trim() || undefined,
        sort: sortOrder,
        limit: 200
      });
      setRecords(data.records);
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [selectedCategory, sortOrder]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleClearHistory = async () => {
    try {
      await clearClassificationHistory();
      setRecords([]);
      setShowClearConfirm(false);
      setSelectedItem(null);
    } catch (err) {
      console.error('Failed to clear history:', err);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-emerald-400" />
            Classification History & Audit Log
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Permanent records stored in local SQLite database (<code className="text-emerald-400">smart_waste.db</code>).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchHistory}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-all"
            title="Refresh records"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {records.length > 0 && (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold flex items-center gap-2 transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear History</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card rounded-2xl p-4 border border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by filename or category..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </form>

        {/* Controls: Category Filter + Sort */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Categories</option>
              <option value="Plastic">Plastic</option>
              <option value="Paper">Paper</option>
              <option value="Glass">Glass</option>
              <option value="Metal">Metal</option>
              <option value="Organic">Organic</option>
            </select>
          </div>

          <button
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-center gap-1.5 hover:bg-slate-800 transition-colors"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <span>{sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}</span>
          </button>
        </div>
      </div>

      {/* Table & Details Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`glass-card rounded-2xl border border-slate-800/80 overflow-hidden ${selectedItem ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">
              Showing {records.length} classification records
            </span>
          </div>

          {loading ? (
            <div className="py-16 text-center text-slate-500 text-xs space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-400" />
              <p>Fetching records from SQLite database...</p>
            </div>
          ) : records.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/40 text-slate-400">
                    <th className="py-3 px-4 font-semibold">ID</th>
                    <th className="py-3 px-4 font-semibold">Image Filename</th>
                    <th className="py-3 px-4 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold">Confidence</th>
                    <th className="py-3 px-4 font-semibold">Latency</th>
                    <th className="py-3 px-4 font-semibold">Timestamp</th>
                    <th className="py-3 px-4 font-semibold text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {records.map((item) => {
                    const theme = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Plastic;
                    const isSelected = selectedItem?.id === item.id;

                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedItem(item)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-emerald-500/10' : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono text-slate-500">#{item.id}</td>
                        <td className="py-3 px-4 font-medium text-slate-200 truncate max-w-[180px]">
                          {item.filename}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${theme.bg} ${theme.text} border ${theme.border}`}>
                            {item.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-emerald-400">
                          {item.confidence}%
                        </td>
                        <td className="py-3 px-4 text-slate-400 font-mono">
                          {item.processing_time_ms} ms
                        </td>
                        <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                          {item.timestamp}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button className="text-slate-400 hover:text-emerald-400">
                            <ExternalLink className="w-3.5 h-3.5 inline" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-16 text-center text-slate-500 text-xs space-y-2">
              <HistoryIcon className="w-8 h-8 mx-auto text-slate-600 stroke-[1.5]" />
              <p>No records found matching current query.</p>
            </div>
          )}
        </div>

        {/* Selected Record Detail Panel */}
        {selectedItem && (
          <div className="lg:col-span-4 glass-card rounded-2xl p-6 border border-slate-800/80 space-y-5 sticky top-24">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Record #{selectedItem.id} Details
              </h3>
              <button
                onClick={() => setSelectedItem(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                Close &times;
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Filename</span>
                <span className="font-semibold text-white break-all">{selectedItem.filename}</span>
              </div>

              <div className="flex items-center justify-between py-2 border-y border-slate-800">
                <div>
                  <span className="text-slate-400 block text-[11px]">Category</span>
                  <span className="text-sm font-bold text-emerald-400">{selectedItem.category}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] text-right">Confidence</span>
                  <span className="text-sm font-bold text-white text-right block">{selectedItem.confidence}%</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px] mb-2 font-semibold">5-Class Probabilities</span>
                <div className="space-y-1.5">
                  {Object.entries(selectedItem.probabilities || {}).map(([c, val]) => (
                    <div key={c} className="space-y-0.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">{c}</span>
                        <span className="font-mono text-slate-200">{val}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${val}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <span className="text-slate-400 block text-[11px] mb-1 font-semibold">Logged Recommendation</span>
                <p className="text-slate-300 text-xs bg-slate-900 p-3 rounded-lg border border-slate-800 leading-relaxed">
                  {selectedItem.recommendation}
                </p>
              </div>

              <div className="pt-2 text-[11px] text-slate-500 flex justify-between">
                <span>Timestamp: {selectedItem.timestamp}</span>
                <span>Latency: {selectedItem.processing_time_ms}ms</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal for Clearing History */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-2xl p-6 border border-slate-800 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertCircle className="w-6 h-6" />
              <h3 className="text-base font-bold text-white">Clear All History?</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              This will permanently delete all {records.length} classification records from the local SQLite database. This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleClearHistory}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
