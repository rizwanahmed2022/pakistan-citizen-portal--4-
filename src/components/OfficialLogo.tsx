import React from 'react';

interface OfficialLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  showUrdu?: boolean;
  variant?: 'light' | 'dark' | 'green';
  className?: string;
}

export function OfficialLogo({
  size = 'md',
  showText = true,
  showUrdu = true,
  variant = 'dark',
  className = '',
}: OfficialLogoProps) {
  const sizeMap = {
    sm: { icon: 28, text: 'text-sm', subtext: 'text-[9px]', urdu: 'text-[10px]' },
    md: { icon: 38, text: 'text-base', subtext: 'text-[10px]', urdu: 'text-xs' },
    lg: { icon: 48, text: 'text-lg', subtext: 'text-xs', urdu: 'text-sm' },
    xl: { icon: 64, text: 'text-2xl', subtext: 'text-sm', urdu: 'text-base' },
  };

  const dim = sizeMap[size];

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Official Pakistan Emblem Badge (SVG) */}
      <div
        className="relative shrink-0 flex items-center justify-center rounded-full shadow-sm"
        style={{
          width: dim.icon,
          height: dim.icon,
          background: 'radial-gradient(circle at 30% 30%, #065f46 0%, #01411c 70%, #022c14 100%)',
          border: '1.5px solid #d4af37',
          boxShadow: '0 2px 8px rgba(1, 65, 28, 0.25)',
        }}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-[82%] h-[82%] overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer Laurel / Jasmine Floral Garland Wreath in Gold */}
          <circle cx="50" cy="50" r="46" stroke="#D4AF37" strokeWidth="2" strokeDasharray="3 3" opacity="0.6" />
          <path
            d="M20 70 C14 55 16 35 30 20 C32 28 36 34 38 42 C28 50 24 60 20 70 Z"
            fill="#D4AF37"
            opacity="0.35"
          />
          <path
            d="M80 70 C86 55 84 35 70 20 C68 28 64 34 62 42 C72 50 76 60 80 70 Z"
            fill="#D4AF37"
            opacity="0.35"
          />

          {/* Golden Star Base Crest Line */}
          <path
            d="M32 78 Q50 85 68 78 Q50 82 32 78 Z"
            fill="#D4AF37"
          />

          {/* Pakistan Official Crescent (White with Gold rim) */}
          <path
            d="M 58 22 A 28 28 0 1 0 58 78 A 22 22 0 1 1 58 22 Z"
            fill="#FFFFFF"
          />

          {/* Pakistan 5-pointed Star (Oriented facing top-right as per official flag) */}
          <polygon
            points="61,33 63.8,40 71.5,40.5 65.5,45.2 67.8,52.5 61.8,48 55.8,52.5 58,45.2 52,40.5 59.8,40"
            fill="#FFFFFF"
          />
          {/* Subtle Golden Star Center Spark */}
          <circle cx="61.5" cy="44.5" r="1.5" fill="#D4AF37" />
        </svg>

        {/* Small gold bottom ribbon accent */}
        <div
          className="absolute -bottom-1 px-1.5 py-[0.5px] rounded-full text-[6px] font-bold uppercase tracking-wider text-emerald-950 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 border border-amber-500/60 shadow-xs"
          style={{ transform: 'scale(0.85)' }}
        >
          PCP
        </div>
      </div>

      {/* Brand Text Details */}
      {showText && (
        <div className="flex flex-col text-left leading-tight">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-extrabold tracking-tight ${dim.text} ${
                variant === 'light'
                  ? 'text-white'
                  : variant === 'green'
                  ? 'text-emerald-900'
                  : 'text-slate-900'
              }`}
            >
              Pakistan Citizen Portal
            </span>
            {showUrdu && (
              <span
                className={`font-semibold font-serif tracking-normal text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-1.5 py-0.2 rounded text-[10px] hidden sm:inline-block`}
                style={{ direction: 'rtl' }}
              >
                عوامی پورٹل
              </span>
            )}
          </div>

          <div
            className={`${dim.subtext} font-medium flex items-center gap-1 ${
              variant === 'light' ? 'text-emerald-200/80' : 'text-emerald-800'
            }`}
          >
            <span className="font-semibold text-emerald-600">حکومتِ پاکستان</span>
            <span>•</span>
            <span className={variant === 'light' ? 'text-slate-300' : 'text-slate-500'}>
              Official Municipal Grievance Redressal
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
