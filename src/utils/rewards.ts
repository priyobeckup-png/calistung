import type { AchievementBadge, ChildProfile, ModuleType } from '../types';

export interface BadgeContextInput {
  child: ChildProfile;
  completedLessonIds: string[];
  gamesPlayedCount: number;
  quizCount: number;
}

/**
 * Deterministic badge calculation based on child's real learning actions.
 * Rewards effort without pressuring streaks or punishing mistakes.
 */
export function computeEarnedBadges(input: BadgeContextInput): AchievementBadge[] {
  const { child, completedLessonIds, gamesPlayedCount, quizCount } = input;
  const readDone = completedLessonIds.filter((id) => id.startsWith('read-')).length;
  const writeDone = completedLessonIds.filter((id) => id.startsWith('write-')).length;
  const countDone = completedLessonIds.filter((id) => id.startsWith('count-')).length;

  return [
    {
      id: 'b-first',
      title: 'Langkah Pertama',
      description: 'Menyelesaikan aktivitas belajar pertama bersama Kiko.',
      earned: completedLessonIds.length >= 1 || gamesPlayedCount >= 1 || child.stars >= 1,
      category: 'umum',
    },
    {
      id: 'b-vowel',
      title: 'Sahabat Huruf',
      description: 'Menyelesaikan minimal 2 materi pada modul Membaca.',
      earned: readDone >= 2,
      category: 'membaca',
    },
    {
      id: 'b-write',
      title: 'Tangan Lentur',
      description: 'Berlatih menulis minimal 2 kali di papan kanvas.',
      earned: writeDone >= 2,
      category: 'menulis',
    },
    {
      id: 'b-count',
      title: 'Penghitung Ceria',
      description: 'Menyelesaikan minimal 2 materi pada modul Berhitung.',
      earned: countDone >= 2,
      category: 'berhitung',
    },
    {
      id: 'b-gamer',
      title: 'Penjelajah Game',
      description: 'Menyelesaikan minimal 3 permainan edukasi.',
      earned: gamesPlayedCount >= 3,
      category: 'umum',
    },
    {
      id: 'b-quiz',
      title: 'Berani Mencoba',
      description: 'Menyelesaikan minimal 1 kuis atau asesmen awal.',
      earned: quizCount >= 1,
      category: 'umum',
    },
  ];
}

export function getModuleCompletionPercent(
  completedLessonIds: string[],
  moduleType: ModuleType,
  totalLessonsInModule: number
): number {
  if (totalLessonsInModule <= 0) return 0;
  const prefix = moduleType === 'membaca' ? 'read-' : moduleType === 'menulis' ? 'write-' : 'count-';
  const count = completedLessonIds.filter((id) => id.startsWith(prefix)).length;
  return Math.min(100, Math.round((count / totalLessonsInModule) * 100));
}

export interface InitialPlacementResult {
  levels: Record<ModuleType, number>;
  summaryReason: string;
}

/**
 * Simple transparent placement from 6-question initial assessment (2 per module).
 */
export function evaluateInitialAssessment(
  scores: Record<ModuleType, { correct: number; total: number }>
): InitialPlacementResult {
  const levels: Record<ModuleType, number> = {
    membaca: 1,
    menulis: 1,
    berhitung: 1,
  };
  const notes: string[] = [];

  (['membaca', 'menulis', 'berhitung'] as ModuleType[]).forEach((mod) => {
    const { correct, total } = scores[mod];
    const safeTotal = Math.max(1, total);
    const ratio = correct / safeTotal;
    const label = mod === 'membaca' ? 'Membaca' : mod === 'menulis' ? 'Menulis' : 'Berhitung';
    if (ratio >= 1) {
      levels[mod] = 3;
      notes.push(`${label}: Level 3 (${correct}/${safeTotal} benar)`);
    } else if (ratio >= 0.5) {
      levels[mod] = 2;
      notes.push(`${label}: Level 2 (${correct}/${safeTotal} benar)`);
    } else {
      levels[mod] = 1;
      notes.push(`${label}: Level 1 (${correct}/${safeTotal} benar)`);
    }
  });

  return {
    levels,
    summaryReason: `Hasil asesmen awal menempatkan tiap modul secara mandiri — ${notes.join('; ')}. Orang tua tetap dapat menyesuaikan kapan saja.`,
  };
}
