import React, { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import type { ModuleType } from '../../types';
import { evaluateInitialAssessment } from '../../utils/rewards';
import { AudioButton } from '../audio/AudioButton';
import { Mascot } from '../mascot/Mascot';

interface AssessmentQuestion {
  moduleType: ModuleType;
  prompt: string;
  visual?: string;
  options: string[];
  answer: string;
}

const QUESTIONS: AssessmentQuestion[] = [
  {
    moduleType: 'membaca',
    prompt: 'Manakah yang merupakan huruf vokal?',
    options: ['A', 'B', 'K', 'T'],
    answer: 'A',
  },
  {
    moduleType: 'membaca',
    prompt: 'Gabungan "ma" dan "ta" dibaca...',
    options: ['mata', 'masa', 'meja', 'buku'],
    answer: 'mata',
  },
  {
    moduleType: 'menulis',
    prompt: 'Huruf kapital untuk "b" kecil adalah...',
    options: ['D', 'P', 'B', 'R'],
    answer: 'B',
  },
  {
    moduleType: 'menulis',
    prompt: 'Manakah penulisan kata "buku" yang benar?',
    options: ['duku', 'buku', 'buka', 'kubu'],
    answer: 'buku',
  },
  {
    moduleType: 'berhitung',
    prompt: 'Ada berapa jumlah apel berikut?',
    visual: '🍎 🍎 🍎',
    options: ['2', '3', '4', '5'],
    answer: '3',
  },
  {
    moduleType: 'berhitung',
    prompt: '2 bintang ditambah 2 bintang sama dengan...',
    visual: '⭐ ⭐ + ⭐ ⭐',
    options: ['3', '4', '5', '6'],
    answer: '4',
  },
];

interface InitialAssessmentModalProps {
  childName: string;
  onComplete: (levels: Record<ModuleType, number>, reason: string, skipped?: boolean) => void;
  onClose: () => void;
}

export const InitialAssessmentModal: React.FC<InitialAssessmentModalProps> = ({
  childName,
  onComplete,
  onClose,
}) => {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<ModuleType, { correct: number; total: number }>>({
    membaca: { correct: 0, total: 0 },
    menulis: { correct: 0, total: 0 },
    berhitung: { correct: 0, total: 0 },
  });
  const [result, setResult] = useState<ReturnType<typeof evaluateInitialAssessment> | null>(null);

  const handleSkip = () => {
    onComplete(
      { membaca: 1, menulis: 1, berhitung: 1 },
      'Asesmen awal dilewati atas pilihan orang tua. Semua modul dimulai dari Level 1 (Pengenalan).',
      true
    );
    onClose();
  };

  const handleAnswer = (opt: string) => {
    const q = QUESTIONS[step];
    const nextScores: Record<ModuleType, { correct: number; total: number }> = {
      ...scores,
      [q.moduleType]: {
        correct: scores[q.moduleType].correct + (opt === q.answer ? 1 : 0),
        total: scores[q.moduleType].total + 1,
      },
    };
    setScores(nextScores);

    if (step + 1 >= QUESTIONS.length) {
      const evaluated = evaluateInitialAssessment(nextScores);
      setResult(evaluated);
      onComplete(evaluated.levels, evaluated.summaryReason, false);
    } else {
      setStep((s) => s + 1);
    }
  };

  const current = QUESTIONS[step];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Asesmen Awal Ramah Anak"
    >
      <div className="w-full max-w-lg rounded-3xl bg-[#FFFDF7] border border-[#E2E8F0] p-6 sm:p-8 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#1D4ED8]">Asesmen Awal Ramah Anak</p>
            <h2 className="text-xl font-bold text-[#1E293B]">
              Kenali Titik Mulai {childName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup asesmen awal"
            className="w-9 h-9 rounded-full inline-flex items-center justify-center hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {result ? (
          <div className="space-y-4 text-center">
            <Mascot mood="celebrate" size="md" className="mx-auto" />
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#15803D]">
              <CheckCircle2 className="w-4 h-4" /> Rekomendasi Awal Siap
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-[#EFF6FF] p-3">
                <p className="text-xs font-semibold text-[#1D4ED8]">Membaca</p>
                <p className="text-xl font-extrabold text-[#1E293B] tabular-nums">Lv {result.levels.membaca}</p>
              </div>
              <div className="rounded-2xl bg-[#FFF7ED] p-3">
                <p className="text-xs font-semibold text-[#C2410C]">Menulis</p>
                <p className="text-xl font-extrabold text-[#1E293B] tabular-nums">Lv {result.levels.menulis}</p>
              </div>
              <div className="rounded-2xl bg-[#F0FDF4] p-3">
                <p className="text-xs font-semibold text-[#15803D]">Berhitung</p>
                <p className="text-xl font-extrabold text-[#1E293B] tabular-nums">Lv {result.levels.berhitung}</p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{result.summaryReason}</p>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] rounded-full bg-[#1D4ED8] text-white text-sm font-bold hover:bg-[#1E40AF] cursor-pointer"
            >
              Mulai Belajar Sekarang
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#64748B]">
              <span>Aktivitas {step + 1} dari {QUESTIONS.length}</span>
              <AudioButton compact text={current.prompt} />
            </div>
            <p className="text-lg font-bold text-[#1E293B]">{current.prompt}</p>
            {current.visual && (
              <div className="rounded-2xl bg-[#FAF6EB] border border-[#E2E8F0] py-4 text-center text-3xl">
                {current.visual}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              {current.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleAnswer(opt)}
                  className="min-h-[54px] rounded-2xl border-2 border-[#CBD5E1] bg-white text-lg font-bold text-[#1E293B] hover:border-[#60A5FA] hover:bg-[#EFF6FF] cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSkip}
              className="w-full text-center text-xs font-bold text-[#64748B] hover:text-[#1D4ED8] pt-2 cursor-pointer"
            >
              Lewati asesmen &amp; mulai dari Level 1
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
