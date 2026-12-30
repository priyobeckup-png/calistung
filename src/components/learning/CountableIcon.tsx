import React from 'react';

export type CountableKind =
  | 'apel'
  | 'awan'
  | 'balon'
  | 'bebek'
  | 'bintang'
  | 'bola'
  | 'buku'
  | 'bunga'
  | 'cabai'
  | 'daun'
  | 'elang'
  | 'foto'
  | 'gelas'
  | 'hati'
  | 'ikan'
  | 'jamur'
  | 'jeruk'
  | 'katak'
  | 'kelinci'
  | 'kepiting'
  | 'kucing'
  | 'kue'
  | 'lampu'
  | 'mata'
  | 'meja'
  | 'mobil'
  | 'nanas'
  | 'obat'
  | 'payung'
  | 'pensil'
  | 'pisang'
  | 'pohon'
  | 'roti'
  | 'rumah'
  | 'sapi'
  | 'sepeda'
  | 'topi'
  | 'ular'
  | 'vas'
  | 'wortel'
  | 'yoyo'
  | 'zebra';

interface CountableIconProps {
  kind: CountableKind;
  size?: number;
  className?: string;
}

/**
 * Storybook flat-tactile SVG icons for countable objects and vocabulary cards.
 * Replaces flat OS emojis so illustrations look unified across every device.
 */
