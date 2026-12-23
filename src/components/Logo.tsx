import React from 'react';

interface LogoProps {
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="10"
          fill="url(#fw_bg)"
          stroke="rgba(56,189,248,0.45)"
          strokeWidth="1.2"
        />
        <path
          d="M10.5 23.5L15.5 17.5L19.5 20.5L25.5 12.5"
          stroke="url(#fw_line)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21.5 12.5H25.5V16.5"
          stroke="#34D399"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="10.5" cy="23.5" r="2.2" fill="#38BDF8" />
        <defs>
          <linearGradient id="fw_bg" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0E2A4A" />
            <stop offset="1" stopColor="#071426" />
          </linearGradient>
          <linearGradient id="fw_line" x1="10" y1="24" x2="26" y2="12" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" />
            <stop offset="0.55" stopColor="#2DD4BF" />
            <stop offset="1" stopColor="#34D399" />
          </linearGradient>
        </defs>
      </svg>
      {!compact && (
        <div className="min-w-0">
          <span className="block text-[15px] font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap truncate">
            FinWise <span className="text-[#38BDF8]">AI</span>
          </span>
        </div>
      )}
    </div>
  );
};
