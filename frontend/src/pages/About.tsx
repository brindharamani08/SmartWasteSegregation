import React from 'react';
import {
  Info,
  CheckCircle2,
  Cpu,
  Layers,
  Leaf,
  Sparkles,
  ExternalLink,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Target
} from 'lucide-react';
import { TabType } from '../types';

interface AboutProps {
  onNavigate: (tab: TabType) => void;
}

export const About: React.FC<AboutProps> = ({ onNavigate }) => {
  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Hero / Title Banner */}
      <div className="glass-card rounded-2xl p-8 border border-emerald-500/20 relative overflow-hidden">
        <div className="flex items-center gap-3 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Leaf className="w-4 h-4" />
          <span>Mini-Project Implementation & Academic Review</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
          Smart Waste Segregation Using Deep Learning
        </h1>
        <p className="text-sm text-slate-300 mt-2 leading-relaxed">
          An automated, intelligent end-to-end software system for real-time municipal waste stream classification using Convolutional Neural Network (CNN) transfer learning with MobileNetV2, integrated with an environmental dashboard and persistent SQLite classification history.
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-6">
          <button
            onClick={() => onNavigate('classifier')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
          >
            <span>Launch Classifier</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onNavigate('model-performance')}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-xs transition-all"
          >
            Inspect DL Evaluation
          </button>
        </div>
      </div>

      {/* Grid: Problem Statement vs Proposed Solution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-3">
          <div className="flex items-center gap-2 text-amber-400">
            <Target className="w-5 h-5" />
            <h3 className="text-base font-bold text-white">Problem Definition</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Rapid urbanization produces massive volumes of municipal solid waste. Conventional manual segregation is labor-intensive, hazardous to human health, prone to error, and results in heavy contamination of recyclable streams. In landfills, unsegregated organic waste decomposes anaerobically into methane, while recyclable plastics and metals remain buried for centuries.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-emerald-500/30 space-y-3">
          <div className="flex items-center gap-2 text-emerald-400">
            <Sparkles className="w-5 h-5" />
            <h3 className="text-base font-bold text-white">Proposed DL Solution</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Our system solves this crisis by deploying a <strong>MobileNetV2 CNN transfer learning pipeline</strong> trained on five primary waste categories: <strong>Plastic, Paper, Glass, Metal, and Organic</strong>. The system provides immediate inference (&lt;50ms), class probabilities, specific material handling recommendations, and persistent audit logging to ensure transparent circular economy management.
          </p>
        </div>
      </div>

      {/* Five Primary Waste Classes Section */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-400" />
          Five Primary Waste Streams & Recovery Protocol
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-1">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-xs font-bold text-blue-400">1. Plastic</span>
            <p className="text-[11px] text-slate-300">Bottles, cups, packaging. Recycled into polyester, fiber, new containers.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-xs font-bold text-emerald-400">2. Paper</span>
            <p className="text-[11px] text-slate-300">Cardboard, newspapers. Pulped and reprocessed to save trees and water.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-xs font-bold text-cyan-400">3. Glass</span>
            <p className="text-[11px] text-slate-300">Bottles and jars. 100% recyclable infinitely without degradation.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-xs font-bold text-amber-400">4. Metal</span>
            <p className="text-[11px] text-slate-300">Aluminum & steel cans. Smelted to save 95% energy over mining bauxite.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-xs font-bold text-lime-400">5. Organic</span>
            <p className="text-[11px] text-slate-300">Food scraps, peels. Composted to generate bio-fertilizer and soil nutrients.</p>
          </div>
        </div>
      </div>

      {/* Technology Stack Grid */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Cpu className="w-4 h-4 text-emerald-400" />
          Full-Stack Technology Architecture
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-semibold block text-[10px] uppercase">Frontend Framework</span>
            <span className="font-bold text-white block">React 18 + Vite</span>
            <span className="text-[11px] text-slate-400 block">SPA Component Architecture</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-semibold block text-[10px] uppercase">Design & Theming</span>
            <span className="font-bold text-emerald-400 block">Tailwind CSS</span>
            <span className="text-[11px] text-slate-400 block">Dark Emerald Palette</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-semibold block text-[10px] uppercase">Backend API</span>
            <span className="font-bold text-white block">Python Flask</span>
            <span className="text-[11px] text-slate-400 block">RESTful CORS Server</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-semibold block text-[10px] uppercase">Deep Learning</span>
            <span className="font-bold text-teal-400 block">TensorFlow / Keras</span>
            <span className="text-[11px] text-slate-400 block">MobileNetV2 CNN</span>
          </div>
        </div>
      </div>

      {/* Project Report Alignment & Scope */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-3">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            Report Alignment (Chapters 1–6)
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            In our 43-page project report, Section 1.4 and 6.4 noted that earlier iterations lacked real deep learning image classification. This implementation completes that vision by deploying an actual trained CNN model with ImageNet transfer learning weights and real test metrics.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-3">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Future Scope & IoT Integration
          </h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            Future phases include integrating edge hardware (Raspberry Pi 4 with camera and HC-SR04 ultrasonic sensors), GPS collection truck tracking, and automated civic reward points via smart recycling bins.
          </p>
        </div>
      </div>
    </div>
  );
};
