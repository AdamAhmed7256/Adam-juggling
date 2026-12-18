import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSimulationFrame, parseSiteswap } from './jugglingEngine';
import type { PatternStyle } from '../data/jugglingData';

test('parseSiteswap validates classic patterns and ball counts', () => {
  const cascade3 = parseSiteswap('3');
  assert.equal(cascade3.valid, true);
  assert.equal(cascade3.balls, 3);

  const exchange2 = parseSiteswap('330');
  assert.equal(exchange2.valid, true);
  assert.equal(exchange2.balls, 2);

  const columns3 = parseSiteswap('4440');
  assert.equal(columns3.valid, true);
  assert.equal(columns3.balls, 3);

  const ss441 = parseSiteswap('441');
  assert.equal(ss441.valid, true);
  assert.equal(ss441.balls, 3);

  const ss53 = parseSiteswap('53');
  assert.equal(ss53.valid, true);
  assert.equal(ss53.balls, 4);

  const cascade5 = parseSiteswap('5');
  assert.equal(cascade5.valid, true);
  assert.equal(cascade5.balls, 5);
});

test('parseSiteswap rejects invalid average and colliding siteswaps', () => {
  const badAvg = parseSiteswap('43');
  assert.equal(badAvg.valid, false);

  const collision = parseSiteswap('432'); // (0+4)%3=1, (1+3)%3=1 collision!
  assert.equal(collision.valid, false);
});

test('computeSimulationFrame returns exact ball count and bounded coordinates', () => {
  const frame3 = computeSimulationFrame(
    { siteswap: '3', style: 'cascade', speed: 1.0, heightScale: 1.0 },
    1.25,
  );
  assert.equal(frame3.balls.length, 3);
  for (const ball of frame3.balls) {
    assert.ok(ball.x >= -1.5 && ball.x <= 1.5);
    assert.ok(ball.y >= 0 && ball.y <= 2.0);
  }

  const frame5 = computeSimulationFrame(
    { siteswap: '5', style: 'cascade', speed: 1.2, heightScale: 1.0 },
    2.4,
  );
  assert.equal(frame5.balls.length, 5);

  const frameMess = computeSimulationFrame(
    { siteswap: '3', style: 'mills_mess', speed: 0.95, heightScale: 1.0 },
    0.8,
  );
  assert.equal(frameMess.balls.length, 3);
});

test('gravity physics scales throw height quadratically with beat duration and tracks vy', () => {
  let maxY3 = 0;
  let maxY5 = 0;
  let sawPositiveVy = false;
  let sawNegativeVy = false;

  for (let i = 0; i < 40; i++) {
    const t = i * 0.05;
    const f3 = computeSimulationFrame(
      { siteswap: '3', style: 'cascade', speed: 1.0, heightScale: 1.0 },
      t,
    );
    const f5 = computeSimulationFrame(
      { siteswap: '5', style: 'cascade', speed: 1.0, heightScale: 1.0 },
      t,
    );
    for (const b of f3.balls) {
      maxY3 = Math.max(maxY3, b.y);
      if (b.vy > 0.2) sawPositiveVy = true;
      if (b.vy < -0.2) sawNegativeVy = true;
    }
    for (const b of f5.balls) {
      maxY5 = Math.max(maxY5, b.y);
    }
  }

  assert.ok(maxY5 > maxY3 + 0.25, `expected 5-ball height (${maxY5}) > 3-ball height (${maxY3})`);
  assert.ok(sawPositiveVy && sawNegativeVy, 'expected both upward and downward ball velocities');
});

