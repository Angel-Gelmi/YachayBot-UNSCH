import React from 'react';

interface UNSCHLogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const UNSCHLogo: React.FC<UNSCHLogoProps> = ({ className = '', showText = true, size = 'md' }) => {
  const sizeMap = {
    sm: { icon: 'w-8 h-8', title: 'text-sm font-bold', sub: 'text-[10px]' },
    md: { icon: 'w-10 h-10', title: 'text-base font-bold', sub: 'text-xs' },
    lg: { icon: 'w-14 h-14', title: 'text-xl font-bold', sub: 'text-xs' },
  };

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`} id="unsch-brand-logo">
      {/* Institutional Crest Icon */}
      <div
        className={`${sizeMap[size].icon} shrink-0 rounded-xl bg-gradient-to-br from-amber-700 via-amber-800 to-amber-950 p-1.5 text-amber-100 shadow-sm border border-amber-600/40 flex items-center justify-center relative overflow-hidden`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:6px_6px] opacity-15" />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-full h-full text-amber-200 relative z-10"
        >
          {/* Heraldic shield outline with San Cristobal symbol */}
          <path d="M12 2L4 5v6.5C4 16.5 7.5 21 12 22c4.5-1 8-5.5 8-10.5V5l-8-3z" />
          <path d="M12 7v7" />
          <path d="M9 10h6" />
          <circle cx="12" cy="7" r="1.5" fill="currentColor" />
          {/* Book / Wisdom base */}
          <path d="M8 17.5c2-.5 4 .5 4 .5s2-1 4-.5" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-tight">
          <div className="flex items-center gap-1.5">
            <span className={`${sizeMap[size].title} tracking-tight text-stone-900 font-sans`}>
              Yachay<span className="text-amber-800">Bot</span>
            </span>
            <span className="text-[10px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300/60">
              UNSCH
            </span>
          </div>
          <span className={`${sizeMap[size].sub} text-stone-500 font-medium tracking-tight truncate`}>
            Consultas con fuentes oficiales
          </span>
        </div>
      )}
    </div>
  );
};
