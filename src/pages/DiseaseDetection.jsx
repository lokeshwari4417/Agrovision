import { useState, useEffect, useCallback } from 'react';
import { ScanLine, Loader2, CheckCircle2, ShieldAlert, History, Cpu } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import LeafUploadZone from '../components/LeafUploadZone';
import ModelNotReadyCard from '../components/ModelNotReadyCard';
import { useToast } from '../components/ui/useToast';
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
  const { showToast } = useToast();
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
      // Do not persist uploaded image data URLs permanently in LocalStorage
      const saved = storageService.saveDiseaseAnalysis({
        ...prediction,
      });
      setResult({ ...saved, imageDataUrl: createThumbnailDataUrl(imageEl) });
      setHistory(storageService.getDiseaseAnalyses());
      showToast(`Classification complete: ${saved.topPrediction?.disease}`);
    } catch (err) {
      const msg = err?.message || 'Inference failed. Please try another clear leaf image.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setPredicting(false);
    }
  };

  return (
    <div className="page-enter space-y-8">
      <PageHeader
        badge="TensorFlow.js Local Vision"
        title="AI Plant Disease Detection"
        subtitle="Upload a plant leaf image for browser-local MobileNet classification. Images never leave your device."
        action={
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E9EDE6] text-[14px] font-semibold text-[#253F2D]">
            <Cpu className="w-4 h-4 text-[#456B50]" />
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
        <div className="lg:col-span-6 agro-card p-7 space-y-5">
          <h2 className="text-2xl font-bold text-[#253F2D]">1. Upload Leaf Image</h2>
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
            <div role="alert" className="p-4 rounded-xl bg-[#FBF0EB] border border-[#D98263]/40 text-[14px] text-[#9E4A2E]">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!imageEl || !modelStatus.ready || predicting}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#456B50] text-white text-[15px] font-bold hover:bg-[#253F2D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {predicting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Running Local Inference...
              </>
            ) : (
              <>
                <ScanLine className="w-5 h-5" />
                Analyze Leaf Disease
              </>
            )}
          </button>
        </div>

        <div className="lg:col-span-6 agro-card p-7">
          <h2 className="text-2xl font-bold text-[#253F2D] mb-5">2. Diagnostic Results</h2>
          {!result ? (
            <div className="py-14 text-center text-[15px] text-[#788278] leading-relaxed">
              {modelStatus.ready
                ? 'Upload a clear leaf photo and click "Analyze Leaf Disease" to view genuine model predictions.'
                : 'Waiting for trained TensorFlow.js model files in public/models/plant-disease/.'}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[13px] font-bold uppercase tracking-wider text-[#456B50]">
                      {result.topPrediction.crop}
                    </span>
                    <h3 className="text-2xl font-extrabold text-[#253F2D] mt-0.5">
                      {result.topPrediction.disease}
                    </h3>
                    <p className="text-[14px] text-[#788278] mt-0.5">{result.topPrediction.pathogen}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-extrabold text-[#253F2D] tabular-nums">
                      {(result.topPrediction.confidence * 100).toFixed(1)}%
                    </span>
                    <p className="text-[13px] text-[#788278]">Confidence</p>
                  </div>
                </div>
                <p className="text-[15px] text-[#25352A] mt-4 leading-relaxed">
                  {result.topPrediction.summary}
                </p>
              </div>

              <div>
                <h4 className="text-[14px] font-bold uppercase tracking-wider text-[#788278] mb-3">
                  Top 3 Model Predictions
                </h4>
                <div className="space-y-3">
                  {result.topPredictions.map((pred) => {
                    const pct = (pred.confidence * 100).toFixed(1);
                    return (
                      <div key={pred.label} className="space-y-1.5">
                        <div className="flex justify-between text-[14px] font-semibold">
                          <span className="text-[#253F2D]">
                            {pred.crop} — {pred.disease}
                          </span>
                          <span className="tabular-nums font-bold text-[#456B50]">{pct}%</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[#E9EDE6] overflow-hidden">
                          <div
                            className="h-full bg-[#456B50] rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, Number(pct))}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {result.topPrediction.symptoms?.length > 0 && (
                <div>
                  <h4 className="text-[16px] font-bold text-[#253F2D] flex items-center gap-2 mb-2">
                    <ShieldAlert className="w-5 h-5 text-[#D98263]" />
                    Typical Symptoms
                  </h4>
                  <ul className="list-disc pl-5 text-[15px] text-[#788278] space-y-1.5">
                    {result.topPrediction.symptoms.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h4 className="text-[16px] font-bold text-[#253F2D] flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-[#456B50]" />
                  Prevention &amp; Next Steps
                </h4>
                <ul className="list-disc pl-5 text-[15px] text-[#788278] space-y-1.5">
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

      <section className="agro-card p-7">
        <div className="flex items-center gap-2.5 mb-5">
          <History className="w-5 h-5 text-[#456B50]" />
          <h2 className="text-2xl font-bold text-[#253F2D]">Disease Analysis History</h2>
        </div>
        {history.length === 0 ? (
          <p className="text-[15px] text-[#788278]">No disease scans recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.slice(0, 6).map((item) => (
              <div key={item.id} className="p-4 rounded-2xl border border-[#E9EDE6] bg-[#FAF9F4] flex gap-3.5">
                {item.imageDataUrl && (
                  <img
                    src={item.imageDataUrl}
                    alt={item.topPrediction?.disease || 'Leaf'}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#E9EDE6]"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-[#456B50]">{item.topPrediction?.crop}</p>
                  <p className="text-[16px] font-bold text-[#253F2D] truncate">
                    {item.topPrediction?.disease}
                  </p>
                  <p className="text-[14px] text-[#788278]">
                    {((item.topPrediction?.confidence || 0) * 100).toFixed(1)}% confidence
                  </p>
                  <p className="text-[13px] text-[#788278] mt-1">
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
