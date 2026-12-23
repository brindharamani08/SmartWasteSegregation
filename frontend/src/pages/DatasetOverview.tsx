import React from 'react';
import {
  Database,
  Layers,
  CheckCircle2,
  PieChart as PieIcon,
  HardDrive,
  FileCheck,
  FolderOpen,
  ArrowRight
} from 'lucide-react';
import { DatasetInfoData, ModelInfoData, WasteCategory, TabType } from '../types';

interface DatasetOverviewProps {
  datasetInfo: DatasetInfoData | null;
  modelInfo: ModelInfoData | null;
  onNavigate: (tab: TabType) => void;
}

const CATEGORY_DETAILS: Record<WasteCategory, { desc: string; color: string; bin: string }> = {
  Plastic: { desc: 'Bottles, beverage cups, detergent containers, polymer packaging', color: '#3b82f6', bin: 'Blue Bin' },
  Paper: { desc: 'Corrugated cardboard, printed sheets, paper bags, office stationery', color: '#10b981', bin: 'Green Bin' },
  Glass: { desc: 'Food jars, beverage bottles, cosmetic glass containers, cullet', color: '#06b6d4', bin: 'Teal Bin' },
  Metal: { desc: 'Aluminum beverage cans, steel tins, aerosol containers, bottle caps', color: '#f59e0b', bin: 'Yellow Bin' },
  Organic: { desc: 'Fruit and vegetable skins, food leftovers, bread, plant trimmings', color: '#84cc16', bin: 'Brown Bin' }
};

export const DatasetOverview: React.FC<DatasetOverviewProps> = ({ datasetInfo, modelInfo, onNavigate }) => {
  const counts = datasetInfo?.class_counts || { Glass: 0, Metal: 0, Organic: 0, Paper: 0, Plastic: 0 };
  const total = datasetInfo?.total_images || 0;
  const split = modelInfo?.metadata?.dataset?.split || {
    train: Math.round(total * 0.7),
    val: Math.round(total * 0.15),
    test: Math.round(total * 0.15)
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-400" />
            Curated 5-Class Waste Segregation Dataset
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real photographic waste instances gathered from academic TrashNet and AlphaTrash environmental corpora.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
          <FolderOpen className="w-4 h-4 text-emerald-400" />
          <span className="font-mono text-emerald-400">c:/smart waste/dataset/</span>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-5 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Total Images</span>
          <span className="text-3xl font-extrabold text-white mt-1 block">{total}</span>
          <span className="text-[11px] text-emerald-400 mt-1 block">5 Primary Categories</span>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Training Split (70%)</span>
          <span className="text-3xl font-extrabold text-teal-400 mt-1 block">{split.train}</span>
          <span className="text-[11px] text-slate-400 mt-1 block">Data augmented & shuffled</span>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Validation Split (15%)</span>
          <span className="text-3xl font-extrabold text-cyan-400 mt-1 block">{split.val}</span>
          <span className="text-[11px] text-slate-400 mt-1 block">Hyperparameter tuning</span>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Test Split (15%)</span>
          <span className="text-3xl font-extrabold text-blue-400 mt-1 block">{split.test}</span>
          <span className="text-[11px] text-slate-400 mt-1 block">Holdout benchmark evaluation</span>
        </div>
      </div>

      {/* Class-wise Breakdown Table / Cards */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            Class Distribution & Stratification
          </h3>
          <span className="text-xs text-slate-400">Classified by Waste Material</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {(['Plastic', 'Paper', 'Glass', 'Metal', 'Organic'] as WasteCategory[]).map((cat) => {
            const count = counts[cat] || 0;
            const pct = total > 0 ? ((count / total) * 100).toFixed(1) : '0';
            const details = CATEGORY_DETAILS[cat];

            return (
              <div
                key={cat}
                className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between space-y-3 relative overflow-hidden"
              >
                <div
                  className="absolute top-0 left-0 w-full h-1"
                  style={{ backgroundColor: details.color }}
                />

                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">{cat}</span>
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: `${details.color}20`,
                        color: details.color,
                        border: `1px solid ${details.color}40`
                      }}
                    >
                      {pct}%
                    </span>
                  </div>
                  <span className="text-2xl font-extrabold text-white mt-2 block">
                    {count}
                  </span>
                  <span className="text-[10px] text-slate-500 block">Verified Images</span>
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-800/80 text-[11px]">
                  <p className="text-slate-400 line-clamp-2">{details.desc}</p>
                  <span className="text-emerald-400 font-semibold text-[10px] block">{details.bin}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Dataset Methodology Note */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 space-y-2">
          <h4 className="font-bold text-white flex items-center gap-1.5">
            <FileCheck className="w-4 h-4 text-emerald-400" />
            Data Preprocessing & Augmentation Pipeline
          </h4>
          <p className="leading-relaxed">
            Every image is rescaled and converted to 3-channel RGB representation at <strong>224 &times; 224 pixels</strong>. During training, real-time data augmentations are executed using GPU/CPU native Keras layers: <strong>RandomHorizontalFlip</strong>, <strong>RandomRotation(0.15)</strong>, and <strong>RandomZoom(0.15)</strong> to safeguard against overfitting and ensure real-world camera invariance.
          </p>
        </div>
      </div>
    </div>
  );
};
