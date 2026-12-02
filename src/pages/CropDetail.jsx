import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Thermometer,
  Droplets,
  Clock,
  ShieldAlert,
  CheckCircle2,
  Info,
  Sprout,
} from 'lucide-react';
import { getCropById } from '../data/cropsData';
import CropIllustration from '../components/ui/CropIllustration';
import EmptyState from '../components/ui/EmptyState';

export default function CropDetail() {
  const { cropId } = useParams();
  const crop = getCropById(cropId);

  if (!crop) {
    return (
      <EmptyState
        icon={Sprout}
        title="Crop Not Found"
        description="The requested crop profile does not exist in the local AgroVision library."
        actionLabel="Back to Crop Center"
        actionTo="/crops"
      />
    );
  }

  const req = crop.soilRequirements;

  return (
    <div className="page-enter space-y-6">
      <Link
        to="/crops"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#23834D] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Crop Information Center
      </Link>

      {/* Header Card */}
      <div className="agro-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-6">
        <CropIllustration
          cropId={crop.id}
          accentColor={crop.accentColor}
          badgeBg={crop.badgeBg}
          className="w-20 h-20"
        />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#DDF3E3] text-[#153D2B]">
              {crop.category}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F7FAF5] border border-[#E2EAE4] text-[#55685D]">
              {crop.season}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#153D2B]">{crop.name}</h1>
          <p className="text-sm italic text-[#55685D]">{crop.scientificName}</p>
          <p className="text-sm text-[#24352B] mt-3 leading-relaxed">{crop.overview}</p>
        </div>
      </div>

      {/* Key Agronomic Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="agro-card p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#153D2B] mb-2">
            <Thermometer className="w-4 h-4 text-[#23834D]" />
            Temperature
          </div>
          <p className="text-xs text-[#55685D] leading-relaxed">{crop.temperature}</p>
        </div>
        <div className="agro-card p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#153D2B] mb-2">
            <Droplets className="w-4 h-4 text-[#23834D]" />
            Water Requirements
          </div>
          <p className="text-xs text-[#55685D] leading-relaxed">{crop.waterRequirements}</p>
        </div>
        <div className="agro-card p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#153D2B] mb-2">
            <Clock className="w-4 h-4 text-[#23834D]" />
            Growing Duration
          </div>
          <p className="text-xs text-[#55685D] leading-relaxed">{crop.growingDuration}</p>
        </div>
      </div>

      {/* Soil & Growing Conditions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="agro-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#153D2B]">Soil &amp; Nutrient Reference Ranges</h2>
          <p className="text-sm text-[#55685D]">{req.summary}</p>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4]">
              <span className="text-[#55685D] block">Target Soil pH</span>
              <span className="font-bold text-sm text-[#153D2B]">
                {req.phMin} – {req.phMax}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4]">
              <span className="text-[#55685D] block">Moisture Band</span>
              <span className="font-bold text-sm text-[#153D2B]">
                {req.moistureMin}% – {req.moistureMax}%
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4]">
              <span className="text-[#55685D] block">Nitrogen (N)</span>
              <span className="font-bold text-sm text-[#153D2B]">
                {req.nitrogenMin} – {req.nitrogenMax} mg/kg
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4]">
              <span className="text-[#55685D] block">Phosphorus / Potassium</span>
              <span className="font-bold text-sm text-[#153D2B]">
                P {req.phosphorusMin}–{req.phosphorusMax} | K {req.potassiumMin}–{req.potassiumMax}
              </span>
            </div>
          </div>
          <p className="text-xs text-[#55685D]">
            <strong className="text-[#153D2B]">Preferred Textures:</strong>{' '}
            {req.preferredSoils.join(', ')}
          </p>
        </div>

        <div className="agro-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#153D2B]">Growing Conditions &amp; Common Diseases</h2>
          <p className="text-sm text-[#24352B] leading-relaxed">{crop.growingConditions}</p>
          <div>
            <h3 className="text-sm font-bold text-[#153D2B] flex items-center gap-1.5 mb-2">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              Common Diseases to Monitor
            </h3>
            <ul className="list-disc pl-5 text-xs text-[#55685D] space-y-1">
              {crop.commonDiseases.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* General vs Regional Guidance */}
      <div className="agro-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#153D2B]">Cultivation Guidance</h2>
        <ul className="space-y-2">
          {crop.cultivationGuidance.general.map((g) => (
            <li key={g} className="flex items-start gap-2.5 text-sm text-[#24352B]">
              <CheckCircle2 className="w-4 h-4 text-[#23834D] shrink-0 mt-0.5" />
              <span>{g}</span>
            </li>
          ))}
        </ul>

        <div className="p-4 rounded-xl bg-[#DDF3E3]/50 border border-[#65B879]/40 flex items-start gap-3">
          <Info className="w-5 h-5 text-[#153D2B] shrink-0 mt-0.5" />
          <div className="text-xs text-[#24352B]">
            <strong className="block text-[#153D2B] mb-0.5">
              General Guidance vs. Region-Specific Advice
            </strong>
            {crop.cultivationGuidance.regionalNote}
          </div>
        </div>
      </div>
    </div>
  );
}
