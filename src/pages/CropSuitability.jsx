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
import { useToast } from '../components/ui/useToast';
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
      showToast('Please enter valid soil parameters.', 'error');
      return;
    }
    const evaluated = evaluateCropSuitability(form);
    const saved = storageService.saveSuitabilityAnalysis(evaluated);
    setResult(saved);
    showToast(`Top crop match: ${saved.topCrop?.name} (${saved.topCrop?.score}%)`);
  };

  return (
    <div className="page-enter space-y-8">
      <PageHeader
        badge="Rule-Based Suitability Matcher"
        title="Crop Suitability Analyzer"
        subtitle="Compare your soil measurements against local crop reference ranges to rank suitability transparently."
      />

      <div className="p-5 rounded-2xl bg-[#E6F0E5]/70 border border-[#8EAA86]/40 flex items-start gap-3.5">
        <Info className="w-5 h-5 text-[#253F2D] shrink-0 mt-0.5" />
        <p className="text-[14px] text-[#25352A] leading-relaxed">
          <strong>Transparent Rule-Based Scoring:</strong> Scores are deterministically computed from soil pH, NPK, moisture, and texture overlap. This is not machine learning and does not guarantee crop yield.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-4 agro-card p-7 space-y-4 h-fit">
          <h2 className="text-2xl font-bold text-[#253F2D]">Soil Inputs</h2>

          <div className="space-y-4">
            <div>
              <label htmlFor="suit-ph" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                Soil pH
              </label>
              <input
                id="suit-ph"
                type="number"
                step="0.1"
                value={form.ph}
                onChange={(e) => handleChange('ph', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
              />
              {errors.ph && <p className="text-[13px] text-[#C06B4D] mt-1">{errors.ph}</p>}
            </div>

            <div>
              <label htmlFor="suit-type" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                Soil Type
              </label>
              <select
                id="suit-type"
                value={form.soilType}
                onChange={(e) => handleChange('soilType', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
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
                <label htmlFor="suit-n" className="block text-[13px] font-semibold text-[#253F2D] mb-1">
                  N (mg/kg)
                </label>
                <input
                  id="suit-n"
                  type="number"
                  value={form.nitrogen}
                  onChange={(e) => handleChange('nitrogen', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
              </div>
              <div>
                <label htmlFor="suit-p" className="block text-[13px] font-semibold text-[#253F2D] mb-1">
                  P (mg/kg)
                </label>
                <input
                  id="suit-p"
                  type="number"
                  value={form.phosphorus}
                  onChange={(e) => handleChange('phosphorus', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
              </div>
              <div>
                <label htmlFor="suit-k" className="block text-[13px] font-semibold text-[#253F2D] mb-1">
                  K (mg/kg)
                </label>
                <input
                  id="suit-k"
                  type="number"
                  value={form.potassium}
                  onChange={(e) => handleChange('potassium', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
              </div>
            </div>
            {(errors.nitrogen || errors.phosphorus || errors.potassium) && (
              <p className="text-[13px] text-[#C06B4D]">
                {errors.nitrogen || errors.phosphorus || errors.potassium}
              </p>
            )}

            <div>
              <label htmlFor="suit-m" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                Moisture (%)
              </label>
              <input
                id="suit-m"
                type="number"
                value={form.moisture}
                onChange={(e) => handleChange('moisture', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
              />
              {errors.moisture && <p className="text-[13px] text-[#C06B4D] mt-1">{errors.moisture}</p>}
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#456B50] text-white text-[15px] font-bold hover:bg-[#253F2D] transition-colors cursor-pointer"
          >
            <Sprout className="w-5 h-5" />
            Rank Suitable Crops
          </button>
        </form>

        <div className="lg:col-span-8 space-y-6">
          {!result ? (
            <div className="agro-card p-14 text-center text-[15px] text-[#788278]">
              Enter soil parameters and click <strong>Rank Suitable Crops</strong> to compare all 8 crops in the AgroVision library.
            </div>
          ) : (
            <>
              <div className="agro-card p-7">
                <h2 className="text-2xl font-bold text-[#253F2D] mb-5">Suitability Score Comparison</h2>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.rankings} margin={{ top: 8, right: 10, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E9EDE6" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: '#788278', fontSize: 13 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#788278', fontSize: 13 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#E9EDE6',
                          borderRadius: '14px',
                          fontSize: '14px',
                        }}
                      />
                      <Bar dataKey="score" name="Suitability (%)" fill="#456B50" radius={[10, 10, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="agro-card p-7 space-y-4">
                <h2 className="text-2xl font-bold text-[#253F2D]">Detailed Crop Rankings</h2>
                <div className="space-y-3.5">
                  {result.rankings.map((crop, idx) => (
                    <div
                      key={crop.id}
                      className="p-5 rounded-2xl border border-[#E9EDE6] bg-[#FAF9F4] space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-xl bg-[#253F2D] text-white text-[14px] font-bold flex items-center justify-center">
                            #{idx + 1}
                          </span>
                          <div>
                            <h3 className="text-[19px] font-bold text-[#253F2D]">{crop.name}</h3>
                            <p className="text-[13px] text-[#788278]">
                              {crop.category} • {crop.season}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`text-[13px] font-bold px-3 py-1 rounded-full ${
                              crop.score >= 82
                                ? 'bg-[#E6F0E5] text-[#253F2D]'
                                : crop.score >= 65
                                  ? 'bg-[#FCF6E4] text-[#856414]'
                                  : 'bg-[#FBF0EB] text-[#B85738]'
                            }`}
                          >
                            {crop.tier}
                          </span>
                          <span className="text-xl font-extrabold text-[#253F2D] tabular-nums">
                            {crop.score}%
                          </span>
                        </div>
                      </div>

                      {crop.limitingFactors.length === 0 ? (
                        <p className="text-[14px] text-[#456B50] flex items-center gap-2 font-medium">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          All soil parameters align with reference ranges.
                        </p>
                      ) : (
                        <ul className="space-y-1.5">
                          {crop.limitingFactors.map((f) => (
                            <li key={f} className="text-[14px] text-[#788278] flex items-start gap-2">
                              <AlertCircle className="w-4 h-4 text-[#D98263] shrink-0 mt-0.5" />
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
