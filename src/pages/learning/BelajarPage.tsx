import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Pencil,
  Calculator,
  Gamepad2,
  ClipboardCheck,
  Star,
  Play,
  Flame,
  Trophy,
  Award,
  Sparkles,
} from 'lucide-react';
import { BRAND_ASSETS } from '../../constants/assets';
import { useApp, getModuleMeta } from '../../contexts/AppContext';
import { DEMO_LESSONS } from '../../constants/demoData';
import { Mascot } from '../../components/mascot/Mascot';
import { AudioButton } from '../../components/audio/AudioButton';
import { AudioControlBar } from '../../components/audio/AudioControlBar';
import { InitialAssessmentModal } from '../../components/assessment/InitialAssessmentModal';
import { LEVEL_LABELS } from '../../utils/adaptive';
import { computeEarnedBadges, getModuleCompletionPercent } from '../../utils/rewards';
import type { ModuleType } from '../../types';

const MODULE_STYLE: Record<
  ModuleType,
  { card: string; lip: string; badge: string; bar: string; image: string }
> = {
  membaca: {
    card: 'bg-white border-[#60A5FA] border-b-[#1D4ED8]',
    lip: 'bg-[#2563EB]',
    badge: 'bg-[#DBEAFE] text-[#1D4ED8]',
    bar: '#2563EB',
    image: BRAND_ASSETS.moduleMembaca,
  },
  menulis: {
    card: 'bg-white border-[#FB923C] border-b-[#C2410C]',
    lip: 'bg-[#EA580C]',
    badge: 'bg-[#FFEDD5] text-[#C2410C]',
    bar: '#EA580C',
    image: BRAND_ASSETS.moduleMenulis,
  },
  berhitung: {
    card: 'bg-white border-[#4ADE80] border-b-[#15803D]',
    lip: 'bg-[#16A34A]',
    badge: 'bg-[#DCFCE7] text-[#15803D]',
    bar: '#16A34A',
    image: BRAND_ASSETS.moduleBerhitung,
  },
};

