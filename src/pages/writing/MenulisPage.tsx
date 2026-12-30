import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { BRAND_ASSETS } from '../../constants/assets';
import { DEMO_LESSONS } from '../../constants/demoData';
import { useApp } from '../../contexts/AppContext';
import { Mascot } from '../../components/mascot/Mascot';
import { AudioControlBar } from '../../components/audio/AudioControlBar';
import { AudioButton } from '../../components/audio/AudioButton';
import { TracingCanvas, type TracingGuide } from '../../components/learning/TracingCanvas';
import { CountableIcon, type CountableKind } from '../../components/learning/CountableIcon';

type WriteCategory = 'garis' | 'kapital' | 'kecil' | 'angka' | 'kata' | 'kalimat';

const LINE_GUIDES: TracingGuide[] = [
  { id: 'h-line', label: 'Mendatar', type: 'horizontal' },
  { id: 'v-line', label: 'Tegak', type: 'vertical' },
  { id: 'wave', label: 'Lengkung', type: 'wave' },
  { id: 'diag', label: 'Diagonal', type: 'diagonal' },
  { id: 'zig', label: 'Zigzag', type: 'zigzag' },
  { id: 'circle', label: 'Lingkaran', type: 'circle' },
  { id: 'pola-m', label: 'Pola M', type: 'letter', glyph: 'M' },
];

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz'.split('');
const DIGITS = '0123456789'.split('');

const WORD_ITEMS: { text: string; icon: CountableKind }[] = [
  { text: 'buku', icon: 'buku' },
  { text: 'bola', icon: 'bola' },
  { text: 'roti', icon: 'roti' },
  { text: 'topi', icon: 'topi' },
  { text: 'sapi', icon: 'sapi' },
  { text: 'mata', icon: 'mata' },
  { text: 'apel', icon: 'apel' },
  { text: 'ikan', icon: 'ikan' },
  { text: 'rumah', icon: 'rumah' },
  { text: 'meja', icon: 'meja' },
  { text: 'kucing', icon: 'kucing' },
  { text: 'nanas', icon: 'nanas' },
  { text: 'lampu', icon: 'lampu' },
  { text: 'pohon', icon: 'pohon' },
  { text: 'mobil', icon: 'mobil' },
];

const SENTENCE_ITEMS: { text: string; icon: CountableKind }[] = [
  { text: 'Saya suka baca.', icon: 'buku' },
  { text: 'Ibu beli roti.', icon: 'roti' },
  { text: 'Bola Budi biru.', icon: 'bola' },
  { text: 'Kiko anak pintar.', icon: 'bintang' },
  { text: 'Raka naik sepeda.', icon: 'sepeda' },
  { text: 'Nadia rawat bunga.', icon: 'bunga' },
];

