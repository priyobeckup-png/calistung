import React, { useState, useRef, useEffect } from 'react';
import { RotateCcw, CheckCircle2, HelpCircle } from 'lucide-react';
import { AudioButton } from '../audio/AudioButton';
import { Mascot } from '../mascot/Mascot';
import { TracingCanvas, type TracingGuide } from '../learning/TracingCanvas';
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
  { letter: 'K', word: 'Kucing', icon: 'kucing', options: ['C', 'G', 'K', 'T'] },
  { letter: 'R', word: 'Rumah', icon: 'rumah', options: ['R', 'L', 'B', 'P'] },
  { letter: 'N', word: 'Nanas', icon: 'nanas', options: ['M', 'N', 'H', 'S'] },
];

const MATCH_ROUNDS: { icon: CountableKind; label: string; answer: string; options: string[] }[] = [
  { icon: 'ikan', label: 'Ikan', answer: 'I', options: ['A', 'I', 'U', 'O'] },
  { icon: 'kepiting', label: 'Kepiting', answer: 'K', options: ['C', 'G', 'K', 'B'] },
  { icon: 'pisang', label: 'Pisang', answer: 'P', options: ['B', 'D', 'P', 'T'] },
  { icon: 'ular', label: 'Ular', answer: 'U', options: ['A', 'I', 'U', 'E'] },
  { icon: 'elang', label: 'Elang', answer: 'E', options: ['E', 'O', 'A', 'I'] },
  { icon: 'obat', label: 'Obat', answer: 'O', options: ['U', 'A', 'E', 'O'] },
];

const SYLLABLE_ROUNDS: { target: string; icon: CountableKind; parts: string[]; pool: string[] }[] = [
  { target: 'BUKU', icon: 'buku', parts: ['BU', 'KU'], pool: ['KU', 'BA', 'BU', 'TA'] },
  { target: 'BOLA', icon: 'bola', parts: ['BO', 'LA'], pool: ['LA', 'ME', 'BO', 'SI'] },
  { target: 'SAPI', icon: 'sapi', parts: ['SA', 'PI'], pool: ['PI', 'RO', 'KU', 'SA'] },
  { target: 'MEJA', icon: 'meja', parts: ['ME', 'JA'], pool: ['BO', 'JA', 'ME', 'KI'] },
  { target: 'TOPI', icon: 'topi', parts: ['TO', 'PI'], pool: ['PI', 'DA', 'LA', 'TO'] },
  { target: 'ROTI', icon: 'roti', parts: ['RO', 'TI'], pool: ['TI', 'SU', 'RO', 'PA'] },
];

const WORD_BUILD_ROUNDS: { word: string; icon: CountableKind; letters: string[] }[] = [
  { word: 'MATA', icon: 'mata', letters: ['A', 'M', 'A', 'T'] },
  { word: 'ROTI', icon: 'roti', letters: ['T', 'R', 'I', 'O'] },
  { word: 'BOLA', icon: 'bola', letters: ['L', 'B', 'A', 'O'] },
  { word: 'BUKU', icon: 'buku', letters: ['U', 'B', 'K', 'U'] },
  { word: 'SAPI', icon: 'sapi', letters: ['P', 'S', 'I', 'A'] },
  { word: 'MEJA', icon: 'meja', letters: ['J', 'A', 'M', 'E'] },
];

const SOUND_ROUNDS = [
  { sound: 'ba', options: ['ba', 'bi', 'bu', 'bo'] },
  { sound: 'me', options: ['ma', 'mi', 'me', 'mo'] },
  { sound: 'su', options: ['sa', 'si', 'su', 'so'] },
  { sound: 'ki', options: ['ka', 'ki', 'ku', 'ko'] },
  { sound: 'ro', options: ['ra', 'ri', 'ru', 'ro'] },
  { sound: 'pa', options: ['pa', 'pi', 'pu', 'pe'] },
];

interface DotPattern {
  name: string;
  closeLoop: boolean;
  points: { num: number; x: number; y: number }[];
}

