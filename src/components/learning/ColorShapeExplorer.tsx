import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle2, HelpCircle, Shuffle } from 'lucide-react';
import { AudioButton } from '../audio/AudioButton';
import { CountableIcon, type CountableKind } from './CountableIcon';

export interface ColorItem {
  id: string;
  name: string;
  hex: string;
  borderHex: string;
  badgeBg: string;
  textOnSwatch: string;
  exampleIcon: CountableKind;
  exampleWord: string;
}

export interface ShapeItem {
  id: string;
  name: string;
  sidesLabel: string;
  fill: string;
  stroke: string;
  exampleWord: string;
  exampleIcon: CountableKind;
}

const COLORS: ColorItem[] = [
  { id: 'merah', name: 'Merah', hex: '#DC2626', borderHex: '#991B1B', badgeBg: '#FEE2E2', textOnSwatch: '#FFFFFF', exampleIcon: 'apel', exampleWord: 'Apel merah' },
  { id: 'biru', name: 'Biru', hex: '#2563EB', borderHex: '#1E40AF', badgeBg: '#DBEAFE', textOnSwatch: '#FFFFFF', exampleIcon: 'balon', exampleWord: 'Balon biru' },
  { id: 'kuning', name: 'Kuning', hex: '#FACC15', borderHex: '#CA8A04', badgeBg: '#FEF9C3', textOnSwatch: '#713F12', exampleIcon: 'pisang', exampleWord: 'Pisang kuning' },
  { id: 'hijau', name: 'Hijau', hex: '#15803D', borderHex: '#166534', badgeBg: '#DCFCE7', textOnSwatch: '#FFFFFF', exampleIcon: 'daun', exampleWord: 'Daun hijau' },
  { id: 'oranye', name: 'Oranye', hex: '#FB923C', borderHex: '#C2410C', badgeBg: '#FFEDD5', textOnSwatch: '#431407', exampleIcon: 'jeruk', exampleWord: 'Jeruk oranye' },
  { id: 'ungu', name: 'Ungu', hex: '#7E22CE', borderHex: '#581C87', badgeBg: '#F3E8FF', textOnSwatch: '#FFFFFF', exampleIcon: 'bunga', exampleWord: 'Bunga ungu' },
  { id: 'pink', name: 'Merah Muda', hex: '#F472B6', borderHex: '#BE185D', badgeBg: '#FCE7F3', textOnSwatch: '#500724', exampleIcon: 'hati', exampleWord: 'Hati merah muda' },
  { id: 'cokelat', name: 'Cokelat', hex: '#92400E', borderHex: '#78350F', badgeBg: '#FEF3C7', textOnSwatch: '#FFFFFF', exampleIcon: 'roti', exampleWord: 'Roti cokelat' },
  { id: 'hitam', name: 'Hitam', hex: '#1E293B', borderHex: '#0F172A', badgeBg: '#E2E8F0', textOnSwatch: '#FFFFFF', exampleIcon: 'kucing', exampleWord: 'Kucing hitam' },
  { id: 'putih', name: 'Putih', hex: '#FFFFFF', borderHex: '#94A3B8', badgeBg: '#F1F5F9', textOnSwatch: '#1E293B', exampleIcon: 'awan', exampleWord: 'Awan putih' },
];

