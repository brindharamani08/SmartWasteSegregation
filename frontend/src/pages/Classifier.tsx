import React, { useState, useRef, useEffect } from 'react';
import {
  UploadCloud,
  FileImage,
  X,
  Sparkles,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Info,
  Clock,
  Cpu,
  Layers,
  ArrowRight
} from 'lucide-react';
import { classifyWasteImage, getTestSamples, getSampleImageUrl } from '../services/api';
import { PredictionResult, WasteCategory } from '../types';

interface ClassifierProps {
  onClassificationSuccess?: (result: PredictionResult) => void;
}

const CATEGORY_COLORS: Record<WasteCategory, { bg: string; text: string; border: string; bar: string }> = {
  Plastic: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30', bar: '#3b82f6' },
  Paper: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30', bar: '#10b981' },
  Glass: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/30', bar: '#06b6d4' },
  Metal: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30', bar: '#f59e0b' },
  Organic: { bg: 'bg-lime-500/10', text: 'text-lime-400', border: 'border-lime-500/30', bar: '#84cc16' }
};

export const Classifier: React.FC<ClassifierProps> = ({ onClassificationSuccess }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [samples, setSamples] = useState<Record<WasteCategory, string[]> | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Load sample images for quick testing
    getTestSamples()
      .then((data) => setSamples(data))
      .catch((err) => console.log('Could not load sample images:', err));
  }, []);

  const handleFileChange = (file: File) => {
    const isImage = file.type.startsWith('image/') || /\.(avif|heic|heif|webp|jpg|jpeg|png|bmp|tiff|jfif|gif)$/i.test(file.name);
    if (!isImage) {
      setError('Please select a valid image file (AVIF, JPG, PNG, WEBP, HEIC, BMP, TIFF).');
      return;
    }
    setError(null);
    setSelectedFile(file);
    setResult(null);

    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSampleClick = async (category: string, filename: string) => {
    try {
      setLoading(true);
      setError(null);
      const url = getSampleImageUrl(category, filename);
      const res = await fetch(url);
      const blob = await res.blob();
      const file = new File([blob], filename, { type: blob.type || 'image/jpeg' });
      handleFileChange(file);
      // Auto classify sample image
      const pred = await classifyWasteImage(file);
      setResult(pred);
      if (onClassificationSuccess) onClassificationSuccess(pred);
    } catch (err: any) {
      setError(err.message || 'Failed to load sample image.');
    } finally {
      setLoading(false);
    }
  };

  const handleClassify = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);

    try {
      const pred = await classifyWasteImage(selectedFile);
      setResult(pred);
      if (onClassificationSuccess) onClassificationSuccess(pred);
    } catch (err: any) {
      setError(err.message || 'Image classification failed. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const categoryTheme = result ? CATEGORY_COLORS[result.category] : null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            Waste Image Analysis & Material Classification
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Upload an image of waste to perform MobileNetV2 CNN transfer learning inference across 5 distinct categories.
          </p>
        </div>

        {/* Quick Sample Selector Title */}
        <div className="text-right">
          <span className="text-xs text-slate-400 font-medium block">Evaluation Tip:</span>
          <span className="text-[11px] text-emerald-400">Click any sample below for 1-click test</span>
        </div>
      </div>

      {/* 1-Click Sample Test Images Bar */}
      {samples && Object.keys(samples).length > 0 && (
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              Quick Benchmark Samples (1-Click Evaluation):
            </span>
            <span className="text-[10px] text-slate-500">From dataset</span>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto pb-1 pt-1">
            {(['Glass', 'Metal', 'Organic', 'Paper', 'Plastic'] as WasteCategory[]).map((cat) => {
              const fileList = samples[cat] || [];
              const firstFile = fileList[0];
              if (!firstFile) return null;
              const colorInfo = CATEGORY_COLORS[cat];

              return (
                <button
                  key={cat}
                  onClick={() => handleSampleClick(cat, firstFile)}
                  disabled={loading}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/50 text-xs text-slate-200 transition-all flex-shrink-0 group"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: colorInfo.bar }}
                  />
                  <span className="font-semibold">{cat} Sample</span>
                  <span className="text-[10px] text-slate-400 group-hover:text-emerald-400">Try &rarr;</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Upload / Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Upload Box & Image Preview */}
        <div className={`space-y-4 ${result ? 'lg:col-span-5' : 'lg:col-span-12 max-w-2xl mx-auto w-full'}`}>
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all duration-200 ${
              isDragOver
                ? 'border-emerald-400 bg-emerald-500/10'
                : 'border-slate-800 bg-slate-900/40 hover:border-slate-700'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.avif,.heic,.heif,.jpg,.jpeg,.png,.webp,.bmp,.tiff"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileChange(e.target.files[0]);
                }
              }}
            />

            {previewUrl ? (
              <div className="space-y-4">
                <div className="relative rounded-xl overflow-hidden max-h-80 mx-auto bg-slate-950 border border-slate-800 flex items-center justify-center">
                  <img
                    src={previewUrl}
                    alt="Waste preview"
                    className="max-h-72 w-auto object-contain rounded-lg"
                  />
                  <button
                    onClick={handleReset}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/80 hover:bg-rose-900/80 text-slate-300 hover:text-white border border-slate-700 transition-all"
                    title="Remove image"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 px-2">
                  <span className="truncate max-w-[200px]">{selectedFile?.name}</span>
                  <span>{((selectedFile?.size || 0) / 1024).toFixed(1)} KB</span>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={handleClassify}
                    disabled={loading}
                    className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Running MobileNetV2 Inference...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Classify Waste Now</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleReset}
                    disabled={loading}
                    className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition-all"
                  >
                    Reset
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="py-12 cursor-pointer space-y-4 group"
              >
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-white">
                    Click to browse or drag and drop waste image
                  </p>
                  <p className="text-xs text-slate-400">
                    Supports all formats: AVIF, JPG, PNG, WEBP, HEIC, BMP, TIFF up to 25MB
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                  <FileImage className="w-3.5 h-3.5" />
                  <span>Choose Waste Image</span>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Error:</p>
                <p>{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Prediction Results Panel */}
        {result && (
          <div className="lg:col-span-7 space-y-6">
            <div className="glass-card rounded-2xl p-6 border border-slate-800/80 space-y-6 relative overflow-hidden">
              {/* Category Header Badge */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Predicted Primary Category
                  </span>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-2xl font-extrabold px-3 py-1 rounded-xl ${categoryTheme?.bg} ${categoryTheme?.text} border ${categoryTheme?.border}`}
                    >
                      {result.category}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {result.recommendation_details?.badge || 'Segregated'}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Prediction Confidence
                  </span>
                  <span className="text-3xl font-extrabold text-emerald-400">
                    {result.confidence}%
                  </span>
                </div>
              </div>

              {/* 5-Class Probability Breakdown */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                  <span>Class Probability Distribution</span>
                  <span className="text-slate-500 text-[11px]">Softmax Output</span>
                </div>

                <div className="space-y-2">
                  {(['Plastic', 'Paper', 'Glass', 'Metal', 'Organic'] as WasteCategory[]).map((cat) => {
                    const prob = result.probabilities[cat] || 0;
                    const isWinner = cat === result.category;
                    const col = CATEGORY_COLORS[cat];

                    return (
                      <div key={cat} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className={`font-medium ${isWinner ? 'text-white font-bold' : 'text-slate-400'}`}>
                            {cat} {isWinner && '★'}
                          </span>
                          <span className={`font-mono text-xs ${isWinner ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>
                            {prob}%
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-800/80 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.max(prob, 1)}%`,
                              backgroundColor: col.bar
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Class-Specific Disposal Guidance */}
              <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Recommended Disposal Action
                  </h4>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                    {result.recommendation_details?.bin_color || 'Designated Bin'}
                  </span>
                </div>

                <ul className="space-y-1.5 text-xs text-slate-300">
                  {result.recommendation_details?.steps?.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-400 font-bold mt-0.5">&bull;</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>

                {result.recommendation_details?.eco_tip && (
                  <div className="mt-3 pt-3 border-t border-slate-800 text-[11px] text-emerald-400/90 italic flex items-center gap-2">
                    <Info className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Eco Impact: {result.recommendation_details.eco_tip}</span>
                  </div>
                )}
              </div>

              {/* Inference Metadata */}
              <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-400 gap-2">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Latency: <strong className="text-slate-200">{result.processing_time_ms} ms</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-teal-400" />
                  <span>Engine: <strong className="text-slate-200">{result.model_status}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Saved to SQLite (ID #{result.id})</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
