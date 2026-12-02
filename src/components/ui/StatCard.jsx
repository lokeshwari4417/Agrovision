export default function StatCard({ label, value, hint, icon: Icon, tone = 'green' }) {
  const toneStyles = {
    green: 'bg-[#E6F0E5] text-[#253F2D]',
    sage: 'bg-[#F1F6F0] text-[#456B50]',
    terracotta: 'bg-[#FBF0EB] text-[#D98263]',
    yellow: 'bg-[#FCF6E4] text-[#9C7B1E]',
  };

  return (
    <div className="agro-card p-6 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[13px] font-bold uppercase tracking-wider text-[#788278]">{label}</p>
        <p className="text-3xl sm:text-[34px] font-extrabold text-[#253F2D] mt-1.5 tabular-nums leading-none">
          {value}
        </p>
        {hint && <p className="text-[13px] text-[#788278] mt-2 truncate">{hint}</p>}
      </div>
      {Icon && (
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
            toneStyles[tone] || toneStyles.green
          }`}
        >
          <Icon className="w-6 h-6" />
        </div>
      )}
    </div>
  );
}