const DOT_PATTERNS: DotPattern[] = [
  {
    name: 'Bintang',
    closeLoop: true,
    points: [
      { num: 1, x: 70, y: 150 },
      { num: 2, x: 140, y: 50 },
      { num: 3, x: 210, y: 150 },
      { num: 4, x: 65, y: 88 },
      { num: 5, x: 215, y: 88 },
    ],
  },
  {
    name: 'Rumah',
    closeLoop: true,
    points: [
      { num: 1, x: 80, y: 162 },
      { num: 2, x: 80, y: 92 },
      { num: 3, x: 140, y: 40 },
      { num: 4, x: 200, y: 92 },
      { num: 5, x: 200, y: 162 },
    ],
  },
  {
    name: 'Ikan',
    closeLoop: true,
    points: [
      { num: 1, x: 52, y: 100 },
      { num: 2, x: 128, y: 48 },
      { num: 3, x: 218, y: 74 },
      { num: 4, x: 218, y: 126 },
      { num: 5, x: 128, y: 152 },
    ],
  },
  {
    name: 'Segitiga',
    closeLoop: true,
    points: [
      { num: 1, x: 140, y: 40 },
      { num: 2, x: 222, y: 160 },
      { num: 3, x: 140, y: 160 },
      { num: 4, x: 58, y: 160 },
    ],
  },
];

const TRACE_GUIDES: TracingGuide[] = [
  { id: 'game-trace-a', label: 'Huruf A', type: 'letter', glyph: 'A' },
  { id: 'game-trace-b', label: 'Huruf B', type: 'letter', glyph: 'B' },
  { id: 'game-trace-m', label: 'Huruf M', type: 'letter', glyph: 'M' },
  { id: 'game-trace-o', label: 'Huruf O', type: 'letter', glyph: 'O' },
  { id: 'game-trace-s', label: 'Huruf S', type: 'letter', glyph: 'S' },
  { id: 'game-trace-3', label: 'Angka 3', type: 'letter', glyph: '3' },
];

const PUZZLE_NUM_ROUNDS: { dots: number; icon: CountableKind; answer: number; options: number[] }[] = [
  { dots: 4, icon: 'wortel', answer: 4, options: [3, 4, 5, 6] },
  { dots: 7, icon: 'bunga', answer: 7, options: [5, 6, 7, 8] },
  { dots: 6, icon: 'jamur', answer: 6, options: [4, 5, 6, 7] },
  { dots: 5, icon: 'pisang', answer: 5, options: [3, 4, 5, 6] },
  { dots: 8, icon: 'hati', answer: 8, options: [6, 7, 8, 9] },
  { dots: 9, icon: 'bintang', answer: 9, options: [7, 8, 9, 10] },
];

const COUNT_ROUNDS: { icon: CountableKind; count: number; label: string; options: number[] }[] = [
  { icon: 'kepiting', count: 3, label: 'kepiting', options: [2, 3, 4, 5] },
  { icon: 'apel', count: 4, label: 'apel', options: [3, 4, 5, 6] },
  { icon: 'jeruk', count: 5, label: 'jeruk', options: [4, 5, 6, 7] },
  { icon: 'ikan', count: 6, label: 'ikan', options: [5, 6, 7, 8] },
  { icon: 'daun', count: 7, label: 'daun', options: [6, 7, 8, 9] },
  { icon: 'kue', count: 8, label: 'kue', options: [6, 7, 8, 9] },
];

const ADD_GAME_ROUNDS: { a: number; b: number; icon: CountableKind; options: number[] }[] = [
  { a: 2, b: 2, icon: 'apel', options: [3, 4, 5, 6] },
  { a: 3, b: 2, icon: 'bintang', options: [4, 5, 6, 7] },
  { a: 4, b: 2, icon: 'jeruk', options: [5, 6, 7, 8] },
  { a: 3, b: 4, icon: 'pisang', options: [6, 7, 8, 9] },
  { a: 5, b: 2, icon: 'bunga', options: [6, 7, 8, 9] },
  { a: 4, b: 4, icon: 'balon', options: [7, 8, 9, 10] },
];

const SUB_GAME_ROUNDS: { total: number; minus: number; icon: CountableKind; options: number[] }[] = [
  { total: 5, minus: 2, icon: 'kue', options: [2, 3, 4, 5] },
  { total: 6, minus: 2, icon: 'balon', options: [3, 4, 5, 6] },
  { total: 7, minus: 3, icon: 'apel', options: [3, 4, 5, 6] },
  { total: 8, minus: 3, icon: 'ikan', options: [4, 5, 6, 7] },
  { total: 6, minus: 4, icon: 'wortel', options: [1, 2, 3, 4] },
  { total: 9, minus: 4, icon: 'bintang', options: [4, 5, 6, 7] },
];

