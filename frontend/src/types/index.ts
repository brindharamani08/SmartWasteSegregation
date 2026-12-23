export type WasteCategory = 'Glass' | 'Metal' | 'Organic' | 'Paper' | 'Plastic';

export interface RecommendationDetails {
  title: string;
  badge: string;
  color: string;
  bin_color: string;
  steps: string[];
  eco_tip: string;
}

export interface PredictionResult {
  id?: number;
  category: WasteCategory;
  confidence: number;
  probabilities: Record<WasteCategory, number>;
  recommendation: string;
  recommendation_details: RecommendationDetails;
  processing_time_ms: number;
  timestamp: string;
  model_status: string;
  filename: string;
}

export interface HistoryItem {
  id: number;
  filename: string;
  category: WasteCategory;
  confidence: number;
  probabilities: Record<WasteCategory, number>;
  recommendation: string;
  timestamp: string;
  processing_time_ms: number;
  model_status: string;
}

export interface StatsData {
  total_classified: number;
  category_counts: Record<WasteCategory, number>;
  daily_activity: Array<{ date: string; count: number }>;
  average_confidence: number;
  average_processing_time_ms: number;
}

export interface ClassMetric {
  precision: number;
  recall: number;
  f1_score: number;
  support: number;
}

export interface ModelMetadata {
  model_name: string;
  backbone: string;
  image_size: number[];
  classes: WasteCategory[];
  dataset: {
    total_samples: number;
    class_distribution: Record<WasteCategory, number>;
    split: {
      train: number;
      val: number;
      test: number;
    };
  };
  training: {
    epochs_completed: number;
    batch_size: number;
    learning_rate: number;
    optimizer: string;
    duration_seconds: number;
    timestamp: string;
    history: {
      loss: number[];
      accuracy: number[];
      val_loss: number[];
      val_accuracy: number[];
    };
  };
  evaluation: {
    test_accuracy: number;
    weighted_precision: number;
    weighted_recall: number;
    weighted_f1_score: number;
    confusion_matrix: number[][];
    class_metrics: Record<WasteCategory, ClassMetric>;
  };
  status: string;
}

export interface ModelInfoData {
  model_name: string;
  architecture: string;
  framework: string;
  input_shape: number[];
  classes: WasteCategory[];
  is_trained: boolean;
  model_file_exists: boolean;
  metadata?: ModelMetadata;
  training_state?: {
    is_training: boolean;
    progress: string;
    start_time: string | null;
    error: string | null;
  };
}

export interface DatasetInfoData {
  classes: WasteCategory[];
  class_counts: Record<WasteCategory, number>;
  total_images: number;
  dataset_ready: boolean;
  dataset_path: string;
}

export type TabType = 'dashboard' | 'classifier' | 'history' | 'analytics' | 'model-performance' | 'dataset' | 'about';
