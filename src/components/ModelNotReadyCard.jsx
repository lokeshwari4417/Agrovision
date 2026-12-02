import { AlertTriangle, FolderOpen, RefreshCw } from 'lucide-react';

export default function ModelNotReadyCard({ status, onRetry }) {
  return (
    <div className="agro-card p-6 sm:p-7 border-[#E8C66A] bg-[#FCF6E4]/60">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-[#E8C66A]/35 text-[#7A5D12] flex items-center justify-center shrink-0">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-[20px] font-bold text-[#253F2D]">
            Trained TensorFlow.js Model Not Loaded
          </h3>
          <p className="text-[15px] text-[#25352A] mt-1.5 leading-relaxed">
            AgroVision strictly never generates fake or random predictions. To run real browser-local inference, place a trained PlantVillage MobileNet TensorFlow.js LayersModel in:
          </p>

          <div className="mt-4 p-4 rounded-2xl bg-white border border-[#E9EDE6] text-[14px] font-mono text-[#253F2D] space-y-1.5">
            <div className="flex items-center gap-2 font-sans font-bold text-[#788278] mb-1.5">
              <FolderOpen className="w-4 h-4" />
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
              <div key={file} className="text-[#C06B4D]">
                • {file}
              </div>
            ))}
          </div>

          {status?.error && (
            <p className="text-[14px] text-[#7A5D12] mt-3 font-medium">Details: {status.error}</p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onRetry}
              disabled={status?.loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#456B50] text-white text-[14px] font-semibold hover:bg-[#253F2D] disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${status?.loading ? 'animate-spin' : ''}`} />
              {status?.loading ? 'Checking Model Files...' : 'Retry Model Load'}
            </button>
            <span className="text-[14px] text-[#788278]">
              See <code className="text-[#253F2D] font-semibold">README.md</code> for PlantVillage MobileNet conversion steps.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
