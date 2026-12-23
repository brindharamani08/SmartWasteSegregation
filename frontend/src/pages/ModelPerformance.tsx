import React from 'react';
import {
  Cpu,
  Layers,
  CheckCircle2,
  GitBranch,
  ShieldCheck,
  TrendingUp,
  FileCode,
  Zap,
  Clock,
  Sparkles
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { ModelInfoData, WasteCategory } from '../types';

interface ModelPerformanceProps {
  modelInfo: ModelInfoData | null;
}

const CLASSES: WasteCategory[] = ['Glass', 'Metal', 'Organic', 'Paper', 'Plastic'];

export const ModelPerformance: React.FC<ModelPerformanceProps> = ({ modelInfo }) => {
  const metadata = modelInfo?.metadata;
  const evalMetrics = metadata?.evaluation;
  const training = metadata?.training;
  const history = training?.history;

  // Format training curves for Recharts
  const curveData = history?.accuracy?.map((acc, idx) => ({
    epoch: `Ep ${idx + 1}`,
    train_acc: (acc * 100).toFixed(1),
    val_acc: ((history.val_accuracy?.[idx] || 0) * 100).toFixed(1),
    train_loss: (history.loss?.[idx] || 0).toFixed(3),
    val_loss: (history.val_loss?.[idx] || 0).toFixed(3)
  })) || [];

  const cm = evalMetrics?.confusion_matrix || [
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0]
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Cpu className="w-5 h-5 text-emerald-400" />
            Deep Learning Architecture & Quantitative Evaluation
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            MobileNetV2 feature extractor with custom dense classification head trained on the 5-class waste dataset.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" />
          <span>Status: {evalMetrics?.test_accuracy ? 'Model Trained & Evaluated' : 'Evaluation in Progress'}</span>
        </div>
      </div>

      {/* Primary Metrics Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-5 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Test Set Accuracy</span>
          <span className="text-3xl font-extrabold text-emerald-400 mt-1 block">
            {evalMetrics?.test_accuracy ? `${evalMetrics.test_accuracy}%` : '--'}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Independent 15% holdout</span>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Weighted Precision</span>
          <span className="text-3xl font-extrabold text-teal-400 mt-1 block">
            {evalMetrics?.weighted_precision ? `${evalMetrics.weighted_precision}%` : '--'}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">False positive control</span>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Weighted Recall</span>
          <span className="text-3xl font-extrabold text-cyan-400 mt-1 block">
            {evalMetrics?.weighted_recall ? `${evalMetrics.weighted_recall}%` : '--'}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">True positive recovery</span>
        </div>

        <div className="glass-card rounded-xl p-5 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Weighted F1-Score</span>
          <span className="text-3xl font-extrabold text-blue-400 mt-1 block">
            {evalMetrics?.weighted_f1_score ? `${evalMetrics.weighted_f1_score}%` : '--'}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Harmonic mean</span>
        </div>
      </div>

      {/* Model Architecture Flow Diagram */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            CNN Pipeline & Transfer Learning Architecture
          </h3>
          <span className="text-xs text-slate-400 font-mono">TensorFlow / Keras 2.x</span>
        </div>

        {/* Visual Pipeline Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2">
          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-center space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Input Layer</span>
            <span className="text-sm font-bold text-white block">224 &times; 224 &times; 3</span>
            <span className="text-[11px] text-slate-400 block">RGB Preprocessed</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-center space-y-1 relative">
            <span className="text-[10px] uppercase font-bold text-emerald-400 block">Backbone (Frozen)</span>
            <span className="text-sm font-bold text-emerald-300 block">MobileNetV2</span>
            <span className="text-[11px] text-slate-400 block">ImageNet 1000 Wts</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-center space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Pooling Layer</span>
            <span className="text-sm font-bold text-white block">GlobalAvgPool2D</span>
            <span className="text-[11px] text-slate-400 block">1280 Feature Maps</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-center space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Dense + Dropout</span>
            <span className="text-sm font-bold text-white block">Dense(128) + 0.35</span>
            <span className="text-[11px] text-slate-400 block">ReLU + Regularization</span>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-center space-y-1">
            <span className="text-[10px] uppercase font-bold text-emerald-400 block">Output Head</span>
            <span className="text-sm font-bold text-emerald-400 block">Dense(5, Softmax)</span>
            <span className="text-[11px] text-slate-300 block">5 Waste Probabilities</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800/80 text-xs text-slate-300 leading-relaxed">
          <strong className="text-emerald-400">Why MobileNetV2?</strong> MobileNetV2 utilizes inverted residual blocks and depthwise separable convolutions. This produces an ultra-lightweight architecture (approx. 3.5 million parameters vs. 138M in VGG16) capable of sub-50ms inference on CPU/IoT edge hardware while achieving superior generalization accuracy on waste materials.
        </div>
      </div>

      {/* Row: Training History Curves & Hyperparameters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Training Curves */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 lg:col-span-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Training & Validation Accuracy Progression</h3>
              <p className="text-xs text-slate-400">Measured across training epochs with EarlyStopping checkpoints</p>
            </div>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>

          <div className="h-64 w-full">
            {curveData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={curveData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="epoch" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} domain={[70, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                  <Line type="monotone" dataKey="train_acc" stroke="#10b981" name="Training Accuracy (%)" strokeWidth={2} />
                  <Line type="monotone" dataKey="val_acc" stroke="#3b82f6" name="Validation Accuracy (%)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                Training curves will render once training run is indexed.
              </div>
            )}
          </div>
        </div>

        {/* Hyperparameters Card */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 lg:col-span-4 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FileCode className="w-4 h-4 text-emerald-400" />
            Training Hyperparameters
          </h3>

          <div className="space-y-2 text-xs divide-y divide-slate-800">
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Backbone</span>
              <span className="font-semibold text-white">MobileNetV2</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Pretrained Weights</span>
              <span className="font-semibold text-emerald-400">ImageNet</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Optimizer</span>
              <span className="font-semibold text-white">{training?.optimizer || 'Adam'}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Learning Rate</span>
              <span className="font-mono text-white">{training?.learning_rate || 0.001}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Batch Size</span>
              <span className="font-semibold text-white">{training?.batch_size || 32}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Loss Function</span>
              <span className="font-mono text-white">categorical_crossentropy</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Training Duration</span>
              <span className="font-semibold text-white">{training?.duration_seconds ? `${training.duration_seconds}s` : '--'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row: Confusion Matrix & Class-wise Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Confusion Matrix Visual Grid */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Confusion Matrix (Holdout Test Set)</h3>
              <p className="text-xs text-slate-400">Rows = Ground Truth | Columns = Predicted Category</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="inline-block min-w-full">
              <div className="grid grid-cols-6 gap-1 text-center text-xs font-mono">
                <div className="p-2 text-slate-500 font-sans font-bold text-[10px]">Truth \ Pred</div>
                {CLASSES.map((c) => (
                  <div key={c} className="p-2 text-slate-400 font-semibold text-[11px] truncate">
                    {c.slice(0, 4)}
                  </div>
                ))}

                {CLASSES.map((trueClass, rowIdx) => (
                  <React.Fragment key={trueClass}>
                    <div className="p-2 text-slate-400 font-semibold text-[11px] text-left truncate">
                      {trueClass}
                    </div>
                    {CLASSES.map((_, colIdx) => {
                      const count = cm[rowIdx]?.[colIdx] ?? 0;
                      const isDiagonal = rowIdx === colIdx;
                      return (
                        <div
                          key={colIdx}
                          className={`p-2.5 rounded-lg font-bold flex items-center justify-center transition-all ${
                            isDiagonal
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : count > 0
                              ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                              : 'bg-slate-900/60 text-slate-600'
                          }`}
                        >
                          {count}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-emerald-500/30 border border-emerald-500/50 rounded" /> Correct Classifications (Diagonal)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-rose-500/20 border border-rose-500/40 rounded" /> Misclassifications</span>
          </div>
        </div>

        {/* Detailed Class Metrics Table */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80 lg:col-span-6 space-y-4">
          <h3 className="text-sm font-bold text-white">Class-by-Class Evaluation Metrics</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2.5 font-semibold">Category</th>
                  <th className="pb-2.5 font-semibold">Precision</th>
                  <th className="pb-2.5 font-semibold">Recall</th>
                  <th className="pb-2.5 font-semibold">F1-Score</th>
                  <th className="pb-2.5 font-semibold text-right">Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {CLASSES.map((cat) => {
                  const m = evalMetrics?.class_metrics?.[cat];
                  return (
                    <tr key={cat} className="hover:bg-slate-800/20">
                      <td className="py-2.5 font-bold text-white">{cat}</td>
                      <td className="py-2.5 font-mono text-emerald-400">
                        {m?.precision ? `${m.precision}%` : '--'}
                      </td>
                      <td className="py-2.5 font-mono text-cyan-400">
                        {m?.recall ? `${m.recall}%` : '--'}
                      </td>
                      <td className="py-2.5 font-mono text-blue-400">
                        {m?.f1_score ? `${m.f1_score}%` : '--'}
                      </td>
                      <td className="py-2.5 font-mono text-slate-400 text-right">
                        {m?.support ?? '--'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
            <strong>Evaluation Protocol:</strong> Model evaluated on an independent 15% stratified test split containing samples that were never used during training or validation.
          </div>
        </div>
      </div>
    </div>
  );
};
