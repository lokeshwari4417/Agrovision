import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ScanLine,
  FlaskConical,
  Sprout,
  Droplets,
  CalendarCheck2,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  Activity,
  BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { storageService } from '../services/storageService';
import { CROPS_DATA } from '../data/cropsData';
import StatCard from '../components/ui/StatCard';
import EmptyState from '../components/ui/EmptyState';
import CropIllustration from '../components/ui/CropIllustration';

const QUICK_ACTIONS = [
  {
    title: 'AI Disease Detection',
    desc: 'Scan plant leaves locally with TensorFlow.js',
    to: '/disease-detection',
    icon: ScanLine,
    badge: 'Vision AI',
  },
  {
    title: 'Soil Analysis',
    desc: 'Evaluate pH, NPK, moisture & soil health',
    to: '/soil-analysis',
    icon: FlaskConical,
    badge: 'Calculator',
  },
  {
    title: 'Crop Suitability',
    desc: 'Rank crops matched to your soil profile',
    to: '/crop-suitability',
    icon: Sprout,
    badge: 'Matcher',
  },
  {
    title: 'Smart Irrigation',
    desc: 'Estimate water volume & 7-day schedule',
    to: '/irrigation',
    icon: Droplets,
    badge: 'Planner',
  },
  {
    title: 'Farm Activity Planner',
    desc: 'Track planting, scouting & field tasks',
    to: '/activities',
    icon: CalendarCheck2,
    badge: 'Tasks',
  },
];

const AGRI_TIPS = [
  {
    title: 'Water Early in the Day',
    body: 'Morning irrigation reduces evaporation loss and allows foliage to dry before nightfall, lowering fungal disease pressure.',
  },
  {
    title: 'Rotate Crop Families',
    body: 'Avoid planting Solanaceae crops (tomato, potato, pepper) in the same bed consecutively for 2–3 seasons to disrupt soil-borne pathogens.',
  },
  {
    title: 'Confirm with Lab Soil Tests',
    body: 'Use AgroVision calculations for quick educational planning, and verify major lime or fertilizer adjustments with a regional lab test.',
  },
];

