import {
  SKILLS_TREE,
  type BallSkinId,
  type SkillLevel,
  type UserGoal,
} from '../data/jugglingData';

export interface UserProfile {
  uid: string;
  displayName: string;
  level: SkillLevel;
  goal: UserGoal;
  onboardingCompleted: boolean;
  selectedBallSkin: BallSkinId;
  streak: number;
  lastPracticeDate: string;
  totalThrows: number;
  totalMinutes: number;
  unlockedSkills: string[];
  masteredSkills: string[];
  dailyHistory: string[];
  completedMissionsDate: string;
  completedMissionIds: string[];
}

export interface PersonalRecordEntry {
  id: string;
  ownerId: string;
  trickId: string;
  trickName: string;
  balls: number;
  throws: number;
  source: 'camera' | 'manual';
  note: string;
  achievedDate: string;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  unit: string;
  xpLabel: string;
}

export interface TrickBestRecord {
  trickId: string;
  trickName: string;
  balls: number;
  bestThrows: number;
  achievedDate: string;
  attemptsCount: number;
}

export function getTodayDateStr(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDateDiffDays(fromDate: string, toDate: string): number {
  if (!fromDate || !toDate) return 999;
  const a = new Date(`${fromDate}T00:00:00Z`).getTime();
  const b = new Date(`${toDate}T00:00:00Z`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return 999;
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function getInitialUnlockedSkills(level: SkillLevel): {
  unlockedSkills: string[];
  masteredSkills: string[];
} {
  if (level === 'beginner') {
    return {
      unlockedSkills: ['1_ball_toss', '2_ball_exchange', '3_ball_cascade'],
      masteredSkills: [],
    };
  }
  if (level === 'intermediate') {
    return {
      unlockedSkills: [
        '1_ball_toss',
        '2_ball_exchange',
        '3_ball_cascade',
        'reverse_cascade',
        'columns',
        'four_ball_fountain',
      ],
      masteredSkills: ['1_ball_toss', '2_ball_exchange'],
    };
  }
  return {
    unlockedSkills: [
      '1_ball_toss',
      '2_ball_exchange',
      '3_ball_cascade',
      'reverse_cascade',
      'columns',
      'four_ball_fountain',
      'half_shower',
      'the_box',
      'five_ball_cascade',
      'mills_mess',
    ],
    masteredSkills: ['1_ball_toss', '2_ball_exchange', '3_ball_cascade'],
  };
}

export function createDefaultProfile(
  uid = 'local-juggler',
  displayName = 'Adam',
  level: SkillLevel = 'beginner',
  goal: UserGoal = 'basics',
  onboardingCompleted = false,
): UserProfile {
  const initial = getInitialUnlockedSkills(level);
  const today = getTodayDateStr();
  return {
    uid,
    displayName,
    level,
    goal,
    onboardingCompleted,
    selectedBallSkin: 'classic',
    streak: 0,
    lastPracticeDate: '',
    totalThrows: 0,
    totalMinutes: 0,
    unlockedSkills: initial.unlockedSkills,
    masteredSkills: initial.masteredSkills,
    dailyHistory: [],
    completedMissionsDate: today,
    completedMissionIds: [],
  };
}

export function getDailyMissions(dateStr: string, level: SkillLevel): DailyMission[] {
  const throwTarget = level === 'beginner' ? 25 : level === 'intermediate' ? 50 : 90;
  const seed = dateStr.split('').reduce((s, ch) => s + ch.charCodeAt(0), 0);
  const trickHints = ['3-Ball Cascade', 'Reverse Cascade', 'Half Shower', 'Columns'];
  const featured = trickHints[seed % trickHints.length];

  return [
    {
      id: 'mission_throws',
      title: `Complete ${throwTarget} camera throws`,
      description: 'Open the Throw Counter and practice smoothly to build your daily focus.',
      targetCount: throwTarget,
      unit: 'throws',
      xpLabel: 'Camera Challenge',
    },
    {
      id: 'mission_lab',
      title: `Study ${featured} in slow motion`,
      description: 'Watch ball & hand arcs at 0.7x speed in Juggling Lab for 1 minute.',
      targetCount: 1,
      unit: 'session',
      xpLabel: 'Smart Lab',
    },
    {
      id: 'mission_pr',
      title: 'Log a PR or pass a skill check',
      description: 'Record your highest throw run or unlock a new branch on the Skill Tree.',
      targetCount: 1,
      unit: 'milestone',
      xpLabel: 'Level Up',
    },
  ];
}

export function recordPracticeActivity(
  profile: UserProfile,
  opts: { throws?: number; minutes?: number; missionId?: string; dateStr?: string },
): UserProfile {
  const today = opts.dateStr ?? getTodayDateStr();
  const throwsAdd = Math.max(0, Math.round(opts.throws ?? 0));
  const minutesAdd = Math.max(0, Math.round(opts.minutes ?? 0));

  let nextStreak = profile.streak;
  if (!profile.lastPracticeDate) {
    nextStreak = 1;
  } else {
    const diff = getDateDiffDays(profile.lastPracticeDate, today);
    if (diff === 1) {
      nextStreak = profile.streak + 1;
    } else if (diff > 1) {
      nextStreak = 1;
    } else if (diff === 0 && profile.streak === 0) {
      nextStreak = 1;
    }
  }

  const nextHistory = profile.dailyHistory.includes(today)
    ? profile.dailyHistory
    : [...profile.dailyHistory, today].slice(-60);

  let nextMissionIds =
    profile.completedMissionsDate === today ? [...profile.completedMissionIds] : [];
  if (opts.missionId && !nextMissionIds.includes(opts.missionId) && nextMissionIds.length < 10) {
    nextMissionIds.push(opts.missionId);
  }

  return {
    ...profile,
    streak: nextStreak,
    lastPracticeDate: today,
    totalThrows: profile.totalThrows + throwsAdd,
    totalMinutes: profile.totalMinutes + minutesAdd,
    dailyHistory: nextHistory,
    completedMissionsDate: today,
    completedMissionIds: nextMissionIds,
  };
}

export function completeSkillAndUnlockChildren(
  profile: UserProfile,
  skillId: string,
): UserProfile {
  const skill = SKILLS_TREE.find((s) => s.id === skillId);
  const nextMastered = profile.masteredSkills.includes(skillId)
    ? profile.masteredSkills
    : [...profile.masteredSkills, skillId].slice(0, 30);

  const nextUnlockedSet = new Set(profile.unlockedSkills);
  nextUnlockedSet.add(skillId);
  if (skill) {
    for (const childId of skill.childIds) {
      nextUnlockedSet.add(childId);
    }
  }

  return {
    ...profile,
    unlockedSkills: Array.from(nextUnlockedSet).slice(0, 30),
    masteredSkills: nextMastered,
  };
}

export function computeBestRecordsByTrick(
  records: PersonalRecordEntry[],
): TrickBestRecord[] {
  const map = new Map<string, TrickBestRecord>();
  for (const rec of records) {
    const existing = map.get(rec.trickId);
    if (!existing) {
      map.set(rec.trickId, {
        trickId: rec.trickId,
        trickName: rec.trickName,
        balls: rec.balls,
        bestThrows: rec.throws,
        achievedDate: rec.achievedDate,
        attemptsCount: 1,
      });
    } else {
      existing.attemptsCount += 1;
      if (rec.throws > existing.bestThrows) {
        existing.bestThrows = rec.throws;
        existing.achievedDate = rec.achievedDate;
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => b.bestThrows - a.bestThrows);
}

export interface ThrowDetectorState {
  lastPeakTimeMs: number;
  wasAboveThreshold: boolean;
  totalCount: number;
}

export function evaluateThrowDetectionSample(
  state: ThrowDetectorState,
  opts: {
    motionScore: number; // 0..1 normalized upward motion in throw zone
    threshold: number; // e.g. 0.16..0.45
    timestampMs: number;
    minCooldownMs?: number;
  },
): { nextState: ThrowDetectorState; incremented: boolean } {
  const cooldown = opts.minCooldownMs ?? 280;
  const above = opts.motionScore >= opts.threshold;

  if (above && !state.wasAboveThreshold) {
    if (opts.timestampMs - state.lastPeakTimeMs >= cooldown) {
      return {
        incremented: true,
        nextState: {
          lastPeakTimeMs: opts.timestampMs,
          wasAboveThreshold: true,
          totalCount: state.totalCount + 1,
        },
      };
    }
  }

  return {
    incremented: false,
    nextState: {
      ...state,
      wasAboveThreshold: above,
    },
  };
}
