import { useState } from 'react';
import { ShieldCheck, Trash2, RotateCcw, Cpu, Info, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { useToast } from '../components/ui/useToast';
import { storageService } from '../services/storageService';
import { getModelStatus, loadModel } from '../services/diseaseModelService';

export default function Settings() {
  const { showToast } = useToast();
  const [prefs, setPrefs] = useState(() => storageService.getPreferences());
  const [farmNameInput, setFarmNameInput] = useState(() => storageService.getPreferences().farmName || '');
  const [modelStatus, setModelStatus] = useState(() => getModelStatus());
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleSaveFarmName = (e) => {
    e.preventDefault();
    storageService.savePreferences({ farmName: farmNameInput.trim() });
    setPrefs(storageService.getPreferences());
    setFeedback('Farm workspace name saved locally.');
    showToast('Farm workspace name saved.');
  };

  const handleClearActivity = () => {
    storageService.clearAllActivityData();
    setConfirmClearOpen(false);
    setFeedback('All local activity history, analyses, and farm tasks have been cleared.');
    showToast('All local activity data cleared.', 'info');
  };

  const handleResetPrefs = () => {
    storageService.resetPreferences();
    const fresh = storageService.getPreferences();
    setPrefs(fresh);
    setFarmNameInput(fresh.farmName || '');
    setConfirmResetOpen(false);
    setFeedback('Application preferences reset to defaults.');
    showToast('Preferences reset to defaults.', 'info');
  };

  const handleCheckModel = async () => {
    const status = await loadModel();
    setModelStatus(status);
    showToast(status.ready ? 'TF.js model is loaded and ready.' : 'TF.js model files not found.', status.ready ? 'success' : 'info');
  };

  return (
    <div className="page-enter space-y-8">
      <PageHeader
        badge="Local Preferences & Info"
        title="Settings & About"
        subtitle="Manage browser-local storage, inspect TensorFlow.js model status, and review privacy guarantees."
      />

      {feedback && (
        <div className="flex items-center gap-2.5 p-4 rounded-2xl bg-[#E6F0E5] text-[#253F2D] text-[14px] font-semibold">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="agro-card p-7 space-y-5">
          <h2 className="text-2xl font-bold text-[#253F2D]">Workspace Preferences</h2>

          <form onSubmit={handleSaveFarmName} className="space-y-3">
            <label htmlFor="farm-name" className="block text-[15px] font-semibold text-[#253F2D]">
              Farm / Project Name (Optional, shown on PDF reports)
            </label>
            <div className="flex gap-2.5">
              <input
                id="farm-name"
                type="text"
                value={farmNameInput}
                onChange={(e) => setFarmNameInput(e.target.value)}
                placeholder="e.g., Green Valley Plot A"
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#456B50] text-white text-[15px] font-semibold hover:bg-[#253F2D] cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>

          <div className="p-5 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6] text-[14px] space-y-1.5">
            <p className="font-bold text-[#253F2D]">Theme Information</p>
            <p className="text-[#788278] leading-relaxed">
              AgroVision uses a dedicated editorial Light Theme (#FAF9F4 warm cream background, #456B50 sage-forest primary) optimized for outdoor and bright-screen readability.
            </p>
            <p className="text-[#788278] pt-1">
              Sidebar state: <strong className="text-[#25352A]">{prefs.sidebarCollapsed ? 'Collapsed' : 'Expanded'}</strong>
            </p>
          </div>
        </div>

        <div className="agro-card p-7 space-y-5">
          <h2 className="text-2xl font-bold text-[#253F2D]">Model &amp; Application Status</h2>
          <div className="p-5 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6] space-y-3 text-[14px]">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#253F2D] flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#456B50]" />
                Plant Disease TF.js Model
              </span>
              <span
                className={`px-3 py-1 rounded-full text-[13px] font-bold ${
                  modelStatus.ready
                    ? 'bg-[#E6F0E5] text-[#253F2D]'
                    : 'bg-[#FCF6E4] text-[#856414]'
                }`}
              >
                {modelStatus.ready ? 'Loaded & Ready' : 'Not Loaded'}
              </span>
            </div>
            <p className="text-[#788278]">
              Expected path: <code className="text-[#253F2D] font-semibold">/models/plant-disease/model.json</code>
            </p>
            <button
              type="button"
              onClick={handleCheckModel}
              className="px-4 py-2 rounded-xl border border-[#E9EDE6] bg-white text-[14px] font-semibold text-[#253F2D] hover:bg-[#E6F0E5]/50 cursor-pointer"
            >
              Check Model Availability
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6] space-y-1.5 text-[14px]">
            <div className="flex items-center gap-2 font-bold text-[#253F2D]">
              <Info className="w-4 h-4 text-[#456B50]" />
              Application Version
            </div>
            <p className="text-[#788278]">AgroVision v1.1.0 • Static React + Vite + TensorFlow.js</p>
          </div>
        </div>

        <div className="agro-card p-7 space-y-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-[#456B50]" />
            <h2 className="text-2xl font-bold text-[#253F2D]">Privacy &amp; Data Storage</h2>
          </div>
          <p className="text-[15px] text-[#788278] leading-relaxed">
            AgroVision has <strong className="text-[#25352A]">no backend server, no database, no authentication, and no cloud sync</strong>. All plant leaf images are processed locally in your browser memory, and all analyses and farm tasks remain exclusively in your browser&apos;s LocalStorage.
          </p>
        </div>

        <div className="agro-card p-7 space-y-4">
          <h2 className="text-2xl font-bold text-[#253F2D]">Data Management</h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#D98263]/40 bg-[#FBF0EB] text-[#B85738] text-[15px] font-semibold hover:bg-[#F7DFD5] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear Local Activity Data
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E9EDE6] bg-white text-[#253F2D] text-[15px] font-semibold hover:bg-[#FAF9F4] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Preferences
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear All Local Activity Data?"
        message="This will permanently delete all saved disease scans, soil analyses, suitability rankings, irrigation plans, fertilizer guidance, and farm tasks from this browser."
        confirmLabel="Clear All Data"
        destructive
        onConfirm={handleClearActivity}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset Application Preferences?"
        message="This will reset your saved farm name and sidebar preferences to their default values."
        confirmLabel="Reset Preferences"
        onConfirm={handleResetPrefs}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