const ORDER_SETS = [
  [3, 1, 4, 2],
  [5, 2, 4, 3],
  [8, 4, 6, 2],
  [9, 5, 7, 6],
  [10, 6, 8, 4],
  [7, 1, 9, 4],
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
  const [traceIndex, setTraceIndex] = useState(0);
  const [doneTraces, setDoneTraces] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const schedule = (fn: () => void, ms: number) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(fn, ms);
  };

  const resetAll = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setRound(0);
    setFeedback('idle');
    setPickedParts([]);
    setPickedIndices([]);
    setOrderedNumbers([]);
    setConnectedDots([1]);
    setTraceIndex(0);
    setDoneTraces([]);
    setFinished(false);
  };

  const handleCorrectAdvance = (maxRounds: number) => {
    if (feedback === 'correct') return;
    setFeedback('correct');
    schedule(() => {
      if (round + 1 >= maxRounds) {
        setFinished(true);
        onAwardStar?.(title);
      } else {
        setRound((r) => r + 1);
        setPickedParts([]);
        setPickedIndices([]);
        setOrderedNumbers([]);
        setConnectedDots([1]);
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

  const isLocked = feedback === 'correct';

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
                  disabled={isLocked}
                  onClick={() => (opt === cur.letter ? handleCorrectAdvance(LETTER_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-white min-h-[68px] rounded-2xl text-3xl font-extrabold disabled:opacity-60 cursor-pointer"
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
                  disabled={isLocked}
                  onClick={() => (opt === cur.answer ? handleCorrectAdvance(MATCH_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-white min-h-[64px] rounded-2xl text-2xl font-extrabold disabled:opacity-60 cursor-pointer"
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
          if (isLocked) return;
          const next = [...pickedParts, part];
          setPickedParts(next);
          if (next.length === 2) {
            if (next.join('') === cur.target) handleCorrectAdvance(SYLLABLE_ROUNDS.length);
            else {
              setFeedback('retry');
              schedule(() => setPickedParts([]), 500);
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
                  disabled={isLocked || pickedParts.includes(syl)}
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
          if (isLocked) return;
          const nextChars = [...pickedParts, ch];
          const nextIdxs = [...pickedIndices, idx];
          setPickedParts(nextChars);
          setPickedIndices(nextIdxs);
          if (nextChars.length === cur.word.length) {
            if (nextChars.join('') === cur.word) {
              handleCorrectAdvance(WORD_BUILD_ROUNDS.length);
            } else {
              setFeedback('retry');
              schedule(() => {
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
                  disabled={isLocked || pickedIndices.includes(idx)}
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
                  disabled={isLocked}
                  onClick={() => (opt === cur.sound ? handleCorrectAdvance(SOUND_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-violet min-h-[64px] rounded-2xl text-2xl font-extrabold disabled:opacity-60 cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        );
      })()}

      {gameKey === 'tebalkan-huruf' && (() => {
        const activeGuide = TRACE_GUIDES[traceIndex];
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-xs font-extrabold text-[#C2410C] tabular-nums">
                {doneTraces.length}/{TRACE_GUIDES.length} · Pilih Huruf/Angka
              </span>
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih huruf untuk ditebalkan">
                {TRACE_GUIDES.map((g, idx) => {
                  const isActive = idx === traceIndex;
                  const isDone = doneTraces.includes(g.id);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setTraceIndex(idx);
                        setFeedback('idle');
                      }}
                      className={`min-w-[44px] min-h-[44px] px-3 rounded-xl text-base font-extrabold cursor-pointer transition-transform ${
                        isActive
                          ? 'toy-btn toy-btn-orange'
                          : isDone
                            ? 'bg-[#DCFCE7] border-2 border-[#4ADE80] border-b-4 border-b-[#16A34A] text-[#15803D]'
                            : 'toy-btn toy-btn-white text-[#1E293B]'
                      }`}
                    >
                      {g.glyph}
                    </button>
                  );
                })}
              </div>
            </div>
            <TracingCanvas
              key={activeGuide.id}
              guide={activeGuide}
              onCompletePractice={() => {
                setDoneTraces((prev) => (prev.includes(activeGuide.id) ? prev : [...prev, activeGuide.id]));
                if (doneTraces.length + (doneTraces.includes(activeGuide.id) ? 0 : 1) >= TRACE_GUIDES.length) {
                  setFinished(true);
                  onAwardStar?.(title);
                } else {
                  setFeedback('correct');
                  onAwardStar?.(`${title} (${activeGuide.glyph})`);
                  schedule(() => {
                    const nextIdx = (traceIndex + 1) % TRACE_GUIDES.length;
                    setTraceIndex(nextIdx);
                    setFeedback('idle');
                  }, 650);
                }
              }}
            />
          </div>
        );
      })()}

      {gameKey === 'sambungkan-titik' && (() => {
        const pattern = DOT_PATTERNS[round];
        const totalPts = pattern.points.length;
        const isClosed = pattern.closeLoop && connectedDots.length === totalPts;
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#FACC15] text-xs font-extrabold text-[#92400E] tabular-nums">
                {round + 1}/{DOT_PATTERNS.length} · Pola {pattern.name}
              </span>
              <span className="text-xs font-extrabold text-[#475569] tabular-nums">
                Sentuh angka 1 → {totalPts}
              </span>
            </div>
            <div className="toy-card bg-white border-[#FACC15] border-b-[#CA8A04] p-4 flex justify-center">
              <svg viewBox="0 0 280 200" className="w-full max-w-sm h-52" aria-label={`Papan sambungkan titik pola ${pattern.name} 1 sampai ${totalPts}`}>
                {pattern.points.map((pt, idx) => {
                  const nextPt = pattern.points[(idx + 1) % totalPts];
                  if (idx === totalPts - 1 && !pattern.closeLoop) return null;
                  return (
                    <line
                      key={`hint-${pt.num}`}
                      x1={pt.x}
                      y1={pt.y}
                      x2={nextPt.x}
                      y2={nextPt.y}
                      stroke="#E2E8F0"
                      strokeWidth="3"
                      strokeDasharray="6 6"
                      strokeLinecap="round"
                    />
                  );
                })}
                {connectedDots.map((dotNum, idx) => {
                  if (idx === 0) return null;
                  const prev = pattern.points.find((d) => d.num === connectedDots[idx - 1])!;
                  const curr = pattern.points.find((d) => d.num === dotNum)!;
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
                {isClosed && (() => {
                  const first = pattern.points[0];
                  const last = pattern.points[totalPts - 1];
                  return (
                    <line
                      x1={last.x}
                      y1={last.y}
                      x2={first.x}
                      y2={first.y}
                      stroke="#EA580C"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  );
                })()}
                {pattern.points.map((pt) => {
                  const active = connectedDots.includes(pt.num);
                  return (
                    <g
                      key={pt.num}
                      onClick={() => {
                        if (isLocked) return;
                        const expected = connectedDots.length + 1;
                        if (pt.num === expected) {
                          const next = [...connectedDots, pt.num];
                          setConnectedDots(next);
                          setFeedback('idle');
                          if (next.length === totalPts) {
                            handleCorrectAdvance(DOT_PATTERNS.length);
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
        );
      })()}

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
                  disabled={isLocked}
                  onClick={() => (n === cur.answer ? handleCorrectAdvance(PUZZLE_NUM_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-blue min-h-[64px] rounded-2xl text-2xl font-extrabold tabular-nums disabled:opacity-60 cursor-pointer"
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
            <div className="toy-card bg-[#E0F2FE] border-[#38BDF8] border-b-[#0284C7] flex flex-wrap items-center justify-center gap-3.5 py-6 px-4">
              {Array.from({ length: cur.count }).map((_, i) => (
                <CountableIcon key={i} kind={cur.icon} size={cur.count >= 7 ? 50 : 60} />
              ))}
              <span className="text-3xl font-extrabold text-[#0369A1]">= ?</span>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {cur.options.map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={isLocked}
                  onClick={() => (n === cur.count ? handleCorrectAdvance(COUNT_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-blue min-h-[66px] rounded-2xl text-3xl font-extrabold tabular-nums disabled:opacity-60 cursor-pointer"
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
              <div className="flex flex-wrap justify-center gap-1.5">
                {Array.from({ length: cur.a }).map((_, i) => (
                  <CountableIcon key={`a-${i}`} kind={cur.icon} size={44} />
                ))}
              </div>
              <span className="text-3xl font-extrabold text-[#15803D]">+</span>
              <div className="flex flex-wrap justify-center gap-1.5">
                {Array.from({ length: cur.b }).map((_, i) => (
                  <CountableIcon key={`b-${i}`} kind={cur.icon} size={44} />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {cur.options.map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={isLocked}
                  onClick={() => (n === cur.a + cur.b ? handleCorrectAdvance(ADD_GAME_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-green min-h-[64px] rounded-2xl text-2xl font-extrabold tabular-nums disabled:opacity-60 cursor-pointer"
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
                    <CountableIcon kind={cur.icon} size={44} />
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
                  disabled={isLocked}
                  onClick={() => (n === cur.total - cur.minus ? handleCorrectAdvance(SUB_GAME_ROUNDS.length) : setFeedback('retry'))}
                  className="toy-btn toy-btn-orange min-h-[64px] rounded-2xl text-2xl font-extrabold tabular-nums disabled:opacity-60 cursor-pointer"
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
          if (isLocked) return;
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
            <p className="text-sm font-extrabold text-[#0369A1] text-center tabular-nums">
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
                  disabled={isLocked || orderedNumbers.includes(n)}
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
