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
    <div className="page-enter space-y-6">
      <PageHeader
        badge="Local Agronomy Library"
        title="Crop Information Center"
        subtitle="Explore general growing conditions, soil pH/NPK reference bands, water needs, and common diseases for major crops."
      />

      {/* Search & Category Filter */}
      <div className="agro-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#55685D] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search crops by name or botanical name..."
            aria-label="Search crops"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm text-[#24352B] focus:bg-white focus:border-[#23834D] outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by crop category">
          {CROP_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#153D2B] text-white'
                  : 'bg-[#F7FAF5] text-[#24352B] border border-[#E2EAE4] hover:bg-[#DDF3E3]/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Crop Grid */}
      {filtered.length === 0 ? (
        <div className="agro-card p-10 text-center text-sm text-[#55685D]">
          No crops match "{query}" in category "{category}".
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((crop) => (
            <Link
              key={crop.id}
              to={`/crops/${crop.id}`}
              className="agro-card agro-card-hover p-6 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <CropIllustration
                    cropId={crop.id}
                    accentColor={crop.accentColor}
                    badgeBg={crop.badgeBg}
                  />
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F7FAF5] border border-[#E2EAE4] text-[#153D2B]">
                    {crop.category}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-[#153D2B]">{crop.name}</h2>
                <p className="text-xs italic text-[#55685D] mb-2">{crop.scientificName}</p>
                <p className="text-sm text-[#24352B] line-clamp-3 leading-relaxed">
                  {crop.overview}
                </p>

                <div className="mt-4 pt-4 border-t border-[#E2EAE4] space-y-1.5 text-xs text-[#55685D]">
                  <div className="flex items-center gap-2">
                    <Thermometer className="w-3.5 h-3.5 text-[#23834D] shrink-0" />
                    <span className="truncate">{crop.temperature}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Droplets className="w-3.5 h-3.5 text-[#23834D] shrink-0" />
                    <span>
                      pH {crop.soilRequirements.phMin}–{crop.soilRequirements.phMax} •{' '}
                      {crop.baseWaterMmPerDay} mm/day base
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#23834D] shrink-0" />
                    <span className="truncate">{crop.growingDuration}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-[#23834D]">
                View Cultivation Guide
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
