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
      return;
    }
    const plan = calculateIrrigationPlan(form);
    const saved = storageService.saveIrrigationPlan(plan);
    setResult(saved);
  };

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        badge="Water Estimation Planner"
        title="Smart Irrigation Planner"
        subtitle="Estimate crop water volume and irrigation intervals using documented crop coefficients and method efficiencies."
      />

      <div className="p-4 rounded-2xl bg-[#DDF3E3]/50 border border-[#65B879]/40 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#153D2B] shrink-0 mt-0.5" />
        <p className="text-xs text-[#24352B] leading-relaxed">
          <strong>Offline Estimation Notice:</strong> AgroVision does not connect to live weather stations or soil sensors. All water volumes are educational estimates based on your entered soil moisture and local formulas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 agro-card p-6 space-y-4 h-fit">
          <h2 className="text-lg font-bold text-[#153D2B]">Field &amp; Crop Parameters</h2>

          <div className="space-y-3.5">
            <div>
              <label htmlFor="irr-crop" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Crop
              </label>
              <select
                id="irr-crop"
                value={form.cropId}
                onChange={(e) => handleChange('cropId', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              >
                {CROPS_DATA.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="irr-area" className="block text-sm font-semibold text-[#153D2B] mb-1">
                  Land Area
                </label>
                <input
                  id="irr-area"
                  type="number"
                  step="0.1"
                  value={form.area}
                  onChange={(e) => handleChange('area', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
                />
                {errors.area && <p className="text-xs text-red-600 mt-1">{errors.area}</p>}
              </div>

              <div>
                <label htmlFor="irr-unit" className="block text-sm font-semibold text-[#153D2B] mb-1">
                  Area Unit
                </label>
                <select
                  id="irr-unit"
                  value={form.areaUnit}
                  onChange={(e) => handleChange('areaUnit', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
                >
                  {AREA_UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="irr-soil" className="block text-sm font-semibold text-[#153D2B] mb-1">
                  Soil Type
                </label>
                <select
                  id="irr-soil"
                  value={form.soilType}
                  onChange={(e) => handleChange('soilType', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
                >
                  {SOIL_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="irr-moist" className="block text-sm font-semibold text-[#153D2B] mb-1">
                  Soil Moisture (%)
                </label>
                <input
                  id="irr-moist"
                  type="number"
                  value={form.soilMoisture}
                  onChange={(e) => handleChange('soilMoisture', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
                />
                {errors.soilMoisture && (
                  <p className="text-xs text-red-600 mt-1">{errors.soilMoisture}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="irr-stage" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Growth Stage
              </label>
              <select
                id="irr-stage"
                value={form.growthStage}
                onChange={(e) => handleChange('growthStage', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              >
                {GROWTH_STAGES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="irr-method" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Irrigation Method
              </label>
              <select
                id="irr-method"
                value={form.method}
                onChange={(e) => handleChange('method', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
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
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#153D2B] text-white text-sm font-bold hover:bg-[#0F2D1F] transition-colors cursor-pointer"
          >
            <Droplets className="w-4 h-4" />
            Calculate Irrigation Plan
          </button>
        </form>

        <div className="lg:col-span-7 agro-card p-6">
          <h2 className="text-lg font-bold text-[#153D2B] mb-4">Estimated Irrigation Schedule</h2>
          {!result ? (
            <div className="py-16 text-center text-sm text-[#55685D]">
              Configure your field and crop details to compute estimated water quantities and a 7-day irrigation schedule.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4]">
                  <span className="text-xs text-[#55685D] block">Per Cycle Estimate</span>
                  <span className="text-xl font-extrabold text-[#153D2B] tabular-nums">
                    {result.totalWaterLiters.toLocaleString()} L
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4]">
                  <span className="text-xs text-[#55685D] block">Cycle Frequency</span>
                  <span className="text-xl font-extrabold text-[#153D2B]">
                    Every {result.intervalDays} days
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4]">
                  <span className="text-xs text-[#55685D] block">Daily Equivalent</span>
                  <span className="text-xl font-extrabold text-[#23834D] tabular-nums">
                    {result.dailyWaterLiters.toLocaleString()} L/day
                  </span>
                </div>
              </div>

              <p className="text-xs font-medium text-[#153D2B] bg-[#DDF3E3]/60 px-3.5 py-2.5 rounded-xl">
                {result.moistureNote}
              </p>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.schedule} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2EAE4" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: '#55685D', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#55685D', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2EAE4',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="liters" name="Est. Liters" fill="#23834D" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#153D2B] flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-[#23834D]" />
                  Water-Saving Guidance
                </h4>
                <ul className="list-disc pl-5 text-xs text-[#55685D] space-y-1">
                  {result.waterSavingTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4]">
                <h4 className="text-xs font-bold text-[#153D2B] flex items-center gap-1.5 mb-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-[#23834D]" />
                  Documented Calculation Assumptions
                </h4>
                <ul className="list-disc pl-4 text-[11px] text-[#55685D] space-y-1">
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
