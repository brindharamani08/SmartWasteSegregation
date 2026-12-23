import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { Dashboard } from './pages/Dashboard';
import { Classifier } from './pages/Classifier';
import { History } from './pages/History';
import { Analytics } from './pages/Analytics';
import { ModelPerformance } from './pages/ModelPerformance';
import { DatasetOverview } from './pages/DatasetOverview';
import { About } from './pages/About';

import {
  checkHealth,
  getStats,
  getModelInfo,
  getDatasetInfo,
  getClassificationHistory
} from './services/api';

import {
  TabType,
  StatsData,
  ModelInfoData,
  DatasetInfoData,
  HistoryItem,
  PredictionResult
} from './types';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');
  const [backendOnline, setBackendOnline] = useState<boolean>(false);
  const [modelTrained, setModelTrained] = useState<boolean>(false);

  const [stats, setStats] = useState<StatsData | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfoData | null>(null);
  const [datasetInfo, setDatasetInfo] = useState<DatasetInfoData | null>(null);
  const [recentHistory, setRecentHistory] = useState<HistoryItem[]>([]);

  const loadData = async () => {
    try {
      const health = await checkHealth();
      const isOnline = health.status === 'healthy';
      setBackendOnline(isOnline);
      setModelTrained(health.model_trained);

      if (isOnline) {
        const [statsData, modelData, datasetData, historyData] = await Promise.all([
          getStats().catch(() => null),
          getModelInfo().catch(() => null),
          getDatasetInfo().catch(() => null),
          getClassificationHistory({ limit: 10, sort: 'desc' }).catch(() => ({ records: [] }))
        ]);

        if (statsData) setStats(statsData);
        if (modelData) {
          setModelInfo(modelData);
          if (modelData.is_trained) setModelTrained(true);
        }
        if (datasetData) setDatasetInfo(datasetData);
        if (historyData?.records) setRecentHistory(historyData.records);
      }
    } catch (err) {
      console.error('Error during data load:', err);
      setBackendOnline(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleClassificationSuccess = (result: PredictionResult) => {
    // Refresh stats and history immediately
    loadData();
  };

  return (
    <div className="min-h-screen bg-[#080d14] text-slate-100 flex">
      {/* Fixed Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={(tab) => setCurrentTab(tab)}
        backendOnline={backendOnline}
        modelTrained={modelTrained}
      />

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <Navbar
          currentTab={currentTab}
          modelAccuracy={modelInfo?.metadata?.evaluation?.test_accuracy}
          totalClassified={stats?.total_classified}
        />

        <main className="flex-1 pb-16">
          {currentTab === 'dashboard' && (
            <Dashboard
              stats={stats}
              modelInfo={modelInfo}
              datasetInfo={datasetInfo}
              recentHistory={recentHistory}
              onNavigate={(tab) => setCurrentTab(tab)}
            />
          )}

          {currentTab === 'classifier' && (
            <Classifier onClassificationSuccess={handleClassificationSuccess} />
          )}

          {currentTab === 'history' && <History />}

          {currentTab === 'analytics' && (
            <Analytics stats={stats} modelInfo={modelInfo} />
          )}

          {currentTab === 'model-performance' && (
            <ModelPerformance modelInfo={modelInfo} />
          )}

          {currentTab === 'dataset' && (
            <DatasetOverview
              datasetInfo={datasetInfo}
              modelInfo={modelInfo}
              onNavigate={(tab) => setCurrentTab(tab)}
            />
          )}

          {currentTab === 'about' && (
            <About onNavigate={(tab) => setCurrentTab(tab)} />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
