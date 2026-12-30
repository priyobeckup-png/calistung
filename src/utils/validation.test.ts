import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BLUEPRINT_LIMITS,
  clampInt,
  clampText,
  isValidFirestoreId,
  sanitizeAvatarColor,
  sanitizeHttpsUrl,
  sanitizeLessonIdList,
  validateChildFormInput,
} from './validation.ts';

test('isValidFirestoreId rejects invalid characters and oversized IDs', () => {
  assert.equal(isValidFirestoreId('child-nadia_01'), true);
  assert.equal(isValidFirestoreId('bad$id!'), false);
  assert.equal(isValidFirestoreId(''), false);
  assert.equal(isValidFirestoreId('a'.repeat(BLUEPRINT_LIMITS.idMaxLength + 1)), false);
});

test('clampText and clampInt enforce blueprint boundaries', () => {
  assert.equal(clampText('a'.repeat(120), 40).length, 40);
  assert.equal(clampText('   ', 40, 'Anak'), 'Anak');
  assert.equal(clampInt(99, 1, 5), 5);
  assert.equal(clampInt(-3, 1, 5), 1);
  assert.equal(clampInt(Number.NaN, 1, 5), 1);
});

test('sanitizeAvatarColor and sanitizeHttpsUrl defend against bad values', () => {
  assert.equal(sanitizeAvatarColor('#FB923C'), '#FB923C');
  assert.equal(sanitizeAvatarColor('javascript:alert(1)'), '#60A5FA');
  assert.equal(sanitizeHttpsUrl('https://example.com/a.png'), 'https://example.com/a.png');
  assert.equal(sanitizeHttpsUrl('http://insecure.example.com/a.png'), '');
});

test('sanitizeLessonIdList deduplicates, filters invalid IDs, and caps at 50', () => {
  const input = [
    ...Array.from({ length: 60 }, (_, i) => `read-${i}`),
    'read-0',
    'bad/id',
  ];
  const result = sanitizeLessonIdList(input);
  assert.equal(result.length, BLUEPRINT_LIMITS.completedLessonsMax);
  assert.equal(result.includes('bad/id'), false);
});

test('validateChildFormInput catches empty, too-long, and out-of-range values', () => {
  assert.equal(validateChildFormInput('Nadia', 2021, 15).valid, true);
  assert.equal(validateChildFormInput('   ', 2021, 15).valid, false);
  assert.equal(validateChildFormInput('A'.repeat(41), 2021, 15).valid, false);
  assert.equal(validateChildFormInput('Nadia', 2010, 15).valid, false);
  assert.equal(validateChildFormInput('Nadia', 2021, 120).valid, false);
});
