import type { PatternStyle } from '../data/jugglingData';

export interface SiteswapValidation {
  valid: boolean;
  balls: number;
  digits: number[];
  reason?: string;
}

export interface BallFrame {
  id: number;
  x: number; // normalized -1..1
  y: number; // normalized 0 (hands) .. 1+ (peak)
  z: number; // depth hint
  vy: number; // normalized vertical velocity (+ up, - down)
  inHand: boolean;
  handSide: 'L' | 'R';
}

export interface HandFrame {
  leftX: number;
  leftY: number;
  rightX: number;
  rightY: number;
  leftVx: number;
  leftVy: number;
  rightVx: number;
  rightVy: number;
  leftHolding: boolean;
  rightHolding: boolean;
}

export interface SimulationFrame {
  balls: BallFrame[];
  hands: HandFrame;
  beat: number;
}

export interface SimulationConfig {
  siteswap: string;
  style: PatternStyle;
  speed: number; // 0.4 .. 1.8
  heightScale: number; // 0.7 .. 1.35
}

export function parseSiteswap(pattern: string): SiteswapValidation {
  const cleaned = pattern.trim().replace(/\s+/g, '');
  if (!cleaned) {
    return { valid: false, balls: 0, digits: [], reason: 'Enter a valid Siteswap pattern' };
  }
  const digits: number[] = [];
  for (const ch of cleaned) {
    if (ch >= '0' && ch <= '9') {
      digits.push(Number(ch));
    } else if (ch >= 'a' && ch <= 'z') {
      digits.push(ch.charCodeAt(0) - 87); // hex siteswap support (a=10)
    } else {
      return { valid: false, balls: 0, digits: [], reason: 'Use digits 0–9 only' };
    }
  }

  const sum = digits.reduce((acc, n) => acc + n, 0);
  if (sum % digits.length !== 0) {
    return {
      valid: false,
      balls: 0,
      digits,
      reason: `Digit sum (${sum}) must be divisible by pattern length (${digits.length})`,
    };
  }

  const balls = sum / digits.length;
  if (balls < 1 || balls > 9) {
    return {
      valid: false,
      balls: 0,
      digits,
      reason: 'Supported ball count is 1 to 9 balls',
    };
  }

  // Collision check: (i + digits[i]) % n must be distinct
  const n = digits.length;
  const landingSlots = new Set<number>();
  for (let i = 0; i < n; i++) {
    const slot = (i + digits[i]) % n;
    if (landingSlots.has(slot)) {
      return {
        valid: false,
        balls,
        digits,
        reason: 'This pattern has a landing collision',
      };
    }
    landingSlots.add(slot);
  }

  return { valid: true, balls, digits };
}

