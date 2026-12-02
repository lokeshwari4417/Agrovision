import { useState, useMemo } from 'react';
import { BarChart3, CheckCircle2, Droplets, FlaskConical, ScanLine } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import EmptyState from '../components/ui/EmptyState';
import { storageService } from '../services/storageService';

const PIE_COLORS = ['#253F2D', '#456B50', '#8EAA86', '#E8C66A', '#D98263', '#E6F0E5'];

function filterByDays(items, days) {
  if (days === 'all') return items;
  const cutoff = Date.now() - Number(days) * 24 * 60 * 60 * 1000;
  return items.filter((item) => {
    const ts = new Date(item.timestamp || item.createdAt).getTime();
    return !Number.isNaN(ts) && ts >= cutoff;
  });
}

export default function FarmAnalytics() {
  const [range, setRange] = useState('all');

  const data = useMemo(() => {
    const disease = filterByDays(storageService.getDiseaseAnalyses(), range);
    const healthy = filterByDays(storageService.getHealthyAnalyses(), range);
    const soil = filterByDays(storageService.getSoilAnalyses(), range);
    const suitability = filterByDays(storageService.getSuitabilityAnalyses(), range);
    const irrigation = filterByDays(storageService.getIrrigationPlans(), range);
    const fertilizer = filterByDays(storageService.getFertilizerPlans(), range);
    const tasks = storageService.getFarmTasks();

    const completedTasks = tasks.filter((t) => t.completed).length;

    const moduleDistribution = [
      { name: 'Disease Scans', value: disease.length },
      { name: 'Healthy Checks', value: healthy.length },
      { name: 'Soil Analyses', value: soil.length },
      { name: 'Crop Suitability', value: suitability.length },
      { name: 'Irrigation Plans', value: irrigation.length },
      { name: 'Fertilizer Plans', value: fertilizer.length },
    ].filter((d) => d.value > 0);

    const soilTrend = [...soil]
      .reverse()
      .slice(-10)
      .map((s, idx) => ({
        label: `#${idx + 1} (${new Date(s.timestamp).toLocaleDateString()})`,
        score: s.overallScore,
        ph: s.input?.ph,
      }));

    const taskCategoryMap = {};
    tasks.forEach((t) => {
      const cat = t.category || 'Other';
      if (!taskCategoryMap[cat]) taskCategoryMap[cat] = { category: cat, completed: 0, pending: 0 };
      if (t.completed) taskCategoryMap[cat].completed += 1;
      else taskCategoryMap[cat].pending += 1;
    });

    return {
      disease,
      healthy,
      soil,
      suitability,
      irrigation,
      fertilizer,
      tasks,
      completedTasks,
      moduleDistribution,
      soilTrend,
      taskCategoryData: Object.values(taskCategoryMap),
      totalRecords:
        disease.length +
        healthy.length +
        soil.length +
        suitability.length +
        irrigation.length +
        fertilizer.length +
        tasks.length,
    };
  }, [range]);

  return (
    <div className="page-enter space-y-8">
      <PageHeader
        badge="Real Local Data"
        title="Farm Analytics"
        subtitle="Visualizations generated exclusively from your recorded AgroVision analyses and farm activities."
        action={
          <div className="flex items-center gap-1.5 bg-white border border-[#E9EDE6] rounded-xl p-1.5">
            {[
              { id: 'all', label: 'All Time' },
              { id: '30', label: '30 Days' },
              { id: '7', label: '7 Days' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-3.5 py-1.5 rounded-lg text-[14px] font-semibold cursor-pointer ${
                  range === opt.id
                    ? 'bg-[#456B50] text-white'
                    : 'text-[#788278] hover:text-[#253F2D]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Leaf Classifications"
          value={data.disease.length + data.healthy.length}
          hint={`${data.disease.length} disease • ${data.healthy.length} healthy`}
          icon={ScanLine}
          tone="green"
        />
        <StatCard
          label="Soil & Suitability"
          value={data.soil.length + data.suitability.length}
          hint={`${data.soil.length} soil • ${data.suitability.length} suitability`}
          icon={FlaskConical}
          tone="sage"
        />
        <StatCard
          label="Irrigation & NPK"
          value={data.irrigation.length + data.fertilizer.length}
          hint={`${data.irrigation.length} water • ${data.fertilizer.length} fertilizer`}
          icon={Droplets}
          tone="yellow"
        />
        <StatCard
          label="Task Completion"
          value={`${data.completedTasks}/${data.tasks.length}`}
          hint="All scheduled farm tasks"
          icon={CheckCircle2}
          tone="terracotta"
        />
      </div>

      {data.totalRecords === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No Analytics Data Recorded Yet"
          description="Run Soil Analysis, Crop Suitability, Smart Irrigation, Leaf Detection, or create Farm Activities to populate your real analytics charts."
          actionLabel="Run Soil Analysis"
          actionTo="/soil-analysis"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pie Chart: Module Distribution */}
          <div className="agro-card p-7">
            <h2 className="text-2xl font-bold text-[#253F2D] mb-1">Analysis Distribution</h2>
            <p className="text-[14px] text-[#788278] mb-5">Share of recorded runs across modules</p>
            {data.moduleDistribution.length === 0 ? (
              <p className="text-[15px] text-[#788278] py-12 text-center">No analyses in this date range.</p>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.moduleDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={94}
                      paddingAngle={3}
                    >
                      {data.moduleDistribution.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '13px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Line Chart: Soil Health Score Trend */}
          <div className="agro-card p-7">
            <h2 className="text-2xl font-bold text-[#253F2D] mb-1">Soil Health Score Trend</h2>
            <p className="text-[14px] text-[#788278] mb-5">Chronological soil analysis scores (0–100)</p>
            {data.soilTrend.length === 0 ? (
              <p className="text-[15px] text-[#788278] py-12 text-center">
                No soil analyses recorded in this range.
              </p>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.soilTrend} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9EDE6" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#788278', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#788278', fontSize: 13 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="score"
                      name="Soil Score"
                      stroke="#456B50"
                      strokeWidth={3}
                      dot={{ r: 5, fill: '#253F2D' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Bar Chart: Farm Task Completion by Category */}
          <div className="agro-card p-7 lg:col-span-2">
            <h2 className="text-2xl font-bold text-[#253F2D] mb-1">Farm Tasks by Category</h2>
            <p className="text-[14px] text-[#788278] mb-5">Completed vs. pending tasks</p>
            {data.taskCategoryData.length === 0 ? (
              <p className="text-[15px] text-[#788278] py-8 text-center">No farm activities scheduled yet.</p>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.taskCategoryData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E9EDE6" vertical={false} />
                    <XAxis dataKey="category" tick={{ fill: '#788278', fontSize: 13 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: '#788278', fontSize: 13 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '13px' }} />
                    <Bar dataKey="completed" name="Completed" stackId="a" fill="#456B50" />
                    <Bar dataKey="pending" name="Pending" stackId="a" fill="#E8C66A" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
