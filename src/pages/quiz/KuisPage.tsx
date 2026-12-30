import React, { useMemo, useState } from 'react';
import { RotateCcw, CheckCircle2, HelpCircle, ChevronDown, Star } from 'lucide-react';
import { BRAND_ASSETS } from '../../constants/assets';
import { DEMO_QUIZ_QUESTIONS } from '../../constants/demoData';
import type { ModuleType, QuizQuestion } from '../../types';
import { evaluateAdaptiveResult } from '../../utils/adaptive';
import { getModuleMeta, useApp } from '../../contexts/AppContext';
import { AudioButton } from '../../components/audio/AudioButton';
import { AudioControlBar } from '../../components/audio/AudioControlBar';
import { Mascot } from '../../components/mascot/Mascot';
import { CountableIcon } from '../../components/learning/CountableIcon';

const QUIZ_ROUND_SIZE = 5;

const MODULE_TAB_STYLE: Record<ModuleType, string> = {
  membaca: 'toy-btn-blue',
  menulis: 'toy-btn-orange',
  berhitung: 'toy-btn-green',
};

function pickShuffledQuestions(pool: QuizQuestion[], count: number): QuizQuestion[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

function renderQuizVisual(questionId: string, fallbackCue?: string): React.ReactNode {
  switch (questionId) {
    case 'q-read-2':
      return (
        <div className="flex items-center justify-center gap-3">
          <CountableIcon kind="buku" size={58} />
          <span className="text-2xl sm:text-3xl font-extrabold text-[#1D4ED8] tracking-wide">bu + ku</span>
        </div>
      );
    case 'q-read-4':
      return <CountableIcon kind="ular" size={76} />;
    case 'q-read-5':
      return <CountableIcon kind="elang" size={76} />;
    case 'q-read-6':
      return (
        <div className="flex items-center justify-center gap-3">
          <CountableIcon kind="roti" size={58} />
          <span className="text-2xl sm:text-3xl font-extrabold text-[#1D4ED8] tracking-wide">ro + ti</span>
        </div>
      );
    case 'q-read-7':
      return <CountableIcon kind="kucing" size={76} />;
    case 'q-read-8':
      return <CountableIcon kind="rumah" size={76} />;
    case 'q-read-9':
      return <CountableIcon kind="kelinci" size={74} />;
    case 'q-read-10':
      return (
        <div className="flex items-center justify-center gap-3">
          <CountableIcon kind="meja" size={60} />
          <span className="text-2xl sm:text-3xl font-extrabold text-[#1D4ED8] tracking-wide">me + ja</span>
        </div>
      );
    case 'q-count-1':
      return (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {[0, 1, 2, 3].map((i) => (
            <CountableIcon key={i} kind="apel" size={52} />
          ))}
        </div>
      );
    case 'q-count-3':
      return (
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {[0, 1].map((i) => (
            <CountableIcon key={`a-${i}`} kind="bintang" size={46} />
          ))}
          <span className="text-3xl font-extrabold text-[#15803D] px-1">+</span>
          {[0, 1, 2].map((i) => (
            <CountableIcon key={`b-${i}`} kind="bintang" size={46} />
          ))}
        </div>
      );
    case 'q-count-4':
      return (
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <CountableIcon key={i} kind="ikan" size={48} />
          ))}
        </div>
      );
    case 'q-count-7':
      return (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {[0, 1, 2].map((i) => (
            <CountableIcon key={`a-${i}`} kind="jeruk" size={42} />
          ))}
          <span className="text-3xl font-extrabold text-[#15803D] px-1">+</span>
          {[0, 1, 2, 3].map((i) => (
            <CountableIcon key={`b-${i}`} kind="jeruk" size={42} />
          ))}
        </div>
      );
    case 'q-count-8':
      return (
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className={`relative ${idx >= 3 ? 'opacity-30' : ''}`}>
              <CountableIcon kind="kue" size={48} />
              {idx >= 3 && (
                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-3xl font-extrabold text-[#DC2626]">
                  ×
                </span>
              )}
            </div>
          ))}
        </div>
      );
    case 'q-write-3':
      return <CountableIcon kind="bola" size={68} />;
    case 'q-write-7':
      return <CountableIcon kind="topi" size={72} />;
    default:
      return fallbackCue ? <span className="text-3xl select-none">{fallbackCue}</span> : null;
  }
}

