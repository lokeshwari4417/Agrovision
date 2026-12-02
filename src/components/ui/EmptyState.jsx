import { Link } from 'react-router-dom';

export default function EmptyState({ icon: Icon, title, description, actionLabel, actionTo, onAction }) {
  return (
    <div className="agro-card p-10 sm:p-12 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="w-16 h-16 rounded-2xl bg-[#E6F0E5] text-[#456B50] flex items-center justify-center mb-5">
          <Icon className="w-8 h-8" />
        </div>
      )}
      <h3 className="text-[21px] font-bold text-[#253F2D] mb-2">{title}</h3>
      <p className="text-[15px] text-[#788278] max-w-md mb-6 leading-relaxed">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#456B50] text-white text-[15px] font-semibold hover:bg-[#253F2D] transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#456B50] text-white text-[15px] font-semibold hover:bg-[#253F2D] transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