const QUICK_SUBJECTS = [
  { to: '/membaca', label: 'Membaca', icon: BookOpen, bg: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#60A5FA]' },
  { to: '/menulis', label: 'Menulis', icon: Pencil, bg: 'bg-[#FFF7ED] text-[#C2410C] border-[#FB923C]' },
  { to: '/berhitung', label: 'Berhitung', icon: Calculator, bg: 'bg-[#F0FDF4] text-[#15803D] border-[#4ADE80]' },
  { to: '/game', label: 'Game', icon: Gamepad2, bg: 'bg-[#F5F3FF] text-[#6D28D9] border-[#A78BFA]' },
  { to: '/kuis', label: 'Kuis', icon: Trophy, bg: 'bg-[#FEF9C3] text-[#A16207] border-[#FACC15]' },
];

export const BelajarPage: React.FC = () => {
  const {
    activeChild,
    childrenList,
    setActiveChildId,
    completedLessonsByChild,
    gamesCompletedByChild,
    quizHistory,
    assessmentDoneByChild,
    applyInitialAssessment,
  } = useApp();

  const [showAssessment, setShowAssessment] = useState(false);

  const completedIds = completedLessonsByChild[activeChild.id] || [];
  const gamesPlayed = gamesCompletedByChild[activeChild.id] || 0;
  const childQuizzes = quizHistory.filter((q) => q.childId === activeChild.id).length;

  const badges = useMemo(
    () =>
      computeEarnedBadges({
        child: activeChild,
        completedLessonIds: completedIds,
        gamesPlayedCount: gamesPlayed,
        quizCount: childQuizzes,
      }),
    [activeChild, completedIds, gamesPlayed, childQuizzes]
  );

  const totalLessons = DEMO_LESSONS.length;
  const overallPct = Math.min(100, Math.round((completedIds.length / Math.max(1, totalLessons)) * 100));

  const recommendedLessons = [
    DEMO_LESSONS.find((l) => l.moduleType === 'membaca' && l.level === activeChild.levels.membaca),
    DEMO_LESSONS.find((l) => l.moduleType === 'menulis' && l.level === activeChild.levels.menulis),
    DEMO_LESSONS.find((l) => l.moduleType === 'berhitung' && l.level === activeChild.levels.berhitung),
  ].filter(Boolean);

  const primaryNextRoute = recommendedLessons[0] ? `/${recommendedLessons[0].moduleType}` : '/membaca';

  const moduleTotals: Record<ModuleType, number> = {
    membaca: DEMO_LESSONS.filter((l) => l.moduleType === 'membaca').length,
    menulis: DEMO_LESSONS.filter((l) => l.moduleType === 'menulis').length,
    berhitung: DEMO_LESSONS.filter((l) => l.moduleType === 'berhitung').length,
  };

  const assessmentDone = !!assessmentDoneByChild[activeChild.id];

  return (
    <div className="mx-auto max-w-6xl px-3.5 sm:px-5 lg:px-8 py-4 sm:py-5 lg:py-8 space-y-4 lg:space-y-7">
      {/* Main Playroom Hub Stage (Kids Academy + BrainyBuds inspired) */}
      <section className="relative overflow-hidden rounded-3xl lg:rounded-[2rem] border-3 lg:border-4 border-white shadow-[0_14px_34px_-12px_rgba(30,41,59,0.25)]">
        <img
          src={BRAND_ASSETS.bgPlayroom}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-white/15 via-white/10 to-[#6D28D9]/15 pointer-events-none"
        />

        <div className="relative p-3.5 sm:p-5 lg:p-8 flex flex-col gap-3.5 sm:gap-4 lg:gap-6">
          {/* Top HUD Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div
                className="w-9 h-9 lg:w-14 lg:h-14 rounded-full border-3 lg:border-4 border-white shadow-md flex items-center justify-center text-base lg:text-2xl font-extrabold text-white shrink-0"
                style={{ backgroundColor: activeChild.avatarColor || '#60A5FA' }}
              >
                {activeChild.avatarInitial}
              </div>
              {childrenList.length > 1 ? (
                <select
                  value={activeChild.id}
                  onChange={(e) => setActiveChildId(e.target.value)}
                  aria-label="Pilih profil anak"
                  className="min-h-[36px] lg:min-h-[44px] pl-3 pr-7 lg:pl-4 lg:pr-8 rounded-full border-2 border-white bg-white/95 text-xs lg:text-base font-extrabold text-[#1E293B] shadow-md cursor-pointer"
                >
                  {childrenList.map((child) => (
                    <option key={child.id} value={child.id}>
                      {child.displayName}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="px-3 py-1 lg:px-4 lg:py-2 rounded-full bg-white/95 border-2 border-white shadow-md text-xs lg:text-base font-extrabold text-[#1E293B]">
                  {activeChild.displayName}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 lg:gap-2.5">
              <div className="inline-flex items-center gap-1 min-h-[34px] lg:min-h-[46px] px-2.5 lg:px-4 rounded-full bg-gradient-to-b from-[#FEF08A] to-[#FACC15] border-2 border-white border-b-[3px] lg:border-b-[4px] border-b-[#CA8A04] shadow-md font-extrabold text-[#422006] tabular-nums">
                <Star className="w-3.5 h-3.5 lg:w-5 lg:h-5 fill-[#FFFFFF] text-[#B45309]" aria-hidden="true" />
                <span className="text-sm lg:text-lg">{activeChild.stars}</span>
              </div>
              <div className="inline-flex items-center gap-1 min-h-[34px] lg:min-h-[46px] px-2.5 lg:px-4 rounded-full bg-gradient-to-b from-[#FED7AA] to-[#FB923C] border-2 border-white border-b-[3px] lg:border-b-[4px] border-b-[#C2410C] shadow-md font-extrabold text-white tabular-nums">
                <Flame className="w-3.5 h-3.5 lg:w-5 lg:h-5 fill-[#FEF08A] text-[#FEF08A]" aria-hidden="true" />
                <span className="text-sm lg:text-lg">{activeChild.streakDays}h</span>
              </div>
              <button
                type="button"
                onClick={() => setShowAssessment(true)}
                className="inline-flex items-center gap-1 min-h-[34px] lg:min-h-[46px] px-2.5 lg:px-4 rounded-full bg-white/95 border-2 border-white border-b-[3px] lg:border-b-[4px] border-b-[#93C5FD] shadow-md text-[11px] lg:text-sm font-extrabold text-[#1D4ED8] cursor-pointer hover:bg-[#EFF6FF]"
                title={assessmentDone ? 'Ulangi Asesmen Awal' : 'Cek Level Awal'}
              >
                <ClipboardCheck className="w-3.5 h-3.5 lg:w-4 lg:h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{assessmentDone ? 'Cek Ulang' : 'Cek Level'}</span>
              </button>
            </div>
          </div>

          {/* Center Mascot + Big Play Orb */}
          <div className="flex flex-row items-center justify-center gap-4 sm:gap-7 lg:gap-10 py-1 sm:py-3 lg:py-6">
            <div className="float-soft shrink-0">
              <Mascot mood="wave" size="xl" />
            </div>

            <div className="flex flex-col items-start sm:items-center text-left sm:text-center space-y-2.5 lg:space-y-4">
              <h1 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold text-[#1E293B] drop-shadow-[0_2px_0_rgba(255,255,255,0.95)] leading-tight">
                Halo, {activeChild.displayName}!
              </h1>
              <div className="flex items-center gap-2.5 lg:gap-4">
                <Link
                  to={primaryNextRoute}
                  aria-label="Mulai belajar sekarang"
                  className="toy-play-orb inline-flex items-center justify-center gap-1.5 lg:gap-2.5 h-12 px-5 text-base sm:h-14 sm:px-6 sm:text-lg lg:h-20 lg:px-8 rounded-full lg:text-2xl font-extrabold text-[#422006]"
                >
                  <Play className="w-5 h-5 lg:w-8 lg:h-8 fill-[#FFFFFF] text-[#FFFFFF] drop-shadow-sm" aria-hidden="true" />
                  <span>Mulai</span>
                </Link>
                <AudioButton
                  text={`Halo ${activeChild.displayName}! Ayo bermain dan belajar bersama Kiko!`}
                  label="Sapa"
                  compact
                  className="!w-11 !h-11 lg:!w-14 lg:!h-14 !rounded-full border-2 border-white border-b-[3px] lg:border-b-[4px] border-b-[#2563EB] shadow-md"
                />
              </div>
            </div>
          </div>

          {/* Chunky Toy Progress Bar */}
          <div className="max-w-lg w-full mx-auto flex items-center gap-2.5">
            <div className="flex-1 h-4 lg:h-6 rounded-full bg-white/95 border-2 border-[#15803D] p-0.5 shadow-inner overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4ADE80] to-[#FACC15] transition-all duration-300"
                style={{ width: `${Math.max(8, overallPct)}%` }}
              />
            </div>
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 lg:px-3 lg:py-1 rounded-full bg-white/95 border-2 border-[#FACC15] shadow-sm text-[11px] lg:text-xs font-extrabold text-[#854D0E] tabular-nums shrink-0">
              <Sparkles className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-[#CA8A04]" aria-hidden="true" />
              {completedIds.length}/{totalLessons}
            </div>
          </div>

          {/* Docked Bottom Subject Quick-Strip */}
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5 lg:gap-3 pt-2 border-t-2 border-white/50">
            {QUICK_SUBJECTS.map((subj) => {
              const Icon = subj.icon;
              return (
                <Link
                  key={subj.to}
                  to={subj.to}
                  className={`toy-tile ${subj.bg} flex flex-col items-center justify-center gap-0.5 lg:gap-1 py-2 lg:py-3 px-1 text-center`}
                >
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5 lg:w-7 lg:h-7" aria-hidden="true" />
                  <span className="text-[10px] sm:text-xs lg:text-sm font-extrabold leading-tight truncate max-w-full">{subj.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Compact Audio Control */}
      <AudioControlBar />

      {/* 3 Tactile BrainyBuds-style Module Cards */}
      <section aria-label="Pilih modul belajar" className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-6">
        {(['membaca', 'menulis', 'berhitung'] as ModuleType[]).map((mod) => {
          const pct = getModuleCompletionPercent(completedIds, mod, moduleTotals[mod]);
          const meta = getModuleMeta(mod);
          const style = MODULE_STYLE[mod];
          return (
            <Link
              key={mod}
              to={`/${mod}`}
              className={`group toy-card ${style.card} flex flex-row sm:flex-col items-center sm:items-stretch overflow-hidden transition-transform duration-150 hover:-translate-y-1.5`}
            >
              <div className="p-2 sm:p-2.5 sm:pb-0 lg:p-3 lg:pb-0 w-24 sm:w-full shrink-0">
                <div className="aspect-square sm:aspect-[16/10] w-full rounded-xl lg:rounded-[1.25rem] overflow-hidden bg-[#FAF6EB] border-2 border-[#F1F5F9]">
                  <img
                    src={style.image}
                    alt={meta.label}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </div>
              <div className="p-3 sm:p-3.5 lg:p-5 flex-1 flex flex-col gap-1.5 lg:gap-3 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base sm:text-lg lg:text-2xl font-extrabold text-[#1E293B] truncate">{meta.label}</h2>
                  <span className={`px-2 py-0.5 lg:px-3 lg:py-1 rounded-full text-[10px] lg:text-xs font-extrabold shrink-0 ${style.badge}`}>
                    Lv {activeChild.levels[mod]}
                  </span>
                </div>
                <p className="text-[11px] lg:text-xs font-bold text-[#64748B] truncate">
                  {LEVEL_LABELS[activeChild.levels[mod]]?.title}
                </p>
                <div className="space-y-0.5 lg:space-y-1 mt-auto">
                  <div className="w-full h-2.5 lg:h-3.5 rounded-full bg-[#F1F5F9] overflow-hidden border border-[#E2E8F0]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(4, pct)}%`, backgroundColor: style.bar }}
                    />
                  </div>
                  <p className="text-right text-[10px] lg:text-xs font-extrabold text-[#475569] tabular-nums">{pct}%</p>
                </div>
                <div className={`hidden sm:block h-1.5 lg:h-2.5 w-2/3 mx-auto rounded-full ${style.lip}`} aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Compact Recommendations & Visual Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <section className="lg:col-span-7 space-y-2.5 lg:space-y-3">
          <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Langkah Berikutnya</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 lg:gap-3">
            {recommendedLessons.map((lesson) => {
              if (!lesson) return null;
              const meta = getModuleMeta(lesson.moduleType);
              return (
                <Link
                  key={lesson.id}
                  to={`/${lesson.moduleType}`}
                  className="toy-tile bg-white border-[#CBD5E1] border-b-[#64748B] p-3 lg:p-4 flex flex-col justify-between gap-1 lg:gap-2"
                >
                  <span className={`text-[10px] lg:text-[11px] font-extrabold ${meta.colorText}`}>
                    {meta.label} · Lv {lesson.level}
                  </span>
                  <h3 className="text-xs lg:text-sm font-extrabold text-[#1E293B] leading-snug">{lesson.title}</h3>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 space-y-2.5 lg:space-y-3">
          <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Koleksi Lencana</h2>
          <div className="grid grid-cols-2 gap-2 lg:gap-3">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`toy-tile p-2.5 lg:p-3.5 flex items-center gap-2 lg:gap-3 ${
                  badge.earned
                    ? 'bg-[#FEF9C3] border-[#FACC15] border-b-[#CA8A04]'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] border-b-[#94A3B8] opacity-70'
                }`}
              >
                <div
                  className={`w-8 h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center shrink-0 ${
                    badge.earned ? 'bg-white text-[#CA8A04]' : 'bg-[#E2E8F0] text-[#64748B]'
                  }`}
                >
                  <Award className="w-4 h-4 lg:w-5 lg:h-5" aria-hidden="true" />
                </div>
                <span className="text-[11px] lg:text-xs font-extrabold text-[#1E293B] leading-tight">{badge.title}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {showAssessment && (
        <InitialAssessmentModal
          childName={activeChild.displayName}
          onComplete={(levels, reason, skipped) =>
            applyInitialAssessment(activeChild.id, levels, reason, skipped)
          }
          onClose={() => setShowAssessment(false)}
        />
      )}
    </div>
  );
};
