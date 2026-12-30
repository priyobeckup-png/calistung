import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, HelpCircle } from 'lucide-react';
import { BRAND_ASSETS } from '../../constants/assets';
import { DEMO_LESSONS } from '../../constants/demoData';
import { useApp } from '../../contexts/AppContext';
import { Mascot } from '../../components/mascot/Mascot';
import { AudioButton } from '../../components/audio/AudioButton';
import { AudioControlBar } from '../../components/audio/AudioControlBar';
import { BirdLetterCard } from '../../components/learning/BirdLetterCard';
import { SyllablePuzzleCard } from '../../components/learning/SyllablePuzzleCard';
import { CountableIcon, type CountableKind } from '../../components/learning/CountableIcon';

type ReadTab =
  | 'huruf'
  | 'vokal'
  | 'konsonan'
  | 'suku-kata'
  | 'gabungan'
  | 'kata'
  | 'kalimat'
  | 'cerita';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const VOWELS: { letter: string; word: string; icon: CountableKind; sound: string }[] = [
  { letter: 'A', word: 'Apel', icon: 'apel', sound: 'A untuk Apel' },
  { letter: 'I', word: 'Ikan', icon: 'ikan', sound: 'I untuk Ikan' },
  { letter: 'U', word: 'Ular', icon: 'ular', sound: 'U untuk Ular' },
  { letter: 'E', word: 'Elang', icon: 'elang', sound: 'E untuk Elang' },
  { letter: 'O', word: 'Obat', icon: 'obat', sound: 'O untuk Obat' },
];

const CONSONANTS: { letter: string; word: string; icon: CountableKind }[] = [
  { letter: 'B', word: 'Bola', icon: 'bola' },
  { letter: 'C', word: 'Cabai', icon: 'cabai' },
  { letter: 'D', word: 'Daun', icon: 'daun' },
  { letter: 'F', word: 'Foto', icon: 'foto' },
  { letter: 'G', word: 'Gelas', icon: 'gelas' },
  { letter: 'H', word: 'Hati', icon: 'hati' },
  { letter: 'J', word: 'Jeruk', icon: 'jeruk' },
  { letter: 'K', word: 'Kucing', icon: 'kucing' },
  { letter: 'L', word: 'Lampu', icon: 'lampu' },
  { letter: 'M', word: 'Mobil', icon: 'mobil' },
  { letter: 'N', word: 'Nanas', icon: 'nanas' },
  { letter: 'P', word: 'Pisang', icon: 'pisang' },
  { letter: 'R', word: 'Rumah', icon: 'rumah' },
  { letter: 'S', word: 'Sapi', icon: 'sapi' },
  { letter: 'T', word: 'Topi', icon: 'topi' },
  { letter: 'V', word: 'Vas', icon: 'vas' },
  { letter: 'W', word: 'Wortel', icon: 'wortel' },
  { letter: 'Y', word: 'Yoyo', icon: 'yoyo' },
  { letter: 'Z', word: 'Zebra', icon: 'zebra' },
];

const SYLLABLE_FAMILIES: { key: string; items: string[] }[] = [
  { key: 'B', items: ['ba', 'bi', 'bu', 'be', 'bo'] },
  { key: 'C', items: ['ca', 'ci', 'cu', 'ce', 'co'] },
  { key: 'D', items: ['da', 'di', 'du', 'de', 'do'] },
  { key: 'G', items: ['ga', 'gi', 'gu', 'ge', 'go'] },
  { key: 'K', items: ['ka', 'ki', 'ku', 'ke', 'ko'] },
  { key: 'L', items: ['la', 'li', 'lu', 'le', 'lo'] },
  { key: 'M', items: ['ma', 'mi', 'mu', 'me', 'mo'] },
  { key: 'N', items: ['na', 'ni', 'nu', 'ne', 'no'] },
  { key: 'P', items: ['pa', 'pi', 'pu', 'pe', 'po'] },
  { key: 'R', items: ['ra', 'ri', 'ru', 're', 'ro'] },
  { key: 'S', items: ['sa', 'si', 'su', 'se', 'so'] },
  { key: 'T', items: ['ta', 'ti', 'tu', 'te', 'to'] },
];

