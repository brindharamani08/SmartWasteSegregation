import React from 'react';
import {
  LayoutDashboard,
  Recycle,
  History,
  BarChart3,
  Cpu,
  Database,
  Info,
  Leaf,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { TabType } from '../types';

interface SidebarProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
  backendOnline: boolean;
  modelTrained: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  backendOnline,
  modelTrained
}) => {
  const navItems: { id: TabType; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'classifier', label: 'Waste Classifier', icon: <Recycle className="w-5 h-5" />, badge: 'AI' },
    { id: 'history', label: 'Classification History', icon: <History className="w-5 h-5" /> },
    { id: 'analytics', label: 'Analytics & Charts', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'model-performance', label: 'Model Performance', icon: <Cpu className="w-5 h-5" /> },
    { id: 'dataset', label: 'Dataset Overview', icon: <Database className="w-5 h-5" /> },
    { id: 'about', label: 'About & Report', icon: <Info className="w-5 h-5" /> },
  ];

  return (
    <aside className="w-64 bg-[#0a0f18] border-r border-slate-800/80 flex flex-col h-screen fixed left-0 top-0 z-30 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-slate-950 font-bold">
          <Leaf className="w-6 h-6 text-slate-950" />
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
            EcoSort <span className="text-emerald-400 font-extrabold text-xs px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">AI</span>
          </h1>
          <p className="text-[11px] text-slate-400 font-medium">Smart Waste Segregation</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Core Modules
        </div>
        {navItems.map((item) => {
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm shadow-emerald-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={isActive ? 'text-emerald-400' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                  isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* System Status Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/40">
        <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1.5">
              {backendOnline ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
              )}
              Python Flask API
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              backendOnline ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
            }`}>
              {backendOnline ? 'ONLINE' : 'OFFLINE'}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-teal-400" />
              MobileNetV2 CNN
            </span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
              modelTrained ? 'bg-teal-500/20 text-teal-300' : 'bg-amber-500/20 text-amber-300'
            }`}>
              {modelTrained ? 'TRAINED' : 'BASE'}
            </span>
          </div>
        </div>

        <div className="mt-2 text-center text-[10px] text-slate-500">
          5 Classes: Plastic • Paper • Glass • Metal • Organic
        </div>
      </div>
    </aside>
  );
};