export default function Dashboard() {
  const [summary] = useState(() => storageService.getActivitySummary());
  const [recent] = useState(() => storageService.getRecentActivity(6));
  const [prefs] = useState(() => storageService.getPreferences());

  const activityChartData = [
    { module: 'Disease', count: summary.diseaseCount },
    { module: 'Healthy', count: summary.healthyCount },
    { module: 'Soil', count: summary.soilCount },
    { module: 'Suitability', count: summary.suitabilityCount },
    { module: 'Irrigation', count: summary.irrigationCount },
    { module: 'Fertilizer', count: summary.fertilizerCount },
  ];

  const hasAnyActivity = summary.totalAnalyses > 0 || summary.taskCount > 0;
  const taskCompletionPct =
    summary.taskCount > 0 ? Math.round((summary.completedTaskCount / summary.taskCount) * 100) : 0;

  return (
    <div className="page-enter space-y-10">
      {/* Editorial Pinterest-Inspired Hero */}
      <section className="agro-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 flex flex-col justify-center bg-gradient-to-br from-[#253F2D] to-[#456B50] text-white">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[13px] font-semibold bg-white/15 text-[#E6F0E5] w-fit mb-4">
            <Activity className="w-4 h-4" />
            {prefs.farmName ? `${prefs.farmName} Workspace` : 'Browser-Local Precision Agriculture'}
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-white tracking-tight leading-[1.12]">
            Cultivate Smarter with AgroVision
          </h1>
          <p className="text-[15px] sm:text-[17px] text-[#E6F0E5]/95 mt-4 leading-relaxed max-w-xl">
            Diagnose leaf diseases locally with TensorFlow.js, evaluate soil health, rank suitable crops, plan irrigation schedules, and export PDF reports—with zero external servers.
          </p>
          <div className="flex flex-wrap gap-3.5 mt-7">
            <Link
              to="/disease-detection"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#E8C66A] text-[#253F2D] text-[15px] font-bold hover:bg-[#F0D382] transition-colors"
            >
              <ScanLine className="w-5 h-5" />
              Scan Plant Leaf
            </Link>
            <Link
              to="/soil-analysis"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/15 text-white text-[15px] font-semibold hover:bg-white/25 transition-colors"
            >
              Analyze Soil
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-[#E6F0E5]">
          <img
            src="/images/hero-farm.jpg"
            alt="Sunlit organic agricultural crop rows in morning light"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#253F2D]/45 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 p-4 rounded-2xl bg-white/90 backdrop-blur-md border border-[#E9EDE6]">
            <p className="text-[13px] font-bold text-[#456B50] uppercase tracking-wider">
              100% Private &amp; Offline-Capable
            </p>
            <p className="text-[14px] text-[#25352A] font-medium mt-0.5">
              All leaf scans and agronomic calculations run directly in your browser.
            </p>
          </div>
        </div>
      </section>

      {/* Quick Stats (100% real user activity) */}
      <section aria-label="Activity statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            label="Total Analyses"
            value={summary.totalAnalyses}
            hint={summary.totalAnalyses === 0 ? 'Run any module to record' : 'Stored locally in browser'}
            icon={BarChart3}
            tone="green"
          />
          <StatCard
            label="Leaf Scans"
            value={summary.diseaseCount + summary.healthyCount}
            hint={`${summary.diseaseCount} disease • ${summary.healthyCount} healthy checks`}
            icon={ScanLine}
            tone="sage"
          />
          <StatCard
            label="Agronomy Plans"
            value={summary.soilCount + summary.suitabilityCount + summary.irrigationCount + summary.fertilizerCount}
            hint="Soil, suitability, water & NPK"
            icon={FlaskConical}
            tone="yellow"
          />
          <StatCard
            label="Farm Tasks"
            value={`${summary.completedTaskCount}/${summary.taskCount}`}
            hint={summary.taskCount > 0 ? `${taskCompletionPct}% completed` : 'No tasks scheduled yet'}
            icon={CheckCircle2}
            tone={summary.pendingTaskCount > 0 ? 'terracotta' : 'green'}
          />
        </div>
      </section>

      {/* Quick Action Cards */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#253F2D]">Quick Actions</h2>
          <Link to="/crops" className="text-[15px] font-semibold text-[#456B50] hover:text-[#253F2D]">
            Browse Crop Library →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {QUICK_ACTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="agro-card agro-card-hover p-6 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#E6F0E5] text-[#253F2D] flex items-center justify-center group-hover:bg-[#456B50] group-hover:text-white transition-colors">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[13px] font-semibold px-3 py-1 rounded-full bg-[#FAF9F4] text-[#456B50] border border-[#E9EDE6]">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-[#253F2D] text-[19px] leading-snug">{item.title}</h3>
                  <p className="text-[14px] text-[#788278] mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
                <div className="mt-5 flex items-center gap-1.5 text-[14px] font-bold text-[#456B50]">
                  Open module
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Chart + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <div className="agro-card p-6 sm:p-7 h-full">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-2xl font-bold text-[#253F2D]">Module Usage Breakdown</h2>
                <p className="text-[14px] text-[#788278] mt-0.5">
                  Live counts from your local browser history
                </p>
              </div>
              <Link to="/analytics" className="text-[14px] font-semibold text-[#456B50] hover:underline">
                Full Analytics →
              </Link>
            </div>
            {summary.totalAnalyses === 0 ? (
              <div className="py-12 text-center">
                <p className="text-[15px] font-medium text-[#788278]">
                  No analyses recorded yet. Run Soil Analysis, Crop Suitability, or Leaf Detection to see real charts here.
                </p>
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityChartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9EDE6" vertical={false} />
                    <XAxis dataKey="module" tick={{ fill: '#788278', fontSize: 13 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#788278', fontSize: 13 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E9EDE6',
                        borderRadius: '14px',
                        fontSize: '14px',
                      }}
                    />
                    <Bar dataKey="count" name="Analyses" fill="#456B50" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          {!hasAnyActivity ? (
            <EmptyState
              icon={Clock}
              title="No Recent Activity Yet"
              description="Your recent leaf scans, soil calculations, irrigation plans, and farm tasks will appear here automatically."
              actionLabel="Start with Soil Analysis"
              actionTo="/soil-analysis"
            />
          ) : (
            <div className="agro-card p-6 sm:p-7 h-full flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-bold text-[#253F2D]">Recent Activity</h2>
                <span className="text-[13px] font-semibold text-[#788278]">{recent.length} latest</span>
              </div>
              <div className="space-y-3 flex-1">
                {recent.map((item) => (
                  <Link
                    key={item.id}
                    to={item.route}
                    className="block p-3.5 rounded-2xl border border-[#E9EDE6] hover:bg-[#FAF9F4] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-[#456B50] uppercase tracking-wide">
                        {item.type}
                      </span>
                      <span className="text-[13px] text-[#788278]">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-[15px] font-bold text-[#253F2D] mt-0.5 truncate">{item.title}</p>
                    <p className="text-[14px] text-[#788278] truncate">{item.detail}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Crop Information Highlights (Pinterest-style 4-card strip) */}
      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl sm:text-[28px] font-extrabold text-[#253F2D]">
            Featured Crop Guides
          </h2>
          <Link to="/crops" className="text-[15px] font-semibold text-[#456B50] hover:text-[#253F2D]">
            View All 8 Crops →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CROPS_DATA.slice(0, 4).map((crop) => (
            <Link
              key={crop.id}
              to={`/crops/${crop.id}`}
              className="agro-card agro-card-hover overflow-hidden flex flex-col group"
            >
              <CropIllustration
                cropId={crop.id}
                accentColor={crop.accentColor}
                badgeBg={crop.badgeBg}
                banner
                className="h-36 w-full"
              />
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[13px] font-semibold text-[#456B50]">{crop.category}</span>
                  <h3 className="text-[20px] font-bold text-[#253F2D] mt-0.5">{crop.name}</h3>
                  <p className="text-[14px] text-[#788278] mt-1 line-clamp-2">{crop.overview}</p>
                </div>
                <span className="mt-4 text-[14px] font-bold text-[#456B50] inline-flex items-center gap-1">
                  Read guide <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Task Progress & Helpful Tips */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 agro-card p-6 sm:p-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-[#253F2D]">Farm Task Progress</h2>
            <Link to="/activities" className="text-[14px] font-semibold text-[#456B50] hover:underline">
              Manage Tasks →
            </Link>
          </div>
          {summary.taskCount === 0 ? (
            <p className="text-[15px] text-[#788278] py-4 leading-relaxed">
              You have no farm activities scheduled. Add irrigation, fertilizing, or scouting reminders in the Farm Activity Planner.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-4xl font-extrabold text-[#253F2D]">{taskCompletionPct}%</p>
                  <p className="text-[14px] text-[#788278] mt-1">
                    {summary.completedTaskCount} of {summary.taskCount} tasks completed
                  </p>
                </div>
                <span className="text-[13px] font-bold px-3 py-1 rounded-full bg-[#E6F0E5] text-[#253F2D]">
                  {summary.pendingTaskCount} pending
                </span>
              </div>
              <div className="w-full h-3.5 rounded-full bg-[#E9EDE6] overflow-hidden">
                <div
                  className="h-full bg-[#456B50] rounded-full transition-all duration-300"
                  style={{ width: `${taskCompletionPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 agro-card p-6 sm:p-7">
          <div className="flex items-center gap-2.5 mb-5">
            <Lightbulb className="w-6 h-6 text-[#D98263]" />
            <h2 className="text-2xl font-bold text-[#253F2D]">Practical Agronomy Tips</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {AGRI_TIPS.map((tip) => (
              <div key={tip.title} className="p-4 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
                <h3 className="text-[16px] font-bold text-[#253F2D] mb-1.5">{tip.title}</h3>
                <p className="text-[14px] text-[#788278] leading-relaxed">{tip.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
