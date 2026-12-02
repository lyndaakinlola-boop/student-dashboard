import React from 'react';

interface AcademicCrestLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const AcademicCrestLogo: React.FC<AcademicCrestLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showText = true,
}) => {
  const dim = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';
  const titleColor = variant === 'light' ? 'text-white' : 'text-[#0B1D3A]';
  const subColor = variant === 'light' ? 'text-[#C9A85C]' : 'text-[#174A8B]';

  return (
    <div className="inline-flex items-center gap-3">
      <svg
        viewBox="0 0 80 80"
        className={`${dim} shrink-0`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Outer Laurel Wreath */}
        <path
          d="M17 44C12 37 12 27 16 20M18 52C11 45 9 35 12 25M24 61C16 56 11 48 11 39M32 67C24 64 18 58 15 51"
          stroke="#C9A85C"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M63 44C68 37 68 27 64 20M62 52C69 45 71 35 68 25M56 61C64 56 69 48 69 39M48 67C56 64 62 58 65 51"
          stroke="#C9A85C"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Classic Academic Shield */}
        <path
          d="M22 18H58V40C58 53.5 47.5 62.8 40 66C32.5 62.8 22 53.5 22 40V18Z"
          fill="#0B1D3A"
          stroke="#C9A85C"
          strokeWidth="2.2"
        />
        {/* Inner Shield Quartering */}
        <path
          d="M26 22H54V39.5C54 50 45.8 57.5 40 60.4C34.2 57.5 26 50 26 39.5V22Z"
          fill="#174A8B"
          fillOpacity="0.45"
          stroke="#C9A85C"
          strokeOpacity="0.5"
          strokeWidth="1"
        />
        <line x1="40" y1="22" x2="40" y2="59" stroke="#C9A85C" strokeOpacity="0.35" strokeWidth="1" />
        <line x1="26" y1="40" x2="54" y2="40" stroke="#C9A85C" strokeOpacity="0.35" strokeWidth="1" />

        {/* Graduation Cap (Main Academic Symbol) */}
        <path
          d="M40 24L55 31L40 38L25 31L40 24Z"
          fill="#FFFFFF"
          stroke="#C9A85C"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M31.5 34.5V41.5C31.5 44 35.3 46 40 46C44.7 46 48.5 44 48.5 41.5V34.5"
          fill="#0B1D3A"
          stroke="#C9A85C"
          strokeWidth="1.4"
        />
        {/* Tassel */}
        <path d="M51 33V43" stroke="#C9A85C" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="51" cy="44.5" r="2" fill="#C9A85C" />

        {/* Open Book Base Accent */}
        <path
          d="M31 50.5C34 49 37.5 49.5 40 51.5C42.5 49.5 46 49 49 50.5V56.5C46 55.2 42.5 55.7 40 57.5C37.5 55.7 34 55.2 31 56.5V50.5Z"
          fill="#FFFFFF"
          fillOpacity="0.92"
        />
      </svg>

      {showText && (
        <div className="leading-tight">
          <div className={`font-serif text-lg sm:text-xl font-bold tracking-wide ${titleColor}`}>
            FREE JMI
          </div>
          <div className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] ${subColor}`}>
            CJMRC Student Portal
          </div>
        </div>
      )}
    </div>
  );
};
