import React from 'react';
import {
  Recycle,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldAlert,
  Database,
  Layers,
  ChevronRight
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';
import { StatsData, ModelInfoData, DatasetInfoData, HistoryItem, WasteCategory, TabType } from '../types';

interface DashboardProps {
  stats: StatsData | null;
  modelInfo: ModelInfoData | null;
  datasetInfo: DatasetInfoData | null;
  recentHistory: HistoryItem[];
  onNavigate: (tab: TabType) => void;
}

const CATEGORY_COLORS: Record<WasteCategory, string> = {
  Plastic: '#3b82f6',
  Paper: '#10b981',
  Glass: '#06b6d4',
  Metal: '#f59e0b',
  Organic: '#84cc16'
};

export const Dashboard: React.FC<DashboardProps> = ({
  stats,
  modelInfo,
  datasetInfo,
  recentHistory,
  onNavigate
}) => {
  const total = stats?.total_classified ?? 0;
  const counts = stats?.category_counts || { Plastic: 0, Paper: 0, Glass: 0, Metal: 0, Organic: 0 };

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

  const chartData = pieData.length > 0 ? pieData : fallbackPie;

  const testAccuracy = modelInfo?.metadata?.evaluation?.test_accuracy;

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Banner / Hero Callout */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-950 border border-emerald-500/20 p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Automated Segregation Powered by CNN Transfer Learning</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              Smart Waste Classification & Material Recovery
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Real-time deep learning classification pipeline supporting five distinct municipal waste streams:
              <strong className="text-emerald-400"> Plastic, Paper, Glass, Metal, and Organic</strong> with actionable disposal recommendations and SQLite record persistence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('classifier')}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/25 transition-all duration-200 hover:scale-[1.02]"
            >
              <Recycle className="w-4 h-4" />
              <span>Classify Waste Image</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('model-performance')}
              className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm transition-all"
            >
              Model Metrics
            </button>
          </div>
        </div>
      </div>

      {/* 5 Waste Category Metric Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Real-Time Category Distribution (Total: {total})
          </h3>
          <span className="text-xs text-slate-500">Stored in SQLite</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {(['Plastic', 'Paper', 'Glass', 'Metal', 'Organic'] as WasteCategory[]).map((cat) => {
            const count = counts[cat] || 0;
            const pct = total > 0 ? ((count / total) * 100).toFixed(1) : '0.0';
            const color = CATEGORY_COLORS[cat];

            return (
              <div
                key={cat}
                className="glass-card glass-card-hover rounded-xl p-5 border border-slate-800/80 relative overflow-hidden group"
              >
                <div
                  className="absolute top-0 left-0 h-1 w-full"
                  style={{ backgroundColor: color }}
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">{cat}</span>
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-white tracking-tight">{count}</span>
                  <span className="text-xs font-semibold text-slate-400">{pct}%</span>
                </div>
                <div className="mt-2 text-[11px] text-slate-500">
                  {cat === 'Plastic' && 'Bottles, bags, containers'}
                  {cat === 'Paper' && 'Cardboard, newspapers'}
                  {cat === 'Glass' && 'Jars, bottles, shards'}
                  {cat === 'Metal' && 'Cans, tins, foils'}
                  {cat === 'Organic' && 'Food scraps, peels'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Middle Row: Charts & Model Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Breakdown Donut */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 lg:col-span-1 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white mb-1">Waste Stream Breakdown</h3>
            <p className="text-xs text-slate-400">Proportional classification ratios</p>
          </div>

          <div className="h-60 w-full my-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#0a0f18" strokeWidth={2} />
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

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
            {Object.entries(counts).slice(0, 5).map(([name, val]) => (
              <div key={name} className="text-xs">
                <span className="text-slate-400 block text-[10px] truncate">{name}</span>
                <span className="font-bold text-white">{val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Daily Inference Activity */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-1">Classification Activity Trend</h3>
              <p className="text-xs text-slate-400">Recorded segregation instances over recent days</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Live Logging</span>
            </div>
          </div>

          <div className="h-60 w-full my-3">
            {stats && stats.daily_activity && stats.daily_activity.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.daily_activity}>
                  <defs>
                    <linearGradient id="activityGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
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
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#activityGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs gap-2">
                <Clock className="w-8 h-8 text-slate-600 stroke-[1.5]" />
                <p>No activity logged yet today. Upload images in the Classifier to view trends.</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs text-slate-400">
            <span>Avg Confidence: <strong className="text-white">{stats?.average_confidence ?? 0}%</strong></span>
            <span>Avg Processing Time: <strong className="text-white">{stats?.average_processing_time_ms ?? 0} ms</strong></span>
            <span>Model: <strong className="text-emerald-400">MobileNetV2</strong></span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Model Status + Recent Records */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Model & Dataset Highlights */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            Model & Dataset Status
          </h3>

          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block">Backbone Architecture</span>
                <span className="text-sm font-bold text-white">MobileNetV2 (ImageNet)</span>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Pretrained
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block">Independent Test Accuracy</span>
                <span className="text-sm font-bold text-emerald-400">
                  {testAccuracy ? `${testAccuracy}%` : 'Evaluation in progress'}
                </span>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block">Total Training & Test Dataset</span>
                <span className="text-sm font-bold text-white">
                  {datasetInfo?.total_images ?? 0} Images
                </span>
              </div>
              <Database className="w-5 h-5 text-teal-400" />
            </div>
          </div>

          <button
            onClick={() => onNavigate('model-performance')}
            className="w-full py-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-xs font-semibold text-slate-300 flex items-center justify-center gap-1 transition-all"
          >
            <span>View Full Evaluation Matrix & Report</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Recent Classifications Table */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white">Recent Classification Activity</h3>
                <p className="text-xs text-slate-400">Latest items processed through inference engine</p>
              </div>
              <button
                onClick={() => onNavigate('history')}
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
              >
                <span>View Full History</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentHistory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-2 font-semibold">Image / File</th>
                      <th className="pb-2 font-semibold">Category</th>
                      <th className="pb-2 font-semibold">Confidence</th>
                      <th className="pb-2 font-semibold">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {recentHistory.slice(0, 5).map((item) => (
                      <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-2.5 font-medium text-slate-200 truncate max-w-[160px]">
                          {item.filename}
                        </td>
                        <td className="py-2.5">
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                            style={{
                              backgroundColor: `${CATEGORY_COLORS[item.category]}20`,
                              color: CATEGORY_COLORS[item.category],
                              border: `1px solid ${CATEGORY_COLORS[item.category]}40`
                            }}
                          >
                            {item.category}
                          </span>
                        </td>
                        <td className="py-2.5 font-semibold text-slate-300">
                          {item.confidence}%
                        </td>
                        <td className="py-2.5 text-slate-500 text-[11px]">
                          {item.timestamp}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-slate-500 text-xs gap-2">
                <Recycle className="w-8 h-8 text-slate-600 stroke-[1.5]" />
                <p>No waste items classified yet.</p>
                <button
                  onClick={() => onNavigate('classifier')}
                  className="mt-2 text-emerald-400 font-semibold underline underline-offset-4"
                >
                  Upload your first image now
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
