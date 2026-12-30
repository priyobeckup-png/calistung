import React, { useState } from 'react';
import { CountableIcon, type CountableKind } from './CountableIcon';

interface SyllablePuzzleCardProps {
  left: string;
  right: string;
  word: string;
  icon: CountableKind;
  onSpeakPart?: (text: string) => void;
}

/**
 * Wooden split-circle 2-piece syllable puzzle inspired by "Sílabas".
 * Kids tap each half or the snap button to hear syllables and join the picture.
 */
export const SyllablePuzzleCard: React.FC<SyllablePuzzleCardProps> = ({
  left,
  right,
  word,
  icon,
  onSpeakPart,
}) => {
  const [joined, setJoined] = useState(true);

  const toggleJoin = () => {
    const next = !joined;
    setJoined(next);
    if (next) {
      onSpeakPart?.(`${left}. ${right}. ${word}`);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={`relative flex items-center justify-center transition-all duration-300 ${
          joined ? 'gap-0' : 'gap-4 sm:gap-6'
        }`}
      >
        {/* Left Wooden Half */}
        <button
          type="button"
          onClick={() => onSpeakPart?.(left)}
          aria-label={`Dengarkan suku kata ${left}`}
          className={`relative w-32 h-48 sm:w-36 sm:h-56 rounded-l-full bg-gradient-to-b from-[#FDE68A] to-[#FCD34D] border-2 border-[#B45309] border-b-[6px] ${
            joined ? 'border-r-0' : ''
          } flex flex-col items-end justify-center overflow-hidden cursor-pointer transition-transform duration-300 hover:brightness-105 active:translate-y-1 ${
            joined ? 'rotate-0' : '-rotate-3'
          }`}
        >
          {/* Left exact 48px half of 96px icon flush against center seam */}
          <div className="relative w-[48px] h-[96px] overflow-hidden shrink-0">
            <div className="absolute left-0 top-0 w-[96px] h-[96px] flex items-center justify-center">
              <CountableIcon kind={icon} size={92} />
            </div>
          </div>
          <span className="mt-2 pr-3 sm:pr-4 text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-[#9A3412]">
            {left}
          </span>
        </button>

        {/* Right Wooden Half */}
        <button
          type="button"
          onClick={() => onSpeakPart?.(right)}
          aria-label={`Dengarkan suku kata ${right}`}
          className={`relative w-32 h-48 sm:w-36 sm:h-56 rounded-r-full bg-gradient-to-b from-[#FDE68A] to-[#FCD34D] border-2 border-[#B45309] border-b-[6px] ${
            joined ? 'border-l-0' : ''
          } flex flex-col items-start justify-center overflow-hidden cursor-pointer transition-transform duration-300 hover:brightness-105 active:translate-y-1 ${
            joined ? 'rotate-0' : 'rotate-3'
          }`}
        >
          {/* Right exact 48px half of 96px icon flush against center seam */}
          <div className="relative w-[48px] h-[96px] overflow-hidden shrink-0">
            <div className="absolute right-0 top-0 w-[96px] h-[96px] flex items-center justify-center">
              <CountableIcon kind={icon} size={92} />
            </div>
          </div>
          <span className="mt-2 pl-3 sm:pl-4 text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-[#1D4ED8]">
            {right}
          </span>
        </button>

        {/* Subtle center snap seam when joined */}
        {joined && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 bottom-3 left-1/2 -translate-x-1/2 w-[3px] bg-[#B45309]/40 rounded-full"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={toggleJoin}
          className="toy-btn toy-btn-orange min-h-[44px] px-5 rounded-full text-sm font-extrabold cursor-pointer"
        >
          {joined ? 'Pisahkan Puzzle' : 'Satukan Jadi Kata!'}
        </button>
        <span className="px-4 py-2 rounded-full bg-white border-2 border-[#CBD5E1] text-lg font-extrabold text-[#1E293B] uppercase">
          {word}
        </span>
      </div>
    </div>
  );
};
