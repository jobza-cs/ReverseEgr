import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baselineRemaining, estimate } from './model.js';

const now = new Date('2026-01-01T00:00:00Z');

test('baseline interpolates the life table', () => {
  assert.equal(baselineRemaining(40, 'male'), 37.0);
  assert.ok(Math.abs(baselineRemaining(45, 'female') - 37.0) < 1e-9);
});

test('healthy habits beat unhealthy ones', () => {
  const base = { birthdate: '1990-01-01', sex: 'female', heightCm: 168, weightKg: 62 };
  const good = estimate({ ...base, answers: { smoking: 'never', exercise: 'daily', diet: 'good', sleep: 'good' } }, now);
  const bad = estimate({ ...base, answers: { smoking: 'heavy', exercise: 'none', diet: 'poor', sleep: 'short' } }, now);
  assert.ok(good.deathAge > bad.deathAge + 10);
  assert.ok(good.deathDate > now);
});

test('adjustments shrink with age and never go past now', () => {
  const answers = { smoking: 'heavy', conditions: 'heart', alcohol: 'heavy' };
  const old = estimate({ birthdate: '1926-01-01', sex: 'male', answers }, now);
  assert.ok(old.remaining >= 0.5);
  const young = estimate({ birthdate: '1996-01-01', sex: 'male', answers }, now);
  assert.ok(Math.abs(young.adjust) > Math.abs(old.adjust));
});
