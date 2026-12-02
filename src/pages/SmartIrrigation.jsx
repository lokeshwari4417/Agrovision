import { useState } from 'react';
import { Droplets, Info, CheckCircle2, HelpCircle } from 'lucide-react';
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
import { CROPS_DATA, SOIL_TYPES } from '../data/cropsData';
import {
  GROWTH_STAGES,
  IRRIGATION_METHODS,
  AREA_UNITS,
  validateIrrigationInput,
  calculateIrrigationPlan,
} from '../algorithms/irrigationAlgorithms';
import { storageService } from '../services/storageService';

const INITIAL_FORM = {
  cropId: 'tomato',
  area: '1.5',
  areaUnit: 'hectares',
  soilType: 'Loamy',
  soilMoisture: '45',
  growthStage: 'flowering',
  method: 'drip',
};

export default function SmartIrrigation() {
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
    const validation = validateIrrigationInput(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      showToast('Please fix the irrigation form errors.', 'error');
      return;
    }
    const plan = calculateIrrigationPlan(form);
    const saved = storageService.saveIrrigationPlan(plan);
    setResult(saved);
    showToast(`Irrigation plan calculated for ${saved.cropName}.`);
  };

  return (
    <div className="page-enter space-y-8">
      <PageHeader
        badge="Water Estimation Planner"
        title="Smart Irrigation Planner"
        subtitle="Estimate crop water volume and irrigation intervals using documented crop coefficients and method efficiencies."
      />

      <div className="p-5 rounded-2xl bg-[#E6F0E5]/70 border border-[#8EAA86]/40 flex items-start gap-3.5">
        <Info className="w-5 h-5 text-[#253F2D] shrink-0 mt-0.5" />
        <p className="text-[14px] text-[#25352A] leading-relaxed">
          <strong>Offline Estimation Notice:</strong> AgroVision does not connect to live weather stations or soil sensors. All water volumes are educational estimates based on your entered soil moisture and local formulas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 agro-card p-7 space-y-4 h-fit">
          <h2 className="text-2xl font-bold text-[#253F2D]">Field &amp; Crop Parameters</h2>

          <div className="space-y-4">
            <div>
              <label htmlFor="irr-crop" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                Crop
              </label>
              <select
                id="irr-crop"
                value={form.cropId}
                onChange={(e) => handleChange('cropId', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
              >
                {CROPS_DATA.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="irr-area" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Land Area
                </label>
                <input
                  id="irr-area"
                  type="number"
                  step="0.1"
                  value={form.area}
                  onChange={(e) => handleChange('area', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
                {errors.area && <p className="text-[13px] text-[#C06B4D] mt-1">{errors.area}</p>}
              </div>

              <div>
                <label htmlFor="irr-unit" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Area Unit
                </label>
                <select
                  id="irr-unit"
                  value={form.areaUnit}
                  onChange={(e) => handleChange('areaUnit', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                >
                  {AREA_UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="irr-soil" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Soil Type
                </label>
                <select
                  id="irr-soil"
                  value={form.soilType}
                  onChange={(e) => handleChange('soilType', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                >
                  {SOIL_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="irr-moist" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Soil Moisture (%)
                </label>
                <input
                  id="irr-moist"
                  type="number"
                  value={form.soilMoisture}
                  onChange={(e) => handleChange('soilMoisture', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
                {errors.soilMoisture && (
                  <p className="text-[13px] text-[#C06B4D] mt-1">{errors.soilMoisture}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="irr-stage" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                Growth Stage
              </label>
              <select
                id="irr-stage"
                value={form.growthStage}
                onChange={(e) => handleChange('growthStage', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
              >
                {GROWTH_STAGES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="irr-method" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                Irrigation Method
              </label>
              <select
                id="irr-method"
                value={form.method}
                onChange={(e) => handleChange('method', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
              >
                {IRRIGATION_METHODS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#456B50] text-white text-[15px] font-bold hover:bg-[#253F2D] transition-colors cursor-pointer"
          >
            <Droplets className="w-5 h-5" />
            Calculate Irrigation Plan
          </button>
        </form>

        <div className="lg:col-span-7 agro-card p-7">
          <h2 className="text-2xl font-bold text-[#253F2D] mb-5">Estimated Irrigation Schedule</h2>
          {!result ? (
            <div className="py-16 text-center text-[15px] text-[#788278]">
              Configure your field and crop details to compute estimated water quantities and a 7-day irrigation schedule.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
                  <span className="text-[13px] text-[#788278] block">Per Cycle Estimate</span>
                  <span className="text-2xl font-extrabold text-[#253F2D] tabular-nums">
                    {result.totalWaterLiters.toLocaleString()} L
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
                  <span className="text-[13px] text-[#788278] block">Cycle Frequency</span>
                  <span className="text-2xl font-extrabold text-[#253F2D]">
                    Every {result.intervalDays} days
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
                  <span className="text-[13px] text-[#788278] block">Daily Equivalent</span>
                  <span className="text-2xl font-extrabold text-[#456B50] tabular-nums">
                    {result.dailyWaterLiters.toLocaleString()} L/day
                  </span>
                </div>
              </div>

              <p className="text-[14px] font-medium text-[#253F2D] bg-[#E6F0E5]/80 px-4 py-3 rounded-xl">
                {result.moistureNote}
              </p>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.schedule} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9EDE6" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: '#788278', fontSize: 13 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#788278', fontSize: 13 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E9EDE6',
                        borderRadius: '14px',
                        fontSize: '14px',
                      }}
                    />
                    <Bar dataKey="liters" name="Est. Liters" fill="#456B50" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div>
                <h4 className="text-[17px] font-bold text-[#253F2D] flex items-center gap-2 mb-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#456B50]" />
                  Water-Saving Guidance
                </h4>
                <ul className="list-disc pl-5 text-[15px] text-[#788278] space-y-1.5">
                  {result.waterSavingTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>

              <div className="p-5 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
                <h4 className="text-[14px] font-bold text-[#253F2D] flex items-center gap-2 mb-2">
                  <HelpCircle className="w-4 h-4 text-[#456B50]" />
                  Documented Calculation Assumptions
                </h4>
                <ul className="list-disc pl-5 text-[13px] text-[#788278] space-y-1">
                  {result.formulaExplanation.map((line) => (
                    <li key={line}>{line}</li>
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
