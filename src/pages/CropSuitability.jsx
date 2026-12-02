import { useState } from 'react';
import { Sprout, Info, AlertCircle, CheckCircle2 } from 'lucide-react';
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
import { validateSoilInput } from '../algorithms/soilAlgorithms';
import { evaluateCropSuitability } from '../algorithms/suitabilityAlgorithms';
import { storageService } from '../services/storageService';

const INITIAL_FORM = {
  ph: '6.4',
  nitrogen: '80',
  phosphorus: '50',
  potassium: '85',
  soilType: 'Loamy',
  moisture: '60',
};

export default function CropSuitability() {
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
    const evaluated = evaluateCropSuitability(form);
    const saved = storageService.saveSuitabilityAnalysis(evaluated);
    setResult(saved);
  };

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        badge="Rule-Based Suitability Matcher"
        title="Crop Suitability Analyzer"
        subtitle="Compare your soil measurements against local crop reference ranges to rank suitability transparently."
      />

      <div className="p-4 rounded-2xl bg-[#DDF3E3]/50 border border-[#65B879]/40 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#153D2B] shrink-0 mt-0.5" />
        <p className="text-xs text-[#24352B] leading-relaxed">
          <strong>Transparent Rule-Based Scoring:</strong> Scores are deterministically computed from soil pH, NPK, moisture, and texture overlap. This is not machine learning and does not guarantee crop yield.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-4 agro-card p-6 space-y-4 h-fit">
          <h2 className="text-lg font-bold text-[#153D2B]">Soil Inputs</h2>

          <div className="space-y-3">
            <div>
              <label htmlFor="suit-ph" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Soil pH
              </label>
              <input
                id="suit-ph"
                type="number"
                step="0.1"
                value={form.ph}
                onChange={(e) => handleChange('ph', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              />
              {errors.ph && <p className="text-xs text-red-600 mt-1">{errors.ph}</p>}
            </div>

            <div>
              <label htmlFor="suit-type" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Soil Type
              </label>
              <select
                id="suit-type"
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
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="suit-n" className="block text-xs font-semibold text-[#153D2B] mb-1">
                  N (mg/kg)
                </label>
                <input
                  id="suit-n"
                  type="number"
                  value={form.nitrogen}
                  onChange={(e) => handleChange('nitrogen', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
                />
              </div>
              <div>
                <label htmlFor="suit-p" className="block text-xs font-semibold text-[#153D2B] mb-1">
                  P (mg/kg)
                </label>
                <input
                  id="suit-p"
                  type="number"
                  value={form.phosphorus}
                  onChange={(e) => handleChange('phosphorus', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
                />
              </div>
              <div>
                <label htmlFor="suit-k" className="block text-xs font-semibold text-[#153D2B] mb-1">
                  K (mg/kg)
                </label>
                <input
                  id="suit-k"
                  type="number"
                  value={form.potassium}
                  onChange={(e) => handleChange('potassium', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
                />
              </div>
            </div>
            {(errors.nitrogen || errors.phosphorus || errors.potassium) && (
              <p className="text-xs text-red-600">
                {errors.nitrogen || errors.phosphorus || errors.potassium}
              </p>
            )}

            <div>
              <label htmlFor="suit-m" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Moisture (%)
              </label>
              <input
                id="suit-m"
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
            <Sprout className="w-4 h-4" />
            Rank Suitable Crops
          </button>
        </form>

        <div className="lg:col-span-8 space-y-6">
          {!result ? (
            <div className="agro-card p-12 text-center text-sm text-[#55685D]">
              Enter soil parameters and click <strong>Rank Suitable Crops</strong> to compare all 8 crops in the AgroVision library.
            </div>
          ) : (
            <>
              {/* Comparison Chart */}
              <div className="agro-card p-6">
                <h2 className="text-lg font-bold text-[#153D2B] mb-4">Suitability Score Comparison</h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.rankings} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2EAE4" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: '#55685D', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#55685D', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#E2EAE4',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="score" name="Suitability (%)" fill="#23834D" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Ranked Crop Cards */}
              <div className="agro-card p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#153D2B]">Detailed Crop Rankings</h2>
                <div className="space-y-3">
                  {result.rankings.map((crop, idx) => (
                    <div
                      key={crop.id}
                      className="p-4 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="w-7 h-7 rounded-lg bg-[#153D2B] text-white text-xs font-bold flex items-center justify-center">
                            #{idx + 1}
                          </span>
                          <div>
                            <h3 className="font-bold text-[#153D2B]">{crop.name}</h3>
                            <p className="text-[11px] text-[#55685D]">
                              {crop.category} • {crop.season}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                              crop.score >= 82
                                ? 'bg-[#DDF3E3] text-[#153D2B]'
                                : crop.score >= 65
                                  ? 'bg-amber-50 text-amber-800'
                                  : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {crop.tier}
                          </span>
                          <span className="text-lg font-extrabold text-[#153D2B] tabular-nums">
                            {crop.score}%
                          </span>
                        </div>
                      </div>

                      {crop.limitingFactors.length === 0 ? (
                        <p className="text-xs text-[#23834D] flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          All soil parameters align with reference ranges.
                        </p>
                      ) : (
                        <ul className="space-y-1">
                          {crop.limitingFactors.map((f) => (
                            <li key={f} className="text-xs text-[#55685D] flex items-start gap-1.5">
                              <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
