import React from 'react';
import { Sparkles, ShieldCheck, Clock, Zap } from 'lucide-react';
import { TabType } from '../types';

interface NavbarProps {
  currentTab: TabType;
  modelAccuracy?: number;
  totalClassified?: number;
}

const TAB_TITLES: Record<TabType, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Operations & Monitoring Dashboard',
    subtitle: 'Real-time overview of waste segregation data, model inference status and category distribution'
  },
  classifier: {
    title: 'AI Waste Segregation Classifier',
    subtitle: 'Upload waste images for deep learning inference across 5 primary categories with disposal instructions'
  },
  history: {
    title: 'Persistent Classification History',
    subtitle: 'Query and review all previous automated segregation records stored in SQLite database'
  },
  analytics: {
    title: 'Waste Analytics & Category Insights',
    subtitle: 'Statistical breakdown and distribution trends computed from real application classifications'
  },
  'model-performance': {
    title: 'Deep Learning Model Performance',
    subtitle: 'MobileNetV2 CNN architecture parameters, test set metrics, confusion matrix, and training logs'
  },
  dataset: {
    title: 'Dataset Overview & Stratification',
    subtitle: 'Class distributions, train/val/test splits across Glass, Metal, Organic, Paper, and Plastic'
  },
  about: {
    title: 'Project Overview & Report Alignment',
    subtitle: 'Architecture details, objectives, hardware/software workflow based on the 43-page project report'
  }
};

export const Navbar: React.FC<NavbarProps> = ({ currentTab, modelAccuracy, totalClassified }) => {
  const info = TAB_TITLES[currentTab] || { title: 'Smart Waste Segregation', subtitle: '' };

  return (
    <header className="h-20 bg-[#0a0f18]/80 backdrop-blur-md border-b border-slate-800/80 px-8 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          {info.title}
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">{info.subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {modelAccuracy !== undefined && modelAccuracy > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Test Accuracy: {modelAccuracy}%</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs font-medium">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>Inference: MobileNetV2</span>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 text-xs font-medium">
          <Clock className="w-3.5 h-3.5 text-teal-400" />
          <span>Classified: {totalClassified ?? 0}</span>
        </div>
      </div>
    </header>
  );
};
