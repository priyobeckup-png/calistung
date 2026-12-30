import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, HelpCircle, Shuffle } from 'lucide-react';
import { BRAND_ASSETS } from '../../constants/assets';
import { DEMO_LESSONS } from '../../constants/demoData';
import { useApp } from '../../contexts/AppContext';
import { Mascot } from '../../components/mascot/Mascot';
import { AudioButton } from '../../components/audio/AudioButton';
import { AudioControlBar } from '../../components/audio/AudioControlBar';
import { NumberPuzzleStrip } from '../../components/learning/NumberPuzzleStrip';
import { CountableIcon, type CountableKind } from '../../components/learning/CountableIcon';
import { ColorShapeExplorer } from '../../components/learning/ColorShapeExplorer';

type MathTab = 'angka' | 'angka-lanjut' | 'banding' | 'tambah' | 'kurang' | 'cerita' | 'warna' | 'bentuk';

const NUMBERS_1_10: { value: number; word: string; icon: CountableKind }[] = [
  { value: 1, word: 'Satu', icon: 'apel' },
  { value: 2, word: 'Dua', icon: 'jamur' },
  { value: 3, word: 'Tiga', icon: 'wortel' },
  { value: 4, word: 'Empat', icon: 'ikan' },
  { value: 5, word: 'Lima', icon: 'bintang' },
  { value: 6, word: 'Enam', icon: 'jeruk' },
  { value: 7, word: 'Tujuh', icon: 'bunga' },
  { value: 8, word: 'Delapan', icon: 'kepiting' },
  { value: 9, word: 'Sembilan', icon: 'bebek' },
  { value: 10, word: 'Sepuluh', icon: 'balon' },
];

const NUMBERS_11_20: { value: number; word: string; icon: CountableKind }[] = [
  { value: 11, word: 'Sebelas', icon: 'apel' },
  { value: 12, word: 'Dua Belas', icon: 'bintang' },
  { value: 13, word: 'Tiga Belas', icon: 'jeruk' },
  { value: 14, word: 'Empat Belas', icon: 'daun' },
  { value: 15, word: 'Lima Belas', icon: 'bunga' },
  { value: 16, word: 'Enam Belas', icon: 'pisang' },
  { value: 17, word: 'Tujuh Belas', icon: 'hati' },
  { value: 18, word: 'Delapan Belas', icon: 'ikan' },
  { value: 19, word: 'Sembilan Belas', icon: 'kue' },
  { value: 20, word: 'Dua Puluh', icon: 'balon' },
];

const COMPARE_TASKS: { a: number; b: number; icon: CountableKind; answer: string; prompt: string }[] = [
  { a: 5, b: 3, icon: 'bintang', answer: '>', prompt: '5 dibanding 3' },
  { a: 2, b: 6, icon: 'ikan', answer: '<', prompt: '2 dibanding 6' },
  { a: 4, b: 4, icon: 'kepiting', answer: '=', prompt: '4 dibanding 4' },
  { a: 8, b: 5, icon: 'apel', answer: '>', prompt: '8 dibanding 5' },
  { a: 3, b: 7, icon: 'wortel', answer: '<', prompt: '3 dibanding 7' },
  { a: 6, b: 6, icon: 'bunga', answer: '=', prompt: '6 dibanding 6' },
  { a: 9, b: 4, icon: 'jeruk', answer: '>', prompt: '9 dibanding 4' },
  { a: 5, b: 10, icon: 'balon', answer: '<', prompt: '5 dibanding 10' },
];

const ADD_TASKS: { a: number; b: number; icon: CountableKind; options: number[] }[] = [
  { a: 2, b: 1, icon: 'apel', options: [2, 3, 4] },
  { a: 2, b: 3, icon: 'jeruk', options: [4, 5, 6] },
  { a: 3, b: 4, icon: 'bintang', options: [6, 7, 8] },
  { a: 4, b: 1, icon: 'pisang', options: [4, 5, 6] },
  { a: 3, b: 3, icon: 'kue', options: [5, 6, 7] },
  { a: 5, b: 2, icon: 'ikan', options: [6, 7, 8] },
  { a: 4, b: 4, icon: 'balon', options: [7, 8, 9] },
  { a: 6, b: 3, icon: 'bunga', options: [8, 9, 10] },
  { a: 5, b: 5, icon: 'hati', options: [9, 10, 11] },
  { a: 7, b: 2, icon: 'wortel', options: [8, 9, 10] },
];

