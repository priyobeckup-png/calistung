import type { MasteryStatus, ModuleType } from '../types';

export interface EvaluationOutcome {
  scorePercent: number;
  masteryStatus: MasteryStatus;
  recommendedLevel: number;
  shouldAdvance: boolean;
  reason: string;
  starsEarned: number;
}

export const LEVEL_LABELS: Record<number, { title: string; summary: string }> = {
  1: {
    title: 'Level 1 — Pengenalan',
    summary: 'Mengenal huruf, angka, suara, warna, dan bentuk dasar.',
  },
  2: {
    title: 'Level 2 — Dasar',
    summary: 'Mengenal suku kata, menebalkan huruf, dan menghitung benda.',
  },
  3: {
    title: 'Level 3 — Menengah',
    summary: 'Membaca kata sederhana, menyalin kata, dan penjumlahan.',
  },
  4: {
    title: 'Level 4 — Lanjutan',
    summary: 'Membaca kalimat, menulis kalimat, dan pengurangan.',
  },
  5: {
    title: 'Level 5 — Pengembangan',
    summary: 'Pemahaman bacaan, latihan menulis, dan soal cerita sederhana.',
  },
};

const MODULE_NAMES: Record<ModuleType, string> = {
  membaca: 'Membaca',
  menulis: 'Menulis',
  berhitung: 'Berhitung',
};

/**
 * Rule-based adaptive evaluation (no random AI scoring).
 * Incorrect answers never subtract previously earned stars.
 */
export function evaluateAdaptiveResult(params: {
  moduleType: ModuleType;
  currentLevel: number;
  correctCount: number;
  totalQuestions: number;
}): EvaluationOutcome {
  const safeTotal = Math.max(1, params.totalQuestions);
  const clampedCorrect = Math.min(safeTotal, Math.max(0, params.correctCount));
  const clampedLevel = Math.min(5, Math.max(1, Math.round(params.currentLevel)));
  const scorePercent = Math.round((clampedCorrect / safeTotal) * 100);
  const moduleName = MODULE_NAMES[params.moduleType];

  if (scorePercent >= 80) {
    const nextLevel = Math.min(5, clampedLevel + 1);
    const advanced = nextLevel > clampedLevel;
    return {
      scorePercent,
      masteryStatus: 'dikuasai',
      recommendedLevel: nextLevel,
      shouldAdvance: advanced,
      starsEarned: clampedCorrect + 2,
      reason: advanced
        ? `Skor ${scorePercent}% (${clampedCorrect}/${safeTotal}) pada ${moduleName} Level ${clampedLevel} sudah memenuhi batas penguasaan 80%, sehingga siap naik ke Level ${nextLevel}.`
        : `Skor ${scorePercent}% (${clampedCorrect}/${safeTotal}) pada ${moduleName} Level 5 menunjukkan penguasaan yang baik; tetap dapat mengulang materi kapan saja.`,
    };
  }

  if (scorePercent >= 50) {
    return {
      scorePercent,
      masteryStatus: 'sedang_belajar',
      recommendedLevel: clampedLevel,
      shouldAdvance: false,
      starsEarned: Math.max(1, clampedCorrect),
      reason: `Skor ${scorePercent}% (${clampedCorrect}/${safeTotal}) pada ${moduleName} Level ${clampedLevel} sudah cukup baik, namun disarankan latihan penguatan sebelum lanjut ke level berikutnya.`,
    };
  }

  return {
    scorePercent,
    masteryStatus: 'perlu_ulang',
    recommendedLevel: Math.max(1, clampedLevel - (clampedLevel > 1 ? 1 : 0)),
    shouldAdvance: false,
    starsEarned: Math.max(1, clampedCorrect),
    reason:
      clampedLevel > 1
        ? `Skor ${scorePercent}% (${clampedCorrect}/${safeTotal}) menunjukkan materi dasar ${moduleName} perlu diulang ringan di Level ${clampedLevel - 1} agar lebih percaya diri.`
        : `Skor ${scorePercent}% (${clampedCorrect}/${safeTotal}) adalah awal yang wajar. Mari ulangi pengenalan dasar ${moduleName} bersama Kiko tanpa terburu-buru.`,
  };
}

export function calculateAgeFromBirthYear(birthYear: number, referenceYear = 2026): number {
  const age = referenceYear - birthYear;
  return Math.max(0, Math.min(18, age));
}
