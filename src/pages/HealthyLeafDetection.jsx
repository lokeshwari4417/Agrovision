import { useState, useEffect } from 'react';
import { Leaf, Loader2, CheckCircle2, AlertCircle, History, Cpu } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import LeafUploadZone from '../components/LeafUploadZone';
import VisualAssessmentCard from '../components/VisualAssessmentCard';
import { useToast } from '../components/ui/useToast';
import {
  loadModel,
  isModelReady,
  getModelStatus,
  predictDisease,
} from '../services/diseaseModelService';
import { analyzeLeafWithCanvas } from '../services/leafColorAnalyzer';
import { HEALTHY_LEAF_GUIDANCE } from '../data/diseasesData';
import { storageService } from '../services/storageService';

export default function HealthyLeafDetection() {
  const { showToast } = useToast();
  const [modelStatus, setModelStatus] = useState(() => getModelStatus());
  const [imageEl, setImageEl] = useState(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => storageService.getHealthyAnalyses());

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
    if (!imageEl) return;
    setChecking(true);
    setError('');
    try {
      if (isModelReady()) {
        const prediction = await predictDisease(imageEl, 3);
        const top = prediction.topPrediction;
        const saved = storageService.saveHealthyAnalysis({
          mode: 'tfjs',
          crop: top.crop,
          isHealthy: Boolean(top.isHealthy),
          condition: top.disease,
          confidence: top.confidence,
          topPredictions: prediction.topPredictions,
        });
        setResult(saved);
        showToast(saved.isHealthy ? 'Healthy leaf verified!' : `Detected: ${saved.condition}`);
      } else {
        const visualAssessment = analyzeLeafWithCanvas(imageEl);
        const saved = storageService.saveHealthyAnalysis({
          mode: 'canvas',
          crop: 'Leaf Sample',
          isHealthy: visualAssessment.status === 'Appears Healthy',
          condition: visualAssessment.status,
          visualAssessment,
        });
        setResult(saved);
        showToast(`Visual check: ${visualAssessment.status}`);
      }
      setHistory(storageService.getHealthyAnalyses());
    } catch (err) {
      const msg = err?.message || 'Unable to analyze leaf image.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="page-enter space-y-8">
      <PageHeader
        badge={modelStatus.ready ? 'Shared Trained Classifier' : 'Browser Canvas Visual Check'}
        title="Healthy Leaf Verification"
        subtitle={
          modelStatus.ready
            ? 'Uses the trained healthy leaf classes from the local PlantVillage TensorFlow.js model.'
            : 'Evaluates green foliage dominance, yellowing, and browning locally via HTML Canvas—no external model required.'
        }
        action={
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E9EDE6] text-[14px] font-semibold text-[#253F2D]">
            <Cpu className="w-4 h-4 text-[#456B50]" />
            <span>
              {modelStatus.loading
                ? 'Checking TF.js Model...'
                : modelStatus.ready
                  ? `TF.js Model Ready (${modelStatus.classCount} classes)`
                  : 'Visual Color Mode (Canvas)'}
            </span>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 agro-card p-7 space-y-5 h-fit">
          <h2 className="text-2xl font-bold text-[#253F2D]">Upload Leaf Sample</h2>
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
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#FBF0EB] border border-[#D98263]/40 text-[14px] text-[#9E4A2E]"
            >
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleVerify}
            disabled={!imageEl || checking}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#456B50] text-white text-[15px] font-bold hover:bg-[#253F2D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {checking ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Checking Leaf Health...
              </>
            ) : (
              <>
                <Leaf className="w-5 h-5" />
                Verify Healthy Leaf Status
              </>
            )}
          </button>
        </div>

        <div className="lg:col-span-6 agro-card p-7">
          <h2 className="text-2xl font-bold text-[#253F2D] mb-5">Verification Result</h2>
          {!result ? (
            <div className="py-14 text-center text-[15px] text-[#788278]">
              Upload a leaf image to run healthy-leaf visual assessment.
            </div>
          ) : result.mode === 'tfjs' ? (
            <div className="space-y-5">
              <div
                className={`p-6 rounded-2xl border ${
                  result.isHealthy
                    ? 'bg-[#E6F0E5] border-[#8EAA86]'
                    : 'bg-[#FCF6E4] border-[#E8C66A]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {result.isHealthy ? (
                      <CheckCircle2 className="w-7 h-7 text-[#456B50]" />
                    ) : (
                      <AlertCircle className="w-7 h-7 text-[#D98263]" />
                    )}
                    <div>
                      <p className="text-[13px] font-bold uppercase tracking-wider text-[#788278]">
                        {result.crop}
                      </p>
                      <h3 className="text-2xl font-extrabold text-[#253F2D]">
                        {result.isHealthy ? 'Healthy Leaf Confirmed' : `Detected: ${result.condition}`}
                      </h3>
                    </div>
                  </div>
                  <span className="text-3xl font-extrabold text-[#253F2D] tabular-nums">
                    {(result.confidence * 100).toFixed(1)}%
                  </span>
                </div>
                <p className="text-[15px] text-[#25352A] mt-4 leading-relaxed">
                  {result.isHealthy
                    ? HEALTHY_LEAF_GUIDANCE.summary
                    : 'The classifier matched disease symptoms rather than a healthy class. Review the AI Disease Detection module for detailed guidance.'}
                </p>
              </div>

              <div>
                <h4 className="text-[17px] font-bold text-[#253F2D] mb-2.5">
                  General Leaf-Care Recommendations
                </h4>
                <ul className="list-disc pl-5 text-[15px] text-[#788278] space-y-2">
                  {HEALTHY_LEAF_GUIDANCE.careRecommendations.map((rec) => (
                    <li key={rec}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <VisualAssessmentCard assessment={result.visualAssessment} />
          )}
        </div>
      </div>

      <section className="agro-card p-7">
        <div className="flex items-center gap-2.5 mb-5">
          <History className="w-5 h-5 text-[#456B50]" />
          <h2 className="text-2xl font-bold text-[#253F2D]">Healthy Check History</h2>
        </div>
        {history.length === 0 ? (
          <p className="text-[15px] text-[#788278]">No healthy leaf checks recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.slice(0, 6).map((h) => (
              <div key={h.id} className="p-4 rounded-2xl border border-[#E9EDE6] bg-[#FAF9F4]">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-bold text-[#456B50]">
                    {h.mode === 'tfjs' ? h.crop : 'Visual Color Check'}
                  </span>
                  {h.mode === 'tfjs' && typeof h.confidence === 'number' && (
                    <span className="text-[14px] font-bold text-[#253F2D]">
                      {(h.confidence * 100).toFixed(1)}%
                    </span>
                  )}
                </div>
                <p className="text-[17px] font-bold text-[#253F2D] mt-1">
                  {h.mode === 'tfjs'
                    ? h.isHealthy
                      ? 'Healthy'
                      : h.condition
                    : h.visualAssessment?.status || h.condition}
                </p>
                {h.mode !== 'tfjs' && h.visualAssessment?.proportions && (
                  <p className="text-[13px] text-[#788278] mt-0.5">
                    Green {h.visualAssessment.proportions.greenPct}% • Yellow{' '}
                    {h.visualAssessment.proportions.yellowPct}%
                  </p>
                )}
                <p className="text-[13px] text-[#788278] mt-1">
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
