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
import { SOIL_TYPES } from '../data/cropsData';
import { analyzeSoil, validateSoilInput } from '../algorithms/soilAlgorithms';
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
      return;
    }
    const analysis = analyzeSoil(form);
    const saved = storageService.saveSoilAnalysis(analysis);
    setResult(saved);
  };

  const toneClass = (tone) => {
    if (tone === 'green') return 'bg-[#DDF3E3] text-[#153D2B]';
    if (tone === 'blue') return 'bg-sky-50 text-sky-800';
    return 'bg-amber-50 text-amber-800';
  };

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        badge="Educational Soil Calculator"
        title="Soil Analysis"
        subtitle="Enter soil pH, NPK (mg/kg), texture, and moisture to calculate a transparent soil health interpretation."
      />

      <div className="p-4 rounded-2xl bg-[#DDF3E3]/50 border border-[#65B879]/40 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#153D2B] shrink-0 mt-0.5" />
        <p className="text-xs text-[#24352B] leading-relaxed">
          <strong>Educational Estimate Notice:</strong> Calculations use deterministic agronomic reference bands. This tool is an educational estimate and does not replace a certified laboratory soil test.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-5 agro-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#153D2B]">Soil Parameters</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="soil-ph" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Soil pH (3.5 – 9.5)
              </label>
              <input
                id="soil-ph"
                type="number"
                step="0.1"
                value={form.ph}
                onChange={(e) => handleChange('ph', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              />
              {errors.ph && <p className="text-xs text-red-600 mt-1">{errors.ph}</p>}
            </div>

            <div>
              <label htmlFor="soil-type" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Soil Type
              </label>
              <select
                id="soil-type"
                value={form.soilType}
                onChange={(e) => handleChange('soilType', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              >
                {SOIL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              {errors.soilType && <p className="text-xs text-red-600 mt-1">{errors.soilType}</p>}
            </div>

            <div>
              <label htmlFor="soil-n" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Nitrogen (mg/kg)
              </label>
              <input
                id="soil-n"
                type="number"
                value={form.nitrogen}
                onChange={(e) => handleChange('nitrogen', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              />
              {errors.nitrogen && <p className="text-xs text-red-600 mt-1">{errors.nitrogen}</p>}
            </div>

            <div>
              <label htmlFor="soil-p" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Phosphorus (mg/kg)
              </label>
              <input
                id="soil-p"
                type="number"
                value={form.phosphorus}
                onChange={(e) => handleChange('phosphorus', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              />
              {errors.phosphorus && <p className="text-xs text-red-600 mt-1">{errors.phosphorus}</p>}
            </div>

            <div>
              <label htmlFor="soil-k" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Potassium (mg/kg)
              </label>
              <input
                id="soil-k"
                type="number"
                value={form.potassium}
                onChange={(e) => handleChange('potassium', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              />
              {errors.potassium && <p className="text-xs text-red-600 mt-1">{errors.potassium}</p>}
            </div>

            <div>
              <label htmlFor="soil-moisture" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Soil Moisture (%)
              </label>
              <input
                id="soil-moisture"
                type="number"
                value={form.moisture}
                onChange={(e) => handleChange('moisture', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              />
              {errors.moisture && <p className="text-xs text-red-600 mt-1">{errors.moisture}</p>}
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#153D2B] text-white text-sm font-bold hover:bg-[#0F2D1F] transition-colors cursor-pointer"
          >
            <FlaskConical className="w-4 h-4" />
            Run Soil Analysis
          </button>
        </form>

        {/* Results */}
        <div className="lg:col-span-7 agro-card p-6">
          <h2 className="text-lg font-bold text-[#153D2B] mb-4">Analysis Summary</h2>
          {!result ? (
            <div className="py-16 text-center text-sm text-[#55685D]">
              Enter your soil measurements and click <strong>Run Soil Analysis</strong> to view scores, status indicators, and improvement guidance.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-[#F7FAF5] border border-[#E2EAE4] flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#23834D]">
                    {result.input.soilType} Soil
                  </span>
                  <h3 className="text-2xl font-extrabold text-[#153D2B]">{result.conditionLabel}</h3>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-extrabold text-[#153D2B] tabular-nums">
                    {result.overallScore}
                  </span>
                  <span className="text-sm text-[#55685D]">/100</span>
                </div>
              </div>

              {/* Status Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {Object.entries(result.breakdown).map(([key, item]) => (
                  <div key={key} className="p-3 rounded-xl border border-[#E2EAE4] bg-white">
                    <span className="text-[11px] uppercase font-semibold text-[#55685D] block">
                      {key}
                    </span>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-bold ${toneClass(
                        item.tone
                      )}`}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2EAE4" vertical={false} />
                    <XAxis dataKey="parameter" tick={{ fill: '#55685D', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#55685D', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2EAE4',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="score" name="Balance Score" fill="#23834D" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Guidance */}
              <div>
                <h4 className="text-sm font-bold text-[#153D2B] flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-[#23834D]" />
                  Soil Improvement Guidance
                </h4>
                <ul className="list-disc pl-5 text-xs text-[#55685D] space-y-1.5">
                  {result.guidance.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              </div>

              {/* Rules Used */}
              <div className="p-4 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4]">
                <h4 className="text-xs font-bold text-[#153D2B] flex items-center gap-1.5 mb-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-[#23834D]" />
                  Calculation Rules Used
                </h4>
                <ul className="list-disc pl-4 text-[11px] text-[#55685D] space-y-1">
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
