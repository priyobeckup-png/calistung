import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEarnedBadges,
  evaluateInitialAssessment,
  getModuleCompletionPercent,
} from './rewards';
import type { ChildProfile } from '../types';

const mockChild: ChildProfile = {
  id: 'c1',
  parentId: 'p1',
  displayName: 'Bima',
  birthYear: 2021,
  avatarColor: '#60A5FA',
  avatarInitial: 'B',
  stars: 0,
  streakDays: 1,
  totalMinutes: 10,
  levels: { membaca: 1, menulis: 1, berhitung: 1 },
  createdAt: '2026-12-01',
  learningPreferences: {
    audioEnabled: true,
    speechRate: 0.9,
    speechVolume: 1,
    dailyMinutesGoal: 15,
  },
  activeStatus: true,
};

test('computeEarnedBadges unlocks badges from real activity counts', () => {
  const badges = computeEarnedBadges({
    child: mockChild,
    completedLessonIds: ['read-1', 'read-2', 'write-1'],
    gamesPlayedCount: 3,
    quizCount: 1,
  });
  const byId = Object.fromEntries(badges.map((b) => [b.id, b.earned]));
  assert.equal(byId['b-first'], true);
  assert.equal(byId['b-vowel'], true);
  assert.equal(byId['b-write'], false);
  assert.equal(byId['b-count'], false);
  assert.equal(byId['b-gamer'], true);
  assert.equal(byId['b-quiz'], true);
});

test('getModuleCompletionPercent caps at 100 and ignores other modules', () => {
  assert.equal(getModuleCompletionPercent(['read-1', 'read-2', 'count-1'], 'membaca', 8), 25);
  assert.equal(getModuleCompletionPercent(['read-1', 'read-2'], 'membaca', 1), 100);
  assert.equal(getModuleCompletionPercent([], 'berhitung', 0), 0);
});

test('evaluateInitialAssessment sets independent levels per module', () => {
  const res = evaluateInitialAssessment({
    membaca: { correct: 2, total: 2 },
    menulis: { correct: 1, total: 2 },
    berhitung: { correct: 0, total: 2 },
  });
  assert.equal(res.levels.membaca, 3);
  assert.equal(res.levels.menulis, 2);
  assert.equal(res.levels.berhitung, 1);
  assert.ok(res.summaryReason.includes('Membaca: Level 3'));
});