const COMBINATIONS: { parts: [string, string]; word: string; icon: CountableKind }[] = [
  { parts: ['bu', 'ku'], word: 'buku', icon: 'buku' },
  { parts: ['bo', 'la'], word: 'bola', icon: 'bola' },
  { parts: ['ma', 'ta'], word: 'mata', icon: 'mata' },
  { parts: ['sa', 'pi'], word: 'sapi', icon: 'sapi' },
  { parts: ['ro', 'ti'], word: 'roti', icon: 'roti' },
  { parts: ['to', 'pi'], word: 'topi', icon: 'topi' },
  { parts: ['me', 'ja'], word: 'meja', icon: 'meja' },
  { parts: ['ru', 'mah'], word: 'rumah', icon: 'rumah' },
  { parts: ['na', 'nas'], word: 'nanas', icon: 'nanas' },
  { parts: ['ka', 'tak'], word: 'katak', icon: 'katak' },
  { parts: ['be', 'bek'], word: 'bebek', icon: 'bebek' },
  { parts: ['bu', 'nga'], word: 'bunga', icon: 'bunga' },
];

const WORDS: { word: string; syllables: string; icon: CountableKind }[] = [
  { word: 'bunga', syllables: 'bu-nga', icon: 'bunga' },
  { word: 'wortel', syllables: 'wor-tel', icon: 'wortel' },
  { word: 'jamur', syllables: 'ja-mur', icon: 'jamur' },
  { word: 'pisang', syllables: 'pi-sang', icon: 'pisang' },
  { word: 'bebek', syllables: 'be-bek', icon: 'bebek' },
  { word: 'bintang', syllables: 'bin-tang', icon: 'bintang' },
  { word: 'kucing', syllables: 'ku-cing', icon: 'kucing' },
  { word: 'kelinci', syllables: 'ke-lin-ci', icon: 'kelinci' },
  { word: 'sepeda', syllables: 'se-pe-da', icon: 'sepeda' },
  { word: 'payung', syllables: 'pa-yung', icon: 'payung' },
  { word: 'pensil', syllables: 'pen-sil', icon: 'pensil' },
  { word: 'lampu', syllables: 'lam-pu', icon: 'lampu' },
  { word: 'mobil', syllables: 'mo-bil', icon: 'mobil' },
  { word: 'pohon', syllables: 'po-hon', icon: 'pohon' },
  { word: 'zebra', syllables: 'ze-bra', icon: 'zebra' },
];

const SENTENCES: { text: string; icon: CountableKind }[] = [
  { text: 'Ibu beli roti.', icon: 'roti' },
  { text: 'Bola Budi biru.', icon: 'bola' },
  { text: 'Rina baca buku.', icon: 'buku' },
  { text: 'Kiko suka apel.', icon: 'apel' },
  { text: 'Kucing tidur di meja.', icon: 'kucing' },
  { text: 'Ayah bawa payung merah.', icon: 'payung' },
  { text: 'Kelinci makan wortel.', icon: 'kelinci' },
  { text: 'Raka naik sepeda biru.', icon: 'sepeda' },
  { text: 'Katak lompat ke daun.', icon: 'katak' },
  { text: 'Lampu rumah menyala.', icon: 'lampu' },
];

const STORIES: {
  title: string;
  icon: CountableKind;
  text: string;
  question: string;
  options: string[];
  answer: string;
}[] = [
  {
    title: 'Bola Baru Budi',
    icon: 'bola',
    text: 'Budi punya bola baru. Warna bola Budi biru. Budi bermain bola di halaman rumah.',
    question: 'Apa warna bola Budi?',
    options: ['Merah', 'Biru', 'Kuning'],
    answer: 'Biru',
  },
  {
    title: 'Apel Manis Kiko',
    icon: 'apel',
    text: 'Kiko membawa apel merah. Apel itu manis sekali. Kiko berbagi dengan Nadia.',
    question: 'Apa warna apel Kiko?',
    options: ['Hijau', 'Merah', 'Ungu'],
    answer: 'Merah',
  },
  {
    title: 'Kelinci dan Wortel',
    icon: 'kelinci',
    text: 'Putih adalah kelinci lucu. Setiap pagi Putih makan wortel segar di kebun belakang.',
    question: 'Apa yang dimakan Putih?',
    options: ['Wortel', 'Roti', 'Pisang'],
    answer: 'Wortel',
  },
  {
    title: 'Kucing di Atas Meja',
    icon: 'kucing',
    text: 'Milo si kucing oranye suka tidur siang. Hari ini Milo tidur tenang di samping buku.',
    question: 'Apa yang dilakukan Milo?',
    options: ['Lari', 'Tidur', 'Makan'],
    answer: 'Tidur',
  },
  {
    title: 'Payung Hujan Nadia',
    icon: 'payung',
    text: 'Awan mulai gelap di langit. Nadia membuka payung merah muda agar bajunya tetap kering.',
    question: 'Apa yang dibuka Nadia?',
    options: ['Topi', 'Buku', 'Payung'],
    answer: 'Payung',
  },
  {
    title: 'Sepeda Biru Raka',
    icon: 'sepeda',
    text: 'Raka naik sepeda biru ke taman. Di taman ada banyak pohon rindang dan bunga indah.',
    question: 'Ke mana Raka naik sepeda?',
    options: ['Pasar', 'Taman', 'Sekolah'],
    answer: 'Taman',
  },
];

