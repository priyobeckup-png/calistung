import React, { useState } from 'react';

interface BirdPalette {
  body: string;
  wing: string;
  stroke: string;
  shadow: string;
}

const BIRD_PALETTES: BirdPalette[] = [
  { body: '#F87171', wing: '#EF4444', stroke: '#991B1B', shadow: '#DC2626' },
  { body: '#F472B6', wing: '#EC4899', stroke: '#9D174D', shadow: '#DB2777' },
  { body: '#60A5FA', wing: '#3B82F6', stroke: '#1E40AF', shadow: '#2563EB' },
  { body: '#4ADE80', wing: '#22C55E', stroke: '#166534', shadow: '#16A34A' },
  { body: '#FB923C', wing: '#F97316', stroke: '#9A3412', shadow: '#EA580C' },
  { body: '#FACC15', wing: '#EAB308', stroke: '#854D0E', shadow: '#CA8A04' },
  { body: '#A78BFA', wing: '#8B5CF6', stroke: '#5B21B6', shadow: '#7C3AED' },
];

interface BirdLetterCardProps {
  letter: string;
  index: number;
  selected?: boolean;
  showLowercase?: boolean;
  onClick: () => void;
}

/**
 * Cute colorful bird flashcard with a letter printed on its belly.
 * Inspired by "Match the Letters" classroom activity cards.
 */
export const BirdLetterCard: React.FC<BirdLetterCardProps> = ({
  letter,
  index,
  selected = false,
  showLowercase = false,
  onClick,
}) => {
  const [pop, setPop] = useState(false);
  const p = BIRD_PALETTES[index % BIRD_PALETTES.length];
  const display = showLowercase ? `${letter}${letter.toLowerCase()}` : letter;

  const handleClick = () => {
    setPop(true);
    setTimeout(() => setPop(false), 320);
    onClick();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Huruf ${letter}`}
      aria-pressed={selected}
      className={`group relative flex flex-col items-center justify-center rounded-2xl p-1.5 sm:p-2 cursor-pointer transition-all duration-150 focus-visible:outline-3 ${
        selected
          ? 'bg-[#FEF9C3] border-2 border-[#CA8A04] border-b-[5px] -translate-y-1 shadow-md'
          : 'bg-white border-2 border-[#E2E8F0] border-b-[4px] hover:-translate-y-0.5 hover:border-[#93C5FD]'
      } ${pop ? 'pop-bounce' : ''}`}
    >
      <svg
        viewBox="0 0 88 86"
        className="w-12 h-12 sm:w-14 sm:h-14 select-none"
        aria-hidden="true"
      >
        {/* Feet */}
        <path d="M35 76L31 83M35 76V84M35 76L39 83" stroke="#EA580C" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M53 76L49 83M53 76V84M53 76L57 83" stroke="#EA580C" strokeWidth="3.2" strokeLinecap="round" />
        {/* Head tuft */}
        <path d="M40 16C38 8 42 5 44 12C46 5 51 7 49 16" fill={p.wing} stroke={p.stroke} strokeWidth="2" strokeLinejoin="round" />
        {/* Wings */}
        <ellipse cx="14" cy="48" rx="11" ry="7" transform="rotate(-28 14 48)" fill={p.wing} stroke={p.stroke} strokeWidth="2" />
        <ellipse cx="74" cy="48" rx="11" ry="7" transform="rotate(28 74 48)" fill={p.wing} stroke={p.stroke} strokeWidth="2" />
        {/* Body */}
        <ellipse cx="44" cy="47" rx="28" ry="30" fill={p.body} stroke={p.stroke} strokeWidth="2.4" />
        {/* Eyes */}
        <circle cx="34" cy="30" r="5" fill="#FFFFFF" stroke={p.stroke} strokeWidth="1.5" />
        <circle cx="54" cy="30" r="5" fill="#FFFFFF" stroke={p.stroke} strokeWidth="1.5" />
        <circle cx="34.5" cy="30.5" r="2.6" fill="#1E293B" />
        <circle cx="54.5" cy="30.5" r="2.6" fill="#1E293B" />
        <circle cx="35.5" cy="29.3" r="1" fill="#FFFFFF" />
        <circle cx="55.5" cy="29.3" r="1" fill="#FFFFFF" />
        {/* Beak */}
        <polygon points="40,34 48,34 44,41" fill="#FACC15" stroke="#B45309" strokeWidth="1.6" strokeLinejoin="round" />
        {/* Belly circle */}
        <circle cx="44" cy="56" r="16.5" fill="#FFFDF7" stroke={p.shadow} strokeWidth="1.8" />
        {/* Letter */}
        <text
          x="44"
          y="63"
          textAnchor="middle"
          fill="#1E293B"
          fontSize={showLowercase ? '16' : '22'}
          fontWeight="800"
          fontFamily="Quicksand, Nunito, sans-serif"
        >
          {display}
        </text>
      </svg>
    </button>
  );
};
