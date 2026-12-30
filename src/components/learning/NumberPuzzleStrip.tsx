import React from 'react';
import { CountableIcon, type CountableKind } from './CountableIcon';

const NUMBER_COLORS = [
  '#EF4444', // 1
  '#0EA5E9', // 2
  '#22C55E', // 3
  '#9333EA', // 4
  '#06B6D4', // 5
  '#F97316', // 6
  '#EAB308', // 7
  '#78350F', // 8
  '#EC4899', // 9
  '#65A30D', // 10
  '#2563EB', // 11
  '#DC2626', // 12
];

interface NumberPuzzleStripProps {
  value: number;
  word: string;
  icon: CountableKind;
  selected?: boolean;
  compact?: boolean;
  onClick?: () => void;
}

/**
 * Interlocking warm 2-piece puzzle strip pairing countable illustrations with a chunky numeral.
 * Inspired by wooden 1–10 veggie/object number puzzles.
 */
export const NumberPuzzleStrip: React.FC<NumberPuzzleStripProps> = ({
  value,
  word,
  icon,
  selected = false,
  compact = false,
  onClick,
}) => {
  const numColor = NUMBER_COLORS[(value - 1) % NUMBER_COLORS.length];
  const iconSize = compact
    ? value >= 16
      ? 16
      : value >= 11
        ? 18
        : value >= 8
          ? 22
          : value >= 5
            ? 25
            : 30
    : value >= 16
      ? 24
      : value >= 11
        ? 28
        : value >= 8
          ? 34
          : value >= 5
            ? 40
            : 48;

  const content = (
    <div
      className={`relative grid grid-cols-12 items-stretch rounded-xl lg:rounded-2xl overflow-hidden border-2 border-b-[4px] lg:border-b-[6px] transition-all duration-150 ${
        selected
          ? 'bg-gradient-to-b from-[#FEF08A] to-[#FDE047] border-[#B45309] -translate-y-0.5 shadow-md'
          : 'bg-gradient-to-b from-[#FEF3C7] to-[#FDE68A] border-[#D97706] hover:-translate-y-0.5'
      }`}
    >
      {/* Left object piece */}
      <div className={`col-span-7 flex flex-wrap items-center justify-center gap-0.5 lg:gap-1 ${compact ? 'p-1.5 lg:p-2.5 min-h-[58px] lg:min-h-[78px]' : 'p-2.5 sm:p-3.5 lg:p-5 min-h-[88px] lg:min-h-[126px]'}`}>
        {Array.from({ length: value }).map((_, i) => (
          <CountableIcon key={i} kind={icon} size={iconSize} />
        ))}
      </div>

      {/* Puzzle interlocking notch divider */}
      <div className="pointer-events-none absolute top-0 bottom-0 left-[58.33%] -translate-x-1/2 flex flex-col items-center justify-center" aria-hidden="true">
        <div className="w-[2px] flex-1 bg-[#B45309]/45" />
        <div
          className={`w-3 h-4 lg:w-4 lg:h-5 rounded-r-full border-y-2 border-r-2 border-[#B45309]/45 -ml-px ${
            selected ? 'bg-[#FDE047]' : 'bg-[#FDE68A]'
          }`}
        />
        <div className="w-[2px] flex-1 bg-[#B45309]/45" />
      </div>

      {/* Right numeral piece */}
      <div className={`col-span-5 flex flex-col items-center justify-center ${compact ? 'p-1.5 lg:p-2' : 'p-2.5 lg:p-4'}`}>
        <span
          className={`font-extrabold tabular-nums leading-none drop-shadow-[0_2px_0_rgba(255,255,255,0.85)] ${
            compact ? 'text-2xl sm:text-3xl lg:text-4xl' : 'text-4xl sm:text-5xl lg:text-7xl'
          }`}
          style={{ color: numColor }}
        >
          {value}
        </span>
        {!compact && (
          <span className="mt-0.5 lg:mt-1 text-xs sm:text-sm lg:text-base font-extrabold text-[#78350F]">
            {word}
          </span>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Angka ${value} ${word}`}
        className="w-full text-left cursor-pointer focus-visible:outline-3 rounded-2xl"
      >
        {content}
      </button>
    );
  }

  return content;
};