export const MenulisPage: React.FC = () => {
  const { activeChild, completedLessonsByChild, markLessonCompleted } = useApp();
  const [category, setCategory] = useState<WriteCategory>('garis');
  const [activeGuide, setActiveGuide] = useState<TracingGuide>(LINE_GUIDES[0]);
  const [showCurriculum, setShowCurriculum] = useState(false);

  const completedIds = completedLessonsByChild[activeChild.id] || [];
  const lessons = DEMO_LESSONS.filter((l) => l.moduleType === 'menulis');

  const selectCategory = (cat: WriteCategory) => {
    setCategory(cat);
    if (cat === 'garis') setActiveGuide(LINE_GUIDES[0]);
    if (cat === 'kapital') setActiveGuide({ id: 'cap-A', label: 'Huruf A', type: 'letter', glyph: 'A' });
    if (cat === 'kecil') setActiveGuide({ id: 'low-a', label: 'Huruf a', type: 'letter', glyph: 'a' });
    if (cat === 'angka') setActiveGuide({ id: 'num-1', label: 'Angka 1', type: 'letter', glyph: '1' });
    if (cat === 'kata') setActiveGuide({ id: 'word-buku', label: 'Kata buku', type: 'letter', glyph: 'buku' });
    if (cat === 'kalimat') {
      setActiveGuide({
        id: 'sent-0',
        label: SENTENCE_ITEMS[0].text,
        type: 'letter',
        glyph: SENTENCE_ITEMS[0].text,
      });
    }
  };

  const handleLessonFinish = () => {
    const mapId: Record<WriteCategory, string> = {
      garis: 'write-1',
      kapital: 'write-3',
      kecil: 'write-4',
      angka: 'write-5',
      kata: 'write-6',
      kalimat: 'write-7',
    };
    markLessonCompleted(activeChild.id, mapId[category], 'menulis', `Menulis: ${activeGuide.label}`);
  };

  const activeWordItem = category === 'kata' ? WORD_ITEMS.find((w) => `word-${w.text}` === activeGuide.id) : undefined;
  const activeSentenceItem =
    category === 'kalimat' ? SENTENCE_ITEMS.find((s, i) => `sent-${i}` === activeGuide.id) : undefined;

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-5 lg:px-8 py-4 lg:py-8 space-y-4 lg:space-y-6">
      {/* Meadow Scenic Banner */}
      <section className="relative overflow-hidden toy-card border-[#FB923C] border-b-[#C2410C] bg-[#FFF7ED] px-4 py-3 sm:p-5 lg:p-7">
        <img
          src={BRAND_ASSETS.bgMeadow}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white/60 via-white/25 to-transparent pointer-events-none"
        />
        <div className="relative flex flex-row items-center justify-between gap-3">
          <div className="space-y-1 text-left min-w-0">
            <span className="inline-flex px-2.5 py-0.5 lg:px-3.5 lg:py-1 rounded-full bg-white/95 border border-[#FDBA74] text-[11px] lg:text-xs font-extrabold text-[#C2410C]">
              Level {activeChild.levels.menulis} · {activeChild.displayName}
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-4xl font-extrabold text-[#1E293B] drop-shadow-[0_2px_0_rgba(255,255,255,0.95)] leading-tight">
              Dunia Menulis
            </h1>
          </div>
          <Mascot mood="write" size="md" className="float-soft shrink-0" />
        </div>
      </section>

      <AudioControlBar />

      {/* Main Tactile Writing Stage */}
      <section className="toy-card bg-white border-[#FDBA74] border-b-[#EA580C] p-3 sm:p-4 lg:p-7 space-y-3.5 lg:space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 lg:gap-3">
          <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-1.5 lg:gap-2 w-full sm:w-auto" role="tablist" aria-label="Kategori latihan menulis">
            {[
              { key: 'garis', label: 'Garis' },
              { key: 'kapital', label: 'A–Z' },
              { key: 'kecil', label: 'a–z' },
              { key: 'angka', label: '0–9' },
              { key: 'kata', label: 'Kata' },
              { key: 'kalimat', label: 'Kalimat' },
            ].map((t) => {
              const active = category === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectCategory(t.key as WriteCategory)}
                  className={`toy-btn min-h-[38px] lg:min-h-[46px] px-2.5 lg:px-4 rounded-xl lg:rounded-2xl text-xs lg:text-sm font-extrabold cursor-pointer whitespace-nowrap ${
                    active
                      ? 'toy-btn-orange'
                      : 'bg-[#FFF7ED] border-[#FDBA74] border-b-[#FB923C] text-[#9A3412]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          <AudioButton text={`Ayo tebalkan ${activeGuide.label}`} label="Dengar" />
        </div>

        {/* Sub-pickers */}
        {category === 'garis' && (
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-1.5 lg:gap-2">
            {LINE_GUIDES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGuide(g)}
                className={`toy-tile min-h-[38px] lg:min-h-[48px] px-2 lg:px-3 text-[11px] sm:text-xs lg:text-sm font-extrabold cursor-pointer ${
                  activeGuide.id === g.id
                    ? 'bg-[#FEF08A] border-[#CA8A04] border-b-[#A16207] text-[#422006]'
                    : 'bg-white border-[#CBD5E1] border-b-[#94A3B8] text-[#334155]'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        )}

        {(category === 'kapital' || category === 'kecil') && (
          <div className="grid grid-cols-7 sm:grid-cols-9 md:grid-cols-13 gap-1 lg:gap-1.5">
            {(category === 'kapital' ? UPPERCASE : LOWERCASE).map((ch) => {
              const id = `${category}-${ch}`;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() =>
                    setActiveGuide({
                      id,
                      label: category === 'kapital' ? `Huruf ${ch}` : `Huruf kecil ${ch}`,
                      type: 'letter',
                      glyph: ch,
                    })
                  }
                  className={`toy-tile min-h-[36px] lg:min-h-[44px] text-sm lg:text-base font-extrabold cursor-pointer ${
                    activeGuide.id === id
                      ? 'bg-[#FB923C] border-[#C2410C] border-b-[#9A3412] text-white'
                      : 'bg-[#FFFDF7] border-[#FED7AA] border-b-[#FDBA74] text-[#1E293B]'
                  }`}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        )}

        {category === 'angka' && (
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 lg:gap-2">
            {DIGITS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setActiveGuide({ id: `num-${d}`, label: `Angka ${d}`, type: 'letter', glyph: d })}
                className={`toy-tile min-h-[40px] lg:min-h-[48px] text-lg lg:text-xl font-extrabold tabular-nums cursor-pointer ${
                  activeGuide.id === `num-${d}`
                    ? 'bg-[#FB923C] border-[#C2410C] border-b-[#9A3412] text-white'
                    : 'bg-[#FFFDF7] border-[#FED7AA] border-b-[#FDBA74] text-[#1E293B]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        )}

        {category === 'kata' && (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 lg:gap-2.5">
            {WORD_ITEMS.map((w) => (
              <button
                key={w.text}
                type="button"
                onClick={() => setActiveGuide({ id: `word-${w.text}`, label: `Kata ${w.text}`, type: 'letter', glyph: w.text })}
                className={`toy-tile p-2 lg:p-2.5 flex flex-col items-center gap-0.5 lg:gap-1 cursor-pointer ${
                  activeGuide.id === `word-${w.text}`
                    ? 'bg-[#FEF08A] border-[#CA8A04] border-b-[#A16207]'
                    : 'bg-white border-[#CBD5E1] border-b-[#94A3B8]'
                }`}
              >
                <CountableIcon kind={w.icon} size={36} className="w-7 h-7 lg:w-9 lg:h-9" />
                <span className="text-[11px] lg:text-xs font-extrabold text-[#1E293B]">{w.text}</span>
              </button>
            ))}
          </div>
        )}

        {category === 'kalimat' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 lg:gap-2.5">
            {SENTENCE_ITEMS.map((s, idx) => (
              <button
                key={s.text}
                type="button"
                onClick={() => setActiveGuide({ id: `sent-${idx}`, label: s.text, type: 'letter', glyph: s.text })}
                className={`toy-tile min-h-[44px] lg:min-h-[54px] px-3 py-2 lg:px-3.5 lg:py-2.5 flex items-center gap-2.5 lg:gap-3 text-left font-extrabold cursor-pointer ${
                  activeGuide.id === `sent-${idx}`
                    ? 'bg-[#FEF08A] border-[#CA8A04] border-b-[#A16207] text-[#422006]'
                    : 'bg-white border-[#CBD5E1] border-b-[#94A3B8] text-[#1E293B]'
                }`}
              >
                <CountableIcon kind={s.icon} size={34} className="w-6 h-6 lg:w-[34px] lg:h-[34px]" />
                <span className="text-xs lg:text-sm">{s.text}</span>
              </button>
            ))}
          </div>
        )}

        {activeWordItem && (
          <div className="flex items-center justify-center gap-3 py-1">
            <CountableIcon kind={activeWordItem.icon} size={52} />
            <span className="text-2xl font-extrabold text-[#C2410C]">{activeWordItem.text}</span>
          </div>
        )}

        {activeSentenceItem && (
          <div className="flex items-center justify-center gap-3 py-1">
            <CountableIcon kind={activeSentenceItem.icon} size={46} />
            <span className="text-xl font-extrabold text-[#C2410C]">{activeSentenceItem.text}</span>
          </div>
        )}

        <TracingCanvas guide={activeGuide} onCompletePractice={handleLessonFinish} />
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
