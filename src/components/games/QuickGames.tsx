import React, { useState } from 'react';
import { RotateCcw, CheckCircle2, HelpCircle } from 'lucide-react';
import { AudioButton } from '../audio/AudioButton';
import { Mascot } from '../mascot/Mascot';
import { TracingCanvas } from '../learning/TracingCanvas';
import { CountableIcon, type CountableKind } from '../learning/CountableIcon';
import type { EducationalGame } from '../../types';

export type QuickGameKey = EducationalGame['previewKey'];

interface QuickGameModalProps {
  gameKey: QuickGameKey;
  title: string;
  onAwardStar?: (activityTitle: string) => void;
}

const LETTER_ROUNDS: { letter: string; word: string; icon: CountableKind; options: string[] }[] = [
  { letter: 'A', word: 'Apel', icon: 'apel', options: ['A', 'E', 'O', 'U'] },
  { letter: 'B', word: 'Bola', icon: 'bola', options: ['D', 'B', 'P', 'K'] },
  { letter: 'M', word: 'Mata', icon: 'mata', options: ['N', 'W', 'M', 'H'] },
];

const MATCH_ROUNDS: { icon: CountableKind; label: string; answer: string; options: string[] }[] = [
  { icon: 'ikan', label: 'Ikan', answer: 'I', options: ['A', 'I', 'U', 'O'] },
  { icon: 'kepiting', label: 'Kepiting', answer: 'K', options: ['C', 'G', 'K', 'B'] },
  { icon: 'pisang', label: 'Pisang', answer: 'P', options: ['B', 'D', 'P', 'T'] },
];

const SYLLABLE_ROUNDS: { target: string; icon: CountableKind; parts: string[]; pool: string[] }[] = [
  { target: 'BUKU', icon: 'buku', parts: ['BU', 'KU'], pool: ['KU', 'BA', 'BU', 'TA'] },
  { target: 'BOLA', icon: 'bola', parts: ['BO', 'LA'], pool: ['LA', 'ME', 'BO', 'SI'] },
  { target: 'SAPI', icon: 'sapi', parts: ['SA', 'PI'], pool: ['PI', 'RO', 'KU', 'SA'] },
];

const WORD_BUILD_ROUNDS: { word: string; icon: CountableKind; letters: string[] }[] = [
  { word: 'MATA', icon: 'mata', letters: ['A', 'M', 'A', 'T'] },
  { word: 'ROTI', icon: 'roti', letters: ['T', 'R', 'I', 'O'] },
];

const SOUND_ROUNDS = [
  { sound: 'ba', options: ['ba', 'bi', 'bu', 'bo'] },
  { sound: 'me', options: ['ma', 'mi', 'me', 'mo'] },
  { sound: 'su', options: ['sa', 'si', 'su', 'so'] },
];

const DOT_POINTS = [
  { num: 1, x: 70, y: 150 },
  { num: 2, x: 140, y: 55 },
  { num: 3, x: 210, y: 150 },
  { num: 4, x: 85, y: 90 },
  { num: 5, x: 195, y: 90 },
];

const PUZZLE_NUM_ROUNDS: { dots: number; icon: CountableKind; answer: number; options: number[] }[] = [
  { dots: 4, icon: 'wortel', answer: 4, options: [3, 4, 5, 6] },
  { dots: 7, icon: 'bunga', answer: 7, options: [5, 6, 7, 8] },
  { dots: 6, icon: 'jamur', answer: 6, options: [4, 5, 6, 7] },
];

const COUNT_ROUNDS: { icon: CountableKind; count: number; label: string; options: number[] }[] = [
  { icon: 'kepiting', count: 3, label: 'kepiting', options: [2, 3, 4, 5] },
  { icon: 'apel', count: 4, label: 'apel', options: [3, 4, 5, 6] },
  { icon: 'jeruk', count: 5, label: 'jeruk', options: [4, 5, 6, 7] },
];

const ADD_GAME_ROUNDS: { a: number; b: number; icon: CountableKind; options: number[] }[] = [
  { a: 2, b: 2, icon: 'apel', options: [3, 4, 5, 6] },
  { a: 3, b: 2, icon: 'bintang', options: [4, 5, 6, 7] },
];

const SUB_GAME_ROUNDS: { total: number; minus: number; icon: CountableKind; options: number[] }[] = [
  { total: 5, minus: 2, icon: 'kue', options: [2, 3, 4, 5] },
  { total: 6, minus: 2, icon: 'balon', options: [3, 4, 5, 6] },
];