const TABS: { key: ReadTab; label: string; lessonId: string }[] = [
  { key: 'huruf', label: 'A–Z', lessonId: 'read-1' },
  { key: 'vokal', label: 'Vokal', lessonId: 'read-2' },
  { key: 'konsonan', label: 'Konsonan', lessonId: 'read-3' },
  { key: 'suku-kata', label: 'Suku Kata', lessonId: 'read-4' },
  { key: 'gabungan', label: 'Puzzle', lessonId: 'read-5' },
  { key: 'kata', label: 'Kata', lessonId: 'read-6' },
  { key: 'kalimat', label: 'Kalimat', lessonId: 'read-7' },
  { key: 'cerita', label: 'Cerita', lessonId: 'read-8' },
];

const SYL_TILE_COLORS = [
  'bg-[#DBEAFE] border-[#60A5FA] border-b-[#1D4ED8] text-[#1E3A8A]',
  'bg-[#FCE7F3] border-[#F472B6] border-b-[#BE185D] text-[#831843]',
  'bg-[#FEF9C3] border-[#FACC15] border-b-[#CA8A04] text-[#713F12]',
  'bg-[#DCFCE7] border-[#4ADE80] border-b-[#15803D] text-[#14532D]',
  'bg-[#EDE9FE] border-[#A78BFA] border-b-[#6D28D9] text-[#4C1D95]',
];

