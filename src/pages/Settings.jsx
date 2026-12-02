import { useState } from 'react';
import { ShieldCheck, Trash2, RotateCcw, Cpu, Info, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { storageService } from '../services/storageService';
import { getModelStatus, loadModel } from '../services/diseaseModelService';

export default function Settings() {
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
  };

  const handleClearActivity = () => {
    storageService.clearAllActivityData();
    setConfirmClearOpen(false);
    setFeedback('All local activity history, analyses, and farm tasks have been cleared.');
  };

  const handleResetPrefs = () => {
    storageService.resetPreferences();
    const fresh = storageService.getPreferences();
    setPrefs(fresh);
    setFarmNameInput(fresh.farmName || '');
    setConfirmResetOpen(false);
    setFeedback('Application preferences reset to defaults.');
  };

  const handleCheckModel = async () => {
    const status = await loadModel();
    setModelStatus(status);
  };

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        badge="Local Preferences & Info"
        title="Settings & About"
        subtitle="Manage browser-local storage, inspect TensorFlow.js model status, and review privacy guarantees."
      />

      {feedback && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-[#DDF3E3] text-[#153D2B] text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Preferences */}
        <div className="agro-card p-6 space-y-5">
          <h2 className="text-lg font-bold text-[#153D2B]">Workspace Preferences</h2>

          <form onSubmit={handleSaveFarmName} className="space-y-3">
            <label htmlFor="farm-name" className="block text-sm font-semibold text-[#153D2B]">
              Farm / Project Name (Optional, shown on PDF reports)
            </label>
            <div className="flex gap-2">
              <input
                id="farm-name"
                type="text"
                value={farmNameInput}
                onChange={(e) => setFarmNameInput(e.target.value)}
                placeholder="e.g., Green Valley Plot A"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#153D2B] text-white text-sm font-semibold hover:bg-[#0F2D1F] cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>

          <div className="p-4 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4] text-xs space-y-1">
            <p className="font-bold text-[#153D2B]">Theme Information</p>
            <p className="text-[#55685D]">
              AgroVision uses a dedicated high-contrast Light Theme (#F7FAF5 background, #153D2B forest green primary) optimized for outdoor and bright-screen readability.
            </p>
            <p className="text-[#55685D] pt-1">
              Sidebar state: <strong>{prefs.sidebarCollapsed ? 'Collapsed' : 'Expanded'}</strong>
            </p>
          </div>
        </div>

        {/* Model & App Info */}
        <div className="agro-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#153D2B]">Model &amp; Application Status</h2>
          <div className="p-4 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4] space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#153D2B] flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-[#23834D]" />
                Plant Disease TF.js Model
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full font-bold ${
                  modelStatus.ready
                    ? 'bg-[#DDF3E3] text-[#153D2B]'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {modelStatus.ready ? 'Loaded & Ready' : 'Not Loaded'}
              </span>
            </div>
            <p className="text-[#55685D]">
              Expected path: <code>/models/plant-disease/model.json</code>
            </p>
            <button
              type="button"
              onClick={handleCheckModel}
              className="mt-1 px-3 py-1.5 rounded-lg border border-[#E2EAE4] bg-white text-xs font-semibold text-[#153D2B] hover:bg-slate-50 cursor-pointer"
            >
              Check Model Availability
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4] space-y-1 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#153D2B]">
              <Info className="w-4 h-4 text-[#23834D]" />
              Application Version
            </div>
            <p className="text-[#55685D]">AgroVision v1.0.0 • Static React + Vite + TensorFlow.js</p>
          </div>
        </div>

        {/* Privacy */}
        <div className="agro-card p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#23834D]" />
            <h2 className="text-lg font-bold text-[#153D2B]">Privacy &amp; Data Storage</h2>
          </div>
          <p className="text-sm text-[#55685D] leading-relaxed">
            AgroVision has <strong>no backend server, no database, no authentication, and no cloud sync</strong>. All plant leaf images are processed locally in your browser memory, and all analyses and farm tasks remain exclusively in your browser&apos;s LocalStorage.
          </p>
        </div>

        {/* Data Management */}
        <div className="agro-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#153D2B]">Data Management</h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm font-semibold hover:bg-red-100 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear Local Activity Data
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E2EAE4] bg-white text-[#153D2B] text-sm font-semibold hover:bg-slate-50 cursor-pointer"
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