const SUB_TASKS: { total: number; minus: number; icon: CountableKind; options: number[] }[] = [
  { total: 5, minus: 2, icon: 'kue', options: [2, 3, 4] },
  { total: 6, minus: 3, icon: 'apel', options: [2, 3, 4] },
  { total: 7, minus: 2, icon: 'balon', options: [4, 5, 6] },
  { total: 4, minus: 1, icon: 'bintang', options: [2, 3, 4] },
  { total: 8, minus: 3, icon: 'jeruk', options: [4, 5, 6] },
  { total: 9, minus: 4, icon: 'ikan', options: [4, 5, 6] },
  { total: 6, minus: 1, icon: 'pisang', options: [4, 5, 6] },
  { total: 10, minus: 3, icon: 'bunga', options: [6, 7, 8] },
  { total: 7, minus: 4, icon: 'katak', options: [2, 3, 4] },
  { total: 9, minus: 2, icon: 'kepiting', options: [6, 7, 8] },
];

const STORY_TASKS: { text: string; icon: CountableKind; a: number; b: number; op: '+' | '-'; options: number[]; answer: number }[] = [
  {
    text: 'Dina punya 3 jeruk. Ibu memberi 2 jeruk lagi.',
    icon: 'jeruk',
    a: 3,
    b: 2,
    op: '+',
    options: [4, 5, 6],
    answer: 5,
  },
  {
    text: 'Raka punya 6 ikan. Diberi ke adik 2 ikan.',
    icon: 'ikan',
    a: 6,
    b: 2,
    op: '-',
    options: [3, 4, 5],
    answer: 4,
  },
  {
    text: 'Nadia memetik 4 bunga. Lalu memetik 3 bunga lagi.',
    icon: 'bunga',
    a: 4,
    b: 3,
    op: '+',
    options: [6, 7, 8],
    answer: 7,
  },
  {
    text: 'Ada 7 balon di taman. 3 balon terbang tinggi.',
    icon: 'balon',
    a: 7,
    b: 3,
    op: '-',
    options: [3, 4, 5],
    answer: 4,
  },
  {
    text: 'Kiko punya 5 apel. Kiko membeli 4 apel lagi.',
    icon: 'apel',
    a: 5,
    b: 4,
    op: '+',
    options: [8, 9, 10],
    answer: 9,
  },
  {
    text: 'Di piring ada 8 kue. Adik makan 3 kue.',
    icon: 'kue',
    a: 8,
    b: 3,
    op: '-',
    options: [4, 5, 6],
    answer: 5,
  },
  {
    text: 'Kelinci melihat 2 wortel. Lalu menemukan 4 wortel lagi.',
    icon: 'wortel',
    a: 2,
    b: 4,
    op: '+',
    options: [5, 6, 7],
    answer: 6,
  },
  {
    text: 'Ada 9 katak di kolam. 4 katak melompat pergi.',
    icon: 'katak',
    a: 9,
    b: 4,
    op: '-',
    options: [4, 5, 6],
    answer: 5,
  },
];

