import { useState, useEffect, useCallback } from 'react';
import { ScanLine, Loader2, CheckCircle2, ShieldAlert, History, Cpu } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import LeafUploadZone from '../components/LeafUploadZone';
import ModelNotReadyCard from '../components/ModelNotReadyCard';
import {
  loadModel,
  isModelReady,
  getModelStatus,
  predictDisease,
} from '../services/diseaseModelService';
import { storageService } from '../services/storageService';

function createThumbnailDataUrl(imgElement) {
  try {
    const canvas = document.createElement('canvas');
    const maxDim = 240;
    const scale = Math.min(1, maxDim / Math.max(imgElement.naturalWidth, imgElement.naturalHeight));
    canvas.width = Math.round(imgElement.naturalWidth * scale);
    canvas.height = Math.round(imgElement.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(imgElement, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  } catch {
    return null;
  }
}

export default function DiseaseDetection() {
  const [modelStatus, setModelStatus] = useState(() => getModelStatus());
  const [imageEl, setImageEl] = useState(null);
  const [predicting, setPredicting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => storageService.getDiseaseAnalyses());

  const initModel = useCallback(async () => {
    setModelStatus((prev) => ({ ...prev, loading: true }));
    const status = await loadModel();
    setModelStatus(status);
  }, []);

  useEffect(() => {
    let active = true;
    loadModel().then((status) => {
      if (active) setModelStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleAnalyze = async () => {
    if (!imageEl || !isModelReady()) return;
    setPredicting(true);
    setError('');
    try {
      const prediction = await predictDisease(imageEl, 3);
      const imageDataUrl = createThumbnailDataUrl(imageEl);
      const saved = storageService.saveDiseaseAnalysis({
        ...prediction,
        imageDataUrl,
      });
      setResult(saved);
      setHistory(storageService.getDiseaseAnalyses());
    } catch (err) {
      setError(err?.message || 'Inference failed. Please try another clear leaf image.');
    } finally {
      setPredicting(false);
    }
  };

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        badge="TensorFlow.js Local Vision"
        title="AI Plant Disease Detection"
        subtitle="Upload a plant leaf image for browser-local MobileNet classification. Images never leave your device."
        action={
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#E2EAE4] text-xs font-semibold text-[#153D2B]">
            <Cpu className="w-4 h-4 text-[#23834D]" />
            <span>
              {modelStatus.loading
                ? 'Loading TF.js Model...'
                : modelStatus.ready
                  ? `Model Ready (${modelStatus.classCount} classes • ${modelStatus.backend})`
                  : 'Model Not Loaded'}
            </span>
          </div>
        }
      />

      {!modelStatus.loading && !modelStatus.ready && (
        <ModelNotReadyCard status={modelStatus} onRetry={initModel} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload & Run */}
        <div className="lg:col-span-6 agro-card p-6 space-y-5">
          <h2 className="text-lg font-bold text-[#153D2B]">1. Upload Leaf Image</h2>
          <LeafUploadZone
            onImageReady={(img) => {
              setImageEl(img);
              setResult(null);
              setError('');
            }}
            onClear={() => {
              setImageEl(null);
              setResult(null);
              setError('');
            }}
          />

          {error && (
            <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!imageEl || !modelStatus.ready || predicting}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#153D2B] text-white text-sm font-bold hover:bg-[#0F2D1F] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {predicting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Running Local Inference...
              </>
            ) : (
              <>
                <ScanLine className="w-4 h-4" />
                Analyze Leaf Disease
              </>
            )}
          </button>
        </div>

        {/* Results */}
        <div className="lg:col-span-6 agro-card p-6">
          <h2 className="text-lg font-bold text-[#153D2B] mb-4">2. Diagnostic Results</h2>
          {!result ? (
            <div className="py-12 text-center text-sm text-[#55685D]">
              {modelStatus.ready
                ? 'Upload a clear leaf photo and click "Analyze Leaf Disease" to view genuine model predictions.'
                : 'Waiting for trained TensorFlow.js model files in public/models/plant-disease/.'}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-[#F7FAF5] border border-[#E2EAE4]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#23834D]">
                      {result.topPrediction.crop}
                    </span>
                    <h3 className="text-xl font-extrabold text-[#153D2B]">
                      {result.topPrediction.disease}
                    </h3>
                    <p className="text-xs text-[#55685D] mt-0.5">{result.topPrediction.pathogen}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-[#153D2B] tabular-nums">
                      {(result.topPrediction.confidence * 100).toFixed(1)}%
                    </span>
                    <p className="text-[11px] text-[#55685D]">Confidence</p>
                  </div>
                </div>
                <p className="text-sm text-[#24352B] mt-3 leading-relaxed">
                  {result.topPrediction.summary}
                </p>
              </div>

              {/* Top 3 Predictions */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#55685D] mb-2">
                  Top 3 Model Predictions
                </h4>
                <div className="space-y-2">
                  {result.topPredictions.map((pred) => {
                    const pct = (pred.confidence * 100).toFixed(1);
                    return (
                      <div key={pred.label} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-[#153D2B]">
                            {pred.crop} — {pred.disease}
                          </span>
                          <span className="tabular-nums font-bold text-[#23834D]">{pct}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#E2EAE4] overflow-hidden">
                          <div
                            className="h-full bg-[#23834D] rounded-full"
                            style={{ width: `${Math.min(100, Number(pct))}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Symptoms & Prevention */}
              {result.topPrediction.symptoms?.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-[#153D2B] flex items-center gap-1.5 mb-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                    Typical Symptoms
                  </h4>
                  <ul className="list-disc pl-5 text-xs text-[#55685D] space-y-1">
                    {result.topPrediction.symptoms.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h4 className="text-sm font-bold text-[#153D2B] flex items-center gap-1.5 mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#23834D]" />
                  Prevention &amp; Next Steps
                </h4>
                <ul className="list-disc pl-5 text-xs text-[#55685D] space-y-1">
                  {result.topPrediction.prevention.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                  {result.topPrediction.nextSteps.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Session / Local History */}
      <section className="agro-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <History className="w-5 h-5 text-[#23834D]" />
          <h2 className="text-lg font-bold text-[#153D2B]">Disease Analysis History</h2>
        </div>
        {history.length === 0 ? (
          <p className="text-sm text-[#55685D]">No disease scans recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.slice(0, 6).map((item) => (
              <div key={item.id} className="p-4 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] flex gap-3">
                {item.imageDataUrl && (
                  <img
                    src={item.imageDataUrl}
                    alt={item.topPrediction?.disease || 'Leaf'}
                    className="w-16 h-16 rounded-lg object-cover shrink-0 border border-[#E2EAE4]"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#23834D]">{item.topPrediction?.crop}</p>
                  <p className="text-sm font-bold text-[#153D2B] truncate">
                    {item.topPrediction?.disease}
                  </p>
                  <p className="text-xs text-[#55685D]">
                    {((item.topPrediction?.confidence || 0) * 100).toFixed(1)}% confidence
                  </p>
                  <p className="text-[11px] text-[#55685D] mt-1">
                    {new Date(item.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