export const KuisPage: React.FC = () => {
  const { activeChild, quizHistory, addQuizResult, awardChildStars, updateChildProfile } = useApp();
  const [selectedModule, setSelectedModule] = useState<ModuleType>('membaca');
  const [roundSeed, setRoundSeed] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [appliedRec, setAppliedRec] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [doneOutcome, setDoneOutcome] = useState<ReturnType<typeof evaluateAdaptiveResult> | null>(null);

  const modulePool = useMemo(
    () => DEMO_QUIZ_QUESTIONS.filter((q) => q.moduleType === selectedModule),
    [selectedModule]
  );

  const questions = useMemo(
    () => pickShuffledQuestions(modulePool, QUIZ_ROUND_SIZE),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [modulePool, roundSeed]
  );

  const currentQuestion = questions[questionIdx];
  const visualNode = currentQuestion ? renderQuizVisual(currentQuestion.id, currentQuestion.visualCue) : null;

  const resetQuiz = (nextModule: ModuleType = selectedModule) => {
    setSelectedModule(nextModule);
    setRoundSeed((s) => s + 1);
    setQuestionIdx(0);
    setCorrectCount(0);
    setShowHint(false);
    setAppliedRec(false);
    setDoneOutcome(null);
  };

  const handleSelectOption = (option: string) => {
    const isCorrect = option === currentQuestion.correctAnswer;
    const nextCorrect = correctCount + (isCorrect ? 1 : 0);

    if (questionIdx + 1 >= questions.length) {
      const outcome = evaluateAdaptiveResult({
        moduleType: selectedModule,
        currentLevel: activeChild.levels[selectedModule],
        correctCount: nextCorrect,
        totalQuestions: questions.length,
      });
      setCorrectCount(nextCorrect);
      setDoneOutcome(outcome);
      addQuizResult({
        childId: activeChild.id,
        moduleType: selectedModule,
        levelTested: activeChild.levels[selectedModule],
        scorePercent: outcome.scorePercent,
        correctCount: nextCorrect,
        totalQuestions: questions.length,
        recommendedLevel: outcome.recommendedLevel,
        reason: outcome.reason,
      });
      awardChildStars(activeChild.id, outcome.starsEarned, {
        childId: activeChild.id,
        childName: activeChild.displayName,
        moduleType: selectedModule,
        activityTitle: `Kuis Adaptif ${getModuleMeta(selectedModule).label}`,
        resultLabel: `${outcome.scorePercent}%`,
        minutesSpent: 4,
      });
    } else {
      setCorrectCount(nextCorrect);
      setQuestionIdx((i) => i + 1);
      setShowHint(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-5 lg:px-8 py-4 lg:py-8 space-y-4 lg:space-y-6">
      {/* Cheerful Sky Banner */}
      <section className="relative overflow-hidden toy-card border-[#FACC15] border-b-[#CA8A04] bg-[#FEF9C3] px-4 py-3 sm:p-5 lg:p-7">
        <img
          src={BRAND_ASSETS.bgSky}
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
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 lg:px-3.5 lg:py-1 rounded-full bg-white/95 border border-[#FACC15] text-[11px] lg:text-xs font-extrabold text-[#A16207]">
              <Star className="w-3 h-3 lg:w-3.5 lg:h-3.5 fill-[#FACC15] text-[#CA8A04]" aria-hidden="true" />
              {activeChild.displayName} · Bank {DEMO_QUIZ_QUESTIONS.length} Soal
            </span>
            <h1 className="text-xl sm:text-2xl lg:text-4xl font-extrabold text-[#1E293B] drop-shadow-[0_2px_0_rgba(255,255,255,0.95)] leading-tight">
              Kuis Ceria
            </h1>
          </div>
          <Mascot mood={doneOutcome ? 'celebrate' : 'think'} size="md" className="float-soft shrink-0" />
        </div>
      </section>

      <AudioControlBar />

      {/* Tactile Module Switcher */}
      <div className="flex flex-wrap gap-1.5 lg:gap-2.5" role="group" aria-label="Pilih modul evaluasi">
        {(['membaca', 'menulis', 'berhitung'] as ModuleType[]).map((mod) => {
          const active = selectedModule === mod;
          return (
            <button
              key={mod}
              type="button"
              onClick={() => resetQuiz(mod)}
              className={`toy-btn min-h-[38px] lg:min-h-[46px] px-3.5 lg:px-5 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer ${
                active ? MODULE_TAB_STYLE[mod] : 'toy-btn-white'
              }`}
            >
              {getModuleMeta(mod).label} · Lv {activeChild.levels[mod]}
            </button>
          );
        })}
      </div>

      {/* Main Quiz Card */}
      <section className="toy-card bg-white border-[#93C5FD] border-b-[#2563EB] p-4 sm:p-5 lg:p-8 max-w-3xl mx-auto w-full">
        {doneOutcome ? (
          <div className="space-y-4 lg:space-y-6 text-center">
            <Mascot mood="celebrate" size="lg" className="mx-auto pop-bounce" />
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#1E293B]">Hebat! Kuis Selesai</h2>

            <div className="grid grid-cols-3 gap-2 lg:gap-3">
              <div className="toy-tile bg-[#EFF6FF] border-[#93C5FD] border-b-[#2563EB] p-2.5 lg:p-4">
                <p className="text-[10px] lg:text-[11px] font-extrabold text-[#1D4ED8]">Skor</p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#1E293B] tabular-nums">{doneOutcome.scorePercent}%</p>
              </div>
              <div className="toy-tile bg-[#F0FDF4] border-[#86EFAC] border-b-[#15803D] p-2.5 lg:p-4">
                <p className="text-[10px] lg:text-[11px] font-extrabold text-[#15803D]">Level</p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#1E293B] tabular-nums">Lv {doneOutcome.recommendedLevel}</p>
              </div>
              <div className="toy-tile bg-[#FEF9C3] border-[#FACC15] border-b-[#CA8A04] p-2.5 lg:p-4">
                <p className="text-[10px] lg:text-[11px] font-extrabold text-[#A16207]">Bintang</p>
                <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#713F12] tabular-nums">+{doneOutcome.starsEarned}</p>
              </div>
            </div>

            <p className="text-xs lg:text-sm font-semibold text-[#475569] bg-[#F8FAFC] rounded-xl lg:rounded-2xl p-3 lg:p-4 border border-[#E2E8F0]">
              {doneOutcome.reason}
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              {doneOutcome.recommendedLevel !== activeChild.levels[selectedModule] && !appliedRec && (
                <button
                  type="button"
                  onClick={() => {
                    updateChildProfile(activeChild.id, {
                      levels: { ...activeChild.levels, [selectedModule]: doneOutcome.recommendedLevel },
                    });
                    setAppliedRec(true);
                  }}
                  className="toy-btn toy-btn-green inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full text-sm font-extrabold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Gunakan Level {doneOutcome.recommendedLevel}</span>
                </button>
              )}
              {appliedRec && (
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4" /> Level diperbarui!
                </span>
              )}
              <button
                type="button"
                onClick={() => resetQuiz(selectedModule)}
                className="toy-btn toy-btn-blue inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full text-sm font-extrabold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Soal Acak Baru</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 lg:space-y-6">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 lg:px-3.5 lg:py-1 rounded-full bg-[#EFF6FF] border border-[#93C5FD] text-[11px] lg:text-xs font-extrabold text-[#1D4ED8] tabular-nums">
                Soal {questionIdx + 1} / {questions.length}
              </span>
              <AudioButton text={currentQuestion.audioText} label="Bacakan" />
            </div>

            <div className="w-full h-2.5 lg:h-3 rounded-full bg-[#F1F5F9] overflow-hidden border border-[#E2E8F0]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#60A5FA] to-[#2563EB] transition-all duration-300"
                style={{ width: `${((questionIdx + 1) / questions.length) * 100}%` }}
              />
            </div>

            <h2 className="text-base sm:text-lg lg:text-2xl font-extrabold text-[#1E293B] text-center leading-snug">
              {currentQuestion.prompt}
            </h2>

            {visualNode && (
              <div className="toy-card bg-[#FFFDF7] border-[#FDE68A] border-b-[#D97706] py-3.5 lg:py-5 px-3 lg:px-4 flex justify-center">
                {visualNode}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 lg:gap-3">
              {currentQuestion.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(opt)}
                  className="toy-btn toy-btn-white min-h-[50px] lg:min-h-[66px] px-3 lg:px-4 rounded-xl lg:rounded-2xl text-sm sm:text-base lg:text-xl font-extrabold cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>

            <div className="flex flex-col items-center gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs lg:text-sm font-extrabold text-[#64748B] hover:text-[#1D4ED8] cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 lg:w-4 lg:h-4" aria-hidden="true" />
                <span>{showHint ? 'Tutup Petunjuk' : 'Minta Petunjuk Kiko'}</span>
              </button>
              {showHint && (
                <p className="text-xs lg:text-sm font-bold text-[#713F12] rounded-xl lg:rounded-2xl bg-[#FEF9C3] border-2 border-[#FACC15] px-3.5 py-2 text-center">
                  {currentQuestion.hint}
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Collapsible Parent History Table */}
      <section className="toy-card bg-white border-[#E2E8F0] border-b-[#CBD5E1] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowHistory((v) => !v)}
          aria-expanded={showHistory}
          className="w-full px-4 py-3 lg:px-5 lg:py-4 flex items-center justify-between text-left cursor-pointer"
        >
          <span className="text-sm lg:text-base font-extrabold text-[#1E293B]">
            Riwayat Evaluasi Orang Tua ({quizHistory.length})
          </span>
          <ChevronDown
            className={`w-4 h-4 lg:w-5 lg:h-5 text-[#64748B] transition-transform ${showHistory ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
        {showHistory && (
          <div className="overflow-x-auto border-t border-[#F1F5F9]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#FAF6EB] text-xs font-extrabold text-[#475569]">
                  <th className="px-4 py-3 whitespace-nowrap">Tanggal</th>
                  <th className="px-4 py-3 whitespace-nowrap">Modul</th>
                  <th className="px-4 py-3 whitespace-nowrap">Skor</th>
                  <th className="px-4 py-3 whitespace-nowrap">Rekomendasi</th>
                  <th className="px-4 py-3">Alasan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {quizHistory.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 tabular-nums text-[#64748B] whitespace-nowrap">{item.createdAt}</td>
                    <td className="px-4 py-3 font-extrabold text-[#1E293B] whitespace-nowrap">
                      {getModuleMeta(item.moduleType).label}
                    </td>
                    <td className="px-4 py-3 tabular-nums font-extrabold text-[#1D4ED8] whitespace-nowrap">
                      {item.scorePercent}% ({item.correctCount}/{item.totalQuestions})
                    </td>
                    <td className="px-4 py-3 tabular-nums whitespace-nowrap">Lv {item.recommendedLevel}</td>
                    <td className="px-4 py-3 text-[#475569] min-w-[240px]">{item.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