export const MembacaPage: React.FC = () => {
  const { activeChild, completedLessonsByChild, markLessonCompleted, audioSettings } = useApp();
  const [activeTab, setActiveTab] = useState<ReadTab>('huruf');
  const [selectedLetter, setSelectedLetter] = useState('A');
  const [selectedVowel, setSelectedVowel] = useState(VOWELS[0]);
  const [selectedConsonant, setSelectedConsonant] = useState(CONSONANTS[0]);
  const [familyIdx, setFamilyIdx] = useState(0);
  const [selectedSyllable, setSelectedSyllable] = useState('ba');
  const [selectedCombo, setSelectedCombo] = useState(COMBINATIONS[0]);
  const [selectedWord, setSelectedWord] = useState(WORDS[0]);
  const [selectedSentence, setSelectedSentence] = useState(SENTENCES[0]);
  const [storyIdx, setStoryIdx] = useState(0);
  const [storyFeedback, setStoryFeedback] = useState<'idle' | 'correct' | 'retry'>('idle');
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
  const lessons = DEMO_LESSONS.filter((l) => l.moduleType === 'membaca');
  const currentTabMeta = TABS.find((t) => t.key === activeTab)!;
  const currentFamily = SYLLABLE_FAMILIES[familyIdx];
  const currentStory = STORIES[storyIdx];

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-5 lg:px-8 py-4 lg:py-8 space-y-4 lg:space-y-6">
      {/* Compact Illustrated Sky Banner */}
      <section className="relative overflow-hidden toy-card border-[#60A5FA] border-b-[#1D4ED8] bg-[#EFF6FF] px-4 py-3 sm:p-5 lg:p-7">
        <img
          src={BRAND_ASSETS.bgSky}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
        />
        <div className="relative flex flex-row items-center justify-between gap-3">
          <div className="space-y-1 text-left min-w-0">
            <span className="inline-flex px-2.5 py-0.5 lg:px-3.5 lg:py-1 rounded-full bg-white/95 border border-[#93C5FD] text-[11px] lg:text-xs font-extrabold text-[#1D4ED8]">
              Level {activeChild.levels.membaca} · {activeChild.displayName}
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-4xl font-extrabold text-[#1E293B] drop-shadow-[0_2px_0_rgba(255,255,255,0.9)] leading-tight">
              Dunia Membaca
            </h1>
          </div>
          <Mascot mood="read" size="md" className="float-soft shrink-0" />
        </div>
      </section>

      <AudioControlBar />

      {/* Main Tactile Interactive Stage */}
      <section className="toy-card bg-white border-[#93C5FD] border-b-[#2563EB] p-3 sm:p-4 lg:p-7 space-y-4 lg:space-y-6">
        <div className="grid grid-cols-4 lg:grid-cols-8 gap-1.5 lg:gap-2" role="tablist" aria-label="Tahap belajar membaca">
          {TABS.map((tab) => {
            const done = completedIds.includes(tab.lessonId);
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(tab.key);
                  setStoryFeedback('idle');
                }}
                className={`toy-btn min-h-[38px] lg:min-h-[44px] px-1 lg:px-2 rounded-xl lg:rounded-2xl text-[11px] sm:text-xs lg:text-sm font-extrabold cursor-pointer whitespace-nowrap ${
                  active
                    ? 'toy-btn-blue'
                    : done
                      ? 'bg-[#DCFCE7] border-[#4ADE80] border-b-[#15803D] text-[#15803D]'
                      : 'bg-[#EFF6FF] border-[#BFDBFE] border-b-[#60A5FA] text-[#1D4ED8]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 1. Huruf A–Z — Colorful Bird Cards */}
        {activeTab === 'huruf' && (
          <div className="space-y-3.5 lg:space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Burung Huruf A–Z</h2>
              <AudioButton text={`Huruf ${selectedLetter}`} label="Dengar" />
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 gap-1.5 lg:gap-2.5">
              {ALPHABET.map((letter, idx) => (
                <BirdLetterCard
                  key={letter}
                  letter={letter}
                  index={idx}
                  selected={selectedLetter === letter}
                  onClick={() => {
                    setSelectedLetter(letter);
                    speakQuick(letter);
                  }}
                />
              ))}
            </div>
            <div className="toy-card bg-[#EFF6FF] border-[#93C5FD] border-b-[#2563EB] p-4 lg:p-6 flex flex-row items-center justify-center gap-4 lg:gap-6">
              <BirdLetterCard
                letter={selectedLetter}
                index={ALPHABET.indexOf(selectedLetter)}
                selected
                showLowercase
                onClick={() => speakQuick(`Huruf ${selectedLetter}`)}
              />
              <p className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-[#1D4ED8]">
                {selectedLetter} <span className="text-[#2563EB]/80">{selectedLetter.toLowerCase()}</span>
              </p>
            </div>
          </div>
        )}

        {/* 2. Vokal — Accurate Initial-Letter Storybook Icons */}
        {activeTab === 'vokal' && (
          <div className="space-y-3.5 lg:space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Huruf Vokal</h2>
              <AudioButton text={selectedVowel.sound} label="Dengar" />
            </div>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-3 lg:gap-4 max-w-2xl mx-auto">
              {VOWELS.map((v, idx) => (
                <BirdLetterCard
                  key={v.letter}
                  letter={v.letter}
                  index={idx}
                  selected={selectedVowel.letter === v.letter}
                  onClick={() => {
                    setSelectedVowel(v);
                    speakQuick(v.sound);
                  }}
                />
              ))}
            </div>
            <div className="toy-card bg-[#FFFDF7] border-[#FACC15] border-b-[#CA8A04] p-4 lg:p-6 flex flex-row items-center justify-center gap-4 lg:gap-6 text-left">
              <CountableIcon kind={selectedVowel.icon} size={96} className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24" />
              <div>
                <p className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1D4ED8] leading-none">{selectedVowel.letter}</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-extrabold text-[#1E293B] mt-1">{selectedVowel.word}</p>
              </div>
            </div>
          </div>
        )}

        {/* 3. Konsonan (19 Everyday Indonesian Consonants) */}
        {activeTab === 'konsonan' && (
          <div className="space-y-3.5 lg:space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Huruf Konsonan ({CONSONANTS.length})</h2>
              <AudioButton text={`${selectedConsonant.letter} untuk ${selectedConsonant.word}`} label="Dengar" />
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-10 gap-1.5 lg:gap-2">
              {CONSONANTS.map((c, idx) => (
                <BirdLetterCard
                  key={c.letter}
                  letter={c.letter}
                  index={idx + 1}
                  selected={selectedConsonant.letter === c.letter}
                  onClick={() => {
                    setSelectedConsonant(c);
                    speakQuick(`${c.letter} untuk ${c.word}`);
                  }}
                />
              ))}
            </div>
            <div className="toy-card bg-[#EFF6FF] border-[#60A5FA] border-b-[#1D4ED8] p-4 lg:p-6 flex flex-row items-center justify-center gap-4 lg:gap-6 text-left">
              <CountableIcon kind={selectedConsonant.icon} size={96} className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24" />
              <p className="text-2xl sm:text-3xl lg:text-5xl font-extrabold text-[#1D4ED8]">
                {selectedConsonant.letter} — <span className="text-[#1E293B]">{selectedConsonant.word}</span>
              </p>
            </div>
          </div>
        )}

        {/* 4. Suku Kata (12 families × 5 vowels = 60 syllables) */}
        {activeTab === 'suku-kata' && (
          <div className="space-y-3.5 lg:space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Suku Kata (60 Bunyi)</h2>
              <AudioButton text={selectedSyllable} label="Dengar" />
            </div>

            <div className="grid grid-cols-6 lg:grid-cols-12 gap-1.5 lg:gap-2" role="group" aria-label="Pilih keluarga konsonan">
              {SYLLABLE_FAMILIES.map((fam, idx) => {
                const active = idx === familyIdx;
                return (
                  <button
                    key={fam.key}
                    type="button"
                    onClick={() => {
                      setFamilyIdx(idx);
                      setSelectedSyllable(fam.items[0]);
                      speakQuick(fam.items[0]);
                    }}
                    className={`toy-btn min-h-[36px] lg:min-h-[44px] rounded-xl lg:rounded-2xl text-xs lg:text-sm font-extrabold cursor-pointer ${
                      active ? 'toy-btn-violet' : 'toy-btn-white'
                    }`}
                  >
                    {fam.key}A
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-5 gap-1.5 sm:gap-3 lg:gap-4 max-w-3xl mx-auto">
              {currentFamily.items.map((syl, idx) => {
                const active = selectedSyllable === syl;
                return (
                  <button
                    key={syl}
                    type="button"
                    onClick={() => {
                      setSelectedSyllable(syl);
                      speakQuick(syl);
                    }}
                    className={`toy-tile min-h-[50px] sm:min-h-[64px] lg:min-h-[82px] text-lg sm:text-2xl lg:text-3xl font-extrabold cursor-pointer ${
                      active
                        ? 'bg-[#7C3AED] border-[#5B21B6] border-b-[#4C1D95] text-white scale-105'
                        : SYL_TILE_COLORS[idx % SYL_TILE_COLORS.length]
                    }`}
                  >
                    {syl}
                  </button>
                );
              })}
            </div>

            <div className="toy-card bg-[#F5F3FF] border-[#A78BFA] border-b-[#6D28D9] p-4 lg:p-6 text-center space-y-1 lg:space-y-2">
              <p className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-[#6D28D9]">{selectedSyllable}</p>
              <p className="text-xs lg:text-sm font-extrabold text-[#5B21B6]">
                {currentFamily.items.join(' · ')}
              </p>
            </div>
          </div>
        )}

        {/* 5. Gabung Suku — Wooden Split-Circle Puzzle (12 words) */}
        {activeTab === 'gabungan' && (
          <div className="space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Puzzle Suku Kata ({COMBINATIONS.length})</h2>
              <AudioButton
                text={`${selectedCombo.parts[0]}. ${selectedCombo.parts[1]}. ${selectedCombo.word}`}
                label="Eja"
              />
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 lg:gap-2.5">
              {COMBINATIONS.map((c) => {
                const active = selectedCombo.word === c.word;
                return (
                  <button
                    key={c.word}
                    type="button"
                    onClick={() => {
                      setSelectedCombo(c);
                      speakQuick(c.word);
                    }}
                    className={`toy-tile p-1.5 lg:p-2.5 flex flex-col items-center gap-0.5 lg:gap-1 cursor-pointer ${
                      active
                        ? 'bg-[#FEF08A] border-[#CA8A04] border-b-[#A16207]'
                        : 'bg-white border-[#CBD5E1] border-b-[#94A3B8]'
                    }`}
                  >
                    <CountableIcon kind={c.icon} size={38} className="w-7 h-7 lg:w-[38px] lg:h-[38px]" />
                    <span className="text-[10px] lg:text-xs font-extrabold text-[#1E293B] uppercase">{c.parts.join('-')}</span>
                  </button>
                );
              })}
            </div>
            <div className="toy-card bg-[#FFFDF7] border-[#FDE68A] border-b-[#D97706] p-4 sm:p-6 lg:p-8 flex justify-center">
              <SyllablePuzzleCard
                key={selectedCombo.word}
                left={selectedCombo.parts[0]}
                right={selectedCombo.parts[1]}
                word={selectedCombo.word}
                icon={selectedCombo.icon}
                onSpeakPart={speakQuick}
              />
            </div>
          </div>
        )}

        {/* 6. Kata (15 words) */}
        {activeTab === 'kata' && (
          <div className="space-y-3.5 lg:space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Baca Kata ({WORDS.length})</h2>
              <AudioButton text={selectedWord.word} label="Baca" />
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 lg:gap-3">
              {WORDS.map((w) => (
                <button
                  key={w.word}
                  type="button"
                  onClick={() => {
                    setSelectedWord(w);
                    speakQuick(w.word);
                  }}
                  className={`toy-tile p-2 lg:p-3 flex flex-col items-center gap-1 lg:gap-1.5 cursor-pointer ${
                    selectedWord.word === w.word
                      ? 'bg-[#DBEAFE] border-[#2563EB] border-b-[#1E3A8A]'
                      : 'bg-white border-[#CBD5E1] border-b-[#94A3B8]'
                  }`}
                >
                  <CountableIcon kind={w.icon} size={44} className="w-8 h-8 lg:w-11 lg:h-11" />
                  <span className="text-[11px] sm:text-xs lg:text-sm font-extrabold text-[#1E293B]">{w.word}</span>
                </button>
              ))}
            </div>
            <div className="toy-card bg-[#EFF6FF] border-[#93C5FD] border-b-[#2563EB] p-4 sm:p-6 lg:p-8 flex flex-row items-center justify-center gap-4 lg:gap-6 text-left">
              <CountableIcon kind={selectedWord.icon} size={96} className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24" />
              <div>
                <p className="text-2xl sm:text-3xl lg:text-5xl font-extrabold text-[#1E293B]">{selectedWord.word}</p>
                <p className="text-sm lg:text-lg font-extrabold text-[#1D4ED8] mt-0.5 lg:mt-1">{selectedWord.syllables}</p>
              </div>
            </div>
          </div>
        )}

        {/* 7. Kalimat (10 sentences) */}
        {activeTab === 'kalimat' && (
          <div className="space-y-3.5 lg:space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Baca Kalimat ({SENTENCES.length})</h2>
              <AudioButton text={selectedSentence.text} label="Baca" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 lg:gap-3">
              {SENTENCES.map((s) => (
                <button
                  key={s.text}
                  type="button"
                  onClick={() => {
                    setSelectedSentence(s);
                    speakQuick(s.text);
                  }}
                  className={`toy-tile min-h-[46px] lg:min-h-[60px] px-3 py-2 lg:px-4 lg:py-3 flex items-center gap-2.5 lg:gap-3 text-left text-xs sm:text-sm lg:text-base font-extrabold cursor-pointer ${
                    selectedSentence.text === s.text
                      ? 'bg-[#DBEAFE] border-[#2563EB] border-b-[#1E3A8A] text-[#1E3A8A]'
                      : 'bg-white border-[#CBD5E1] border-b-[#94A3B8] text-[#1E293B]'
                  }`}
                >
                  <CountableIcon kind={s.icon} size={40} className="w-7 h-7 lg:w-10 lg:h-10" />
                  <span>{s.text}</span>
                </button>
              ))}
            </div>
            <div className="toy-card bg-[#FFFDF7] border-[#FACC15] border-b-[#CA8A04] p-4 lg:p-7 flex flex-row items-center justify-center gap-3 lg:gap-5 text-left">
              <CountableIcon kind={selectedSentence.icon} size={84} className="w-14 h-14 lg:w-[84px] lg:h-[84px]" />
              <p className="text-xl sm:text-2xl lg:text-4xl font-extrabold text-[#1E293B]">{selectedSentence.text}</p>
            </div>
          </div>
        )}

        {/* 8. Cerita (6 short stories with picker) */}
        {activeTab === 'cerita' && (
          <div className="space-y-3.5 lg:space-y-5">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 lg:gap-2" role="group" aria-label="Pilih cerita">
              {STORIES.map((st, idx) => (
                <button
                  key={st.title}
                  type="button"
                  onClick={() => {
                    setStoryIdx(idx);
                    setStoryFeedback('idle');
                  }}
                  className={`toy-tile p-1.5 lg:p-2 flex flex-col items-center gap-0.5 lg:gap-1 cursor-pointer ${
                    idx === storyIdx
                      ? 'bg-[#FEF08A] border-[#CA8A04] border-b-[#A16207]'
                      : 'bg-white border-[#CBD5E1] border-b-[#94A3B8]'
                  }`}
                >
                  <CountableIcon kind={st.icon} size={32} className="w-6 h-6 lg:w-8 lg:h-8" />
                  <span className="text-[10px] lg:text-[11px] font-extrabold text-[#1E293B] line-clamp-1">Cerita {idx + 1}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">{currentStory.title}</h2>
              <AudioButton
                text={`${currentStory.text} Pertanyaannya: ${currentStory.question}`}
                label="Bacakan"
              />
            </div>
            <div className="toy-card bg-[#FFFDF7] border-[#FDE68A] border-b-[#D97706] p-4 lg:p-6 flex flex-col sm:flex-row items-center gap-3 lg:gap-5">
              <CountableIcon kind={currentStory.icon} size={88} className="w-14 h-14 sm:w-16 sm:h-16 lg:w-[88px] lg:h-[88px]" />
              <p className="text-sm sm:text-base lg:text-xl font-bold text-[#1E293B] leading-relaxed text-center sm:text-left">{currentStory.text}</p>
            </div>
            <p className="text-sm sm:text-base lg:text-lg font-extrabold text-[#1E293B] text-center">{currentStory.question}</p>
            <div className="grid grid-cols-3 gap-2 lg:gap-3">
              {currentStory.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (opt === currentStory.answer) {
                      setStoryFeedback('correct');
                      markLessonCompleted(activeChild.id, 'read-8', 'membaca', `Pemahaman: ${currentStory.title}`);
                    } else {
                      setStoryFeedback('retry');
                    }
                  }}
                  className="toy-btn toy-btn-white min-h-[44px] lg:min-h-[56px] rounded-xl lg:rounded-2xl text-sm lg:text-lg font-extrabold cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
            {storyFeedback === 'correct' && (
              <div className="toy-card bg-[#DCFCE7] border-[#4ADE80] border-b-[#15803D] px-4 py-2.5 lg:px-5 lg:py-3 flex flex-wrap items-center justify-between gap-2 text-xs lg:text-sm font-extrabold text-[#15803D]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 lg:w-5 lg:h-5" /> Hebat! Benar sekali.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setStoryIdx((i) => (i + 1) % STORIES.length);
                    setStoryFeedback('idle');
                  }}
                  className="toy-btn toy-btn-green min-h-[34px] lg:min-h-[40px] px-3.5 lg:px-4 rounded-full text-[11px] lg:text-xs cursor-pointer"
                >
                  Cerita Berikutnya
                </button>
              </div>
            )}
            {storyFeedback === 'retry' && (
              <p className="flex items-center justify-center gap-2 text-xs lg:text-sm font-extrabold text-[#C2410C]">
                <HelpCircle className="w-4 h-4" /> Yuk coba baca pelan-pelan lagi!
              </p>
            )}
          </div>
        )}

        {/* Complete Stage CTA */}
        <div className="pt-3 lg:pt-4 border-t-2 border-[#F1F5F9] flex justify-end">
          <button
            type="button"
            onClick={() => {
              const lesson = lessons.find((l) => l.id === currentTabMeta.lessonId);
              if (lesson) markLessonCompleted(activeChild.id, lesson.id, 'membaca', lesson.title);
            }}
            className="toy-btn toy-btn-green inline-flex items-center gap-2 min-h-[42px] lg:min-h-[48px] px-5 lg:px-6 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 lg:w-5 lg:h-5" aria-hidden="true" />
            <span>
              {completedIds.includes(currentTabMeta.lessonId)
                ? 'Ulangi (+1 Bintang)'
                : 'Selesai (+2 Bintang)'}
            </span>
          </button>
        </div>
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
