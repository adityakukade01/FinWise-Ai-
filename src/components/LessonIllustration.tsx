import React from 'react';

interface LessonIllustrationProps {
  lessonId: string;
  compact?: boolean;
}

export const LessonIllustration: React.FC<LessonIllustrationProps> = ({
  lessonId,
  compact = false,
}) => {
  const heightClass = compact ? 'h-24' : 'h-36 sm:h-44';

  const renderGraphic = () => {
    switch (lessonId) {
      case 'compound-interest':
        return (
          <svg viewBox="0 0 280 120" className="w-full h-full" aria-hidden="true">
            <path
              d="M24 98 H256"
              stroke="rgba(148,163,184,0.28)"
              strokeWidth="1.5"
            />
            <path
              d="M28 96 Q110 92 162 66 T252 18"
              fill="none"
              stroke="#34D399"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M28 96 L252 68"
              fill="none"
              stroke="rgba(56,189,248,0.55)"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
            <circle cx="98" cy="88" r="4" fill="#38BDF8" />
            <circle cx="174" cy="59" r="5" fill="#2DD4BF" />
            <circle cx="252" cy="18" r="6" fill="#34D399" />
            <text x="195" y="42" fill="#A7F3D0" fontSize="11" fontWeight="600">
              Compound
            </text>
            <text x="195" y="84" fill="#94A3B8" fontSize="10">
              Simple
            </text>
          </svg>
        );

      case 'nifty-50':
      case 'sensex':
      case 'stock-market':
        return (
          <svg viewBox="0 0 280 120" className="w-full h-full" aria-hidden="true">
            {[42, 74, 106, 138, 170, 202, 234].map((x, idx) => {
              const heights = [30, 44, 38, 58, 52, 68, 82];
              const y = 100 - heights[idx];
              const color = idx === 2 || idx === 4 ? '#FB7185' : '#2DD4BF';
              return (
                <g key={x}>
                  <line
                    x1={x}
                    y1={y - 8}
                    x2={x}
                    y2={100}
                    stroke={color}
                    strokeWidth="1.5"
                    opacity="0.55"
                  />
                  <rect
                    x={x - 9}
                    y={y}
                    width="18"
                    height={Math.max(18, heights[idx] * 0.55)}
                    rx="4"
                    fill={color}
                    opacity="0.85"
                  />
                </g>
              );
            })}
            <path
              d="M32 76 L88 60 L138 52 L188 40 L246 22"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        );

      case 'sip':
        return (
          <svg viewBox="0 0 280 120" className="w-full h-full" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const h = 20 + i * 13;
              return (
                <rect
                  key={i}
                  x={34 + i * 37}
                  y={102 - h}
                  width="24"
                  height={h}
                  rx="6"
                  fill={i % 2 === 0 ? '#38BDF8' : '#2DD4BF'}
                  opacity={0.45 + i * 0.1}
                />
              );
            })}
            <text x="34" y="20" fill="#CBD5E1" fontSize="11" fontWeight="600">
              ₹500 every month → Rupee Cost Averaging
            </text>
          </svg>
        );

      case 'diversification':
      case 'mutual-funds':
      case 'index-funds':
        return (
          <svg viewBox="0 0 280 120" className="w-full h-full" aria-hidden="true">
            <circle cx="92" cy="62" r="36" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="14" />
            <circle
              cx="92"
              cy="62"
              r="36"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="14"
              strokeDasharray="85 145"
              strokeDashoffset="0"
            />
            <circle
              cx="92"
              cy="62"
              r="36"
              fill="none"
              stroke="#2DD4BF"
              strokeWidth="14"
              strokeDasharray="65 165"
              strokeDashoffset="-88"
            />
            <circle
              cx="92"
              cy="62"
              r="36"
              fill="none"
              stroke="#34D399"
              strokeWidth="14"
              strokeDasharray="52 178"
              strokeDashoffset="-156"
            />
            <rect x="156" y="34" width="90" height="12" rx="6" fill="#38BDF8" opacity="0.8" />
            <rect x="156" y="56" width="70" height="12" rx="6" fill="#2DD4BF" opacity="0.8" />
            <rect x="156" y="78" width="54" height="12" rx="6" fill="#34D399" opacity="0.8" />
          </svg>
        );

      case 'emergency-funds':
      case 'saving-vs-investing':
        return (
          <svg viewBox="0 0 280 120" className="w-full h-full" aria-hidden="true">
            <path
              d="M140 16 L186 34 V62 C186 86 164 102 140 110 C116 102 94 86 94 62 V34 L140 16Z"
              fill="rgba(45,212,191,0.14)"
              stroke="#2DD4BF"
              strokeWidth="2.5"
            />
            <path
              d="M124 62 L135 73 L158 48"
              fill="none"
              stroke="#34D399"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="52" cy="60" r="16" fill="rgba(56,189,248,0.18)" stroke="#38BDF8" strokeWidth="1.5" />
            <circle cx="228" cy="60" r="16" fill="rgba(52,211,153,0.18)" stroke="#34D399" strokeWidth="1.5" />
          </svg>
        );

      case 'inflation':
        return (
          <svg viewBox="0 0 280 120" className="w-full h-full" aria-hidden="true">
            <rect x="38" y="34" width="46" height="66" rx="8" fill="#34D399" opacity="0.85" />
            <rect x="116" y="48" width="46" height="52" rx="8" fill="#2DD4BF" opacity="0.75" />
            <rect x="194" y="66" width="46" height="34" rx="8" fill="#FBBF24" opacity="0.8" />
            <text x="48" y="25" fill="#A7F3D0" fontSize="11" fontWeight="600">₹100</text>
            <text x="118" y="39" fill="#99F6E4" fontSize="11" fontWeight="600">Year 5</text>
            <text x="193" y="57" fill="#FDE68A" fontSize="11" fontWeight="600">Year 10</text>
          </svg>
        );

      case 'risk-vs-return':
        return (
          <svg viewBox="0 0 280 120" className="w-full h-full" aria-hidden="true">
            <line x1="36" y1="98" x2="246" y2="98" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
            <line x1="36" y1="98" x2="36" y2="18" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
            <line x1="46" y1="88" x2="230" y2="26" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="4 4" />
            <circle cx="72" cy="80" r="9" fill="#34D399" />
            <circle cx="142" cy="56" r="11" fill="#2DD4BF" />
            <circle cx="214" cy="32" r="13" fill="#FBBF24" />
            <text x="58" y="112" fill="#94A3B8" fontSize="10">Low Risk</text>
            <text x="190" y="112" fill="#94A3B8" fontSize="10">High Risk</text>
          </svg>
        );

      default:
        return (
          <svg viewBox="0 0 280 120" className="w-full h-full" aria-hidden="true">
            <circle cx="140" cy="60" r="38" fill="rgba(56,189,248,0.14)" stroke="#38BDF8" strokeWidth="2" />
            <path
              d="M114 72 L134 52 L148 64 L168 42"
              fill="none"
              stroke="#34D399"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="62" cy="40" r="8" fill="rgba(45,212,191,0.35)" />
            <circle cx="218" cy="78" r="10" fill="rgba(52,211,153,0.3)" />
          </svg>
        );
    }
  };

  return (
    <div
      className={`w-full ${heightClass} rounded-xl bg-gradient-to-br from-[#0E2847]/80 via-[#081A30] to-[#0B2A3E]/70 border border-white/[0.08] p-3 flex items-center justify-center overflow-hidden`}
    >
      {renderGraphic()}
    </div>
  );
};