interface ScheduledThrow {
  ballId: number;
  startBeat: number;
  endBeat: number;
  throwValue: number;
  fromHand: 'L' | 'R';
  toHand: 'L' | 'R';
  dwellBeats: number;
  catchX: number;
  catchY: number;
  releaseX: number;
  releaseY: number;
  catchVx: number;
  catchVy: number;
  releaseVx: number;
  releaseVy: number;
  landX: number;
  landY: number;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function getDwellBeatsForThrow(throwValue: number, isPureTwo: boolean): number {
  if (throwValue <= 1) return 0.24;
  if (throwValue === 2) return isPureTwo ? 0.48 : 1.18;
  return Math.min(0.5, 0.44 + (throwValue - 3) * 0.02);
}

function getMillsMessPose(side: 'L' | 'R', beat: number): { x: number; y: number } {
  const dir = side === 'R' ? 1 : -1;
  const phase = (beat / 3) * Math.PI;
  const x = dir * 0.26 * Math.cos(phase) - 0.17 * Math.sin(phase);
  const crossLift = dir * 0.025 * Math.sin(phase);
  return { x, y: 0.072 + crossLift };
}

function getMillsMessVel(side: 'L' | 'R', beat: number): { vx: number; vy: number } {
  const dir = side === 'R' ? 1 : -1;
  const w = Math.PI / 3;
  const phase = beat * w;
  return {
    vx: (-dir * 0.26 * Math.sin(phase) - 0.17 * Math.cos(phase)) * w,
    vy: dir * 0.025 * Math.cos(phase) * w,
  };
}

function computeThrowEndpoints(
  t: {
    ballId: number;
    startBeat: number;
    endBeat: number;
    throwValue: number;
    fromHand: 'L' | 'R';
    toHand: 'L' | 'R';
    dwellBeats: number;
  },
  style: PatternStyle,
  ballsCount: number,
): {
  catchX: number;
  catchY: number;
  releaseX: number;
  releaseY: number;
  catchVx: number;
  catchVy: number;
  releaseVx: number;
  releaseVy: number;
} {
  const dir = t.fromHand === 'R' ? 1 : -1;

  if (style === 'mills_mess') {
    const c = getMillsMessPose(t.fromHand, t.startBeat);
    const cv = getMillsMessVel(t.fromHand, t.startBeat);
    const r = getMillsMessPose(t.fromHand, t.startBeat + t.dwellBeats);
    const rv = getMillsMessVel(t.fromHand, t.startBeat + t.dwellBeats);
    return {
      catchX: c.x,
      catchY: c.y,
      releaseX: r.x,
      releaseY: r.y + 0.01,
      catchVx: cv.vx,
      catchVy: -0.11 + cv.vy,
      releaseVx: rv.vx,
      releaseVy: 0.13 + rv.vy,
    };
  }

  if (style === 'columns') {
    let colX = dir * 0.58;
    if (ballsCount === 3) {
      colX = t.ballId === 0 ? 0.62 : t.ballId === 1 ? -0.62 : 0;
    } else if (ballsCount === 1) {
      colX = 0;
    } else if (ballsCount === 2) {
      colX = t.ballId === 0 ? 0.5 : -0.5;
    } else {
      colX = dir * (0.3 + (t.ballId % 2) * 0.28);
    }
    return {
      catchX: colX,
      catchY: 0.06,
      releaseX: colX,
      releaseY: 0.072,
      catchVx: 0,
      catchVy: -0.11,
      releaseVx: 0,
      releaseVy: 0.12,
    };
  }

  if (style === 'box') {
    if (t.throwValue === 2) {
      return {
        catchX: dir * 0.52,
        catchY: 0.06,
        releaseX: dir * 0.4,
        releaseY: 0.066,
        catchVx: -dir * 0.08,
        catchVy: -0.06,
        releaseVx: dir * 0.05,
        releaseVy: 0.07,
      };
    }
    if (t.fromHand === t.toHand) {
      return {
        catchX: dir * 0.54,
        catchY: 0.06,
        releaseX: dir * 0.54,
        releaseY: 0.074,
        catchVx: 0,
        catchVy: -0.11,
        releaseVx: 0,
        releaseVy: 0.12,
      };
    }
    return {
      catchX: dir * 0.54,
      catchY: 0.06,
      releaseX: dir * 0.28,
      releaseY: 0.07,
      catchVx: -dir * 0.12,
      catchVy: -0.1,
      releaseVx: dir * 0.06,
      releaseVy: 0.12,
    };
  }

  if (style === 'reverse_cascade') {
    return {
      catchX: dir * 0.28,
      catchY: 0.062,
      releaseX: dir * 0.56,
      releaseY: 0.074,
      catchVx: dir * 0.2,
      catchVy: -0.11,
      releaseVx: dir * 0.18,
      releaseVy: 0.12,
    };
  }

  if (style === 'half_shower') {
    if (t.fromHand === 'R') {
      return {
        catchX: 0.28,
        catchY: 0.062,
        releaseX: 0.56,
        releaseY: 0.074,
        catchVx: 0.2,
        catchVy: -0.11,
        releaseVx: 0.18,
        releaseVy: 0.13,
      };
    }
    return {
      catchX: -0.56,
      catchY: 0.06,
      releaseX: -0.28,
      releaseY: 0.072,
      catchVx: 0.2,
      catchVy: -0.11,
      releaseVx: 0.18,
      releaseVy: 0.12,
    };
  }

  if (style === 'full_shower') {
    if (t.fromHand === 'R') {
      return {
        catchX: 0.28,
        catchY: 0.06,
        releaseX: 0.56,
        releaseY: 0.075,
        catchVx: 0.2,
        catchVy: -0.11,
        releaseVx: 0.18,
        releaseVy: 0.13,
      };
    }
    return {
      catchX: -0.56,
      catchY: 0.062,
      releaseX: -0.28,
      releaseY: 0.068,
      catchVx: 0.3,
      catchVy: -0.09,
      releaseVx: 0.28,
      releaseVy: 0.09,
    };
  }

  if (style === 'fountain') {
    return {
      catchX: dir * 0.58,
      catchY: 0.06,
      releaseX: dir * 0.3,
      releaseY: 0.072,
      catchVx: -dir * 0.2,
      catchVy: -0.11,
      releaseVx: -dir * 0.18,
      releaseVy: 0.12,
    };
  }

  // Standard cascade (and mixed siteswaps like 441, 531, 53, 330, 1)
  if (t.throwValue === 1) {
    return {
      catchX: dir * 0.5,
      catchY: 0.06,
      releaseX: dir * 0.24,
      releaseY: 0.066,
      catchVx: -dir * 0.34,
      catchVy: -0.08,
      releaseVx: -dir * 0.32,
      releaseVy: 0.08,
    };
  }
  if (t.throwValue === 2) {
    return {
      catchX: dir * 0.52,
      catchY: 0.06,
      releaseX: dir * 0.4,
      releaseY: 0.066,
      catchVx: -dir * 0.05,
      catchVy: -0.05,
      releaseVx: dir * 0.04,
      releaseVy: 0.06,
    };
  }
  if (t.fromHand === t.toHand) {
    return {
      catchX: dir * 0.54,
      catchY: 0.06,
      releaseX: dir * 0.36,
      releaseY: 0.072,
      catchVx: -dir * 0.16,
      catchVy: -0.11,
      releaseVx: -dir * 0.12,
      releaseVy: 0.12,
    };
  }
  // Smooth level waist-height cascade glide with generous spacing
  return {
    catchX: dir * 0.56,
    catchY: 0.062,
    releaseX: dir * 0.28,
    releaseY: 0.072,
    catchVx: -dir * 0.2,
    catchVy: -0.11,
    releaseVx: -dir * 0.18,
    releaseVy: 0.12,
  };
}

interface BuiltPatternSchedule {
  throws: ScheduledThrow[];
  leftThrows: ScheduledThrow[];
  rightThrows: ScheduledThrow[];
  beatOffset: number;
  loopPeriod: number;
}

const scheduleCache = new Map<string, BuiltPatternSchedule>();

function getPatternSchedule(digits: number[], ballsCount: number, style: PatternStyle): BuiltPatternSchedule {
  const key = `${digits.join(',')}|${ballsCount}|${style}`;
  const cached = scheduleCache.get(key);
  if (cached) return cached;

  const n = digits.length;
  const maxDigit = Math.max(1, ...digits);
  const rawCycle = n % 2 === 0 ? n : n * 2;
  const patternCycle = style === 'mills_mess' ? Math.max(6, rawCycle * (rawCycle % 3 === 0 ? 1 : 3)) : rawCycle;
  const beatOffset = Math.max(12, Math.ceil((maxDigit + 4) / patternCycle) * patternCycle);

  const rawThrows: Omit<ScheduledThrow, 'landX' | 'landY'>[] = [];
  const queueAtBeat = new Map<number, number>();
  let nextNewBall = 0;

  const maxSearchBeats = beatOffset + patternCycle * 16 + maxDigit + 8;
  const isPureTwo = digits.length === 1 && digits[0] === 2;

  const getQueueSig = (beat: number): string => {
    const parts: string[] = [];
    for (let k = 0; k < maxDigit; k++) {
      const id = queueAtBeat.get(beat + k);
      parts.push(id === undefined ? '_' : String(id));
    }
    return parts.join(',');
  };

  let baseSig = '';
  let loopPeriod = Math.max(6, patternCycle * 3);
  let foundLoop = false;

  for (let b = 0; b < maxSearchBeats; b++) {
    if (b === beatOffset) {
      baseSig = getQueueSig(b);
    } else if (!foundLoop && b > beatOffset && (b - beatOffset) % patternCycle === 0) {
      if (getQueueSig(b) === baseSig) {
        loopPeriod = b - beatOffset;
        foundLoop = true;
      }
    }

    const val = digits[b % n];
    if (val === 0) continue;

    let ballId = queueAtBeat.get(b);
    if (ballId === undefined) {
      ballId = nextNewBall % ballsCount;
      nextNewBall++;
    }
    queueAtBeat.delete(b);

    const fromHand: 'L' | 'R' = b % 2 === 0 ? 'R' : 'L';
    const toHand: 'L' | 'R' = (b + val) % 2 === 0 ? 'R' : 'L';
    const endBeat = b + val;
    queueAtBeat.set(endBeat, ballId);

    const dwellBeats = getDwellBeatsForThrow(val, isPureTwo);
    const endpoints = computeThrowEndpoints(
      {
        ballId,
        startBeat: b,
        endBeat,
        throwValue: val,
        fromHand,
        toHand,
        dwellBeats,
      },
      style,
      ballsCount,
    );

    rawThrows.push({
      ballId,
      startBeat: b,
      endBeat,
      throwValue: val,
      fromHand,
      toHand,
      dwellBeats,
      ...endpoints,
    });

    if (foundLoop && b > beatOffset + loopPeriod + maxDigit + 8) {
      break;
    }
  }

  // Index by (hand, startBeat) so every throw lands at the EXACT catch coordinate of the next throw
  const byHandAndStart = new Map<string, Omit<ScheduledThrow, 'landX' | 'landY'>>();
  for (const t of rawThrows) {
    byHandAndStart.set(`${t.fromHand}:${t.startBeat}`, t);
  }

  const throws: ScheduledThrow[] = rawThrows.map((t) => {
    const nextThrow = byHandAndStart.get(`${t.toHand}:${t.endBeat}`);
    const fallbackNext = computeThrowEndpoints(
      {
        ballId: t.ballId,
        startBeat: t.endBeat,
        endBeat: t.endBeat + t.throwValue,
        throwValue: t.throwValue,
        fromHand: t.toHand,
        toHand: t.fromHand,
        dwellBeats: t.dwellBeats,
      },
      style,
      ballsCount,
    );
    return {
      ...t,
      landX: nextThrow ? nextThrow.catchX : fallbackNext.catchX,
      landY: nextThrow ? nextThrow.catchY : fallbackNext.catchY,
    };
  });

  const leftThrows = throws.filter((t) => t.fromHand === 'L');
  const rightThrows = throws.filter((t) => t.fromHand === 'R');

  const built: BuiltPatternSchedule = {
    throws,
    leftThrows,
    rightThrows,
    beatOffset,
    loopPeriod,
  };
  if (scheduleCache.size > 48) scheduleCache.clear();
  scheduleCache.set(key, built);
  return built;
}

function evalCubicHermite(
  p0: number,
  v0: number,
  p1: number,
  v1: number,
  u: number,
  tangentDuration: number,
  invDuration: number,
): { pos: number; vel: number } {
  const c = Math.max(0, Math.min(1, u));
  const c2 = c * c;
  const c3 = c2 * c;
  const h00 = 2 * c3 - 3 * c2 + 1;
  const h10 = c3 - 2 * c2 + c;
  const h01 = -2 * c3 + 3 * c2;
  const h11 = c3 - c2;

  const dh00 = 6 * c2 - 6 * c;
  const dh10 = 3 * c2 - 4 * c + 1;
  const dh01 = -6 * c2 + 6 * c;
  const dh11 = 3 * c2 - 2 * c;

  const m0 = tangentDuration * v0;
  const m1 = tangentDuration * v1;
  const pos = h00 * p0 + h10 * m0 + h01 * p1 + h11 * m1;
  const vel = (dh00 * p0 + dh10 * m0 + dh01 * p1 + dh11 * m1) * invDuration;
  return { pos, vel };
}

function evalDwellScoop(
  t: ScheduledThrow,
  beat: number,
): { x: number; y: number; vx: number; vy: number } {
  const dur = Math.max(0.05, t.dwellBeats);
  const p = Math.max(0, Math.min(1, (beat - t.startBeat) / dur));
  const invDur = 1 / dur;
  const hx = evalCubicHermite(t.catchX, t.catchVx, t.releaseX, t.releaseVx, p, dur, invDur);
  const hy = evalCubicHermite(t.catchY, t.catchVy, t.releaseY, t.releaseVy, p, dur, invDur);
  return { x: hx.pos, y: hy.pos, vx: hx.vel, vy: hy.vel };
}

function evalHandOnSchedule(
  side: 'L' | 'R',
  handThrows: ScheduledThrow[],
  beat: number,
  style: PatternStyle,
): { x: number; y: number; vx: number; vy: number; holding: boolean } {
  if (handThrows.length === 0) {
    return { x: side === 'R' ? 0.44 : -0.44, y: 0.072, vx: 0, vy: 0, holding: false };
  }

  // 1. Check if hand is actively holding/scooping a ball in [startBeat, startBeat + dwellBeats)
  for (let i = 0; i < handThrows.length; i++) {
    const t = handThrows[i];
    const relBeat = t.startBeat + t.dwellBeats;
    if (beat >= t.startBeat && beat < relBeat) {
      const scoop = evalDwellScoop(t, beat);
      return { ...scoop, holding: true };
    }
  }

  // 2. Otherwise hand is empty between releasing throw prevT and catching nextT
  let prevT: ScheduledThrow | null = null;
  let nextT: ScheduledThrow | null = null;

  for (let i = 0; i < handThrows.length; i++) {
    const t = handThrows[i];
    if (t.startBeat + t.dwellBeats <= beat) {
      prevT = t;
    } else if (t.startBeat > beat) {
      nextT = t;
      break;
    }
  }

  if (!prevT && nextT) {
    return { x: nextT.catchX, y: nextT.catchY, vx: 0, vy: 0, holding: false };
  }
  if (prevT && !nextT) {
    return { x: prevT.releaseX, y: prevT.releaseY, vx: 0, vy: 0, holding: false };
  }
  if (!prevT || !nextT) {
    return { x: side === 'R' ? 0.44 : -0.44, y: 0.072, vx: 0, vy: 0, holding: false };
  }

  const t0 = prevT.startBeat + prevT.dwellBeats;
  const t1 = nextT.startBeat;
  const dt = Math.max(0.05, t1 - t0);
  const r = Math.max(0, Math.min(1, (beat - t0) / dt));

  // For Mills Mess, use exact C1 Hermite plus a C1-vanishing figure-8 weave offset (sin^2)
  if (style === 'mills_mess') {
    const baseX = evalCubicHermite(prevT.releaseX, prevT.releaseVx, nextT.catchX, nextT.catchVx, r, dt, 1 / dt);
    const baseY = evalCubicHermite(prevT.releaseY, prevT.releaseVy, nextT.catchY, nextT.catchVy, r, dt, 1 / dt);
    const wave = getMillsMessPose(side, beat);
    const waveV = getMillsMessVel(side, beat);
    const sinP = Math.sin(r * Math.PI);
    const cosP = Math.cos(r * Math.PI);
    const blend = sinP * sinP;
    const dBlend = (2 * Math.PI * sinP * cosP) / dt;
    const offX = wave.x - baseX.pos;
    const offY = wave.y + 0.025 - baseY.pos;
    return {
      x: baseX.pos + blend * 0.48 * offX,
      y: baseY.pos + blend * 0.48 * offY,
      vx: baseX.vel + 0.48 * (dBlend * offX + blend * (waveV.vx - baseX.vel)),
      vy: baseY.vel + 0.48 * (dBlend * offY + blend * (waveV.vy - baseY.vel)),
      holding: false,
    };
  }

  // Long empty pause (e.g. 0-beat in 330 or 4440): smooth follow-through -> calm waist hover -> catch dip
  if (dt > 2.1) {
    const followDur = 0.72;
    const prepDur = 0.65;
    const readyX = prevT.releaseX * 0.3 + nextT.catchX * 0.7;
    const readyY = nextT.catchY + 0.022;
    const elapsed = beat - t0;
    if (elapsed < followDur) {
      const u = elapsed / followDur;
      const hx = evalCubicHermite(prevT.releaseX, prevT.releaseVx, readyX, 0, u, followDur, 1 / followDur);
      const hy = evalCubicHermite(prevT.releaseY, prevT.releaseVy, readyY, 0, u, followDur, 1 / followDur);
      return { x: hx.pos, y: hy.pos, vx: hx.vel, vy: hy.vel, holding: false };
    }
    if (elapsed > dt - prepDur) {
      const u = (elapsed - (dt - prepDur)) / prepDur;
      const hx = evalCubicHermite(readyX, 0, nextT.catchX, nextT.catchVx, u, prepDur, 1 / prepDur);
      const hy = evalCubicHermite(readyY, 0, nextT.catchY, nextT.catchVy, u, prepDur, 1 / prepDur);
      return { x: hx.pos, y: hy.pos, vx: hx.vel, vy: hy.vel, holding: false };
    }
    return { x: readyX, y: readyY, vx: 0, vy: 0, holding: false };
  }

  // Exact C1 tangent-matched Hermite recovery arc (tangentDuration === dt guarantees exact velocity continuity)
  const invDt = 1 / dt;
  const hx = evalCubicHermite(
    prevT.releaseX,
    prevT.releaseVx,
    nextT.catchX,
    nextT.catchVx,
    r,
    dt,
    invDt,
  );
  const hy = evalCubicHermite(
    prevT.releaseY,
    prevT.releaseVy,
    nextT.catchY,
    nextT.catchVy,
    r,
    dt,
    invDt,
  );

  return { x: hx.pos, y: hy.pos, vx: hx.vel, vy: hy.vel, holding: false };
}

export function computeSimulationFrame(
  config: SimulationConfig,
  elapsedSec: number,
): SimulationFrame {
  const parsed = parseSiteswap(config.siteswap);
  const digits = parsed.valid ? parsed.digits : [3];
  const ballsCount = parsed.valid ? parsed.balls : 3;

  // Higher ball count slightly increases beat tempo naturally
  const baseBeatsPerSec = (2.3 + Math.max(0, ballsCount - 3) * 0.32) * config.speed;
  const built = getPatternSchedule(digits, ballsCount, config.style);
  const currentBeat = built.beatOffset + elapsedSec * baseBeatsPerSec;
  const wrappedBeat = built.beatOffset + ((elapsedSec * baseBeatsPerSec) % built.loopPeriod);

  const leftHand = evalHandOnSchedule('L', built.leftThrows, wrappedBeat, config.style);
  const rightHand = evalHandOnSchedule('R', built.rightThrows, wrappedBeat, config.style);

  const hands: HandFrame = {
    leftX: leftHand.x,
    leftY: leftHand.y,
    rightX: rightHand.x,
    rightY: rightHand.y,
    leftVx: leftHand.vx,
    leftVy: leftHand.vy,
    rightVx: rightHand.vx,
    rightVy: rightHand.vy,
    leftHolding: leftHand.holding,
    rightHolding: rightHand.holding,
  };

  const ballFrames: BallFrame[] = [];
  for (let ballId = 0; ballId < ballsCount; ballId++) {
    let active: ScheduledThrow | undefined;
    for (let i = built.throws.length - 1; i >= 0; i--) {
      const t = built.throws[i];
      if (t.ballId === ballId && wrappedBeat >= t.startBeat && wrappedBeat < t.endBeat) {
        active = t;
        break;
      }
    }

    if (!active) {
      const fallbackSide: 'L' | 'R' = ballId % 2 === 0 ? 'R' : 'L';
      ballFrames.push({
        id: ballId,
        x: fallbackSide === 'R' ? hands.rightX : hands.leftX,
        y: fallbackSide === 'R' ? hands.rightY : hands.leftY,
        z: 0,
        vy: 0,
        inHand: true,
        handSide: fallbackSide,
      });
      continue;
    }

    const duration = active.endBeat - active.startBeat;
    const elapsedInThrow = wrappedBeat - active.startBeat;

    if (elapsedInThrow < active.dwellBeats) {
      // Ball is physically cradled in its throwing hand — exact 1:1 coordinate lock!
      const hx = active.fromHand === 'R' ? hands.rightX : hands.leftX;
      const hy = active.fromHand === 'R' ? hands.rightY : hands.leftY;
      ballFrames.push({
        id: ballId,
        x: hx,
        y: hy,
        z: 0,
        vy: 0,
        inHand: true,
        handSide: active.fromHand,
      });
      continue;
    }

    const airBeats = Math.max(0.2, duration - active.dwellBeats);
    const t = Math.max(0, Math.min(1, (elapsedInThrow - active.dwellBeats) / airBeats));

    // Horizontal trajectory from exact release coordinate to exact next catch coordinate
    let x = active.releaseX + (active.landX - active.releaseX) * t;
    if (config.style === 'fountain' && active.fromHand === active.toHand) {
      const dir = active.fromHand === 'R' ? 1 : -1;
      x += dir * Math.sin(t * Math.PI) * 0.08;
    } else if (config.style === 'reverse_cascade' && active.fromHand !== active.toHand) {
      const dir = active.fromHand === 'R' ? 1 : -1;
      x += dir * Math.sin(t * Math.PI) * 0.14;
    } else if (config.style === 'half_shower' && active.fromHand === 'R') {
      x += Math.sin(t * Math.PI) * 0.12;
    }

    // Real gravity kinematics: h ~ (airBeats)^2, calibrated for compact, lower 3-ball arcs
    let peakHeight = Math.min(0.95, (ballsCount === 3 && active.throwValue === 3 ? 0.048 : 0.072) * airBeats * airBeats + (ballsCount === 3 && active.throwValue === 3 ? 0.035 : 0.06)) * config.heightScale;
    if (active.throwValue === 1) {
      peakHeight = 0.07 * config.heightScale;
    } else if (active.throwValue === 2 && digits.length > 1) {
      peakHeight = 0.025 * config.heightScale;
    } else if (config.style === 'half_shower' && active.fromHand === 'R') {
      peakHeight *= 1.15;
    } else if (config.style === 'half_shower' && active.fromHand === 'L') {
      peakHeight *= 0.82;
    }

    const baseLineY = active.releaseY + (active.landY - active.releaseY) * t;
    const y = baseLineY + 4 * peakHeight * t * (1 - t);
    const vy = (active.landY - active.releaseY) + 4 * peakHeight * (1 - 2 * t);

    ballFrames.push({
      id: ballId,
      x,
      y,
      z: Math.sin(t * Math.PI) * 0.14,
      vy,
      inHand: false,
      handSide: active.fromHand,
    });
  }

  return {
    balls: ballFrames,
    hands,
    beat: currentBeat,
  };
}