test('balls in hand lock 1:1 to exact hand coordinates across all juggling styles and mixed siteswaps', () => {
  const cases: { siteswap: string; style: PatternStyle }[] = [
    { siteswap: '3', style: 'cascade' },
    { siteswap: '330', style: 'cascade' },
    { siteswap: '3', style: 'reverse_cascade' },
    { siteswap: '3', style: 'half_shower' },
    { siteswap: '51', style: 'full_shower' },
    { siteswap: '4440', style: 'columns' },
    { siteswap: '423', style: 'box' },
    { siteswap: '4', style: 'fountain' },
    { siteswap: '3', style: 'mills_mess' },
    { siteswap: '441', style: 'cascade' },
  ];

  for (const cfg of cases) {
    let checkedInHand = 0;
    let prevBalls: Map<number, { x: number; y: number }> | null = null;

    for (let i = 0; i < 120; i++) {
      const f = computeSimulationFrame(
        { ...cfg, speed: 1.0, heightScale: 1.0 },
        i * 0.02,
      );

      for (const ball of f.balls) {
        if (ball.inHand) {
          checkedInHand++;
          const hx = ball.handSide === 'R' ? f.hands.rightX : f.hands.leftX;
          const hy = ball.handSide === 'R' ? f.hands.rightY : f.hands.leftY;
          const dist = Math.hypot(ball.x - hx, ball.y - hy);
          assert.ok(
            dist < 0.0001,
            `${cfg.siteswap}/${cfg.style}: ball ${ball.id} in ${ball.handSide} hand drifted dist=${dist}`,
          );
        }

        if (prevBalls) {
          const prev = prevBalls.get(ball.id);
          if (prev) {
            const stepJump = Math.hypot(ball.x - prev.x, ball.y - prev.y);
            assert.ok(
              stepJump < 0.14,
              `${cfg.siteswap}/${cfg.style}: ball ${ball.id} teleported jump=${stepJump} at step ${i}`,
            );
          }
        }
      }

      prevBalls = new Map(f.balls.map((b) => [b.id, { x: b.x, y: b.y }]));
    }
    assert.ok(checkedInHand > 5, `${cfg.siteswap}/${cfg.style}: expected in-hand frames`);
  }
});

test('columns (4440) moves balls strictly vertically and right hand shuttles to center lane', () => {
  const xByBall = new Map<number, { min: number; max: number }>();
  let rightReachedCenter = false;
  let rightReachedOuter = false;

  for (let i = 0; i < 160; i++) {
    const f = computeSimulationFrame(
      { siteswap: '4440', style: 'columns', speed: 1.0, heightScale: 1.0 },
      i * 0.02,
    );
    if (Math.abs(f.hands.rightX) < 0.05) rightReachedCenter = true;
    if (f.hands.rightX > 0.42) rightReachedOuter = true;

    for (const b of f.balls) {
      const stats = xByBall.get(b.id) ?? { min: b.x, max: b.x };
      stats.min = Math.min(stats.min, b.x);
      stats.max = Math.max(stats.max, b.x);
      xByBall.set(b.id, stats);
    }
  }

  for (const [ballId, stats] of xByBall.entries()) {
    assert.ok(
      stats.max - stats.min < 0.001,
      `Column ball ${ballId} deviated horizontally: ${stats.min}..${stats.max}`,
    );
  }
  assert.ok(rightReachedCenter, 'Right hand must reach center column (x=0) to catch/throw middle ball');
  assert.ok(rightReachedOuter, 'Right hand must reach outer right column (x=+0.48)');
});

test('fountain (4) keeps every ball on its own hand side without crossing center', () => {
  for (let i = 0; i < 100; i++) {
    const f = computeSimulationFrame(
      { siteswap: '4', style: 'fountain', speed: 1.0, heightScale: 1.0 },
      i * 0.025,
    );
    for (const b of f.balls) {
      if (b.handSide === 'R') {
        assert.ok(b.x > 0.1, `Right fountain ball crossed left: x=${b.x}`);
      } else {
        assert.ok(b.x < -0.1, `Left fountain ball crossed right: x=${b.x}`);
      }
    }
  }
});

test('human hand motion stays C1-smooth across catch and release transitions without velocity kinks', () => {
  const styles: { siteswap: string; style: PatternStyle }[] = [
    { siteswap: '3', style: 'cascade' },
    { siteswap: '3', style: 'reverse_cascade' },
    { siteswap: '4440', style: 'columns' },
    { siteswap: '4', style: 'fountain' },
  ];

  for (const cfg of styles) {
    let prev = computeSimulationFrame({ ...cfg, speed: 1.0, heightScale: 1.0 }, 0);
    for (let i = 1; i <= 250; i++) {
      const curr = computeSimulationFrame({ ...cfg, speed: 1.0, heightScale: 1.0 }, i * 0.008);
      const dvR = Math.hypot(
        curr.hands.rightVx - prev.hands.rightVx,
        curr.hands.rightVy - prev.hands.rightVy,
      );
      const dvL = Math.hypot(
        curr.hands.leftVx - prev.hands.leftVx,
        curr.hands.leftVy - prev.hands.leftVy,
      );
      assert.ok(
        dvR < 0.18 && dvL < 0.18,
        `${cfg.siteswap}/${cfg.style}: hand velocity kink dvR=${dvR.toFixed(3)}, dvL=${dvL.toFixed(3)} at step ${i}`,
      );
      prev = curr;
    }
  }
});

