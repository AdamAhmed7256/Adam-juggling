import test from 'node:test';
import assert from 'node:assert/strict';
import {
  completeSkillAndUnlockChildren,
  computeBestRecordsByTrick,
  createDefaultProfile,
  evaluateThrowDetectionSample,
  getDailyMissions,
  recordPracticeActivity,
} from './progressLogic';

test('recordPracticeActivity manages daily streak across consecutive and skipped days', () => {
  let profile = createDefaultProfile('u1', 'Adam', 'beginner', 'basics', true);
  assert.equal(profile.streak, 0);

  profile = recordPracticeActivity(profile, { throws: 30, minutes: 5, dateStr: '2026-12-10' });
  assert.equal(profile.streak, 1);
  assert.equal(profile.totalThrows, 30);

  // Same day practice does not double-increment streak
  profile = recordPracticeActivity(profile, { throws: 20, minutes: 3, dateStr: '2026-12-10' });
  assert.equal(profile.streak, 1);
  assert.equal(profile.totalThrows, 50);

  // Next consecutive day increments streak
  profile = recordPracticeActivity(profile, { throws: 40, minutes: 6, dateStr: '2026-12-11' });
  assert.equal(profile.streak, 2);

  // Skipping a day resets streak to 1
  profile = recordPracticeActivity(profile, { throws: 15, minutes: 2, dateStr: '2026-12-13' });
  assert.equal(profile.streak, 1);
});

test('completeSkillAndUnlockChildren unlocks Reverse Cascade, Columns, and 4-Ball Fountain from 3-Ball Cascade', () => {
  const initial = createDefaultProfile('u1', 'Adam', 'beginner', 'tricks', true);
  const updated = completeSkillAndUnlockChildren(initial, '3_ball_cascade');
  assert.ok(updated.masteredSkills.includes('3_ball_cascade'));
  assert.ok(updated.unlockedSkills.includes('reverse_cascade'));
  assert.ok(updated.unlockedSkills.includes('columns'));
  assert.ok(updated.unlockedSkills.includes('four_ball_fountain'));
});

test('computeBestRecordsByTrick ranks highest throws per trick', () => {
  const bests = computeBestRecordsByTrick([
    {
      id: '1',
      ownerId: 'u1',
      trickId: '3_ball_cascade',
      trickName: '3-Ball Cascade',
      balls: 3,
      throws: 45,
      source: 'camera',
      note: '',
      achievedDate: '2026-12-10',
    },
    {
      id: '2',
      ownerId: 'u1',
      trickId: '3_ball_cascade',
      trickName: '3-Ball Cascade',
      balls: 3,
      throws: 240,
      source: 'manual',
      note: 'Personal best run',
      achievedDate: '2026-12-12',
    },
    {
      id: '3',
      ownerId: 'u1',
      trickId: 'reverse_cascade',
      trickName: 'Reverse Cascade',
      balls: 3,
      throws: 60,
      source: 'camera',
      note: '',
      achievedDate: '2026-12-12',
    },
  ]);

  assert.equal(bests.length, 2);
  assert.equal(bests[0].trickId, '3_ball_cascade');
  assert.equal(bests[0].bestThrows, 240);
  assert.equal(bests[0].attemptsCount, 2);
});

test('evaluateThrowDetectionSample counts rising edges with cooldown debouncing', () => {
  let state = { lastPeakTimeMs: 0, wasAboveThreshold: false, totalCount: 0 };

  // Rising edge -> counts throw 1
  const r1 = evaluateThrowDetectionSample(state, {
    motionScore: 0.35,
    threshold: 0.25,
    timestampMs: 1000,
  });
  assert.equal(r1.incremented, true);
  assert.equal(r1.nextState.totalCount, 1);
  state = r1.nextState;

  // Still above threshold -> does not double count
  const r2 = evaluateThrowDetectionSample(state, {
    motionScore: 0.4,
    threshold: 0.25,
    timestampMs: 1050,
  });
  assert.equal(r2.incremented, false);
  state = r2.nextState;

  // Drops below then rises too fast (within 280ms cooldown) -> ignored
  state = evaluateThrowDetectionSample(state, {
    motionScore: 0.1,
    threshold: 0.25,
    timestampMs: 1100,
  }).nextState;
  const r3 = evaluateThrowDetectionSample(state, {
    motionScore: 0.32,
    threshold: 0.25,
    timestampMs: 1200,
  });
  assert.equal(r3.incremented, false);
  state = r3.nextState;

  // Drops below then rises after cooldown -> counts throw 2
  state = evaluateThrowDetectionSample(state, {
    motionScore: 0.08,
    threshold: 0.25,
    timestampMs: 1250,
  }).nextState;
  const r4 = evaluateThrowDetectionSample(state, {
    motionScore: 0.36,
    threshold: 0.25,
    timestampMs: 1400,
  });
  assert.equal(r4.incremented, true);
  assert.equal(r4.nextState.totalCount, 2);
});

test('getDailyMissions scales throw target by user level', () => {
  const beg = getDailyMissions('2026-12-17', 'beginner');
  const adv = getDailyMissions('2026-12-17', 'advanced');
  assert.equal(beg.length, 3);
  assert.ok(adv[0].targetCount > beg[0].targetCount);
});
