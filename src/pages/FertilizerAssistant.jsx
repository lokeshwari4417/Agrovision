import { useState } from 'react';
import { PackageCheck, Info, Leaf, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { CROPS_DATA } from '../data/cropsData';
import { generateFertilizerGuidance } from '../algorithms/fertilizerAlgorithms';
import { storageService } from '../services/storageService';

const STAGES = ['Pre-Planting / Basal', 'Vegetative', 'Flowering / Fruiting'];

export default function FertilizerAssistant() {
  const [form, setForm] = useState({
    cropId: 'tomato',
    nitrogen: '45',
    phosphorus: '28',
    potassium: '60',
    ph: '6.4',
    growthStage: 'Vegetative',
  });
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const n = Number(form.nitrogen);
    const p = Number(form.phosphorus);
    const k = Number(form.potassium);
    const ph = Number(form.ph);
    if (
      [n, p, k, ph].some((v) => Number.isNaN(v)) ||
      n < 0 ||
      p < 0 ||
      k < 0 ||
      ph < 3.5 ||
      ph > 9.5
    ) {
      setError('Please enter valid non-negative NPK values and a soil pH between 3.5 and 9.5.');
      return;
    }
    setError('');
    const guidance = generateFertilizerGuidance(form);
    const saved = storageService.saveFertilizerPlan(guidance);
    setResult(saved);
  };

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        badge="Nutrient Guidance"
        title="Fertilizer Assistant"
        subtitle="Review general NPK deficiency indicators, organic alternatives, and stage-appropriate nutrient practices."
      />

      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-950 leading-relaxed">
          <strong>Important Advisory:</strong> Recommendations are general educational guidance only. AgroVision does not prescribe chemical dosages; always confirm fertilizer rates with a local agricultural expert or laboratory soil test.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 agro-card p-6 space-y-4 h-fit">
          <h2 className="text-lg font-bold text-[#153D2B]">Crop &amp; Soil NPK</h2>

          <div className="space-y-3.5">
            <div>
              <label htmlFor="fert-crop" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Crop Type
              </label>
              <select
                id="fert-crop"
                value={form.cropId}
                onChange={(e) => setForm({ ...form, cropId: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              >
                {CROPS_DATA.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="fert-stage" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Growth Stage
              </label>
              <select
                id="fert-stage"
                value={form.growthStage}
                onChange={(e) => setForm({ ...form, growthStage: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="fert-n" className="block text-sm font-semibold text-[#153D2B] mb-1">
                  Nitrogen (mg/kg)
                </label>
                <input
                  id="fert-n"
                  type="number"
                  value={form.nitrogen}
                  onChange={(e) => setForm({ ...form, nitrogen: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
                />
              </div>
              <div>
                <label htmlFor="fert-p" className="block text-sm font-semibold text-[#153D2B] mb-1">
                  Phosphorus (mg/kg)
                </label>
                <input
                  id="fert-p"
                  type="number"
                  value={form.phosphorus}
                  onChange={(e) => setForm({ ...form, phosphorus: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
                />
              </div>
              <div>
                <label htmlFor="fert-k" className="block text-sm font-semibold text-[#153D2B] mb-1">
                  Potassium (mg/kg)
                </label>
                <input
                  id="fert-k"
                  type="number"
                  value={form.potassium}
                  onChange={(e) => setForm({ ...form, potassium: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
                />
              </div>
              <div>
                <label htmlFor="fert-ph" className="block text-sm font-semibold text-[#153D2B] mb-1">
                  Soil pH
                </label>
                <input
                  id="fert-ph"
                  type="number"
                  step="0.1"
                  value={form.ph}
                  onChange={(e) => setForm({ ...form, ph: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
                />
              </div>
            </div>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#153D2B] text-white text-sm font-bold hover:bg-[#0F2D1F] transition-colors cursor-pointer"
          >
            <PackageCheck className="w-4 h-4" />
            Generate Nutrient Guidance
          </button>
        </form>

        <div className="lg:col-span-7 agro-card p-6">
          <h2 className="text-lg font-bold text-[#153D2B] mb-4">Nutrient Assessment</h2>
          {!result ? (
            <div className="py-16 text-center text-sm text-[#55685D]">
              Submit your crop, growth stage, and NPK values to view nutrient status and organic alternatives.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4]">
                <div>
                  <h3 className="font-bold text-[#153D2B]">
                    {result.cropName} — {result.growthStage}
                  </h3>
                  <p className="text-xs text-[#55685D]">{result.stageNote}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#DDF3E3] text-[#153D2B]">
                  {result.summaryStatus}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {result.nutrients.map((nut) => (
                  <div key={nut.name} className="p-4 rounded-xl border border-[#E2EAE4] bg-white">
                    <span className="text-xs text-[#55685D] block">{nut.name}</span>
                    <span className="text-xl font-extrabold text-[#153D2B]">{nut.value} mg/kg</span>
                    <span
                      className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        nut.status === 'Adequate'
                          ? 'bg-[#DDF3E3] text-[#153D2B]'
                          : nut.status === 'Deficient / Low'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-sky-50 text-sky-800'
                      }`}
                    >
                      {nut.status}
                    </span>
                    <p className="text-[11px] text-[#55685D] mt-1">Ref: {nut.target}</p>
                  </div>
                ))}
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#153D2B] flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-[#23834D]" />
                  Nutrient Improvement Guidance
                </h4>
                <ul className="list-disc pl-5 text-xs text-[#55685D] space-y-1.5">
                  {result.recommendations.map((rec) => (
                    <li key={rec}>{rec}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#DDF3E3]/40 border border-[#65B879]/40">
                <h4 className="text-sm font-bold text-[#153D2B] flex items-center gap-1.5 mb-2">
                  <Leaf className="w-4 h-4 text-[#23834D]" />
                  Organic Alternatives
                </h4>
                <ul className="list-disc pl-5 text-xs text-[#24352B] space-y-1">
                  {result.organicAlternatives.map((org) => (
                    <li key={org}>{org}</li>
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