export const BerhitungPage: React.FC = () => {
  const { activeChild, completedLessonsByChild, markLessonCompleted, audioSettings } = useApp();
  const [tab, setTab] = useState<MathTab>('angka');
  const [selectedNumber, setSelectedNumber] = useState(NUMBERS_1_10[2]);
  const [selectedTeen, setSelectedTeen] = useState(NUMBERS_11_20[0]);
  const [cmpIdx, setCmpIdx] = useState(0);
  const [addIdx, setAddIdx] = useState(0);
  const [subIdx, setSubIdx] = useState(0);
  const [storyIdx, setStoryIdx] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [showCurriculum, setShowCurriculum] = useState(false);

  const speakQuick = (text: string) => {
    if (!audioSettings.enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      u.rate = audioSettings.rate;
      u.volume = audioSettings.volume;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore speech errors
    }
  };

  const completedIds = completedLessonsByChild[activeChild.id] || [];
  const lessons = DEMO_LESSONS.filter((l) => l.moduleType === 'berhitung');

  const switchTab = (next: MathTab) => {
    setTab(next);
    setFeedback('idle');
  };

  const pickRandomNext = (len: number, cur: number) => {
    if (len <= 1) return 0;
    let next = cur;
    while (next === cur) {
      next = Math.floor(Math.random() * len);
    }
    return next;
  };

  const handleFeedback = (ok: boolean, lessonId: string, title: string, advance: () => void) => {
    if (ok) {
      setFeedback('correct');
      markLessonCompleted(activeChild.id, lessonId, 'berhitung', title);
      setTimeout(() => {
        advance();
        setFeedback('idle');
      }, 750);
    } else {
      setFeedback('retry');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-5 lg:px-8 py-4 lg:py-8 space-y-4 lg:space-y-6">
      {/* Underwater Scenic Header */}
      <section className="relative overflow-hidden toy-card border-[#4ADE80] border-b-[#15803D] bg-[#E0F2FE] px-4 py-3 sm:p-5 lg:p-7">
        <img
          src={BRAND_ASSETS.bgUnderwater}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-65 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white/55 via-white/25 to-transparent pointer-events-none"
        />
        <div className="relative flex flex-row items-center justify-between gap-3">
          <div className="space-y-1 text-left min-w-0">
            <span className="inline-flex px-2.5 py-0.5 lg:px-3.5 lg:py-1 rounded-full bg-white/95 border border-[#86EFAC] text-[11px] lg:text-xs font-extrabold text-[#15803D]">
              Level {activeChild.levels.berhitung} · {activeChild.displayName}
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-4xl font-extrabold text-[#0F172A] drop-shadow-[0_2px_0_rgba(255,255,255,0.95)] leading-tight">
              Dunia Berhitung
            </h1>
          </div>
          <Mascot mood="count" size="md" className="float-soft shrink-0" />
        </div>
      </section>

      <AudioControlBar />

      {/* Main Tactile Stage */}
      <section className="toy-card bg-white border-[#86EFAC] border-b-[#16A34A] p-3 sm:p-4 lg:p-7 space-y-4 lg:space-y-6">
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 lg:gap-2" role="tablist" aria-label="Pilih topik berhitung">
          {[
            { key: 'angka', label: '1–10' },
            { key: 'angka-lanjut', label: '11–20' },
            { key: 'banding', label: 'Banding' },
            { key: 'tambah', label: 'Tambah' },
            { key: 'kurang', label: 'Kurang' },
            { key: 'cerita', label: 'Cerita' },
            { key: 'warna', label: 'Warna' },
            { key: 'bentuk', label: 'Bentuk' },
          ].map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchTab(t.key as MathTab)}
                className={`toy-btn min-h-[38px] lg:min-h-[46px] px-1 lg:px-2.5 rounded-xl lg:rounded-2xl text-[11px] sm:text-xs lg:text-sm font-extrabold cursor-pointer whitespace-nowrap ${
                  active
                    ? 'toy-btn-green'
                    : 'bg-[#F0FDF4] border-[#86EFAC] border-b-[#22C55E] text-[#15803D]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* 1. Number Puzzle Strips 1-10 */}
        {tab === 'angka' && (
          <div className="space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Puzzle Angka 1–10</h2>
              <AudioButton text={`Angka ${selectedNumber.word}`} label="Dengar" />
            </div>

            <div className="max-w-xl mx-auto">
              <NumberPuzzleStrip
                value={selectedNumber.value}
                word={selectedNumber.word}
                icon={selectedNumber.icon}
                selected
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 lg:gap-3">
              {NUMBERS_1_10.map((n) => (
                <NumberPuzzleStrip
                  key={n.value}
                  value={n.value}
                  word={n.word}
                  icon={n.icon}
                  compact
                  selected={selectedNumber.value === n.value}
                  onClick={() => {
                    setSelectedNumber(n);
                    speakQuick(`${n.value}. ${n.word}`);
                  }}
                />
              ))}
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() =>
                  markLessonCompleted(activeChild.id, 'count-1', 'berhitung', `Kenal Angka ${selectedNumber.value}`)
                }
                className="toy-btn toy-btn-green inline-flex items-center gap-2 min-h-[42px] lg:min-h-[48px] px-5 lg:px-6 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 lg:w-5 lg:h-5" /> Tandai Selesai (+2 Bintang)
              </button>
            </div>
          </div>
        )}

        {/* 1b. Number Puzzle Strips 11-20 */}
        {tab === 'angka-lanjut' && (
          <div className="space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Puzzle Angka 11–20</h2>
              <AudioButton text={`Angka ${selectedTeen.word}`} label="Dengar" />
            </div>

            <div className="max-w-xl mx-auto">
              <NumberPuzzleStrip
                value={selectedTeen.value}
                word={selectedTeen.word}
                icon={selectedTeen.icon}
                selected
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 lg:gap-3">
              {NUMBERS_11_20.map((n) => (
                <NumberPuzzleStrip
                  key={n.value}
                  value={n.value}
                  word={n.word}
                  icon={n.icon}
                  compact
                  selected={selectedTeen.value === n.value}
                  onClick={() => {
                    setSelectedTeen(n);
                    speakQuick(`${n.value}. ${n.word}`);
                  }}
                />
              ))}
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() =>
                  markLessonCompleted(activeChild.id, 'count-3', 'berhitung', `Kenal Angka ${selectedTeen.value}`)
                }
                className="toy-btn toy-btn-green inline-flex items-center gap-2 min-h-[42px] lg:min-h-[48px] px-5 lg:px-6 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 lg:w-5 lg:h-5" /> Tandai Selesai (+2 Bintang)
              </button>
            </div>
          </div>
        )}

        {/* 2. Banding */}
        {tab === 'banding' && (() => {
          const cur = COMPARE_TASKS[cmpIdx];
          return (
            <div className="space-y-3.5 lg:space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Banyak atau Sedikit?</h2>
                  <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] border border-[#93C5FD] text-[11px] lg:text-xs font-extrabold text-[#1D4ED8] tabular-nums">
                    {cmpIdx + 1} / {COMPARE_TASKS.length}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 lg:gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCmpIdx(pickRandomNext(COMPARE_TASKS.length, cmpIdx));
                      setFeedback('idle');
                    }}
                    className="toy-btn toy-btn-white inline-flex items-center gap-1.5 min-h-[36px] lg:min-h-[40px] px-3 lg:px-3.5 rounded-full text-[11px] lg:text-xs font-extrabold cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" aria-hidden="true" /> Acak
                  </button>
                  <AudioButton text={`${cur.a} dibanding ${cur.b}`} label="Dengar" />
                </div>
              </div>
              <div className="toy-card bg-[#E0F2FE] border-[#38BDF8] border-b-[#0284C7] p-3.5 sm:p-5 lg:p-6 grid grid-cols-[1fr_auto_1fr] gap-2 sm:gap-4 items-center text-center">
                <div className="flex flex-col items-center gap-1.5 lg:gap-2">
                  <span className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0369A1] tabular-nums">{cur.a}</span>
                  <div className="flex flex-wrap justify-center gap-1 lg:gap-1.5">
                    {Array.from({ length: cur.a }).map((_, i) => (
                      <CountableIcon key={i} kind={cur.icon} size={36} className="w-6 h-6 sm:w-7 sm:h-7 lg:w-9 lg:h-9" />
                    ))}
                  </div>
                </div>
                <div className="flex justify-center">
                  <span className="w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-xl lg:rounded-2xl bg-white border-2 border-[#0284C7] border-b-[3px] lg:border-b-[4px] flex items-center justify-center text-lg lg:text-2xl font-extrabold text-[#0369A1]">
                    ?
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1.5 lg:gap-2">
                  <span className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0369A1] tabular-nums">{cur.b}</span>
                  <div className="flex flex-wrap justify-center gap-1 lg:gap-1.5">
                    {Array.from({ length: cur.b }).map((_, i) => (
                      <CountableIcon key={i} kind={cur.icon} size={36} className="w-6 h-6 sm:w-7 sm:h-7 lg:w-9 lg:h-9" />
                    ))}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 lg:gap-3">
                {[
                  { sym: '<', label: '< Kecil' },
                  { sym: '=', label: '= Sama' },
                  { sym: '>', label: '> Besar' },
                ].map((opt) => (
                  <button
                    key={opt.sym}
                    type="button"
                    onClick={() =>
                      handleFeedback(opt.sym === cur.answer, 'count-5', `Perbandingan ${cur.prompt}`, () =>
                        setCmpIdx((i) => (i + 1) % COMPARE_TASKS.length)
                      )
                    }
                    className="toy-btn toy-btn-blue min-h-[48px] lg:min-h-[62px] rounded-xl lg:rounded-2xl text-sm sm:text-base lg:text-xl font-extrabold cursor-pointer"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {/* 3. Tambah */}
        {tab === 'tambah' && (() => {
          const cur = ADD_TASKS[addIdx];
          return (
            <div className="space-y-3.5 lg:space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Ayo Tambah</h2>
                  <span className="px-2 py-0.5 rounded-full bg-[#F0FDF4] border border-[#86EFAC] text-[11px] lg:text-xs font-extrabold text-[#15803D] tabular-nums">
                    {addIdx + 1} / {ADD_TASKS.length}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 lg:gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAddIdx(pickRandomNext(ADD_TASKS.length, addIdx));
                      setFeedback('idle');
                    }}
                    className="toy-btn toy-btn-white inline-flex items-center gap-1.5 min-h-[36px] lg:min-h-[40px] px-3 lg:px-3.5 rounded-full text-[11px] lg:text-xs font-extrabold cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" aria-hidden="true" /> Acak
                  </button>
                  <AudioButton text={`${cur.a} ditambah ${cur.b} sama dengan berapa?`} label="Dengar" />
                </div>
              </div>
              <div className="toy-card bg-[#F0FDF4] border-[#4ADE80] border-b-[#15803D] py-4 lg:py-6 px-3 lg:px-4 flex flex-wrap items-center justify-center gap-2.5 lg:gap-4">
                <div className="flex flex-wrap justify-center gap-1 lg:gap-1.5">
                  {Array.from({ length: cur.a }).map((_, i) => (
                    <CountableIcon key={`a-${i}`} kind={cur.icon} size={42} className="w-7 h-7 sm:w-8 sm:h-8 lg:w-[42px] lg:h-[42px]" />
                  ))}
                </div>
                <span className="text-2xl lg:text-4xl font-extrabold text-[#15803D]">+</span>
                <div className="flex flex-wrap justify-center gap-1 lg:gap-1.5">
                  {Array.from({ length: cur.b }).map((_, i) => (
                    <CountableIcon key={`b-${i}`} kind={cur.icon} size={42} className="w-7 h-7 sm:w-8 sm:h-8 lg:w-[42px] lg:h-[42px]" />
                  ))}
                </div>
                <span className="text-xl lg:text-3xl font-extrabold text-[#15803D]">= ?</span>
              </div>
              <div className="grid grid-cols-3 gap-2 lg:gap-3">
                {cur.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      handleFeedback(opt === cur.a + cur.b, 'count-6', `Tambah ${cur.a} + ${cur.b}`, () =>
                        setAddIdx((i) => (i + 1) % ADD_TASKS.length)
                      )
                    }
                    className="toy-btn toy-btn-blue min-h-[52px] lg:min-h-[68px] rounded-xl lg:rounded-2xl text-2xl lg:text-3xl font-extrabold tabular-nums cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {/* 4. Kurang */}
        {tab === 'kurang' && (() => {
          const cur = SUB_TASKS[subIdx];
          return (
            <div className="space-y-3.5 lg:space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Ayo Kurang</h2>
                  <span className="px-2 py-0.5 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-[11px] lg:text-xs font-extrabold text-[#C2410C] tabular-nums">
                    {subIdx + 1} / {SUB_TASKS.length}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 lg:gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubIdx(pickRandomNext(SUB_TASKS.length, subIdx));
                      setFeedback('idle');
                    }}
                    className="toy-btn toy-btn-white inline-flex items-center gap-1.5 min-h-[36px] lg:min-h-[40px] px-3 lg:px-3.5 rounded-full text-[11px] lg:text-xs font-extrabold cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" aria-hidden="true" /> Acak
                  </button>
                  <AudioButton text={`Ada ${cur.total} diambil ${cur.minus}, sisa berapa?`} label="Dengar" />
                </div>
              </div>
              <div className="toy-card bg-[#FFF7ED] border-[#FB923C] border-b-[#C2410C] py-4 lg:py-6 px-3 lg:px-4 text-center space-y-2.5 lg:space-y-3">
                <div className="flex flex-wrap justify-center gap-1.5 lg:gap-2">
                  {Array.from({ length: cur.total }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`relative ${idx >= cur.total - cur.minus ? 'opacity-30' : ''}`}
                    >
                      <CountableIcon kind={cur.icon} size={44} className="w-8 h-8 sm:w-9 sm:h-9 lg:w-11 lg:h-11" />
                      {idx >= cur.total - cur.minus && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 flex items-center justify-center text-2xl lg:text-3xl font-extrabold text-[#DC2626]"
                        >
                          ×
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <p className="text-lg lg:text-xl font-extrabold text-[#9A3412] tabular-nums">
                  {cur.total} − {cur.minus} = ?
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 lg:gap-3">
                {cur.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      handleFeedback(opt === cur.total - cur.minus, 'count-7', `Kurang ${cur.total} - ${cur.minus}`, () =>
                        setSubIdx((i) => (i + 1) % SUB_TASKS.length)
                      )
                    }
                    className="toy-btn toy-btn-orange min-h-[52px] lg:min-h-[68px] rounded-xl lg:rounded-2xl text-2xl lg:text-3xl font-extrabold tabular-nums cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {/* 5. Cerita */}
        {tab === 'cerita' && (() => {
          const cur = STORY_TASKS[storyIdx];
          return (
            <div className="space-y-3.5 lg:space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Soal Cerita</h2>
                  <span className="px-2 py-0.5 rounded-full bg-[#FEF9C3] border border-[#FACC15] text-[11px] lg:text-xs font-extrabold text-[#854D0E] tabular-nums">
                    {storyIdx + 1} / {STORY_TASKS.length}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 lg:gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStoryIdx(pickRandomNext(STORY_TASKS.length, storyIdx));
                      setFeedback('idle');
                    }}
                    className="toy-btn toy-btn-white inline-flex items-center gap-1.5 min-h-[36px] lg:min-h-[40px] px-3 lg:px-3.5 rounded-full text-[11px] lg:text-xs font-extrabold cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" aria-hidden="true" /> Acak
                  </button>
                  <AudioButton text={cur.text} label="Bacakan" />
                </div>
              </div>
              <div className="toy-card bg-[#FEF9C3] border-[#FACC15] border-b-[#CA8A04] p-4 lg:p-6 text-center space-y-3 lg:space-y-4">
                <p className="text-sm sm:text-base lg:text-xl font-extrabold text-[#1E293B] leading-snug">{cur.text}</p>
                <div className="flex flex-wrap items-center justify-center gap-1.5 lg:gap-2">
                  {Array.from({ length: cur.a }).map((_, idx) => (
                    <CountableIcon
                      key={idx}
                      kind={cur.icon}
                      size={40}
                      className={`w-7 h-7 sm:w-8 sm:h-8 lg:w-10 lg:h-10 ${cur.op === '-' && idx >= cur.a - cur.b ? 'opacity-30' : ''}`}
                    />
                  ))}
                  {cur.op === '+' && (
                    <>
                      <span className="text-lg lg:text-2xl font-extrabold text-[#15803D] px-0.5 lg:px-1">+</span>
                      {Array.from({ length: cur.b }).map((_, idx) => (
                        <CountableIcon key={`p-${idx}`} kind={cur.icon} size={40} className="w-7 h-7 sm:w-8 sm:h-8 lg:w-10 lg:h-10" />
                      ))}
                    </>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 lg:gap-3">
                {cur.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      handleFeedback(opt === cur.answer, 'count-8', 'Soal Cerita Berhitung', () =>
                        setStoryIdx((i) => (i + 1) % STORY_TASKS.length)
                      )
                    }
                    className="toy-btn toy-btn-green min-h-[52px] lg:min-h-[68px] rounded-xl lg:rounded-2xl text-2xl lg:text-3xl font-extrabold tabular-nums cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {/* 6. Warna & 7. Bentuk Dasar */}
        {(tab === 'warna' || tab === 'bentuk') && (
          <ColorShapeExplorer
            mode={tab}
            onSpeak={speakQuick}
            onComplete={(title) =>
              markLessonCompleted(
                activeChild.id,
                tab === 'warna' ? 'count-2' : 'count-4',
                'berhitung',
                title
              )
            }
          />
        )}

        {feedback === 'correct' && (
          <div role="status" className="toy-card bg-[#DCFCE7] border-[#4ADE80] border-b-[#15803D] px-4 py-2.5 lg:px-5 lg:py-3 flex items-center justify-center gap-2 text-sm lg:text-base font-extrabold text-[#15803D]">
            <CheckCircle2 className="w-4 h-4 lg:w-5 lg:h-5 shrink-0" />
            Benar! Hebat sekali!
          </div>
        )}
        {feedback === 'retry' && (
          <div role="status" className="toy-card bg-[#FFF7ED] border-[#FB923C] border-b-[#C2410C] px-4 py-2.5 lg:px-5 lg:py-3 flex items-center justify-center gap-2 text-sm lg:text-base font-extrabold text-[#C2410C]">
            <HelpCircle className="w-4 h-4 lg:w-5 lg:h-5 shrink-0" />
            Yuk hitung pelan-pelan lagi!
          </div>
        )}
      </section>

      {/* Collapsible Curriculum List */}
      <section className="toy-card bg-white border-[#E2E8F0] border-b-[#CBD5E1] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowCurriculum((v) => !v)}
          aria-expanded={showCurriculum}
          className="w-full px-4 py-3 lg:px-5 lg:py-4 flex items-center justify-between text-left cursor-pointer"
        >
          <span className="text-sm lg:text-base font-extrabold text-[#1E293B]">
            Daftar Materi Orang Tua ({lessons.length})
          </span>
          <ChevronDown
            className={`w-4 h-4 lg:w-5 lg:h-5 text-[#64748B] transition-transform ${showCurriculum ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        {showCurriculum && (
          <div className="px-4 pb-4 lg:px-5 lg:pb-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-3 border-t border-[#F1F5F9] pt-3 lg:pt-4">
            {lessons.map((lesson, idx) => {
              const done = completedIds.includes(lesson.id);
              return (
                <article key={lesson.id} className="rounded-xl lg:rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 lg:p-4 flex items-start justify-between gap-2.5">
                  <div>
                    <p className="text-[11px] lg:text-xs font-bold text-[#64748B]">
                      {String(idx + 1).padStart(2, '0')}. Level {lesson.level} · {lesson.stageLabel}
                    </p>
                    <h3 className="text-xs lg:text-sm font-extrabold text-[#1E293B] mt-0.5">{lesson.title}</h3>
                  </div>
                  <span className={`text-[11px] lg:text-xs font-extrabold shrink-0 ${done ? 'text-[#15803D]' : 'text-[#64748B]'}`}>
                    {done ? 'Selesai' : 'Belum'}
                  </span>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
