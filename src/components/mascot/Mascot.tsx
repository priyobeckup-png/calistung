import React from 'react';

export type MascotMood = 'happy' | 'wave' | 'read' | 'write' | 'count' | 'celebrate' | 'think';
export type MascotSize = 'sm' | 'md' | 'lg' | 'xl';

interface MascotProps {
  mood?: MascotMood;
  size?: MascotSize;
  className?: string;
  label?: string;
}

const SIZE_CLASSES: Record<MascotSize, string> = {
  sm: 'w-10 h-10 lg:w-14 lg:h-14',
  md: 'w-14 h-14 sm:w-16 sm:h-16 lg:w-[88px] lg:h-[88px]',
  lg: 'w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32',
  xl: 'w-24 h-24 sm:w-28 sm:h-28 lg:w-[172px] lg:h-[172px]',
};

/**
 * Kiko — Maskot burung hantu cilik CALISTUNG.
 * Satu komponen reusable agar identitas visual konsisten di seluruh halaman.
 */
export const Mascot: React.FC<MascotProps> = ({
  mood = 'happy',
  size = 'md',
  className = '',
  label = 'Kiko si burung hantu, maskot CALISTUNG',
}) => {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={label}
      className={`shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Subtle ground shadow */}
      <ellipse cx="60" cy="108" rx="34" ry="7" fill="#334155" fillOpacity="0.08" />

      {/* Left wing */}
      <path
        d={
          mood === 'wave' || mood === 'celebrate'
            ? 'M28 60C16 48 14 34 22 30C30 26 36 42 36 58'
            : 'M28 60C18 66 18 82 26 88C34 90 38 76 37 64'
        }
        fill="#60A5FA"
        stroke="#3B82F6"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Right wing */}
      <path
        d={
          mood === 'celebrate'
            ? 'M92 60C104 48 106 34 98 30C90 26 84 42 84 58'
            : mood === 'write'
              ? 'M88 64C98 62 103 70 98 78C92 84 84 78 82 70'
              : 'M92 60C102 66 102 82 94 88C86 90 82 76 83 64'
        }
        fill="#60A5FA"
        stroke="#3B82F6"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Ear tufts */}
      <path d="M36 30L28 16L46 24Z" fill="#60A5FA" stroke="#3B82F6" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M84 30L92 16L74 24Z" fill="#60A5FA" stroke="#3B82F6" strokeWidth="2.5" strokeLinejoin="round" />

      {/* Body */}
      <rect x="26" y="22" width="68" height="80" rx="34" fill="#60A5FA" stroke="#3B82F6" strokeWidth="2.5" />

      {/* Belly */}
      <ellipse cx="60" cy="76" rx="23" ry="22" fill="#FFFDF7" />
      <path d="M51 74C53 77 56 77 58 74M62 74C64 77 67 77 69 74M56 83C58 86 62 86 64 83" stroke="#C4B5FD" strokeWidth="2" strokeLinecap="round" />

      {/* Face patch */}
      <circle cx="47" cy="48" r="14" fill="#FFFDF7" />
      <circle cx="73" cy="48" r="14" fill="#FFFDF7" />

      {/* Cheeks */}
      <ellipse cx="37" cy="57" rx="5" ry="3" fill="#FB923C" fillOpacity="0.35" />
      <ellipse cx="83" cy="57" rx="5" ry="3" fill="#FB923C" fillOpacity="0.35" />

      {/* Eyes by mood */}
      {mood === 'celebrate' || mood === 'happy' ? (
        mood === 'celebrate' ? (
          <>
            <path d="M41 48C43 43 51 43 53 48" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M67 48C69 43 77 43 79 48" stroke="#1E293B" strokeWidth="3.2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="48" cy="47" r="6" fill="#1E293B" />
            <circle cx="50" cy="45" r="2.2" fill="#FFFFFF" />
            <circle cx="72" cy="47" r="6" fill="#1E293B" />
            <circle cx="74" cy="45" r="2.2" fill="#FFFFFF" />
          </>
        )
      ) : (
        <>
          <circle cx="48" cy={mood === 'think' ? '45' : '47'} r="5.5" fill="#1E293B" />
          <circle cx="50" cy={mood === 'think' ? '43' : '45'} r="2" fill="#FFFFFF" />
          <circle cx="72" cy={mood === 'think' ? '45' : '47'} r="5.5" fill="#1E293B" />
          <circle cx="74" cy={mood === 'think' ? '43' : '45'} r="2" fill="#FFFFFF" />
        </>
      )}

      {/* Glasses for read mood */}
      {mood === 'read' && (
        <>
          <circle cx="47" cy="48" r="10.5" stroke="#334155" strokeWidth="2.5" fill="none" />
          <circle cx="73" cy="48" r="10.5" stroke="#334155" strokeWidth="2.5" fill="none" />
          <line x1="57.5" y1="48" x2="62.5" y2="48" stroke="#334155" strokeWidth="2.5" />
        </>
      )}

      {/* Beak */}
      <path d="M55 55L60 64L65 55C62 53 58 53 55 55Z" fill="#FACC15" stroke="#D97706" strokeWidth="1.8" strokeLinejoin="round" />

      {/* Feet */}
      <path d="M46 102L42 108M46 102L46 109M46 102L51 108" stroke="#FB923C" strokeWidth="4" strokeLinecap="round" />
      <path d="M74 102L69 108M74 102L74 109M74 102L78 108" stroke="#FB923C" strokeWidth="4" strokeLinecap="round" />

      {/* Activity props */}
      {mood === 'read' && (
        <g transform="translate(36, 72)">
          <rect x="0" y="0" width="24" height="22" rx="3" fill="#86EFAC" stroke="#15803D" strokeWidth="2" />
          <rect x="24" y="0" width="24" height="22" rx="3" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
          <line x1="24" y1="0" x2="24" y2="22" stroke="#334155" strokeWidth="2" />
        </g>
      )}
      {mood === 'write' && (
        <g transform="translate(88, 52) rotate(28)">
          <rect x="0" y="0" width="10" height="34" rx="3" fill="#FB923C" stroke="#C2410C" strokeWidth="2" />
          <polygon points="0,34 10,34 5,44" fill="#FDE68A" stroke="#C2410C" strokeWidth="1.5" />
          <circle cx="5" cy="43" r="1.5" fill="#334155" />
        </g>
      )}
      {mood === 'count' && (
        <g transform="translate(10, 62)">
          <circle cx="14" cy="14" r="11" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
          <text x="14" y="18.5" textAnchor="middle" fill="#334155" fontSize="13" fontWeight="800">
            3
          </text>
        </g>
      )}
      {mood === 'think' && (
        <g>
          <circle cx="96" cy="24" r="4" fill="#C4B5FD" />
          <circle cx="105" cy="15" r="7" fill="#C4B5FD" />
          <text x="105" y="19" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800">
            ?
          </text>
        </g>
      )}
    </svg>
  );
};
