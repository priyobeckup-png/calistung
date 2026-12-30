/**
 * Validation constants and sanitizers synchronized verbatim with firebase-blueprint.json
 * and firestore.rules.
 */

export const BLUEPRINT_LIMITS = {
  idMaxLength: 128,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  lessonIdMaxLength: 64,
  userDisplayNameMaxLength: 80,
  userPhotoUrlMaxLength: 500,
  emailMaxLength: 160,
  childNameMaxLength: 40,
  avatarColorPattern: /^#[0-9A-Fa-f]{6}$/,
  completedLessonsMax: 50,
  reasonMaxLength: 300,
  activityTitleMaxLength: 100,
  resultLabelMaxLength: 60,
  lessonTitleMaxLength: 100,
  lessonDescMaxLength: 300,
  lessonStageMaxLength: 40,
  lessonCompetencyMaxLength: 160,
  lessonExamplesMax: 12,
  birthYearMin: 2016,
  birthYearMax: 2026,
  levelMin: 1,
  levelMax: 5,
  dailyGoalMin: 5,
  dailyGoalMax: 60,
  starsMax: 100000,
  minutesMax: 240,
} as const;

export function sanitizeId(raw: string, maxLength: number = BLUEPRINT_LIMITS.idMaxLength): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, maxLength);
  return cleaned || `id-${Date.now()}`;
}

export function isValidFirestoreId(id: string, maxLength: number = BLUEPRINT_LIMITS.idMaxLength): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= maxLength &&
    BLUEPRINT_LIMITS.idPattern.test(id)
  );
}

export function clampText(raw: string, maxLength: number, fallback = ''): string {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLength);
}

export function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function sanitizeAvatarColor(raw: string): string {
  const trimmed = raw.trim();
  return BLUEPRINT_LIMITS.avatarColorPattern.test(trimmed) ? trimmed : '#60A5FA';
}

export function sanitizeHttpsUrl(raw: string | null | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim().slice(0, BLUEPRINT_LIMITS.userPhotoUrlMaxLength);
  return trimmed.startsWith('https://') ? trimmed : '';
}

export function sanitizeLessonIdList(ids: string[]): string[] {
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    const clean = id.trim();
    if (isValidFirestoreId(clean, BLUEPRINT_LIMITS.lessonIdMaxLength) && !seen.has(clean)) {
      seen.add(clean);
      unique.push(clean);
      if (unique.length >= BLUEPRINT_LIMITS.completedLessonsMax) break;
    }
  }
  return unique;
}

export interface ChildInputCheck {
  valid: boolean;
  error?: string;
}

export function validateChildFormInput(displayName: string, birthYear: number, dailyGoal: number): ChildInputCheck {
  const name = displayName.trim();
  if (name.length < 1) {
    return { valid: false, error: 'Nama panggilan anak wajib diisi.' };
  }
  if (name.length > BLUEPRINT_LIMITS.childNameMaxLength) {
    return {
      valid: false,
      error: `Nama panggilan maksimal ${BLUEPRINT_LIMITS.childNameMaxLength} karakter.`,
    };
  }
  if (!Number.isInteger(birthYear) || birthYear < BLUEPRINT_LIMITS.birthYearMin || birthYear > BLUEPRINT_LIMITS.birthYearMax) {
    return {
      valid: false,
      error: `Masukkan tahun lahir antara ${BLUEPRINT_LIMITS.birthYearMin} hingga ${BLUEPRINT_LIMITS.birthYearMax}.`,
    };
  }
  if (!Number.isInteger(dailyGoal) || dailyGoal < BLUEPRINT_LIMITS.dailyGoalMin || dailyGoal > BLUEPRINT_LIMITS.dailyGoalMax) {
    return {
      valid: false,
      error: `Target belajar harus antara ${BLUEPRINT_LIMITS.dailyGoalMin} hingga ${BLUEPRINT_LIMITS.dailyGoalMax} menit.`,
    };
  }
  return { valid: true };
}