const ORDER_SETS = [
  [3, 1, 4, 2],
  [5, 2, 4, 3],
];

export const QuickGamePlayer: React.FC<QuickGameModalProps> = ({
  gameKey,
  title,
  onAwardStar,
}) => {
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [pickedParts, setPickedParts] = useState<string[]>([]);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [orderedNumbers, setOrderedNumbers] = useState<number[]>([]);
  const [connectedDots, setConnectedDots] = useState<number[]>([1]);
  const [finished, setFinished] = useState(false);

  const resetAll = () => {
    setRound(0);
    setFeedback('idle');
    setPickedParts([]);
    setPickedIndices([]);
    setOrderedNumbers([]);
    setConnectedDots([1]);
    setFinished(false);
  };

  const handleCorrectAdvance = (maxRounds: number) => {
    setFeedback('correct');
    setTimeout(() => {
      if (round + 1 >= maxRounds) {
        setFinished(true);
        onAwardStar?.(title);
      } else {
        setRound((r) => r + 1);
        setPickedParts([]);
        setPickedIndices([]);
        setOrderedNumbers([]);
        setFeedback('idle');
      }
    }, 600);
  };

  if (finished) {
    return (
      <div className="text-center py-6 space-y-4">
        <Mascot mood="celebrate" size="lg" className="mx-auto pop-bounce" />
        <h3 className="text-2xl font-extrabold text-[#1E293B]">Hebat! {title} Selesai</h3>
        <button
          type="button"
          onClick={resetAll}
          className="toy-btn toy-btn-blue inline-flex items-center gap-2 min-h-[48px] px-7 rounded-full text-sm font-extrabold cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Main Lagi</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {gameKey === 'tebak-huruf' && (() => {
        const cur = LETTER_ROUNDS[round];
        return (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#93C5FD] text-xs font-extrabold text-[#1D4ED8] tabular-nums">
                {round + 1}/{LETTER_ROUNDS.length} · Huruf Awal
              </span>
              <AudioButton text={`Pilih huruf awal dari kata ${cur.word}`} label="Dengar" />
            </div>
            <div className="toy-card bg-[#EFF6FF] border-[#93C5FD] border-b-[#2563EB] py-5 px-4 flex items-center justify-center gap-4">
              <CountableIcon kind={cur.icon} size={72} />
              <span className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">{cur.word}</span>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {cur.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => (opt === cur.letter ? handleCorrectAdvance(LETTER_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-white min-h-[68px] rounded-2xl text-3xl font-extrabold cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        );
      })()}

      {gameKey === 'cocokkan-gambar' && (() => {
        const cur = MATCH_ROUNDS[round];
        return (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-full bg-[#E0F2FE] border border-[#7DD3FC] text-xs font-extrabold text-[#0369A1] tabular-nums">
                {round + 1}/{MATCH_ROUNDS.length} · Huruf Depan
              </span>
              <AudioButton text={`Apa huruf depan dari gambar ${cur.label}?`} label="Dengar" />
            </div>
            <div className="toy-card bg-[#E0F2FE] border-[#38BDF8] border-b-[#0284C7] py-5 flex flex-col items-center gap-2">
              <CountableIcon kind={cur.icon} size={80} />
              <p className="text-lg font-extrabold text-[#0369A1]">{cur.label}</p>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {cur.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => (opt === cur.answer ? handleCorrectAdvance(MATCH_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-white min-h-[64px] rounded-2xl text-2xl font-extrabold cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        );
      })()}

      {gameKey === 'susun-suku-kata' && (() => {
        const cur = SYLLABLE_ROUNDS[round];
        const handlePick = (part: string) => {
          const next = [...pickedParts, part];
          setPickedParts(next);
          if (next.length === 2) {
            if (next.join('') === cur.target) handleCorrectAdvance(SYLLABLE_ROUNDS.length);
            else {
              setFeedback('retry');
              setTimeout(() => setPickedParts([]), 500);
            }
          }
        };
        return (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-full bg-[#F5F3FF] border border-[#C4B5FD] text-xs font-extrabold text-[#6D28D9] tabular-nums">
                {round + 1}/{SYLLABLE_ROUNDS.length} · {cur.target}
              </span>
              <AudioButton text={`Susun suku kata menjadi ${cur.target.toLowerCase()}`} label="Dengar" />
            </div>
            <div className="toy-card bg-[#FEF3C7] border-[#FACC15] border-b-[#CA8A04] flex flex-wrap items-center justify-center gap-4 py-5 px-4">
              <CountableIcon kind={cur.icon} size={64} />
              {[0, 1].map((idx) => (
                <span key={idx} className="inline-flex items-center justify-center min-w-[84px] h-14 px-4 rounded-2xl bg-white border-2 border-dashed border-[#CA8A04] text-xl font-extrabold text-[#78350F]">
                  {pickedParts[idx] || '?'}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {cur.pool.map((syl) => (
                <button
                  key={syl}
                  type="button"
                  disabled={pickedParts.includes(syl)}
                  onClick={() => handlePick(syl)}
                  className="toy-btn toy-btn-orange min-h-[58px] rounded-2xl text-xl font-extrabold disabled:opacity-35 cursor-pointer"
                >
                  {syl}
                </button>
              ))}
            </div>
          </>
        );
      })()}

      {gameKey === 'susun-kata' && (() => {
        const cur = WORD_BUILD_ROUNDS[round];
        const handleLetterPick = (ch: string, idx: number) => {
          const nextChars = [...pickedParts, ch];
          const nextIdxs = [...pickedIndices, idx];
          setPickedParts(nextChars);
          setPickedIndices(nextIdxs);
          if (nextChars.length === cur.word.length) {
            if (nextChars.join('') === cur.word) {
              handleCorrectAdvance(WORD_BUILD_ROUNDS.length);
            } else {
              setFeedback('retry');
              setTimeout(() => {
                setPickedParts([]);
                setPickedIndices([]);
              }, 550);
            }
          }
        };
        return (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#93C5FD] text-xs font-extrabold text-[#1D4ED8] tabular-nums">
                {round + 1}/{WORD_BUILD_ROUNDS.length} · Susun Huruf
              </span>
              <AudioButton text={`Susun huruf menjadi kata ${cur.word.toLowerCase()}`} label="Dengar" />
            </div>
            <div className="toy-card bg-[#EFF6FF] border-[#93C5FD] border-b-[#2563EB] flex flex-col items-center gap-3 py-5">
              <CountableIcon kind={cur.icon} size={70} />
              <div className="flex justify-center gap-2">
                {cur.word.split('').map((_, i) => (
                  <span key={i} className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white border-2 border-dashed border-[#2563EB] text-xl font-extrabold text-[#1D4ED8]">
                    {pickedParts[i] || '_'}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {cur.letters.map((ch, idx) => (
                <button
                  key={`${ch}-${idx}`}
                  type="button"
                  disabled={pickedIndices.includes(idx)}
                  onClick={() => handleLetterPick(ch, idx)}
                  className="toy-btn toy-btn-blue min-h-[60px] rounded-2xl text-2xl font-extrabold disabled:opacity-35 cursor-pointer"
                >
                  {ch}
                </button>
              ))}
            </div>
          </>
        );
      })()}

      {gameKey === 'tebak-suara' && (() => {
        const cur = SOUND_ROUNDS[round];
        return (
          <>
            <div className="toy-card bg-[#F5F3FF] border-[#A78BFA] border-b-[#6D28D9] py-6 text-center space-y-3">
              <p className="text-xs font-extrabold text-[#5B21B6] tabular-nums">
                {round + 1}/{SOUND_ROUNDS.length} · Dengarkan Lalu Pilih
              </p>
              <AudioButton text={cur.sound} label="Putar Suara" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {cur.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => (opt === cur.sound ? handleCorrectAdvance(SOUND_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-violet min-h-[64px] rounded-2xl text-2xl font-extrabold cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        );
      })()}

      {gameKey === 'tebalkan-huruf' && (
        <TracingCanvas
          guide={{ id: 'game-trace-a', label: 'Huruf A', type: 'letter', glyph: 'A' }}
          onCompletePractice={() => {
            setFinished(true);
            onAwardStar?.(title);
          }}
        />
      )}

      {gameKey === 'sambungkan-titik' && (
        <div className="space-y-4">
          <p className="text-sm font-extrabold text-[#334155] text-center">
            Sentuh angka 1 → 5 untuk membuat bintang!
          </p>
          <div className="toy-card bg-white border-[#FACC15] border-b-[#CA8A04] p-4 flex justify-center">
            <svg viewBox="0 0 280 200" className="w-full max-w-sm h-48" aria-label="Papan sambungkan titik 1 sampai 5">
              {connectedDots.map((dotNum, idx) => {
                if (idx === 0) return null;
                const prev = DOT_POINTS.find((d) => d.num === connectedDots[idx - 1])!;
                const curr = DOT_POINTS.find((d) => d.num === dotNum)!;
                return (
                  <line
                    key={`${prev.num}-${curr.num}`}
                    x1={prev.x}
                    y1={prev.y}
                    x2={curr.x}
                    y2={curr.y}
                    stroke="#EA580C"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                );
              })}
              {DOT_POINTS.map((pt) => {
                const active = connectedDots.includes(pt.num);
                return (
                  <g
                    key={pt.num}
                    onClick={() => {
                      const expected = connectedDots.length + 1;
                      if (pt.num === expected) {
                        const next = [...connectedDots, pt.num];
                        setConnectedDots(next);
                        setFeedback('idle');
                        if (next.length === DOT_POINTS.length) {
                          setFeedback('correct');
                          setTimeout(() => {
                            setFinished(true);
                            onAwardStar?.(title);
                          }, 600);
                        }
                      } else if (!active) {
                        setFeedback('retry');
                      }
                    }}
                    className="cursor-pointer"
                    role="button"
                    aria-label={`Titik angka ${pt.num}`}
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={20}
                      fill={active ? '#FB923C' : '#EFF6FF'}
                      stroke={active ? '#C2410C' : '#1D4ED8'}
                      strokeWidth="3.5"
                    />
                    <text
                      x={pt.x}
                      y={pt.y + 5}
                      textAnchor="middle"
                      fontSize="15"
                      fontWeight="800"
                      fill={active ? '#FFFFFF' : '#1E293B'}
                    >
                      {pt.num}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {gameKey === 'puzzle-angka' && (() => {
        const cur = PUZZLE_NUM_ROUNDS[round];
        return (
          <>
            <p className="text-sm font-extrabold text-[#15803D] text-center tabular-nums">
              {round + 1}/{PUZZLE_NUM_ROUNDS.length} · Ada berapa gambar?
            </p>
            <div className="toy-card bg-[#FEF3C7] border-[#FACC15] border-b-[#CA8A04] p-6 flex flex-wrap justify-center gap-2.5">
              {Array.from({ length: cur.dots }).map((_, i) => (
                <CountableIcon key={i} kind={cur.icon} size={46} />
              ))}
            </div>
            <div className="grid grid-cols-4 gap-3">
              {cur.options.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => (n === cur.answer ? handleCorrectAdvance(PUZZLE_NUM_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-blue min-h-[64px] rounded-2xl text-2xl font-extrabold tabular-nums cursor-pointer"
                >
                  {n}
                </button>
              ))}
            </div>
          </>
        );
      })()}

      {gameKey === 'hitung-benda' && (() => {
        const cur = COUNT_ROUNDS[round];
        return (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-full bg-[#DCFCE7] border border-[#4ADE80] text-xs font-extrabold text-[#15803D] tabular-nums">
                {round + 1}/{COUNT_ROUNDS.length} · Hitung {cur.label}
              </span>
              <AudioButton text={`Ayo hitung ada berapa ${cur.label}`} label="Dengar" />
            </div>
            <div className="toy-card bg-[#E0F2FE] border-[#38BDF8] border-b-[#0284C7] flex flex-wrap items-center justify-center gap-4 py-6 px-4">
              {Array.from({ length: cur.count }).map((_, i) => (
                <CountableIcon key={i} kind={cur.icon} size={62} />
              ))}
              <span className="text-3xl font-extrabold text-[#0369A1]">= ?</span>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {cur.options.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => (n === cur.count ? handleCorrectAdvance(COUNT_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-blue min-h-[66px] rounded-2xl text-3xl font-extrabold tabular-nums cursor-pointer"
                >
                  {n}
                </button>
              ))}
            </div>
          </>
        );
      })()}

      {gameKey === 'penjumlahan-visual' && (() => {
        const cur = ADD_GAME_ROUNDS[round];
        return (
          <>
            <p className="text-sm font-extrabold text-[#15803D] text-center tabular-nums">
              {round + 1}/{ADD_GAME_ROUNDS.length} · Gabungkan!
            </p>
            <div className="toy-card bg-[#F0FDF4] border-[#4ADE80] border-b-[#15803D] py-6 px-4 flex flex-wrap items-center justify-center gap-3">
              <div className="flex gap-1.5">
                {Array.from({ length: cur.a }).map((_, i) => (
                  <CountableIcon key={`a-${i}`} kind={cur.icon} size={46} />
                ))}
              </div>
              <span className="text-3xl font-extrabold text-[#15803D]">+</span>
              <div className="flex gap-1.5">
                {Array.from({ length: cur.b }).map((_, i) => (
                  <CountableIcon key={`b-${i}`} kind={cur.icon} size={46} />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {cur.options.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => (n === cur.a + cur.b ? handleCorrectAdvance(ADD_GAME_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-green min-h-[64px] rounded-2xl text-2xl font-extrabold tabular-nums cursor-pointer"
                >
                  {n}
                </button>
              ))}
            </div>
          </>
        );
      })()}

      {gameKey === 'pengurangan-visual' && (() => {
        const cur = SUB_GAME_ROUNDS[round];
        return (
          <>
            <p className="text-sm font-extrabold text-[#C2410C] text-center tabular-nums">
              {round + 1}/{SUB_GAME_ROUNDS.length} · Sisa Berapa?
            </p>
            <div className="toy-card bg-[#FFF7ED] border-[#FB923C] border-b-[#C2410C] py-6 px-4 text-center space-y-2">
              <div className="flex flex-wrap justify-center gap-2">
                {Array.from({ length: cur.total }).map((_, idx) => (
                  <div key={idx} className={`relative ${idx >= cur.total - cur.minus ? 'opacity-30' : ''}`}>
                    <CountableIcon kind={cur.icon} size={46} />
                    {idx >= cur.total - cur.minus && (
                      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-3xl font-extrabold text-[#DC2626]">
                        ×
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-base font-extrabold text-[#9A3412] tabular-nums">{cur.total} − {cur.minus} = ?</p>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {cur.options.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => (n === cur.total - cur.minus ? handleCorrectAdvance(SUB_GAME_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-orange min-h-[64px] rounded-2xl text-2xl font-extrabold tabular-nums cursor-pointer"
                >
                  {n}
                </button>
              ))}
            </div>
          </>
        );
      })()}

      {gameKey === 'urutkan-angka' && (() => {
        const set = ORDER_SETS[round];
        const sorted = [...set].sort((a, b) => a - b);
        const handleOrder = (num: number) => {
          const expected = sorted[orderedNumbers.length];
          if (num === expected) {
            const next = [...orderedNumbers, num];
            setOrderedNumbers(next);
            setFeedback('idle');
            if (next.length === sorted.length) handleCorrectAdvance(ORDER_SETS.length);
          } else {
            setFeedback('retry');
          }
        };
        return (
          <>
            <p className="text-sm font-extrabold text-[#0891B2] text-center tabular-nums">
              {round + 1}/{ORDER_SETS.length} · Urutkan Kecil → Besar
            </p>
            <div className="toy-card bg-[#ECFEFF] border-[#22D3EE] border-b-[#0891B2] flex flex-wrap items-center justify-center gap-2 py-4 min-h-[76px]">
              {orderedNumbers.length === 0 ? (
                <span className="text-sm font-bold text-[#0E7490]">Pilih angka terkecil dulu</span>
              ) : (
                orderedNumbers.map((n) => (
                  <span key={n} className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white border-2 border-[#0891B2] text-xl font-extrabold text-[#0E7490] tabular-nums">
                    {n}
                  </span>
                ))
              )}
            </div>
            <div className="grid grid-cols-4 gap-3">
              {set.map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={orderedNumbers.includes(n)}
                  onClick={() => handleOrder(n)}
                  className="toy-btn toy-btn-blue min-h-[64px] rounded-2xl text-2xl font-extrabold tabular-nums disabled:opacity-35 cursor-pointer"
                >
                  {n}
                </button>
              ))}
            </div>
          </>
        );
      })()}

      {feedback === 'correct' && (
        <div role="status" className="toy-card bg-[#DCFCE7] border-[#4ADE80] border-b-[#15803D] flex items-center justify-center gap-2 text-sm font-extrabold text-[#15803D] px-4 py-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>Hebat! Benar sekali!</span>
        </div>
      )}
      {feedback === 'retry' && (
        <div role="status" className="toy-card bg-[#FFF7ED] border-[#FB923C] border-b-[#C2410C] flex items-center justify-center gap-2 text-sm font-extrabold text-[#C2410C] px-4 py-2.5">
          <HelpCircle className="w-5 h-5 shrink-0" />
          <span>Yuk coba lagi!</span>
        </div>
      )}
    </div>
  );
};
