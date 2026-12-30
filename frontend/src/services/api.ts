import {
  PredictionResult,
  HistoryItem,
  StatsData,
  ModelInfoData,
  DatasetInfoData,
  WasteCategory
} from '../types';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const API_BASE = rawApiUrl
  ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`)
  : 'http://localhost:5000/api';

export async function checkHealth(): Promise<{ status: string; model_loaded: boolean; model_trained: boolean }> {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('Health check failed:', err);
    return { status: 'offline', model_loaded: false, model_trained: false };
  }
}

export async function classifyWasteImage(file: File): Promise<PredictionResult> {
  const formData = new FormData();
  formData.append('image', file);

  const res = await fetch(`${API_BASE}/predict`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Prediction failed with status ${res.status}`);
  }

  return await res.json();
}

export async function getClassificationHistory(params?: {
  category?: string;
  search?: string;
  limit?: number;
  sort?: string;
}): Promise<{ total: number; records: HistoryItem[] }> {
  const query = new URLSearchParams();
  if (params?.category && params.category !== 'all') query.set('category', params.category);
  if (params?.search) query.set('search', params.search);
  if (params?.limit) query.set('limit', params.limit.toString());
  if (params?.sort) query.set('sort', params.sort);

  const res = await fetch(`${API_BASE}/history?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch history');
  return await res.json();
}

export async function clearClassificationHistory(): Promise<boolean> {
  const res = await fetch(`${API_BASE}/history`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to clear history');
  const data = await res.json();
  return data.success;
}

export async function getStats(): Promise<StatsData> {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error('Failed to fetch statistics');
  return await res.json();
}

export async function getModelInfo(): Promise<ModelInfoData> {
  const res = await fetch(`${API_BASE}/model-info`);
  if (!res.ok) throw new Error('Failed to fetch model information');
  return await res.json();
}

export async function getDatasetInfo(): Promise<DatasetInfoData> {
  const res = await fetch(`${API_BASE}/dataset-info`);
  if (!res.ok) throw new Error('Failed to fetch dataset information');
  return await res.json();
}

export async function getTestSamples(): Promise<Record<WasteCategory, string[]>> {
  const res = await fetch(`${API_BASE}/samples`);
  if (!res.ok) throw new Error('Failed to fetch sample images');
  return await res.json();
}

export function getSampleImageUrl(category: string, filename: string): string {
  return `${API_BASE}/sample-image/${category}/${filename}`;
}
