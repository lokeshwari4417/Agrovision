export default function StatCard({ label, value, hint, icon: Icon, tone = 'green' }) {
  const toneStyles = {
    green: 'bg-[#DDF3E3] text-[#153D2B]',
    emerald: 'bg-emerald-50 text-[#23834D]',
    amber: 'bg-amber-50 text-amber-700',
    slate: 'bg-slate-100 text-slate-700',
  };

  return (
    <div className="agro-card p-5 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#55685D]">{label}</p>
        <p className="text-2xl sm:text-3xl font-extrabold text-[#153D2B] mt-1.5 tabular-nums">
          {value}
        </p>
        {hint && <p className="text-xs text-[#55685D] mt-1 truncate">{hint}</p>}
      </div>
      {Icon && (
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${toneStyles[tone] || toneStyles.green}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
