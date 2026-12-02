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
import StatCard from '../components/ui/StatCard';
import EmptyState from '../components/ui/EmptyState';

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
    <div className="page-enter space-y-8">
      {/* Welcome Hero */}
      <section className="agro-card p-6 sm:p-8 bg-gradient-to-br from-[#153D2B] via-[#1B4D37] to-[#23834D] text-white border-0">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-[#DDF3E3] mb-3">
              <Activity className="w-3.5 h-3.5" />
              {prefs.farmName ? `${prefs.farmName} Workspace` : 'Browser-Local Precision Agriculture'}
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              Welcome to AgroVision
            </h1>
            <p className="text-sm sm:text-base text-[#DDF3E3]/90 mt-2 leading-relaxed">
              Diagnose leaf diseases locally with TensorFlow.js, evaluate soil health, rank suitable crops, plan irrigation schedules, and export PDF farm reports—with zero external servers.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/disease-detection"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#65B879] text-[#153D2B] text-sm font-bold hover:bg-[#77C78A] transition-colors"
            >
              <ScanLine className="w-4 h-4" />
              Scan Plant Leaf
            </Link>
            <Link
              to="/soil-analysis"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 text-white text-sm font-semibold hover:bg-white/25 transition-colors"
            >
              Analyze Soil
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats (100% real user activity) */}
      <section aria-label="Activity statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
            tone="emerald"
          />
          <StatCard
            label="Agronomy Plans"
            value={summary.soilCount + summary.suitabilityCount + summary.irrigationCount + summary.fertilizerCount}
            hint="Soil, suitability, water & NPK"
            icon={FlaskConical}
            tone="green"
          />
          <StatCard
            label="Farm Tasks"
            value={`${summary.completedTaskCount}/${summary.taskCount}`}
            hint={summary.taskCount > 0 ? `${taskCompletionPct}% completed` : 'No tasks scheduled yet'}
            icon={CheckCircle2}
            tone={summary.pendingTaskCount > 0 ? 'amber' : 'slate'}
          />
        </div>
      </section>

      {/* Quick Action Cards */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-bold text-[#153D2B]">Quick Actions</h2>
          <Link to="/crops" className="text-sm font-semibold text-[#23834D] hover:underline">
            Browse Crop Library →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {QUICK_ACTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="agro-card agro-card-hover p-5 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-[#DDF3E3] text-[#153D2B] flex items-center justify-center group-hover:bg-[#153D2B] group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F7FAF5] text-[#23834D] border border-[#E2EAE4]">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-[#153D2B] text-base">{item.title}</h3>
                  <p className="text-xs text-[#55685D] mt-1 leading-relaxed">{item.desc}</p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-[#23834D]">
                  Open module
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Chart + Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <div className="agro-card p-6 h-full">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#153D2B]">Module Usage Breakdown</h2>
                <p className="text-xs text-[#55685D]">Live counts from your local browser history</p>
              </div>
              <Link to="/analytics" className="text-xs font-semibold text-[#23834D] hover:underline">
                Full Analytics →
              </Link>
            </div>
            {summary.totalAnalyses === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-medium text-[#55685D]">
                  No analyses recorded yet. Run Soil Analysis, Crop Suitability, or Leaf Detection to see real charts here.
                </p>
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityChartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2EAE4" vertical={false} />
                    <XAxis dataKey="module" tick={{ fill: '#55685D', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#55685D', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2EAE4',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" name="Analyses" fill="#23834D" radius={[8, 8, 0, 0]} />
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
            <div className="agro-card p-6 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-[#153D2B]">Recent Activity</h2>
                <span className="text-xs text-[#55685D]">{recent.length} latest</span>
              </div>
              <div className="space-y-3 flex-1">
                {recent.map((item) => (
                  <Link
                    key={item.id}
                    to={item.route}
                    className="block p-3 rounded-xl border border-[#E2EAE4] hover:bg-[#F7FAF5] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#23834D] uppercase tracking-wide">
                        {item.type}
                      </span>
                      <span className="text-[11px] text-[#55685D]">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#153D2B] mt-0.5 truncate">{item.title}</p>
                    <p className="text-xs text-[#55685D] truncate">{item.detail}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Task Progress & Helpful Tips */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 agro-card p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-[#153D2B]">Farm Task Progress</h2>
            <Link to="/activities" className="text-xs font-semibold text-[#23834D] hover:underline">
              Manage Tasks →
            </Link>
          </div>
          {summary.taskCount === 0 ? (
            <p className="text-sm text-[#55685D] py-4">
              You have no farm activities scheduled. Add irrigation, fertilizing, or scouting reminders in the Farm Activity Planner.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-3xl font-extrabold text-[#153D2B]">{taskCompletionPct}%</p>
                  <p className="text-xs text-[#55685D]">
                    {summary.completedTaskCount} of {summary.taskCount} tasks completed
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#DDF3E3] text-[#153D2B]">
                  {summary.pendingTaskCount} pending
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#E2EAE4] overflow-hidden">
                <div
                  className="h-full bg-[#23834D] rounded-full transition-all duration-300"
                  style={{ width: `${taskCompletionPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 agro-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-5 h-5 text-[#23834D]" />
            <h2 className="text-lg font-bold text-[#153D2B]">Practical Agronomy Tips</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {AGRI_TIPS.map((tip) => (
              <div key={tip.title} className="p-4 rounded-xl bg-[#F7FAF5] border border-[#E2EAE4]">
                <h3 className="text-sm font-bold text-[#153D2B] mb-1.5">{tip.title}</h3>
                <p className="text-xs text-[#55685D] leading-relaxed">{tip.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
