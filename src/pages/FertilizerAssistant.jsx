import { useState } from 'react';
import { PackageCheck, Info, Leaf, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import { useToast } from '../components/ui/useToast';
import { CROPS_DATA } from '../data/cropsData';
import { generateFertilizerGuidance } from '../algorithms/fertilizerAlgorithms';
import { storageService } from '../services/storageService';

const STAGES = ['Pre-Planting / Basal', 'Vegetative', 'Flowering / Fruiting'];

function isBlank(val) {
  return val === '' || val === null || val === undefined || String(val).trim() === '';
}

export default function FertilizerAssistant() {
  const { showToast } = useToast();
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
    if (
      isBlank(form.nitrogen) ||
      isBlank(form.phosphorus) ||
      isBlank(form.potassium) ||
      isBlank(form.ph)
    ) {
      setError('All NPK and soil pH fields are required.');
      showToast('Please fill in all NPK and pH values.', 'error');
      return;
    }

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
      showToast('Invalid NPK or pH range.', 'error');
      return;
    }
    setError('');
    const guidance = generateFertilizerGuidance(form);
    const saved = storageService.saveFertilizerPlan(guidance);
    setResult(saved);
    showToast(`Nutrient guidance generated for ${saved.cropName}.`);
  };

  return (
    <div className="page-enter space-y-8">
      <PageHeader
        badge="Nutrient Guidance"
        title="Fertilizer Assistant"
        subtitle="Review general NPK deficiency indicators, organic alternatives, and stage-appropriate nutrient practices."
      />

      <div className="p-5 rounded-2xl bg-[#FCF6E4] border border-[#E8C66A] flex items-start gap-3.5">
        <Info className="w-5 h-5 text-[#7A5D12] shrink-0 mt-0.5" />
        <p className="text-[14px] text-[#5C450B] leading-relaxed">
          <strong>Important Advisory:</strong> Recommendations are general educational guidance only. AgroVision does not prescribe chemical dosages; always confirm fertilizer rates with a local agricultural expert or laboratory soil test.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 agro-card p-7 space-y-4 h-fit">
          <h2 className="text-2xl font-bold text-[#253F2D]">Crop &amp; Soil NPK</h2>

          <div className="space-y-4">
            <div>
              <label htmlFor="fert-crop" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                Crop Type
              </label>
              <select
                id="fert-crop"
                value={form.cropId}
                onChange={(e) => setForm({ ...form, cropId: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
              >
                {CROPS_DATA.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="fert-stage" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                Growth Stage
              </label>
              <select
                id="fert-stage"
                value={form.growthStage}
                onChange={(e) => setForm({ ...form, growthStage: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="fert-n" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Nitrogen (mg/kg)
                </label>
                <input
                  id="fert-n"
                  type="number"
                  value={form.nitrogen}
                  onChange={(e) => setForm({ ...form, nitrogen: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
              </div>
              <div>
                <label htmlFor="fert-p" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Phosphorus (mg/kg)
                </label>
                <input
                  id="fert-p"
                  type="number"
                  value={form.phosphorus}
                  onChange={(e) => setForm({ ...form, phosphorus: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
              </div>
              <div>
                <label htmlFor="fert-k" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Potassium (mg/kg)
                </label>
                <input
                  id="fert-k"
                  type="number"
                  value={form.potassium}
                  onChange={(e) => setForm({ ...form, potassium: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
              </div>
              <div>
                <label htmlFor="fert-ph" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Soil pH
                </label>
                <input
                  id="fert-ph"
                  type="number"
                  step="0.1"
                  value={form.ph}
                  onChange={(e) => setForm({ ...form, ph: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
                />
              </div>
            </div>
          </div>

          {error && <p className="text-[14px] text-[#C06B4D] font-medium">{error}</p>}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#456B50] text-white text-[15px] font-bold hover:bg-[#253F2D] transition-colors cursor-pointer"
          >
            <PackageCheck className="w-5 h-5" />
            Generate Nutrient Guidance
          </button>
        </form>

        <div className="lg:col-span-7 agro-card p-7">
          <h2 className="text-2xl font-bold text-[#253F2D] mb-5">Nutrient Assessment</h2>
          {!result ? (
            <div className="py-16 text-center text-[15px] text-[#788278]">
              Submit your crop, growth stage, and NPK values to view nutrient status and organic alternatives.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 p-5 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
                <div>
                  <h3 className="text-[19px] font-bold text-[#253F2D]">
                    {result.cropName} — {result.growthStage}
                  </h3>
                  <p className="text-[14px] text-[#788278] mt-0.5">{result.stageNote}</p>
                </div>
                <span className="px-3.5 py-1.5 rounded-full text-[13px] font-bold bg-[#E6F0E5] text-[#253F2D]">
                  {result.summaryStatus}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {result.nutrients.map((nut) => (
                  <div key={nut.name} className="p-4 rounded-2xl border border-[#E9EDE6] bg-white">
                    <span className="text-[13px] text-[#788278] block font-semibold">{nut.name}</span>
                    <span className="text-2xl font-extrabold text-[#253F2D]">{nut.value} mg/kg</span>
                    <span
                      className={`inline-block mt-2 px-3 py-0.5 rounded-full text-[13px] font-bold ${
                        nut.status === 'Adequate'
                          ? 'bg-[#E6F0E5] text-[#253F2D]'
                          : nut.status === 'Deficient / Low'
                            ? 'bg-[#FBF0EB] text-[#B85738]'
                            : 'bg-[#FCF6E4] text-[#856414]'
                      }`}
                    >
                      {nut.status}
                    </span>
                    <p className="text-[13px] text-[#788278] mt-1.5">Ref: {nut.target}</p>
                  </div>
                ))}
              </div>

              <div>
                <h4 className="text-[17px] font-bold text-[#253F2D] flex items-center gap-2 mb-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#456B50]" />
                  Nutrient Improvement Guidance
                </h4>
                <ul className="list-disc pl-5 text-[15px] text-[#788278] space-y-2">
                  {result.recommendations.map((rec) => (
                    <li key={rec}>{rec}</li>
                  ))}
                </ul>
              </div>

              <div className="p-5 rounded-2xl bg-[#E6F0E5]/60 border border-[#8EAA86]/40">
                <h4 className="text-[17px] font-bold text-[#253F2D] flex items-center gap-2 mb-2.5">
                  <Leaf className="w-5 h-5 text-[#456B50]" />
                  Organic Alternatives
                </h4>
                <ul className="list-disc pl-5 text-[15px] text-[#25352A] space-y-1.5">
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