const SHAPES: ShapeItem[] = [
  { id: 'lingkaran', name: 'Lingkaran', sidesLabel: '0 Sisi', fill: '#3B82F6', stroke: '#1D4ED8', exampleWord: 'Bola', exampleIcon: 'bola' },
  { id: 'persegi', name: 'Persegi', sidesLabel: '4 Sisi Sama', fill: '#FB923C', stroke: '#C2410C', exampleWord: 'Buku', exampleIcon: 'buku' },
  { id: 'segitiga', name: 'Segitiga', sidesLabel: '3 Sisi', fill: '#22C55E', stroke: '#15803D', exampleWord: 'Atap rumah', exampleIcon: 'rumah' },
  { id: 'persegi-panjang', name: 'Persegi Panjang', sidesLabel: '4 Sisi', fill: '#A855F7', stroke: '#7E22CE', exampleWord: 'Meja', exampleIcon: 'meja' },
  { id: 'bintang', name: 'Bintang', sidesLabel: '5 Sudut', fill: '#FACC15', stroke: '#CA8A04', exampleWord: 'Bintang langit', exampleIcon: 'bintang' },
  { id: 'hati', name: 'Hati', sidesLabel: 'Lengkung', fill: '#F472B6', stroke: '#BE185D', exampleWord: 'Tanda sayang', exampleIcon: 'hati' },
  { id: 'oval', name: 'Oval', sidesLabel: 'Lonjong', fill: '#22D3EE', stroke: '#0891B2', exampleWord: 'Balon', exampleIcon: 'balon' },
  { id: 'belah-ketupat', name: 'Belah Ketupat', sidesLabel: '4 Sisi Miring', fill: '#EF4444', stroke: '#B91C1C', exampleWord: 'Layang-layang', exampleIcon: 'yoyo' },
];

const COLOR_QUIZ_ROUNDS: { targetId: string; optionIds: string[] }[] = [
  { targetId: 'merah', optionIds: ['merah', 'biru', 'hijau'] },
  { targetId: 'kuning', optionIds: ['ungu', 'kuning', 'hitam'] },
  { targetId: 'biru', optionIds: ['oranye', 'putih', 'biru'] },
  { targetId: 'hijau', optionIds: ['hijau', 'pink', 'cokelat'] },
  { targetId: 'ungu', optionIds: ['merah', 'ungu', 'kuning'] },
  { targetId: 'oranye', optionIds: ['biru', 'hijau', 'oranye'] },
];

const SHAPE_QUIZ_ROUNDS: { targetId: string; optionIds: string[] }[] = [
  { targetId: 'lingkaran', optionIds: ['lingkaran', 'persegi', 'segitiga'] },
  { targetId: 'segitiga', optionIds: ['oval', 'segitiga', 'bintang'] },
  { targetId: 'persegi', optionIds: ['persegi', 'hati', 'belah-ketupat'] },
  { targetId: 'bintang', optionIds: ['lingkaran', 'persegi-panjang', 'bintang'] },
  { targetId: 'hati', optionIds: ['segitiga', 'hati', 'oval'] },
  { targetId: 'persegi-panjang', optionIds: ['persegi-panjang', 'belah-ketupat', 'lingkaran'] },
];

