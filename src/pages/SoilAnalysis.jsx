import { useState } from 'react';
import { FlaskConical, Info, CheckCircle2, HelpCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import PageHeader from '../components/ui/PageHeader';
import { useToast } from '../components/ui/useToast';
import { SOIL_TYPES } from '../data/cropsData';
import { analyzeSoil, validateSoilInput, SOIL_INPUT_LIMITS } from '../algorithms/soilAlgorithms';
import { storageService } from '../services/storageService';

const INITIAL_FORM = {
  ph: '6.5',
  nitrogen: '75',
  phosphorus: '48',
  potassium: '80',
  soilType: 'Loamy',
  moisture: '55',
};

export default function SoilAnalysis() {
  const { showToast } = useToast();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateSoilInput(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      showToast('Please correct the highlighted soil input fields.', 'error');
      return;
    }
    const analysis = analyzeSoil(form);
    const saved = storageService.saveSoilAnalysis(analysis);
    setResult(saved);
    showToast(`Soil analysis saved (${saved.overallScore}/100 — ${saved.conditionLabel}).`);
  };

  const toneClass = (tone) => {
    if (tone === 'green') return 'bg-[#E6F0E5] text-[#253F2D]';
    if (tone === 'yellow') return 'bg-[#FCF6E4] text-[#856414]';
    return 'bg-[#FBF0EB] text-[#B85738]';
  };

  return (
    <div className="page-enter space-y-8">
      <PageHeader
        badge="Educational Soil Calculator"
        title="Soil Analysis"
        subtitle="Adjust soil pH, NPK (mg/kg), texture, and moisture to calculate a transparent soil health interpretation."
      />

      <div className="p-5 rounded-2xl bg-[#E6F0E5]/70 border border-[#8EAA86]/40 flex items-start gap-3.5">
        <Info className="w-5 h-5 text-[#253F2D] shrink-0 mt-0.5" />
        <p className="text-[14px] text-[#25352A] leading-relaxed">
          <strong>Educational Estimate Notice:</strong> Calculations use deterministic agronomic reference bands. This tool is an educational estimate and does not replace a certified laboratory soil test.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form with paired sliders */}
        <form onSubmit={handleSubmit} className="lg:col-span-5 agro-card p-7 space-y-5 h-fit">
          <h2 className="text-2xl font-bold text-[#253F2D]">Soil Parameters</h2>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="soil-ph" className="text-[15px] font-semibold text-[#253F2D]">
                  Soil pH (3.5 – 9.5)
                </label>
                <span className="text-[15px] font-bold text-[#456B50] tabular-nums">{form.ph || '—'}</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  aria-label="Soil pH slider"
                  min={SOIL_INPUT_LIMITS.ph.min}
                  max={SOIL_INPUT_LIMITS.ph.max}
                  step="0.1"
                  value={form.ph || 6.5}
                  onChange={(e) => handleChange('ph', e.target.value)}
                  className="agro-range flex-1"
                />
                <input
                  id="soil-ph"
                  type="number"
                  step="0.1"
                  value={form.ph}
                  onChange={(e) => handleChange('ph', e.target.value)}
                  className="w-24 px-3 py-2 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] font-semibold focus:bg-white focus:border-[#456B50] outline-none"
                />
              </div>
              {errors.ph && <p className="text-[13px] text-[#C06B4D] mt-1">{errors.ph}</p>}
            </div>

            <div>
              <label htmlFor="soil-type" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                Soil Texture Type
              </label>
              <select
                id="soil-type"
                value={form.soilType}
                onChange={(e) => handleChange('soilType', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] font-medium focus:bg-white focus:border-[#456B50] outline-none"
              >
                {SOIL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              {errors.soilType && <p className="text-[13px] text-[#C06B4D] mt-1">{errors.soilType}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="soil-n" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Nitrogen (mg/kg)
                </label>
                <input
                  id="soil-n"
                  type="number"
                  value={form.nitrogen}
                  onChange={(e) => handleChange('nitrogen', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
                {errors.nitrogen && <p className="text-[13px] text-[#C06B4D] mt-1">{errors.nitrogen}</p>}
              </div>

              <div>
                <label htmlFor="soil-p" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Phosphorus (mg/kg)
                </label>
                <input
                  id="soil-p"
                  type="number"
                  value={form.phosphorus}
                  onChange={(e) => handleChange('phosphorus', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
                {errors.phosphorus && <p className="text-[13px] text-[#C06B4D] mt-1">{errors.phosphorus}</p>}
              </div>

              <div>
                <label htmlFor="soil-k" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Potassium (mg/kg)
                </label>
                <input
                  id="soil-k"
                  type="number"
                  value={form.potassium}
                  onChange={(e) => handleChange('potassium', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
                {errors.potassium && <p className="text-[13px] text-[#C06B4D] mt-1">{errors.potassium}</p>}
              </div>

              <div>
                <label htmlFor="soil-moisture" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Moisture (%)
                </label>
                <input
                  id="soil-moisture"
                  type="number"
                  value={form.moisture}
                  onChange={(e) => handleChange('moisture', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
                {errors.moisture && <p className="text-[13px] text-[#C06B4D] mt-1">{errors.moisture}</p>}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#456B50] text-white text-[15px] font-bold hover:bg-[#253F2D] transition-colors cursor-pointer"
          >
            <FlaskConical className="w-5 h-5" />
            Run Soil Analysis
          </button>
        </form>

        {/* Results */}
        <div className="lg:col-span-7 agro-card p-7">
          <h2 className="text-2xl font-bold text-[#253F2D] mb-5">Analysis Summary</h2>
          {!result ? (
            <div className="py-16 text-center text-[15px] text-[#788278]">
              Enter your soil measurements and click <strong>Run Soil Analysis</strong> to view scores, status indicators, and improvement guidance.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6] flex items-center justify-between gap-4">
                <div>
                  <span className="text-[13px] font-bold uppercase tracking-wider text-[#456B50]">
                    {result.input.soilType} Soil
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#253F2D] mt-0.5">
                    {result.conditionLabel}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-4xl font-extrabold text-[#253F2D] tabular-nums">
                    {result.overallScore}
                  </span>
                  <span className="text-[15px] text-[#788278]">/100</span>
                </div>
              </div>

              {/* Status Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {Object.entries(result.breakdown).map(([key, item]) => (
                  <div key={key} className="p-3.5 rounded-2xl border border-[#E9EDE6] bg-white">
                    <span className="text-[13px] uppercase font-bold text-[#788278] block">
                      {key}
                    </span>
                    <span
                      className={`inline-block mt-1.5 px-3 py-0.5 rounded-full text-[13px] font-bold ${toneClass(
                        item.tone
                      )}`}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9EDE6" vertical={false} />
                    <XAxis dataKey="parameter" tick={{ fill: '#788278', fontSize: 13 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#788278', fontSize: 13 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E9EDE6',
                        borderRadius: '14px',
                        fontSize: '14px',
                      }}
                    />
                    <Bar dataKey="score" name="Balance Score" fill="#456B50" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Guidance */}
              <div>
                <h4 className="text-[17px] font-bold text-[#253F2D] flex items-center gap-2 mb-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#456B50]" />
                  Soil Improvement Guidance
                </h4>
                <ul className="list-disc pl-5 text-[15px] text-[#788278] space-y-2">
                  {result.guidance.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              </div>

              {/* Rules Used */}
              <div className="p-5 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
                <h4 className="text-[14px] font-bold text-[#253F2D] flex items-center gap-2 mb-2">
                  <HelpCircle className="w-4 h-4 text-[#456B50]" />
                  Calculation Rules Used
                </h4>
                <ul className="list-disc pl-5 text-[13px] text-[#788278] space-y-1">
                  {result.rulesExplanation.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