export const CountableIcon: React.FC<CountableIconProps> = ({ kind, size = 44, className = '' }) => {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: `shrink-0 select-none ${className}`,
    'aria-hidden': true as const,
  };

  switch (kind) {
    case 'apel':
      return (
        <svg {...props}>
          <path d="M32 14C34 7 42 5 46 8C44 14 37 16 32 14Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 16V8" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M32 18C22 12 10 21 12 36C14 49 23 58 32 54C41 58 50 49 52 36C54 21 42 12 32 18Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M21 26C19 30 19 36 22 40" stroke="#FCA5A5" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'awan':
      return (
        <svg {...props}>
          <path
            d="M18 46H47C53 46 57 41.5 57 36C57 30.8 53 26.8 48 26.2C46.5 18 39.5 12 31 12C22.5 12 15.5 18.2 14.3 26.4C9.5 27.6 6 31.8 6 37C6 42.2 10.5 46 18 46Z"
            fill="#E0F2FE"
            stroke="#0284C7"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="25" cy="33" r="2.2" fill="#0F172A" />
          <circle cx="39" cy="33" r="2.2" fill="#0F172A" />
          <path d="M28 39C30 41.5 34 41.5 36 39" stroke="#0369A1" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'jeruk':
      return (
        <svg {...props}>
          <circle cx="32" cy="35" r="20" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" />
          <path d="M32 15C34 9 43 7 47 11C44 16 38 18 32 15Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="24" cy="27" r="4" fill="#FED7AA" />
          <circle cx="39" cy="40" r="2" fill="#EA580C" />
          <circle cx="43" cy="33" r="1.8" fill="#EA580C" />
          <circle cx="26" cy="43" r="1.8" fill="#EA580C" />
        </svg>
      );
    case 'wortel':
      return (
        <svg {...props}>
          <path d="M40 18C42 10 50 8 53 12C48 16 45 19 40 18Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2.2" />
          <path d="M41 20C48 16 56 20 55 25C49 26 44 24 41 20Z" fill="#22C55E" stroke="#15803D" strokeWidth="2.2" />
          <path d="M34 19C39 14 45 16 48 22C50 28 38 40 20 51C14 54 11 51 14 45C25 27 30 22 34 19Z" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 28L38 33M25 36L31 40" stroke="#EA580C" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'ikan':
      return (
        <svg {...props}>
          <path d="M44 32L57 20V44L44 32Z" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="29" cy="32" rx="19" ry="13" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="2.5" />
          <path d="M24 20C27 13 35 12 37 19" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="2.2" />
          <path d="M29 21C25 29 25 35 29 43" stroke="#1D4ED8" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="19" cy="29" r="3.5" fill="#FFFFFF" />
          <circle cx="18" cy="29" r="2" fill="#1E293B" />
          <path d="M11 35C14 37 16 37 18 35" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'bintang':
      return (
        <svg {...props}>
          <path
            d="M32 8L39.2 22.6L55.3 25L43.6 36.3L46.4 52.3L32 44.7L17.6 52.3L20.4 36.3L8.7 25L24.8 22.6L32 8Z"
            fill="#FACC15"
            stroke="#B45309"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="27" cy="30" r="2.2" fill="#78350F" />
          <circle cx="37" cy="30" r="2.2" fill="#78350F" />
          <path d="M28 36C30 39 34 39 36 36" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'jamur':
      return (
        <svg {...props}>
          <rect x="24" y="32" width="16" height="22" rx="7" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
          <path d="M10 34C10 18 20 10 32 10C44 10 54 18 54 34C54 37 51 39 48 39H16C13 39 10 37 10 34Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <circle cx="22" cy="24" r="4" fill="#FFFDF7" />
          <circle cx="36" cy="19" r="3.5" fill="#FFFDF7" />
          <circle cx="43" cy="29" r="3.2" fill="#FFFDF7" />
        </svg>
      );
    case 'bunga':
      return (
        <svg {...props}>
          <line x1="32" y1="36" x2="32" y2="57" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 49C25 49 21 44 21 41C27 40 31 44 32 49Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
          <circle cx="32" cy="16" r="9" fill="#F472B6" stroke="#BE185D" strokeWidth="2.2" />
          <circle cx="44" cy="26" r="9" fill="#F472B6" stroke="#BE185D" strokeWidth="2.2" />
          <circle cx="39" cy="39" r="9" fill="#F472B6" stroke="#BE185D" strokeWidth="2.2" />
          <circle cx="25" cy="39" r="9" fill="#F472B6" stroke="#BE185D" strokeWidth="2.2" />
          <circle cx="20" cy="26" r="9" fill="#F472B6" stroke="#BE185D" strokeWidth="2.2" />
          <circle cx="32" cy="28" r="8" fill="#FACC15" stroke="#B45309" strokeWidth="2.2" />
        </svg>
      );
    case 'kepiting':
      return (
        <svg {...props}>
          <path d="M16 26C10 19 10 11 16 10C18 14 21 15 23 13C24 19 21 24 16 26Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M48 26C54 19 54 11 48 10C46 14 43 15 41 13C40 19 43 24 48 26Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M14 42L8 48M16 46L12 53M50 42L56 48M48 46L52 53" stroke="#991B1B" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="32" cy="37" rx="18" ry="13" fill="#F87171" stroke="#991B1B" strokeWidth="2.5" />
          <line x1="25" y1="26" x2="24" y2="19" stroke="#991B1B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="39" y1="26" x2="40" y2="19" stroke="#991B1B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="24" cy="18" r="4" fill="#FFFFFF" stroke="#991B1B" strokeWidth="1.8" />
          <circle cx="40" cy="18" r="4" fill="#FFFFFF" stroke="#991B1B" strokeWidth="1.8" />
          <circle cx="24" cy="18" r="1.8" fill="#1E293B" />
          <circle cx="40" cy="18" r="1.8" fill="#1E293B" />
          <path d="M26 40C29 44 35 44 38 40" stroke="#7F1D1D" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'bebek':
      return (
        <svg {...props}>
          <path d="M12 36C12 46 21 53 33 53C46 53 54 45 53 35C52 31 48 31 44 33C40 35 28 36 22 33C17 31 12 31 12 36Z" fill="#FDE047" stroke="#A16207" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="24" cy="24" r="12" fill="#FDE047" stroke="#A16207" strokeWidth="2.5" />
          <path d="M13 24L5 27L13 30Z" fill="#FB923C" stroke="#C2410C" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="21" cy="22" r="2.5" fill="#1E293B" />
          <path d="M28 40C33 45 41 44 45 39" stroke="#CA8A04" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'balon':
      return (
        <svg {...props}>
          <path d="M32 42C30 48 35 51 32 58" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" />
          <polygon points="28,43 36,43 32,39" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="1.8" />
          <ellipse cx="32" cy="24" rx="16" ry="18" fill="#A78BFA" stroke="#5B21B6" strokeWidth="2.5" />
          <ellipse cx="25" cy="18" rx="4" ry="7" transform="rotate(-20 25 18)" fill="#EDE9FE" />
        </svg>
      );
    case 'roti':
      return (
        <svg {...props}>
          <path d="M14 28C10 20 18 12 32 12C46 12 54 20 50 28V48C50 51 47 53 44 53H20C17 53 14 51 14 48V28Z" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M14 28C10 20 18 12 32 12C46 12 54 20 50 28" stroke="#D97706" strokeWidth="5" strokeLinecap="round" fill="none" />
          <circle cx="25" cy="36" r="2" fill="#D97706" />
          <circle cx="38" cy="32" r="1.8" fill="#D97706" />
          <circle cx="34" cy="44" r="2.2" fill="#D97706" />
        </svg>
      );
    case 'kue':
      return (
        <svg {...props}>
          <circle cx="32" cy="32" r="22" fill="#D97706" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="24" cy="24" r="3.5" fill="#451A03" />
          <circle cx="40" cy="26" r="3" fill="#451A03" />
          <circle cx="30" cy="39" r="3.2" fill="#451A03" />
          <circle cx="41" cy="41" r="2.5" fill="#451A03" />
          <circle cx="21" cy="39" r="2.2" fill="#451A03" />
        </svg>
      );
    case 'bola':
      return (
        <svg {...props}>
          <circle cx="32" cy="32" r="22" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <path d="M32 10C43 10 52 17 54 27L32 32V10Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 10C21 10 12 17 10 27L32 32V10Z" fill="#FACC15" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 54C21 54 12 47 10 37L32 32V54Z" fill="#3B82F6" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 54C43 54 52 47 54 37L32 32V54Z" fill="#22C55E" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
        </svg>
      );
    case 'buku':
      return (
        <svg {...props}>
          <rect x="14" y="10" width="36" height="44" rx="5" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="2.5" />
          <rect x="14" y="10" width="9" height="44" rx="3" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="28" y="18" width="16" height="10" rx="2" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
          <line x1="28" y1="36" x2="44" y2="36" stroke="#EFF6FF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="28" y1="42" x2="40" y2="42" stroke="#EFF6FF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'topi':
      return (
        <svg {...props}>
          <path d="M18 36C18 22 24 14 32 14C40 14 46 22 46 36H18Z" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" />
          <rect x="10" y="36" width="44" height="9" rx="4.5" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" />
          <rect x="19" y="30" width="26" height="6" fill="#EF4444" />
        </svg>
      );
    case 'sapi':
      return (
        <svg {...props}>
          <ellipse cx="14" cy="24" rx="7" ry="4" transform="rotate(-25 14 24)" fill="#F8FAFC" stroke="#334155" strokeWidth="2.2" />
          <ellipse cx="50" cy="24" rx="7" ry="4" transform="rotate(25 50 24)" fill="#F8FAFC" stroke="#334155" strokeWidth="2.2" />
          <rect x="17" y="15" width="30" height="34" rx="13" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
          <ellipse cx="26" cy="22" rx="6" ry="5" fill="#334155" />
          <circle cx="25" cy="30" r="2.5" fill="#1E293B" />
          <circle cx="39" cy="30" r="2.5" fill="#1E293B" />
          <ellipse cx="32" cy="43" rx="12" ry="8" fill="#FBCFE8" stroke="#BE185D" strokeWidth="2" />
          <circle cx="27" cy="43" r="1.8" fill="#9D174D" />
          <circle cx="37" cy="43" r="1.8" fill="#9D174D" />
        </svg>
      );
    case 'mata':
      return (
        <svg {...props}>
          <path d="M6 32C13 18 23 14 32 14C41 14 51 18 58 32C51 46 41 50 32 50C23 50 13 46 6 32Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="11" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="2" />
          <circle cx="32" cy="32" r="5.5" fill="#1E293B" />
          <circle cx="35.5" cy="28.5" r="3" fill="#FFFFFF" />
        </svg>
      );
    case 'daun':
      return (
        <svg {...props}>
          <path d="M14 50C14 26 28 12 52 12C52 36 38 50 14 50Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M12 52L44 20" stroke="#15803D" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M26 38V27M35 29H46" stroke="#166534" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'pisang':
      return (
        <svg {...props}>
          <path d="M16 44C32 48 48 34 46 14C46 10 42 9 40 13C40 28 28 38 15 38C11 38 11 43 16 44Z" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M40 13L42 8" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'ular':
      return (
        <svg {...props}>
          <path
            d="M14 48C14 39 24 38 33 38C44 38 48 30 44 24C40 19 28 20 20 18"
            stroke="#22C55E"
            strokeWidth="11"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M14 48C14 39 24 38 33 38C44 38 48 30 44 24C40 19 28 20 20 18"
            stroke="#15803D"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
            opacity="0.35"
          />
          <circle cx="19" cy="18" r="9.5" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
          <path d="M10 20L4 19M10 20L6 24" stroke="#EF4444" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="17" cy="15.5" r="2.2" fill="#1E293B" />
          <circle cx="22.5" cy="15.5" r="2.2" fill="#1E293B" />
          <circle cx="43" cy="27" r="2.2" fill="#FDE047" />
          <circle cx="32" cy="38" r="2.2" fill="#FDE047" />
        </svg>
      );
    case 'elang':
      return (
        <svg {...props}>
          <path d="M7 22C16 18 24 22 28 31C20 35 12 31 7 22Z" fill="#92400E" stroke="#451A03" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M57 22C48 18 40 22 36 31C44 35 52 31 57 22Z" fill="#92400E" stroke="#451A03" strokeWidth="2.4" strokeLinejoin="round" />
          <ellipse cx="32" cy="38" rx="13" ry="15" fill="#78350F" stroke="#451A03" strokeWidth="2.4" />
          <circle cx="32" cy="21" r="10.5" fill="#FFFDF7" stroke="#451A03" strokeWidth="2.4" />
          <path d="M29 24L32 30L35 24Z" fill="#FACC15" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="28" cy="19.5" r="2" fill="#1E293B" />
          <circle cx="36" cy="19.5" r="2" fill="#1E293B" />
          <path d="M26 53L23 57M38 53L41 57" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'obat':
      return (
        <svg {...props}>
          <path d="M23 18V13C23 10.8 24.8 9 27 9H37C39.2 9 41 10.8 41 13V18" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="10" y="18" width="44" height="36" rx="8" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2.8" />
          <rect x="28" y="25" width="8" height="22" rx="2.5" fill="#EF4444" />
          <rect x="21" y="32" width="22" height="8" rx="2.5" fill="#EF4444" />
        </svg>
      );
    case 'cabai':
      return (
        <svg {...props}>
          <path d="M38 14C42 8 49 9 50 14" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M31 15C38 12 45 14 45 20C39 20 34 19 31 15Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <path
            d="M36 18C44 24 44 41 25 51C16 56 10 53 14 47C23 39 26 28 29 21C31 17 34 16 36 18Z"
            fill="#EF4444"
            stroke="#991B1B"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M35 26C35 33 32 38 25 43" stroke="#FCA5A5" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'foto':
      return (
        <svg {...props}>
          <rect x="18" y="13" width="16" height="8" rx="3" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="2.4" />
          <rect x="8" y="20" width="48" height="32" rx="8" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2.6" />
          <circle cx="32" cy="36" r="11" fill="#EFF6FF" stroke="#1E3A8A" strokeWidth="2.6" />
          <circle cx="32" cy="36" r="6" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
          <circle cx="29.5" cy="33.5" r="2" fill="#FFFFFF" />
          <circle cx="46" cy="27" r="2.8" fill="#FACC15" />
        </svg>
      );
    case 'gelas':
      return (
        <svg {...props}>
          <path d="M16 14H48L43 53C42.6 55.2 40.7 56.5 38.5 56.5H25.5C23.3 56.5 21.4 55.2 21 53L16 14Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M18.5 28H45.5L42.5 51.5C42.2 53.5 40.5 54.5 38.5 54.5H25.5C23.5 54.5 21.8 53.5 21.5 51.5L18.5 28Z" fill="#38BDF8" opacity="0.85" />
          <path d="M23 20L25 46" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        </svg>
      );
    case 'hati':
      return (
        <svg {...props}>
          <path
            d="M32 54C32 54 10 40 10 23C10 15.5 16 10 23 10C27.5 10 30.8 12.6 32 15.5C33.2 12.6 36.5 10 41 10C48 10 54 15.5 54 23C54 40 32 54 32 54Z"
            fill="#F43F5E"
            stroke="#9F1239"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M18 22C18 18.5 21 16 24 16" stroke="#FECDD3" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'katak':
      return (
        <svg {...props}>
          <circle cx="20" cy="18" r="8" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="44" cy="18" r="8" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" />
          <ellipse cx="32" cy="36" rx="22" ry="16" fill="#4ADE80" stroke="#15803D" strokeWidth="2.6" />
          <ellipse cx="32" cy="42" rx="14" ry="8" fill="#DCFCE7" />
          <circle cx="20" cy="17" r="3.8" fill="#FFFFFF" />
          <circle cx="44" cy="17" r="3.8" fill="#FFFFFF" />
          <circle cx="20" cy="17" r="2" fill="#1E293B" />
          <circle cx="44" cy="17" r="2" fill="#1E293B" />
          <path d="M21 34C26 40 38 40 43 34" stroke="#166534" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="17" cy="33" r="3" fill="#F9A8D4" opacity="0.8" />
          <circle cx="47" cy="33" r="3" fill="#F9A8D4" opacity="0.8" />
        </svg>
      );
    case 'kelinci':
      return (
        <svg {...props}>
          <ellipse cx="22" cy="18" rx="6" ry="13" transform="rotate(-10 22 18)" fill="#FFFFFF" stroke="#475569" strokeWidth="2.4" />
          <ellipse cx="42" cy="18" rx="6" ry="13" transform="rotate(10 42 18)" fill="#FFFFFF" stroke="#475569" strokeWidth="2.4" />
          <ellipse cx="22" cy="19" rx="3" ry="8" transform="rotate(-10 22 19)" fill="#FBCFE8" />
          <ellipse cx="42" cy="19" rx="3" ry="8" transform="rotate(10 42 19)" fill="#FBCFE8" />
          <ellipse cx="32" cy="40" rx="19" ry="15" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" />
          <circle cx="24" cy="36" r="2.6" fill="#1E293B" />
          <circle cx="40" cy="36" r="2.6" fill="#1E293B" />
          <circle cx="32" cy="42" r="2.6" fill="#F472B6" />
          <path d="M27 46C29.5 48 31 46 32 45C33 46 34.5 48 37 46" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'kucing':
      return (
        <svg {...props}>
          <polygon points="12,26 16,10 29,21" fill="#FB923C" stroke="#C2410C" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="52,26 48,10 35,21" fill="#FB923C" stroke="#C2410C" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="16,23 18.5,14.5 25,20.5" fill="#FDE68A" />
          <polygon points="48,23 45.5,14.5 39,20.5" fill="#FDE68A" />
          <ellipse cx="32" cy="38" rx="21" ry="17" fill="#FDBA74" stroke="#C2410C" strokeWidth="2.6" />
          <circle cx="24" cy="35" r="2.8" fill="#1E293B" />
          <circle cx="40" cy="35" r="2.8" fill="#1E293B" />
          <polygon points="29,40 35,40 32,44" fill="#F43F5E" />
          <path d="M8 38H18M8 44H18M46 38H56M46 44H56" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'lampu':
      return (
        <svg {...props}>
          <path d="M32 6V10M11 26H15M49 26H53M16 12L19 15M48 12L45 15" stroke="#EAB308" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M32 14C22.6 14 16 20.6 16 29C16 35 19.6 39.4 23 43V47H41V43C44.4 39.4 48 35 48 29C48 20.6 41.4 14 32 14Z"
            fill="#FEF08A"
            stroke="#CA8A04"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <rect x="23" y="47" width="18" height="9" rx="3.5" fill="#CBD5E1" stroke="#475569" strokeWidth="2.2" />
          <path d="M27 31C27 28 30 26 32 29C34 26 37 28 37 31" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'meja':
      return (
        <svg {...props}>
          <rect x="13" y="29" width="6" height="25" rx="2.5" fill="#B45309" stroke="#78350F" strokeWidth="2.2" />
          <rect x="45" y="29" width="6" height="25" rx="2.5" fill="#B45309" stroke="#78350F" strokeWidth="2.2" />
          <rect x="7" y="19" width="50" height="11" rx="4" fill="#F59E0B" stroke="#78350F" strokeWidth="2.6" />
          <line x1="14" y1="24" x2="48" y2="24" stroke="#FEF3C7" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'mobil':
      return (
        <svg {...props}>
          <path d="M16 32L21 19C22 16.5 24.5 15 27 15H39C42 15 44.5 16.5 46 19L50 32H16Z" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="7" y="29" width="50" height="16" rx="6" fill="#EF4444" stroke="#991B1B" strokeWidth="2.6" />
          <circle cx="19" cy="46" r="7.5" fill="#334155" stroke="#0F172A" strokeWidth="2.2" />
          <circle cx="45" cy="46" r="7.5" fill="#334155" stroke="#0F172A" strokeWidth="2.2" />
          <circle cx="19" cy="46" r="3" fill="#E2E8F0" />
          <circle cx="45" cy="46" r="3" fill="#E2E8F0" />
          <circle cx="52" cy="36" r="2.5" fill="#FDE047" />
        </svg>
      );
    case 'nanas':
      return (
        <svg {...props}>
          <path d="M32 22L24 7L32 13L40 7L32 22Z" fill="#22C55E" stroke="#15803D" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M27 22L18 14L28 19M37 22L46 14L36 19" fill="#4ADE80" stroke="#15803D" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="32" cy="39" rx="15" ry="18" fill="#FACC15" stroke="#B45309" strokeWidth="2.6" />
          <path d="M22 30L42 48M42 30L22 48M18 39L32 54L46 39" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'payung':
      return (
        <svg {...props}>
          <path d="M32 10V48C32 52.5 28.5 55 24.5 55C21.5 55 19.5 53 19.5 50.5" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M8 34C8 19 18.8 11 32 11C45.2 11 56 19 56 34C50 30 44 30 40 34C36 30 28 30 24 34C20 30 14 30 8 34Z" fill="#F472B6" stroke="#BE185D" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M32 11C26 17 24 25 24 34M32 11C38 17 40 25 40 34" stroke="#BE185D" strokeWidth="2.2" />
        </svg>
      );
    case 'pensil':
      return (
        <svg {...props}>
          <g transform="rotate(-38 32 32)">
            <rect x="24" y="10" width="16" height="36" rx="2" fill="#FACC15" stroke="#A16207" strokeWidth="2.5" />
            <rect x="24" y="8" width="16" height="8" rx="3" fill="#F472B6" stroke="#BE185D" strokeWidth="2.2" />
            <rect x="24" y="15" width="16" height="5" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
            <polygon points="24,46 40,46 32,59" fill="#FDE68A" stroke="#A16207" strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="29,54 35,54 32,59" fill="#1E293B" />
          </g>
        </svg>
      );
    case 'pohon':
      return (
        <svg {...props}>
          <rect x="26" y="36" width="12" height="20" rx="3" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
          <circle cx="22" cy="30" r="12" fill="#22C55E" stroke="#15803D" strokeWidth="2.4" />
          <circle cx="42" cy="30" r="12" fill="#22C55E" stroke="#15803D" strokeWidth="2.4" />
          <circle cx="32" cy="20" r="14" fill="#4ADE80" stroke="#15803D" strokeWidth="2.4" />
          <circle cx="26" cy="26" r="2.8" fill="#EF4444" />
          <circle cx="39" cy="22" r="2.8" fill="#EF4444" />
        </svg>
      );
    case 'rumah':
      return (
        <svg {...props}>
          <rect x="13" y="29" width="38" height="26" rx="3" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.6" />
          <polygon points="6,31 32,10 58,31" fill="#EF4444" stroke="#991B1B" strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="26" y="39" width="12" height="16" rx="3" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="2.2" />
          <rect x="17" y="35" width="7" height="7" rx="1.5" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="1.8" />
          <rect x="40" y="35" width="7" height="7" rx="1.5" fill="#93C5FD" stroke="#1D4ED8" strokeWidth="1.8" />
        </svg>
      );
    case 'sepeda':
      return (
        <svg {...props}>
          <circle cx="16" cy="43" r="10.5" fill="#E0F2FE" stroke="#1E3A8A" strokeWidth="3" />
          <circle cx="48" cy="43" r="10.5" fill="#E0F2FE" stroke="#1E3A8A" strokeWidth="3" />
          <path d="M16 43L29 29H43L48 43M29 29L32 43H16M43 29L40 20H47" stroke="#2563EB" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M23 25H31" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'vas':
      return (
        <svg {...props}>
          <line x1="32" y1="24" x2="32" y2="12" stroke="#15803D" strokeWidth="3" />
          <circle cx="32" cy="11" r="6" fill="#F472B6" stroke="#BE185D" strokeWidth="2" />
          <circle cx="24" cy="17" r="4.5" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <circle cx="40" cy="17" r="4.5" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
          <path d="M23 25H41L38 32C44 37 44 48 39 55H25C20 48 20 37 26 32L23 25Z" fill="#C4B5FD" stroke="#6D28D9" strokeWidth="2.6" strokeLinejoin="round" />
        </svg>
      );
    case 'yoyo':
      return (
        <svg {...props}>
          <path d="M32 6C30 13 35 16 32 21" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="38" r="17" fill="#14B8A6" stroke="#0F766E" strokeWidth="2.6" />
          <circle cx="32" cy="38" r="10.5" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
          <circle cx="32" cy="38" r="4.5" fill="#EC4899" stroke="#9D174D" strokeWidth="1.8" />
        </svg>
      );
    case 'zebra':
      return (
        <svg {...props}>
          <ellipse cx="18" cy="17" rx="5.5" ry="9" transform="rotate(-22 18 17)" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.4" />
          <ellipse cx="46" cy="17" rx="5.5" ry="9" transform="rotate(22 46 17)" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.4" />
          <rect x="17" y="18" width="30" height="35" rx="14" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.6" />
          <path d="M18 28L27 30M46 28L37 30M18 36L26 38M46 36L38 38M32 18V27" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="25" cy="34" r="2.2" fill="#0F172A" />
          <circle cx="39" cy="34" r="2.2" fill="#0F172A" />
          <ellipse cx="32" cy="46" rx="11" ry="6.5" fill="#334155" />
          <circle cx="28" cy="46" r="1.8" fill="#E2E8F0" />
          <circle cx="36" cy="46" r="1.8" fill="#E2E8F0" />
        </svg>
      );
  }
};