const ShapeGraphic: React.FC<{ shape: ShapeItem; size?: number; className?: string }> = ({
  shape,
  size = 84,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    aria-hidden="true"
    className={`shrink-0 drop-shadow-[0_3px_0_rgba(15,23,42,0.12)] ${className}`}
  >
    {shape.id === 'lingkaran' && (
      <>
        <circle cx="50" cy="50" r="38" fill={shape.fill} stroke={shape.stroke} strokeWidth="6" />
        <path d="M29 39C33 28 42 23 52 23" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.65" fill="none" />
      </>
    )}
    {shape.id === 'persegi' && (
      <>
        <rect x="16" y="16" width="68" height="68" rx="12" fill={shape.fill} stroke={shape.stroke} strokeWidth="6" />
        <line x1="28" y1="28" x2="54" y2="28" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
      </>
    )}
    {shape.id === 'segitiga' && (
      <>
        <polygon points="50,14 88,82 12,82" fill={shape.fill} stroke={shape.stroke} strokeWidth="6" strokeLinejoin="round" />
        <line x1="42" y1="36" x2="31" y2="57" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
      </>
    )}
    {shape.id === 'persegi-panjang' && (
      <>
        <rect x="8" y="25" width="84" height="50" rx="12" fill={shape.fill} stroke={shape.stroke} strokeWidth="6" />
        <line x1="22" y1="37" x2="52" y2="37" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.6" />
      </>
    )}
    {shape.id === 'bintang' && (
      <>
        <polygon
          points="50,10 61,36 90,38 68,57 75,86 50,70 25,86 32,57 10,38 39,36"
          fill={shape.fill}
          stroke={shape.stroke}
          strokeWidth="5.5"
          strokeLinejoin="round"
        />
        <line x1="45" y1="28" x2="39" y2="41" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" opacity="0.7" />
      </>
    )}
    {shape.id === 'hati' && (
      <>
        <path
          d="M50 84C50 84 14 60 14 36C14 22 25 14 36 14C43 14 48 18 50 23C52 18 57 14 64 14C75 14 86 22 86 36C86 60 50 84 50 84Z"
          fill={shape.fill}
          stroke={shape.stroke}
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path d="M27 33C27 27 32 23 37 23" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" opacity="0.65" fill="none" />
      </>
    )}
    {shape.id === 'oval' && (
      <>
        <ellipse cx="50" cy="50" rx="42" ry="27" fill={shape.fill} stroke={shape.stroke} strokeWidth="6" />
        <path d="M26 40C33 33 44 31 54 31" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.65" fill="none" />
      </>
    )}
    {shape.id === 'belah-ketupat' && (
      <>
        <polygon points="50,10 86,50 50,90 14,50" fill={shape.fill} stroke={shape.stroke} strokeWidth="6" strokeLinejoin="round" />
        <line x1="44" y1="28" x2="32" y2="42" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" opacity="0.65" />
      </>
    )}
  </svg>
);

interface ColorShapeExplorerProps {
  mode: 'warna' | 'bentuk';
  onSpeak: (text: string) => void;
  onComplete: (title: string) => void;
}

export const ColorShapeExplorer: React.FC<ColorShapeExplorerProps> = ({
  mode,
  onSpeak,
  onComplete,
}) => {
  const [subMode, setSubMode] = useState<'kenal' | 'tebak'>('kenal');
  const [selectedColor, setSelectedColor] = useState<ColorItem>(COLORS[0]);
  const [selectedShape, setSelectedShape] = useState<ShapeItem>(SHAPES[0]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'retry'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setSubMode('kenal');
    setQuizIdx(0);
    setFeedback('idle');
  }, [mode]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const pickRandomNext = (len: number, cur: number) => {
    if (len <= 1) return 0;
    let next = cur;
    while (next === cur) {
      next = Math.floor(Math.random() * len);
    }
    return next;
  };

  const handleQuizAnswer = (isCorrect: boolean, maxLen: number, label: string) => {
    if (feedback === 'correct') return;
    if (isCorrect) {
      setFeedback('correct');
      onComplete(label);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setQuizIdx((i) => (i + 1) % maxLen);
        setFeedback('idle');
      }, 750);
    } else {
      setFeedback('retry');
    }
  };

  if (mode === 'warna') {
    const round = COLOR_QUIZ_ROUNDS[quizIdx];
    const targetColor = COLORS.find((c) => c.id === round.targetId)!;

    return (
      <div className="space-y-4 lg:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">
            {subMode === 'kenal' ? 'Kenal 10 Warna' : 'Tebak Warna'}
          </h2>
          <div className="flex items-center gap-1.5 lg:gap-2" role="group" aria-label="Pilih mode warna">
            <button
              type="button"
              onClick={() => {
                setSubMode('kenal');
                setFeedback('idle');
              }}
              className={`toy-btn min-h-[36px] lg:min-h-[44px] px-3 lg:px-4 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer ${
                subMode === 'kenal' ? 'toy-btn-blue' : 'toy-btn-white text-[#1E293B]'
              }`}
            >
              Kenal
            </button>
            <button
              type="button"
              onClick={() => {
                setSubMode('tebak');
                setFeedback('idle');
              }}
              className={`toy-btn min-h-[36px] lg:min-h-[44px] px-3 lg:px-4 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer ${
                subMode === 'tebak' ? 'toy-btn-orange' : 'toy-btn-white text-[#1E293B]'
              }`}
            >
              Tebak Warna
            </button>
          </div>
        </div>

        {subMode === 'kenal' ? (
          <>
            <div
              className="toy-card p-3.5 sm:p-5 lg:p-7 flex flex-row items-center justify-center gap-4 lg:gap-6"
              style={{
                backgroundColor: selectedColor.badgeBg,
                borderColor: selectedColor.borderHex,
                borderBottomColor: selectedColor.borderHex,
              }}
            >
              <div
                aria-hidden="true"
                className="w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 rounded-2xl lg:rounded-3xl border-[3px] lg:border-4 border-b-[5px] lg:border-b-[8px] flex items-center justify-center shadow-sm shrink-0"
                style={{
                  backgroundColor: selectedColor.hex,
                  borderColor: selectedColor.borderHex,
                }}
              >
                <span className="text-xs sm:text-sm lg:text-base font-extrabold text-center px-1.5" style={{ color: selectedColor.textOnSwatch }}>
                  {selectedColor.name}
                </span>
              </div>
              <div className="flex flex-col items-start gap-1.5 lg:gap-2.5 text-left min-w-0">
                <div className="flex items-center gap-2 lg:gap-3">
                  <CountableIcon kind={selectedColor.exampleIcon} size={58} className="w-10 h-10 sm:w-12 sm:h-12 lg:w-[58px] lg:h-[58px]" />
                  <div>
                    <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#0F172A] leading-tight">{selectedColor.name}</p>
                    <p className="text-xs lg:text-sm font-bold text-[#475569]">{selectedColor.exampleWord}</p>
                  </div>
                </div>
                <AudioButton
                  text={`Warna ${selectedColor.name}. Contohnya ${selectedColor.exampleWord}.`}
                  label="Dengar"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 lg:gap-3">
              {COLORS.map((color) => {
                const isSelected = selectedColor.id === color.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => {
                      setSelectedColor(color);
                      onSpeak(`${color.name}. ${color.exampleWord}`);
                    }}
                    className={`toy-btn rounded-xl lg:rounded-2xl p-2 lg:p-3 min-h-[62px] sm:min-h-[72px] lg:min-h-[96px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-transform ${
                      isSelected ? 'ring-3 lg:ring-4 ring-[#FACC15] -translate-y-0.5' : ''
                    }`}
                    style={{
                      backgroundColor: color.hex,
                      borderColor: color.borderHex,
                      borderBottomColor: color.borderHex,
                      color: color.textOnSwatch,
                    }}
                  >
                    <span className="text-xs lg:text-sm font-extrabold">{color.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => onComplete(`Kenal Warna ${selectedColor.name}`)}
                className="toy-btn toy-btn-green inline-flex items-center gap-2 min-h-[42px] lg:min-h-[48px] px-5 lg:px-6 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 lg:w-5 lg:h-5" /> Tandai Selesai (+2 Bintang)
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-3.5 lg:space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 lg:px-3 lg:py-1 rounded-full bg-[#FFF7ED] border border-[#FDBA74] text-[11px] lg:text-xs font-extrabold text-[#C2410C] tabular-nums">
                {quizIdx + 1} / {COLOR_QUIZ_ROUNDS.length} · Pilih yang Benar
              </span>
              <div className="flex items-center gap-1.5 lg:gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuizIdx(pickRandomNext(COLOR_QUIZ_ROUNDS.length, quizIdx));
                    setFeedback('idle');
                  }}
                  className="toy-btn toy-btn-white inline-flex items-center gap-1.5 min-h-[36px] lg:min-h-[44px] px-3 lg:px-4 rounded-full text-[11px] lg:text-xs font-extrabold cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" aria-hidden="true" /> Acak
                </button>
                <AudioButton text={`Mana warna ${targetColor.name}?`} label="Dengar" />
              </div>
            </div>

            <div className="toy-card bg-[#FFFDF7] border-[#FACC15] border-b-[#CA8A04] py-4 lg:py-6 px-4 text-center space-y-1">
              <p className="text-[11px] lg:text-xs font-extrabold text-[#92400E]">Sentuh kotak warna</p>
              <p className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F172A]">{targetColor.name}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 lg:gap-4">
              {round.optionIds.map((optId) => {
                const c = COLORS.find((item) => item.id === optId)!;
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={feedback === 'correct'}
                    aria-label={`Pilih warna ${c.name}`}
                    onClick={() =>
                      handleQuizAnswer(c.id === targetColor.id, COLOR_QUIZ_ROUNDS.length, `Tebak Warna ${targetColor.name}`)
                    }
                    className="toy-btn min-h-[82px] sm:min-h-[96px] lg:min-h-[124px] rounded-2xl lg:rounded-3xl flex flex-col items-center justify-center gap-1.5 disabled:opacity-65 cursor-pointer"
                    style={{
                      backgroundColor: c.hex,
                      borderColor: c.borderHex,
                      borderBottomColor: c.borderHex,
                    }}
                  >
                    <CountableIcon kind={c.exampleIcon} size={38} className="w-8 h-8 lg:w-[38px] lg:h-[38px] drop-shadow-sm" />
                  </button>
                );
              })}
            </div>
          </div>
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
            Yuk coba pilih warna lain!
          </div>
        )}
      </div>
    );
  }

  const shapeRound = SHAPE_QUIZ_ROUNDS[quizIdx];
  const targetShape = SHAPES.find((s) => s.id === shapeRound.targetId)!;

  return (
    <div className="space-y-4 lg:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">
          {subMode === 'kenal' ? 'Kenal 8 Bentuk' : 'Tebak Bentuk'}
        </h2>
        <div className="flex items-center gap-1.5 lg:gap-2" role="group" aria-label="Pilih mode bentuk">
          <button
            type="button"
            onClick={() => {
              setSubMode('kenal');
              setFeedback('idle');
            }}
            className={`toy-btn min-h-[36px] lg:min-h-[44px] px-3 lg:px-4 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer ${
              subMode === 'kenal' ? 'toy-btn-blue' : 'toy-btn-white text-[#1E293B]'
            }`}
          >
            Kenal
          </button>
          <button
            type="button"
            onClick={() => {
              setSubMode('tebak');
              setFeedback('idle');
            }}
            className={`toy-btn min-h-[36px] lg:min-h-[44px] px-3 lg:px-4 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer ${
              subMode === 'tebak' ? 'toy-btn-violet' : 'toy-btn-white text-[#1E293B]'
            }`}
          >
            Tebak Bentuk
          </button>
        </div>
      </div>

      {subMode === 'kenal' ? (
        <>
          <div className="toy-card bg-[#F0F9FF] border-[#7DD3FC] border-b-[#0284C7] p-4 sm:p-5 lg:p-7 flex flex-row items-center justify-center gap-4 lg:gap-6">
            <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 rounded-2xl lg:rounded-3xl bg-white border-2 border-[#BAE6FD] flex items-center justify-center shadow-sm shrink-0">
              <ShapeGraphic shape={selectedShape} size={96} className="w-14 h-14 sm:w-16 sm:h-16 lg:w-24 lg:h-24" />
            </div>
            <div className="flex flex-col items-start gap-1.5 lg:gap-2 text-left min-w-0">
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#7DD3FC] text-[11px] lg:text-xs font-extrabold text-[#0369A1]">
                {selectedShape.sidesLabel}
              </span>
              <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#0F172A] leading-tight">{selectedShape.name}</p>
              <div className="flex items-center gap-1.5 lg:gap-2 text-xs lg:text-sm font-bold text-[#475569]">
                <CountableIcon kind={selectedShape.exampleIcon} size={30} className="w-6 h-6 lg:w-[30px] lg:h-[30px]" />
                <span>Seperti {selectedShape.exampleWord}</span>
              </div>
              <AudioButton
                text={`Ini bentuk ${selectedShape.name}, seperti ${selectedShape.exampleWord}.`}
                label="Dengar"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 lg:gap-3">
            {SHAPES.map((shape) => {
              const isSelected = selectedShape.id === shape.id;
              return (
                <button
                  key={shape.id}
                  type="button"
                  onClick={() => {
                    setSelectedShape(shape);
                    onSpeak(`${shape.name}. ${shape.sidesLabel}`);
                  }}
                  className={`toy-btn toy-btn-white rounded-xl lg:rounded-2xl p-2.5 lg:p-3.5 min-h-[88px] lg:min-h-[120px] flex flex-col items-center justify-center gap-1.5 lg:gap-2 cursor-pointer ${
                    isSelected ? 'ring-3 lg:ring-4 ring-[#FACC15] border-[#0284C7] border-b-[#0369A1]' : ''
                  }`}
                >
                  <ShapeGraphic shape={shape} size={58} className="w-10 h-10 lg:w-[58px] lg:h-[58px]" />
                  <span className="text-xs lg:text-sm font-extrabold text-[#1E293B] text-center leading-tight">{shape.name}</span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => onComplete(`Kenal Bentuk ${selectedShape.name}`)}
              className="toy-btn toy-btn-green inline-flex items-center gap-2 min-h-[42px] lg:min-h-[48px] px-5 lg:px-6 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 lg:w-5 lg:h-5" /> Tandai Selesai (+2 Bintang)
            </button>
          </div>
        </>
      ) : (
        <div className="space-y-3.5 lg:space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 lg:px-3 lg:py-1 rounded-full bg-[#F5F3FF] border border-[#C4B5FD] text-[11px] lg:text-xs font-extrabold text-[#6D28D9] tabular-nums">
              {quizIdx + 1} / {SHAPE_QUIZ_ROUNDS.length} · Bentuk Apa Ini?
            </span>
            <div className="flex items-center gap-1.5 lg:gap-2">
              <button
                type="button"
                onClick={() => {
                  setQuizIdx(pickRandomNext(SHAPE_QUIZ_ROUNDS.length, quizIdx));
                  setFeedback('idle');
                }}
                className="toy-btn toy-btn-white inline-flex items-center gap-1.5 min-h-[36px] lg:min-h-[44px] px-3 lg:px-4 rounded-full text-[11px] lg:text-xs font-extrabold cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" /> Acak
              </button>
              <AudioButton text="Ayo tebak, bentuk apa gambar ini?" label="Dengar" />
            </div>
          </div>

          <div className="toy-card bg-[#F5F3FF] border-[#A78BFA] border-b-[#6D28D9] py-5 lg:py-7 flex flex-col items-center justify-center gap-2">
            <ShapeGraphic shape={targetShape} size={120} className="w-20 h-20 sm:w-24 sm:h-24 lg:w-[120px] lg:h-[120px]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 lg:gap-3">
            {shapeRound.optionIds.map((optId) => {
              const s = SHAPES.find((item) => item.id === optId)!;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={feedback === 'correct'}
                  onClick={() =>
                    handleQuizAnswer(s.id === targetShape.id, SHAPE_QUIZ_ROUNDS.length, `Tebak Bentuk ${targetShape.name}`)
                  }
                  className="toy-btn toy-btn-violet min-h-[48px] lg:min-h-[62px] rounded-xl lg:rounded-2xl text-sm sm:text-base lg:text-lg font-extrabold disabled:opacity-65 cursor-pointer"
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </div>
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
          Yuk coba tebak lagi!
        </div>
      )}
    </div>
  );
};
