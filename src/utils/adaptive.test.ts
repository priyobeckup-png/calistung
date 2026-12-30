import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateAgeFromBirthYear, evaluateAdaptiveResult } from './adaptive';

test('evaluateAdaptiveResult advances level when score >= 80%', () => {
  const result = evaluateAdaptiveResult({
    moduleType: 'membaca',
    currentLevel: 2,
    correctCount: 4,
    totalQuestions: 5,
  });
  assert.equal(result.scorePercent, 80);
  assert.equal(result.masteryStatus, 'dikuasai');
  assert.equal(result.shouldAdvance, true);
  assert.equal(result.recommendedLevel, 3);
  assert.ok(result.starsEarned > 0);
});

test('evaluateAdaptiveResult caps advancement at level 5', () => {
  const result = evaluateAdaptiveResult({
    moduleType: 'berhitung',
    currentLevel: 5,
    correctCount: 5,
    totalQuestions: 5,
  });
  assert.equal(result.recommendedLevel, 5);
  assert.equal(result.shouldAdvance, false);
  assert.equal(result.masteryStatus, 'dikuasai');
});

test('evaluateAdaptiveResult never returns negative stars on low score', () => {
  const result = evaluateAdaptiveResult({
    moduleType: 'menulis',
    currentLevel: 2,
    correctCount: 0,
    totalQuestions: 5,
  });
  assert.equal(result.masteryStatus, 'perlu_ulang');
  assert.equal(result.recommendedLevel, 1);
  assert.ok(result.starsEarned >= 1);
});

test('calculateAgeFromBirthYear clamps cleanly', () => {
  assert.equal(calculateAgeFromBirthYear(2021, 2026), 5);
  assert.equal(calculateAgeFromBirthYear(2030, 2026), 0);
});
