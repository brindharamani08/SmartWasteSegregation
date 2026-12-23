import React from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Activity,
  Layers,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { StatsData, ModelInfoData, WasteCategory } from '../types';

interface AnalyticsProps {
  stats: StatsData | null;
  modelInfo: ModelInfoData | null;
}

const CATEGORY_COLORS: Record<WasteCategory, string> = {
  Plastic: '#3b82f6',
  Paper: '#10b981',
  Glass: '#06b6d4',
  Metal: '#f59e0b',
  Organic: '#84cc16'
};

export const Analytics: React.FC<AnalyticsProps> = ({ stats, modelInfo }) => {
  const counts = stats?.category_counts || { Plastic: 0, Paper: 0, Glass: 0, Metal: 0, Organic: 0 };
  const total = stats?.total_classified || 0;

  const barData = Object.entries(counts).map(([name, count]) => ({
    name,
    count,
    fill: CATEGORY_COLORS[name as WasteCategory] || '#10b981'
  }));

  const pieData = Object.entries(counts).map(([name, value]) => ({
    name,
    value,
    color: CATEGORY_COLORS[name as WasteCategory] || '#10b981'
  })).filter(d => d.value > 0);

  const fallbackPie = Object.entries(counts).map(([name]) => ({
    name,
    value: 1,
    color: CATEGORY_COLORS[name as WasteCategory] || '#10b981'
  }));

  const activePie = pieData.length > 0 ? pieData : fallbackPie;

  const evalMetrics = modelInfo?.metadata?.evaluation;
  const classMetrics = evalMetrics?.class_metrics;

  const performanceBarData = classMetrics ? Object.entries(classMetrics).map(([cat, m]) => ({
    category: cat,
    precision: m.precision,
    recall: m.recall,
    f1_score: m.f1_score
  })) : [];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-emerald-400" />
          Waste Segregation Analytics & Operational Metrics
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Dynamic statistical computations derived directly from user classifications and model test evaluations.
        </p>
      </div>

      {/* Metric Cards Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-5 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Total Items Processed</span>
          <span className="text-2xl font-bold text-white tracking-tight mt-1 block">{total}</span>
          <span className="text-[11px] text-emerald-400 mt-1 block">Live SQLite Log</span>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Average Confidence</span>
          <span className="text-2xl font-bold text-emerald-400 tracking-tight mt-1 block">
            {stats?.average_confidence ?? 0}%
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Across all predictions</span>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Inference Latency</span>
          <span className="text-2xl font-bold text-teal-400 tracking-tight mt-1 block">
            {stats?.average_processing_time_ms ?? 0} ms
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">MobileNetV2 speed</span>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Independent Test Accuracy</span>
          <span className="text-2xl font-bold text-amber-400 tracking-tight mt-1 block">
            {evalMetrics?.test_accuracy ? `${evalMetrics.test_accuracy}%` : 'Evaluating...'}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Stratified 15% Test Set</span>
        </div>
      </div>

      {/* Row 1: Bar Chart & Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Volume Bar Chart */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Classification Volume by Category</h3>
              <p className="text-xs text-slate-400">Total count of items segregated per waste type</p>
            </div>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Proportions Pie Chart */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Waste Material Share</h3>
              <p className="text-xs text-slate-400">Percentage distribution of classified items</p>
            </div>
            <PieIcon className="w-4 h-4 text-emerald-400" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activePie}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={50}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {activePie.map((entry, index) => (
                    <Cell key={`pie-cell-${index}`} fill={entry.color} stroke="#0a0f18" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Precision, Recall, F1 Comparison from Test Set */}
      {performanceBarData.length > 0 && (
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Class-Specific Performance Metrics (%)</h3>
              <p className="text-xs text-slate-400">Precision, Recall, and F1-Score measured on holdout test set</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Evaluated
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceBarData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="category" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="precision" fill="#10b981" name="Precision %" radius={[4, 4, 0, 0]} />
                <Bar dataKey="recall" fill="#06b6d4" name="Recall %" radius={[4, 4, 0, 0]} />
                <Bar dataKey="f1_score" fill="#3b82f6" name="F1-Score %" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 text-xs text-slate-400 pt-2 border-t border-slate-800">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-emerald-500 rounded-sm" /> Precision</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-cyan-500 rounded-sm" /> Recall</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-blue-500 rounded-sm" /> F1-Score</span>
          </div>
        </div>
      )}
    </div>
  );
};
