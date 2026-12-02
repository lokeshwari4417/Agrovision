export default function CropIllustration({
  cropId,
  accentColor = '#456B50',
  badgeBg = '#E6F0E5',
  className = 'w-16 h-16',
  banner = false,
}) {
  if (banner) {
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center ${className}`}
        style={{
          background: `linear-gradient(135deg, ${badgeBg} 0%, #FAF9F4 100%)`,
        }}
        aria-hidden="true"
      >
        {/* Soft organic Pinterest-style botanical backdrop */}
        <svg viewBox="0 0 320 180" className="w-full h-full object-cover" fill="none">
          <circle cx="265" cy="40" r="56" fill={accentColor} fillOpacity="0.12" />
          <circle cx="55" cy="145" r="70" fill="#8EAA86" fillOpacity="0.18" />
          <path
            d="M0 150 Q90 120 180 145 T320 135 L320 180 L0 180 Z"
            fill="#8EAA86"
            fillOpacity="0.16"
          />
          <g transform="translate(128, 52) scale(1.15)">
            {renderCropGlyph(cropId, accentColor)}
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl flex items-center justify-center shrink-0 ${className}`}
      style={{ backgroundColor: badgeBg }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-10 h-10" fill="none">
        {renderCropGlyph(cropId, accentColor)}
      </svg>
    </div>
  );
}

function renderCropGlyph(cropId, accentColor) {
  switch (cropId) {
    case 'tomato':
      return (
        <>
          <circle cx="32" cy="36" r="15" fill={accentColor} />
          <path d="M26 22C29 19 35 19 38 22" stroke="#253F2D" strokeWidth="3" strokeLinecap="round" />
          <path d="M32 15V22" stroke="#456B50" strokeWidth="3" strokeLinecap="round" />
          <circle cx="27" cy="32" r="3" fill="#FFFFFF" fillOpacity="0.35" />
        </>
      );
    case 'potato':
      return (
        <>
          <ellipse cx="32" cy="36" rx="17" ry="12" transform="rotate(-12 32 36)" fill={accentColor} />
          <circle cx="25" cy="33" r="1.8" fill="#6E471B" />
          <circle cx="36" cy="39" r="1.8" fill="#6E471B" />
          <circle cx="39" cy="31" r="1.5" fill="#6E471B" />
        </>
      );
    case 'rice':
      return (
        <>
          <path d="M24 50C24 34 30 22 40 14" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="36" cy="20" rx="3" ry="5" transform="rotate(25 36 20)" fill="#E8C66A" />
          <ellipse cx="32" cy="27" rx="3" ry="5" transform="rotate(20 32 27)" fill="#E8C66A" />
          <ellipse cx="29" cy="34" rx="3" ry="5" transform="rotate(15 29 34)" fill="#E8C66A" />
        </>
      );
    case 'wheat':
      return (
        <>
          <path d="M32 52V16" stroke="#9B701D" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="27" cy="24" rx="3" ry="5" transform="rotate(-25 27 24)" fill={accentColor} />
          <ellipse cx="37" cy="24" rx="3" ry="5" transform="rotate(25 37 24)" fill={accentColor} />
          <ellipse cx="27" cy="33" rx="3" ry="5" transform="rotate(-25 27 33)" fill={accentColor} />
          <ellipse cx="37" cy="33" rx="3" ry="5" transform="rotate(25 37 33)" fill={accentColor} />
        </>
      );
    case 'maize':
      return (
        <>
          <ellipse cx="32" cy="33" rx="9" ry="15" fill={accentColor} />
          <path d="M22 30C20 40 24 48 32 50C40 48 44 40 42 30" stroke="#456B50" strokeWidth="3.5" strokeLinecap="round" />
        </>
      );
    case 'grape':
      return (
        <>
          <path d="M32 14V22" stroke="#456B50" strokeWidth="3" strokeLinecap="round" />
          <circle cx="27" cy="28" r="5" fill={accentColor} />
          <circle cx="37" cy="28" r="5" fill={accentColor} />
          <circle cx="24" cy="36" r="5" fill={accentColor} />
          <circle cx="32" cy="36" r="5" fill={accentColor} />
          <circle cx="40" cy="36" r="5" fill={accentColor} />
          <circle cx="32" cy="44" r="5" fill={accentColor} />
        </>
      );
    case 'cotton':
      return (
        <>
          <path d="M32 42V52" stroke="#253F2D" strokeWidth="3" strokeLinecap="round" />
          <circle cx="26" cy="32" r="8" fill="#FFFFFF" stroke={accentColor} strokeWidth="2.5" />
          <circle cx="38" cy="32" r="8" fill="#FFFFFF" stroke={accentColor} strokeWidth="2.5" />
          <circle cx="32" cy="24" r="8" fill="#FFFFFF" stroke={accentColor} strokeWidth="2.5" />
        </>
      );
    default:
      return (
        <>
          <path d="M32 15C32 18 32 21 32 22" stroke="#253F2D" strokeWidth="3" strokeLinecap="round" />
          <rect x="20" y="22" width="24" height="26" rx="10" fill={accentColor} />
          <path d="M27 28V40" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
        </>
      );
  }
}
