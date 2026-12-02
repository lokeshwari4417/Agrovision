export default function PageHeader({ title, subtitle, badge, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-8 pb-6 border-b border-[#E9EDE6]">
      <div className="space-y-2">
        {badge && (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[13px] font-semibold bg-[#E6F0E5] text-[#253F2D]">
            {badge}
          </span>
        )}
        <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#253F2D] tracking-tight leading-[1.12]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[15px] sm:text-[17px] text-[#788278] max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
