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
    <div className="page-enter space-y-8">
      <Link
        to="/crops"
        className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#456B50] hover:text-[#253F2D]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Crop Information Center
      </Link>

      {/* Editorial Header Card */}
      <div className="agro-card overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-4">
          <CropIllustration
            cropId={crop.id}
            accentColor={crop.accentColor}
            badgeBg={crop.badgeBg}
            banner
            className="h-56 md:h-full w-full"
          />
        </div>
        <div className="md:col-span-8 p-7 sm:p-9 flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span className="px-3 py-1 rounded-full text-[13px] font-bold bg-[#E6F0E5] text-[#253F2D]">
              {crop.category}
            </span>
            <span className="px-3 py-1 rounded-full text-[13px] font-semibold bg-[#FAF9F4] border border-[#E9EDE6] text-[#788278]">
              {crop.season}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#253F2D]">{crop.name}</h1>
          <p className="text-[15px] italic text-[#788278] mt-0.5">{crop.scientificName}</p>
          <p className="text-[16px] text-[#25352A] mt-4 leading-relaxed">{crop.overview}</p>
        </div>
      </div>

      {/* Key Agronomic Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="agro-card p-6">
          <div className="flex items-center gap-2.5 text-[18px] font-bold text-[#253F2D] mb-2">
            <Thermometer className="w-5 h-5 text-[#456B50]" />
            Temperature
          </div>
          <p className="text-[15px] text-[#788278] leading-relaxed">{crop.temperature}</p>
        </div>
        <div className="agro-card p-6">
          <div className="flex items-center gap-2.5 text-[18px] font-bold text-[#253F2D] mb-2">
            <Droplets className="w-5 h-5 text-[#456B50]" />
            Water Requirements
          </div>
          <p className="text-[15px] text-[#788278] leading-relaxed">{crop.waterRequirements}</p>
        </div>
        <div className="agro-card p-6">
          <div className="flex items-center gap-2.5 text-[18px] font-bold text-[#253F2D] mb-2">
            <Clock className="w-5 h-5 text-[#456B50]" />
            Growing Duration
          </div>
          <p className="text-[15px] text-[#788278] leading-relaxed">{crop.growingDuration}</p>
        </div>
      </div>

      {/* Soil & Growing Conditions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="agro-card p-7 space-y-5">
          <h2 className="text-2xl font-bold text-[#253F2D]">Soil &amp; Nutrient Reference Ranges</h2>
          <p className="text-[15px] text-[#788278] leading-relaxed">{req.summary}</p>
          <div className="grid grid-cols-2 gap-3.5 text-[14px]">
            <div className="p-4 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
              <span className="text-[#788278] block">Target Soil pH</span>
              <span className="font-extrabold text-[18px] text-[#253F2D]">
                {req.phMin} – {req.phMax}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
              <span className="text-[#788278] block">Moisture Band</span>
              <span className="font-extrabold text-[18px] text-[#253F2D]">
                {req.moistureMin}% – {req.moistureMax}%
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
              <span className="text-[#788278] block">Nitrogen (N)</span>
              <span className="font-extrabold text-[18px] text-[#253F2D]">
                {req.nitrogenMin} – {req.nitrogenMax} mg/kg
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
              <span className="text-[#788278] block">Phosphorus / Potassium</span>
              <span className="font-extrabold text-[16px] text-[#253F2D]">
                P {req.phosphorusMin}–{req.phosphorusMax} | K {req.potassiumMin}–{req.potassiumMax}
              </span>
            </div>
          </div>
          <p className="text-[14px] text-[#788278]">
            <strong className="text-[#253F2D]">Preferred Textures:</strong>{' '}
            {req.preferredSoils.join(', ')}
          </p>
        </div>

        <div className="agro-card p-7 space-y-5">
          <h2 className="text-2xl font-bold text-[#253F2D]">Growing Conditions &amp; Common Diseases</h2>
          <p className="text-[15px] text-[#25352A] leading-relaxed">{crop.growingConditions}</p>
          <div>
            <h3 className="text-[17px] font-bold text-[#253F2D] flex items-center gap-2 mb-2.5">
              <ShieldAlert className="w-5 h-5 text-[#D98263]" />
              Common Diseases to Monitor
            </h3>
            <ul className="list-disc pl-5 text-[15px] text-[#788278] space-y-1.5">
              {crop.commonDiseases.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* General vs Regional Guidance */}
      <div className="agro-card p-7 space-y-5">
        <h2 className="text-2xl font-bold text-[#253F2D]">Cultivation Guidance</h2>
        <ul className="space-y-3">
          {crop.cultivationGuidance.general.map((g) => (
            <li key={g} className="flex items-start gap-3 text-[15px] text-[#25352A]">
              <CheckCircle2 className="w-5 h-5 text-[#456B50] shrink-0 mt-0.5" />
              <span>{g}</span>
            </li>
          ))}
        </ul>

        <div className="p-5 rounded-2xl bg-[#E6F0E5]/70 border border-[#8EAA86]/40 flex items-start gap-3.5">
          <Info className="w-5 h-5 text-[#253F2D] shrink-0 mt-0.5" />
          <div className="text-[14px] text-[#25352A] leading-relaxed">
            <strong className="block text-[#253F2D] mb-0.5">
              General Guidance vs. Region-Specific Advice
            </strong>
            {crop.cultivationGuidance.regionalNote}
          </div>
        </div>
      </div>
    </div>
  );
}
