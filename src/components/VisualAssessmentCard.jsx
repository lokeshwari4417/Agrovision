import { CheckCircle2, AlertTriangle, AlertCircle, HelpCircle, Info } from 'lucide-react';

export default function VisualAssessmentCard({ assessment }) {
  if (!assessment) return null;

  const { status, tone, proportions, variationLabel, explanation, recommendations, disclaimer } =
    assessment;

  const toneConfig = {
    green: {
      bg: 'bg-[#E6F0E5]',
      border: 'border-[#8EAA86]',
      icon: CheckCircle2,
      iconColor: 'text-[#456B50]',
      badge: 'bg-[#456B50] text-white',
    },
    yellow: {
      bg: 'bg-[#FCF6E4]',
      border: 'border-[#E8C66A]',
      icon: AlertTriangle,
      iconColor: 'text-[#9C7B1E]',
      badge: 'bg-[#E8C66A] text-[#253F2D]',
    },
    terracotta: {
      bg: 'bg-[#FBF0EB]',
      border: 'border-[#D98263]',
      icon: AlertCircle,
      iconColor: 'text-[#C06B4D]',
      badge: 'bg-[#D98263] text-white',
    },
    neutral: {
      bg: 'bg-[#FAF9F4]',
      border: 'border-[#E9EDE6]',
      icon: HelpCircle,
      iconColor: 'text-[#788278]',
      badge: 'bg-[#788278] text-white',
    },
  };

  const cfg = toneConfig[tone] || toneConfig.neutral;
  const StatusIcon = cfg.icon;

  return (
    <div className="space-y-6">
      {/* Estimated Status Banner */}
      <div className={`p-6 rounded-2xl border ${cfg.bg} ${cfg.border}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <StatusIcon className={`w-7 h-7 shrink-0 ${cfg.iconColor}`} />
            <div>
              <span className="text-[13px] font-bold uppercase tracking-wider text-[#788278] block">
                Visual Leaf Color Assessment
              </span>
              <h3 className="text-2xl font-extrabold text-[#253F2D] mt-0.5">{status}</h3>
            </div>
          </div>
          <span className={`px-3.5 py-1 rounded-full text-[13px] font-bold ${cfg.badge}`}>
            Variation: {variationLabel}
          </span>
        </div>
        <p className="text-[15px] text-[#25352A] mt-4 leading-relaxed">{explanation}</p>
      </div>

      {/* Pixel Color Proportions */}
      <div className="space-y-3">
        <h4 className="text-[14px] font-bold uppercase tracking-wider text-[#788278]">
          Observed Pixel Color Distribution
        </h4>

        <div className="w-full h-4 rounded-full overflow-hidden flex bg-[#E9EDE6]">
          {proportions.greenPct > 0 && (
            <div
              style={{ width: `${proportions.greenPct}%` }}
              className="bg-[#456B50] h-full"
              title={`Green: ${proportions.greenPct}%`}
            />
          )}
          {proportions.yellowPct > 0 && (
            <div
              style={{ width: `${proportions.yellowPct}%` }}
              className="bg-[#E8C66A] h-full"
              title={`Yellow: ${proportions.yellowPct}%`}
            />
          )}
          {proportions.brownPct > 0 && (
            <div
              style={{ width: `${proportions.brownPct}%` }}
              className="bg-[#D98263] h-full"
              title={`Brown: ${proportions.brownPct}%`}
            />
          )}
          {proportions.otherPct > 0 && (
            <div
              style={{ width: `${proportions.otherPct}%` }}
              className="bg-[#C9D4C6] h-full"
              title={`Other: ${proportions.otherPct}%`}
            />
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
            <span className="text-[13px] text-[#788278] flex items-center gap-1.5 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#456B50]" />
              Green
            </span>
            <span className="text-xl font-extrabold text-[#253F2D] tabular-nums">
              {proportions.greenPct}%
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
            <span className="text-[13px] text-[#788278] flex items-center gap-1.5 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E8C66A]" />
              Yellow
            </span>
            <span className="text-xl font-extrabold text-[#253F2D] tabular-nums">
              {proportions.yellowPct}%
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
            <span className="text-[13px] text-[#788278] flex items-center gap-1.5 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D98263]" />
              Brown
            </span>
            <span className="text-xl font-extrabold text-[#253F2D] tabular-nums">
              {proportions.brownPct}%
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6]">
            <span className="text-[13px] text-[#788278] flex items-center gap-1.5 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C9D4C6]" />
              Other
            </span>
            <span className="text-xl font-extrabold text-[#253F2D] tabular-nums">
              {proportions.otherPct}%
            </span>
          </div>
        </div>
      </div>

      {/* Care Recommendations */}
      <div>
        <h4 className="text-[17px] font-bold text-[#253F2D] mb-2.5">
          General Plant-Care Recommendations
        </h4>
        <ul className="list-disc pl-5 text-[15px] text-[#788278] space-y-1.5">
          {recommendations.map((rec) => (
            <li key={rec}>{rec}</li>
          ))}
        </ul>
      </div>

      {/* Clear Disclaimer */}
      <div className="p-4 rounded-2xl bg-[#FAF9F4] border border-[#E9EDE6] flex items-start gap-3">
        <Info className="w-5 h-5 text-[#456B50] shrink-0 mt-0.5" />
        <p className="text-[13px] text-[#788278] leading-relaxed">
          <strong className="text-[#25352A]">Important Note:</strong> {disclaimer} Specific plant diseases are only identified when a trained TensorFlow.js disease-classification model is loaded.
        </p>
      </div>
    </div>
  );
}
