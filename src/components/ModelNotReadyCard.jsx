import { AlertTriangle, FolderOpen, RefreshCw } from 'lucide-react';

export default function ModelNotReadyCard({ status, onRetry }) {
  return (
    <div className="agro-card p-6 border-amber-200 bg-amber-50/40">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-[#153D2B]">
            Trained TensorFlow.js Model Not Loaded
          </h3>
          <p className="text-sm text-[#55685D] mt-1 leading-relaxed">
            AgroVision never generates fake or random predictions. To run real browser-local inference, place a trained PlantVillage MobileNet TensorFlow.js LayersModel in:
          </p>

          <div className="mt-3 p-3 rounded-xl bg-white border border-[#E2EAE4] text-xs font-mono text-[#153D2B] space-y-1">
            <div className="flex items-center gap-1.5 font-sans font-semibold text-[#55685D] mb-1">
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Expected Local Model Files:</span>
            </div>
            {(status?.missingFiles?.length
              ? status.missingFiles
              : [
                  'public/models/plant-disease/model.json',
                  'public/models/plant-disease/group1-shard*.bin',
                  'public/models/plant-disease/classes.json',
                ]
            ).map((file) => (
              <div key={file} className="text-red-700">
                • {file}
              </div>
            ))}
          </div>

          {status?.error && (
            <p className="text-xs text-amber-900 mt-2 font-medium">Details: {status.error}</p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRetry}
              disabled={status?.loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#153D2B] text-white text-xs font-semibold hover:bg-[#0F2D1F] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${status?.loading ? 'animate-spin' : ''}`} />
              {status?.loading ? 'Checking Model Files...' : 'Retry Model Load'}
            </button>
            <span className="text-xs text-[#55685D]">
              See README.md for PlantVillage MobileNet conversion steps.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
