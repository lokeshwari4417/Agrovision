import { useState, useEffect, useCallback } from 'react';
import { Leaf, Loader2, CheckCircle2, AlertCircle, History } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import LeafUploadZone from '../components/LeafUploadZone';
import ModelNotReadyCard from '../components/ModelNotReadyCard';
import {
  loadModel,
  isModelReady,
  getModelStatus,
  predictDisease,
} from '../services/diseaseModelService';
import { HEALTHY_LEAF_GUIDANCE } from '../data/diseasesData';
import { storageService } from '../services/storageService';

export default function HealthyLeafDetection() {
  const [modelStatus, setModelStatus] = useState(() => getModelStatus());
  const [imageEl, setImageEl] = useState(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => storageService.getHealthyAnalyses());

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

  const handleVerify = async () => {
    if (!imageEl || !isModelReady()) return;
    setChecking(true);
    setError('');
    try {
      const prediction = await predictDisease(imageEl, 3);
      const top = prediction.topPrediction;
      const saved = storageService.saveHealthyAnalysis({
        crop: top.crop,
        isHealthy: Boolean(top.isHealthy),
        condition: top.disease,
        confidence: top.confidence,
        topPredictions: prediction.topPredictions,
      });
      setResult(saved);
      setHistory(storageService.getHealthyAnalyses());
    } catch (err) {
      setError(err?.message || 'Unable to classify leaf image.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        badge="Shared Trained Classifier"
        title="Healthy Leaf Verification"
        subtitle="Uses the trained healthy leaf classes from the local PlantVillage TensorFlow.js model—never assumes health without a genuine healthy-class prediction."
      />

      {!modelStatus.loading && !modelStatus.ready && (
        <ModelNotReadyCard status={modelStatus} onRetry={initModel} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 agro-card p-6 space-y-5">
          <h2 className="text-lg font-bold text-[#153D2B]">Upload Leaf Sample</h2>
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
            onClick={handleVerify}
            disabled={!imageEl || !modelStatus.ready || checking}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#23834D] text-white text-sm font-bold hover:bg-[#1B6B3E] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {checking ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Checking Leaf Health...
              </>
            ) : (
              <>
                <Leaf className="w-4 h-4" />
                Verify Healthy Leaf Status
              </>
            )}
          </button>
        </div>

        <div className="lg:col-span-6 agro-card p-6">
          <h2 className="text-lg font-bold text-[#153D2B] mb-4">Verification Result</h2>
          {!result ? (
            <div className="py-12 text-center text-sm text-[#55685D]">
              Upload a leaf image to run genuine healthy-vs-diseased classification.
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className={`p-5 rounded-2xl border ${
                  result.isHealthy
                    ? 'bg-[#DDF3E3]/60 border-[#65B879]'
                    : 'bg-amber-50 border-amber-200'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {result.isHealthy ? (
                      <CheckCircle2 className="w-6 h-6 text-[#23834D]" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-amber-700" />
                    )}
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#55685D]">
                        {result.crop}
                      </p>
                      <h3 className="text-xl font-extrabold text-[#153D2B]">
                        {result.isHealthy ? 'Healthy Leaf Confirmed' : `Detected: ${result.condition}`}
                      </h3>
                    </div>
                  </div>
                  <span className="text-2xl font-extrabold text-[#153D2B] tabular-nums">
                    {(result.confidence * 100).toFixed(1)}%
                  </span>
                </div>
                <p className="text-sm text-[#24352B] mt-3">
                  {result.isHealthy
                    ? HEALTHY_LEAF_GUIDANCE.summary
                    : 'The classifier matched disease symptoms rather than a healthy class. Review the AI Disease Detection module for detailed guidance.'}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#153D2B] mb-2">
                  General Leaf-Care Recommendations
                </h4>
                <ul className="list-disc pl-5 text-xs text-[#55685D] space-y-1.5">
                  {HEALTHY_LEAF_GUIDANCE.careRecommendations.map((rec) => (
                    <li key={rec}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      <section className="agro-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <History className="w-5 h-5 text-[#23834D]" />
          <h2 className="text-lg font-bold text-[#153D2B]">Healthy Check History</h2>
        </div>
        {history.length === 0 ? (
          <p className="text-sm text-[#55685D]">No healthy leaf checks recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.slice(0, 6).map((h) => (
              <div key={h.id} className="p-4 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#23834D]">{h.crop}</span>
                  <span className="text-xs font-bold text-[#153D2B]">
                    {((h.confidence || 0) * 100).toFixed(1)}%
                  </span>
                </div>
                <p className="text-sm font-bold text-[#153D2B] mt-1">
                  {h.isHealthy ? 'Healthy' : h.condition}
                </p>
                <p className="text-[11px] text-[#55685D] mt-1">
                  {new Date(h.timestamp).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
