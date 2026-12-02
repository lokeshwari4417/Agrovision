import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight, Thermometer, Droplets, Clock } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import CropIllustration from '../components/ui/CropIllustration';
import { CROPS_DATA, CROP_CATEGORIES } from '../data/cropsData';

export default function CropCenter() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CROPS_DATA.filter((crop) => {
      const catMatch = category === 'All' || crop.category === category;
      const textMatch =
        !q ||
        crop.name.toLowerCase().includes(q) ||
        crop.scientificName.toLowerCase().includes(q) ||
        crop.overview.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [query, category]);

  return (
    <div className="page-enter space-y-8">
      <PageHeader
        badge="Editorial Agronomy Library"
        title="Crop Information Center"
        subtitle="Explore growing conditions, soil pH/NPK reference bands, water needs, and common diseases for major crops."
      />

      {/* Search & Category Filter */}
      <div className="agro-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-5 h-5 text-[#788278] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search crops by name or botanical name..."
            aria-label="Search crops"
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] text-[#25352A] focus:bg-white focus:border-[#456B50] outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by crop category">
          {CROP_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl text-[14px] font-semibold transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#456B50] text-white'
                  : 'bg-[#FAF9F4] text-[#25352A] border border-[#E9EDE6] hover:bg-[#E6F0E5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Pinterest-style Image-Led Crop Grid */}
      {filtered.length === 0 ? (
        <div className="agro-card p-12 text-center text-[16px] text-[#788278]">
          No crops match &ldquo;{query}&rdquo; in category &ldquo;{category}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((crop) => (
            <Link
              key={crop.id}
              to={`/crops/${crop.id}`}
              className="agro-card agro-card-hover overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="relative">
                  <CropIllustration
                    cropId={crop.id}
                    accentColor={crop.accentColor}
                    badgeBg={crop.badgeBg}
                    banner
                    className="h-44 w-full"
                  />
                  <span className="absolute top-4 right-4 text-[13px] font-bold px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-[#E9EDE6] text-[#253F2D]">
                    {crop.category}
                  </span>
                </div>

                <div className="p-6">
                  <h2 className="text-[22px] font-extrabold text-[#253F2D]">{crop.name}</h2>
                  <p className="text-[14px] italic text-[#788278] mb-3">{crop.scientificName}</p>
                  <p className="text-[15px] text-[#25352A] line-clamp-3 leading-relaxed">
                    {crop.overview}
                  </p>

                  <div className="mt-5 pt-4 border-t border-[#E9EDE6] space-y-2 text-[14px] text-[#788278]">
                    <div className="flex items-center gap-2.5">
                      <Thermometer className="w-4 h-4 text-[#456B50] shrink-0" />
                      <span className="truncate">{crop.temperature}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Droplets className="w-4 h-4 text-[#456B50] shrink-0" />
                      <span>
                        pH {crop.soilRequirements.phMin}–{crop.soilRequirements.phMax} •{' '}
                        {crop.baseWaterMmPerDay} mm/day base
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-[#456B50] shrink-0" />
                      <span className="truncate">{crop.growingDuration}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 flex items-center gap-1.5 text-[15px] font-bold text-[#456B50]">
                View Cultivation Guide
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
