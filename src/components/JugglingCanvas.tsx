import { useEffect, useRef } from 'react';
import type { BallSkinId, PatternStyle } from '../data/jugglingData';
import { computeSimulationFrame } from '../utils/jugglingEngine';

interface JugglingCanvasProps {
  siteswap: string;
  style: PatternStyle;
  speed: number;
  heightScale?: number;
  ballSkin: BallSkinId;
  playing?: boolean;
  showTrails?: boolean;
  stickManMode?: boolean;
  stepElapsedSec?: number;
  heightClass?: string;
  testId?: string;
}

const RAINBOW_COLORS = ['#DC2626', '#0284C7', '#D97706', '#15803D', '#0D9488', '#4F46E5', '#DB2777'];

function drawSnowflake(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color = 'rgba(220, 38, 38, 0.2)',
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.25, -r * 0.78);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.25, -r * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}

function drawStageLollipop(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  stickLen: number,
  tilt = 0,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);

  // Stick
  ctx.strokeStyle = '#FECDD3';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, r - 2);
  ctx.lineTo(0, r + stickLen);
  ctx.stroke();

  // Candy head
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Spiral swirl
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let t = 0; t <= 4.3 * Math.PI; t += 0.2) {
    const sr = (t / (4.3 * Math.PI)) * (r - 3);
    const sx = Math.cos(t) * sr;
    const sy = Math.sin(t) * sr;
    if (t === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();

  // Small red bow
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.moveTo(0, r + 4);
  ctx.lineTo(-7, r);
  ctx.lineTo(-7, r + 8);
  ctx.closePath();
  ctx.moveTo(0, r + 4);
  ctx.lineTo(7, r);
  ctx.lineTo(7, r + 8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawStageCandyCane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  flip = 1,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * scale, scale);
  ctx.lineCap = 'round';

  // White base
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.arc(0, 12, 8, Math.PI, 0, false);
  ctx.lineTo(8, 44);
  ctx.stroke();

  // Red candy stripes
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 8;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.arc(0, 12, 8, Math.PI, 0, false);
  ctx.lineTo(8, 44);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

function drawStagePineTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  treeHeight: number,
) {
  ctx.save();
  const topY = baseY - treeHeight;
  const halfW = treeHeight * 0.42;

  // Trunk
  ctx.fillStyle = '#78350F';
  ctx.fillRect(cx - 4, baseY - 10, 8, 10);

  // Pine tiers
  ctx.fillStyle = 'rgba(21, 128, 61, 0.22)';
  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.lineTo(cx + halfW, baseY - 8);
  ctx.lineTo(cx - halfW, baseY - 8);
  ctx.closePath();
  ctx.fill();

  // Star & mini ornaments
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(cx, topY, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.arc(cx - halfW * 0.3, topY + treeHeight * 0.45, 2.8, 0, Math.PI * 2);
  ctx.arc(cx + halfW * 0.28, topY + treeHeight * 0.65, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawChristmasStageBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) {
  // Festive winter rose-to-snow sky gradient (never plain white!)
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#FFE4E8');
  bg.addColorStop(0.55, '#FFF5F7');
  bg.addColorStop(1, '#FFE4E8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft peppermint diagonal stripes across backdrop
  ctx.save();
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.045)';
  ctx.lineWidth = 14;
  for (let x = -h; x < w + h; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + h, h);
    ctx.stroke();
  }
  ctx.restore();

  // Snowy ground hill under the juggler
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.moveTo(0, h - 18);
  ctx.quadraticCurveTo(w * 0.5, h - 32, w, h - 18);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Stage-edge mini pine trees, peppermint lollipops & candy canes
  drawStagePineTree(ctx, 42, h - 12, Math.min(82, h * 0.28));
  drawStagePineTree(ctx, w - 42, h - 12, Math.min(82, h * 0.28));

  drawStageLollipop(ctx, 26, h * 0.52, 14, 34, -0.14);
  drawStageLollipop(ctx, w - 26, h * 0.52, 14, 34, 0.14);

  drawStageCandyCane(ctx, 74, h - 62, 0.85, 1);
  drawStageCandyCane(ctx, w - 74, h - 62, 0.85, -1);

  // Scattered snowflakes across winter sky
  const flakeCoords: [number, number, number][] = [
    [28, 28, 12],
    [w - 28, 28, 12],
    [w * 0.2, 34, 9],
    [w * 0.8, 34, 9],
    [w * 0.12, h * 0.3, 8],
    [w * 0.88, h * 0.3, 8],
  ];
  for (const [fx, fy, fr] of flakeCoords) {
    drawSnowflake(ctx, fx, fy, fr, 'rgba(220, 38, 38, 0.22)');
  }

  // Top & bottom candy-cane stage trim
  ctx.save();
  const stripeW = 14;
  for (let sx = -20; sx < w + 20; sx += stripeW * 2) {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + stripeW, 0);
    ctx.lineTo(sx + stripeW - 6, 5);
    ctx.lineTo(sx - 6, 5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(sx, h - 5);
    ctx.lineTo(sx + stripeW, h - 5);
    ctx.lineTo(sx + stripeW - 6, h);
    ctx.lineTo(sx - 6, h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function getStickManMetrics(canvasHeight: number) {
  const maxFootY = canvasHeight - 10;
  const legH = Math.max(42, Math.min(72, Math.round(canvasHeight * 0.22)));
  const hipY = maxFootY - legH;
  const torsoH = Math.max(48, Math.min(76, Math.round(canvasHeight * 0.23)));
  const shoulderY = hipY - torsoH;
  const headR = Math.max(12, Math.min(15, Math.round(torsoH * 0.22)));
  const headY = shoulderY - (headR + 10);
  const handBaselineY = Math.round(hipY - torsoH * 0.08);
  const shoulderHalfW = Math.round(torsoH * 0.24);

  return {
    maxFootY,
    legH,
    hipY,
    torsoH,
    shoulderY,
    headR,
    headY,
    handBaselineY,
    shoulderHalfW,
  };
}

interface HandRenderPose {
  px: number;
  py: number;
  vx: number;
  vy: number;
  holding: boolean;
}

function computeWristAndTilt(
  hand: HandRenderPose,
  sideSign: number,
  ballRadius: number,
) {
  // Independent articulated wrist joint rotation (flexion/extension & catch/throw flick)
  // Direct wrist anchor point located cleanly at forearm termination
  const wristTargetX = hand.px + sideSign * (ballRadius * 0.72);
  const wristTargetY = hand.py + ballRadius * 0.74;

  // Smooth angular rotation synced to the juggling cycle:
  // - Open/cushion slightly back when catching a descending ball (vy < 0)
  // - Scoop smoothly downward/inward during the catch dwell
  // - Flick/rotate forward along throw vector at release (vy > 0)
  const velPitch = Math.max(-0.24, Math.min(0.24, -hand.vy * 0.35));
  const leadPitch = Math.max(-0.16, Math.min(0.16, sideSign * hand.vx * 0.22));
  const holdPitch = hand.holding ? 0.08 : -0.04;
  const rawTilt = -sideSign * (0.24 + velPitch + leadPitch + holdPitch);
  const tilt = Math.max(-0.52, Math.min(0.52, rawTilt));

  return { wristTargetX, wristTargetY, tilt };
}

function drawHumanHand(
  ctx: CanvasRenderingContext2D,
  wristX: number,
  wristY: number,
  sideSign: number,
  ballRadius: number,
  tilt: number,
  holding: boolean,
  wireframe: boolean,
) {
  // Compact cupped palm sized to ~66% of ball diameter (ball diameter = 2 * ballRadius)
  // Sized cleanly within 60–75% so palms never overpower the balls
  const handSpan = ballRadius * 1.32;
  const hw = handSpan * 0.5;
  const depth = ballRadius * 0.76;
  const baseW = 1.6; // exact direct attachment width matching forearm line endcap

  ctx.save();
  ctx.translate(wristX, wristY);
  ctx.rotate(tilt);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Symmetrical cupped palm silhouette directly anchored onto forearm endpoint (0, 0)
  ctx.beginPath();
  ctx.moveTo(-baseW, 0);

  // Outer palm curve up to outer cupped finger tip
  ctx.bezierCurveTo(
    -hw * 0.75, -depth * 0.22,
    -hw * 1.05, -depth * 0.58,
    -hw, -depth * 0.90,
  );

  // Outer finger tip curving gently inward
  ctx.bezierCurveTo(
    -hw * 0.95, -depth * 1.06,
    -hw * 0.65, -depth * 1.06,
    -hw * 0.52, -depth * 0.88,
  );

  // Symmetrical cupped palm hollow (concave bowl cradling the ball)
  ctx.bezierCurveTo(
    -hw * 0.32, -depth * 0.64,
    hw * 0.32, -depth * 0.64,
    hw * 0.52, -depth * 0.88,
  );

  // Inner finger tip curving gently inward
  ctx.bezierCurveTo(
    hw * 0.65, -depth * 1.06,
    hw * 0.95, -depth * 1.06,
    hw, -depth * 0.90,
  );

  // Inner palm curve back down to wrist base
  ctx.bezierCurveTo(
    hw * 1.05, -depth * 0.58,
    hw * 0.75, -depth * 0.22,
    baseW, 0,
  );

  ctx.closePath();

  if (wireframe) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.5)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Subtle interior finger separation creases
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.25)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.24, -depth * 0.82);
    ctx.lineTo(-hw * 0.16, -depth * 0.64);
    ctx.moveTo(hw * 0.24, -depth * 0.82);
    ctx.lineTo(hw * 0.16, -depth * 0.64);
    ctx.stroke();
  } else {
    // Stick figure: white fill matching face, dark stroke matching arms and face
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Subtle interior finger separation creases
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.24, -depth * 0.82);
    ctx.lineTo(-hw * 0.16, -depth * 0.64);
    ctx.moveTo(hw * 0.24, -depth * 0.82);
    ctx.lineTo(hw * 0.16, -depth * 0.64);
    ctx.stroke();
  }

  ctx.restore();
}

function drawStickMan(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  canvasHeight: number,
  leftHand: HandRenderPose,
  rightHand: HandRenderPose,
  ballRadius: number,
) {
  const m = getStickManMetrics(canvasHeight);
  // Completely stationary anchor at centerX (no left/right sway, no vertical bounce)
  const torsoTopX = centerX;
  const leftShoulder = { x: torsoTopX - m.shoulderHalfW, y: m.shoulderY };
  const rightShoulder = { x: torsoTopX + m.shoulderHalfW, y: m.shoulderY };
  const hip = { x: torsoTopX, y: m.hipY };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Stationary planted athletic stance
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 4;
  const kneeY = (m.hipY + m.maxFootY) / 2;
  const leftKnee = { x: hip.x - 15, y: kneeY };
  const leftFoot = { x: hip.x - 21, y: m.maxFootY };
  const rightKnee = { x: hip.x + 15, y: kneeY };
  const rightFoot = { x: hip.x + 21, y: m.maxFootY };

  ctx.beginPath();
  ctx.moveTo(hip.x, hip.y);
  ctx.lineTo(leftKnee.x, leftKnee.y);
  ctx.lineTo(leftFoot.x, leftFoot.y);
  ctx.moveTo(hip.x, hip.y);
  ctx.lineTo(rightKnee.x, rightKnee.y);
  ctx.lineTo(rightFoot.x, rightFoot.y);
  ctx.stroke();

  // Stationary Torso & Shoulders
  ctx.beginPath();
  ctx.moveTo(torsoTopX, m.headY + m.headR);
  ctx.lineTo(hip.x, hip.y);
  ctx.moveTo(leftShoulder.x, leftShoulder.y);
  ctx.lineTo(rightShoulder.x, rightShoulder.y);
  ctx.stroke();

  // Festive Red Christmas Scarf around neck
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(torsoTopX - 9, m.shoulderY - 5);
  ctx.lineTo(torsoTopX + 9, m.shoulderY - 5);
  ctx.stroke();
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(torsoTopX + 4, m.shoulderY - 5);
  ctx.lineTo(torsoTopX + 10, m.shoulderY + 13);
  ctx.stroke();

  // Natural human arm with anatomical elbow joint bending downward and inward
  const drawArm = (
    shoulder: { x: number; y: number },
    hand: HandRenderPose,
    sideSign: number,
  ) => {
    const { wristTargetX, wristTargetY, tilt } = computeWristAndTilt(hand, sideSign, ballRadius);

    // Anatomical elbow bend pointing down and inward
    const dx = wristTargetX - shoulder.x;
    const dy = wristTargetY - shoulder.y;
    const dist = Math.hypot(dx, dy) || 1;
    const upperLen = dist * 0.52;
    const foreLen = dist * 0.48;

    const midX = (shoulder.x + wristTargetX) / 2;
    const midY = (shoulder.y + wristTargetY) / 2;
    const perpX = -dy / dist;
    const perpY = dx / dist;
    // Bend elbow outward naturally (away from torso)
    const bendDir = -sideSign;
    const elbowX = midX + perpX * bendDir * 18;
    const elbowY = midY + perpY * bendDir * 18 + 6;

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(shoulder.x, shoulder.y);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(wristTargetX, wristTargetY);
    ctx.stroke();

    // Subtle elbow joint dot
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(elbowX, elbowY, 2.2, 0, Math.PI * 2);
    ctx.fill();

    drawHumanHand(ctx, wristTargetX, wristTargetY, sideSign, ballRadius, tilt, hand.holding, false);
  };

  // Draw back arm first, front/upper arm second (clean layering in Mills Mess crosses)
  if (leftHand.py <= rightHand.py) {
    drawArm(rightShoulder, rightHand, 1);
    drawArm(leftShoulder, leftHand, -1);
  } else {
    drawArm(leftShoulder, leftHand, -1);
    drawArm(rightShoulder, rightHand, 1);
  }

  // Stationary Stick Man Head
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(torsoTopX, m.headY, m.headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes & Focused Smile
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(torsoTopX - 4.5, m.headY - 2, 1.7, 0, Math.PI * 2);
  ctx.arc(torsoTopX + 4.5, m.headY - 2, 1.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.arc(torsoTopX, m.headY + 2, 5.5, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  // Festive Red & White Santa Hat on Stick Man's Head
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.moveTo(torsoTopX - m.headR + 1, m.headY - m.headR + 4);
  ctx.lineTo(torsoTopX + m.headR - 1, m.headY - m.headR + 4);
  ctx.lineTo(torsoTopX + 7, m.headY - m.headR - 14);
  ctx.closePath();
  ctx.fill();

  // White fur brim
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(torsoTopX - m.headR, m.headY - m.headR + 1, m.headR * 2, 5.5, 2.8);
  ctx.fill();
  ctx.stroke();

  // White pom-pom
  ctx.beginPath();
  ctx.arc(torsoTopX + 8, m.headY - m.headR - 14, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawBall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  ballId: number,
  skin: BallSkinId,
  rotationAngle: number,
  squashX = 1,
  squashY = 1,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(squashX, squashY);

  // Soft shadow halo
  ctx.beginPath();
  ctx.arc(0, 2, radius + 1.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(127, 29, 29, 0.12)';
  ctx.fill();

  ctx.rotate(rotationAngle);

  if (skin === 'fly_juggler') {
    // Crimson/Emerald Fly Juggler 4-panel stage ball
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius * 1.1, -Math.PI / 4, Math.PI / 4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius * 1.1, (3 * Math.PI) / 4, (5 * Math.PI) / 4);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#064E3B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 0.5, 0, Math.PI * 2);
    ctx.stroke();
  } else if (skin === 'tennis') {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#C7F026';
    ctx.fill();
    ctx.strokeStyle = '#65A30D';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-radius * 0.55, 0, radius * 0.72, -0.95, 0.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(radius * 0.55, 0, radius * 0.72, Math.PI - 0.95, Math.PI + 0.95);
    ctx.stroke();
  } else if (skin === 'led') {
    const grad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.25, 2, 0, 0, radius);
    grad.addColorStop(0, '#FEF2F2');
    grad.addColorStop(0.55, '#EF4444');
    grad.addColorStop(1, '#991B1B');
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#FCA5A5';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (skin === 'fire') {
    const grad = ctx.createRadialGradient(-radius * 0.2, -radius * 0.2, 2, 0, 0, radius);
    grad.addColorStop(0, '#FEF08A');
    grad.addColorStop(0.6, '#F97316');
    grad.addColorStop(1, '#9A3412');
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
  } else if (skin === 'classic') {
    // Festive Red & White Candy-Cane / Christmas Ornament Ball
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.clip();

    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius * 1.1, -Math.PI / 4, Math.PI / 4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius * 1.1, (3 * Math.PI) / 4, (5 * Math.PI) / 4);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 0.5, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const c = RAINBOW_COLORS[ballId % RAINBOW_COLORS.length];
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-radius * 0.28, -radius * 0.28, radius * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fill();
  }

  ctx.restore();
}

export function JugglingCanvas({
  siteswap,
  style,
  speed,
  heightScale = 1.0,
  ballSkin,
  playing = true,
  showTrails = true,
  stickManMode = false,
  stepElapsedSec,
  heightClass = 'h-[300px] sm:h-[360px]',
  testId = 'juggling-simulator-canvas',
}: JugglingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({
    siteswap,
    style,
    speed,
    heightScale,
    ballSkin,
    playing,
    showTrails,
    stickManMode,
    stepElapsedSec,
  });
  propsRef.current = {
    siteswap,
    style,
    speed,
    heightScale,
    ballSkin,
    playing,
    showTrails,
    stickManMode,
    stepElapsedSec,
  };

  const elapsedRef = useRef(0);
  const lastTrailElapsedRef = useRef(-1);
  const trailsRef = useRef<Map<number, { x: number; y: number }[]>>(new Map());

  useEffect(() => {
    trailsRef.current.clear();
    lastTrailElapsedRef.current = -1;
  }, [siteswap, style]);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const cfg = propsRef.current;
      if (cfg.stepElapsedSec !== undefined) {
        elapsedRef.current = cfg.stepElapsedSec;
      } else if (cfg.playing) {
        elapsedRef.current += dt;
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(280, Math.round(rect.width));
        const h = Math.max(220, Math.round(rect.height));
        if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
          canvas.width = w * dpr;
          canvas.height = h * dpr;
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          drawChristmasStageBackdrop(ctx, w, h);

          const frame = computeSimulationFrame(
            {
              siteswap: cfg.siteswap,
              style: cfg.style,
              speed: cfg.speed,
              heightScale: cfg.heightScale,
            },
            elapsedRef.current,
          );

          const centerX = w / 2;
          const stickMetrics = getStickManMetrics(h);
          const scaleX = cfg.stickManMode
            ? Math.min(w * 0.28, stickMetrics.torsoH * 1.48)
            : Math.min(w * 0.34, 185);
          const handBaselineY = cfg.stickManMode ? stickMetrics.handBaselineY : h * 0.82;
          const baseRadius = cfg.stickManMode
            ? Math.max(6.8, Math.min(8.8, Math.round(stickMetrics.headR * 0.54)))
            : Math.max(7.5, Math.min(10, Math.round(w * 0.018)));
          const maxTopPadding = baseRadius + 14;
          const availableY = Math.max(120, handBaselineY - maxTopPadding);
          const maxExpectedY = Math.max(1.06, 1.04 * cfg.heightScale);
          const scaleY = availableY / maxExpectedY;

          const toPx = (nx: number, ny: number) => ({
            px: centerX + nx * scaleX,
            py: handBaselineY - ny * scaleY,
          });

          const lhPos = toPx(frame.hands.leftX, frame.hands.leftY);
          const rhPos = toPx(frame.hands.rightX, frame.hands.rightY);
          const lh: HandRenderPose = {
            ...lhPos,
            vx: frame.hands.leftVx,
            vy: frame.hands.leftVy,
            holding: frame.hands.leftHolding,
          };
          const rh: HandRenderPose = {
            ...rhPos,
            vx: frame.hands.rightVx,
            vy: frame.hands.rightVy,
            holding: frame.hands.rightHolding,
          };

          if (cfg.stickManMode) {
            drawStickMan(ctx, centerX, h, lh, rh, baseRadius);
          } else {
            // Minimalist Juggling Lab wireframe silhouette with natural bent elbows and articulated wrists
            const labTorsoH = Math.max(stickMetrics.torsoH, Math.round(scaleX * 0.72));
            const shoulderY = handBaselineY - labTorsoH * 0.92;
            const headY = shoulderY - 24;
            const shoulderHalf = Math.round(labTorsoH * 0.28);

            ctx.save();
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
            ctx.lineWidth = 2.6;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            ctx.beginPath();
            ctx.arc(centerX, headY, 15, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX - shoulderHalf, shoulderY);
            ctx.lineTo(centerX + shoulderHalf, shoulderY);
            ctx.stroke();

            const drawLabArm = (
              shoulder: { x: number; y: number },
              hand: HandRenderPose,
              sideSign: number,
            ) => {
              const { wristTargetX, wristTargetY, tilt } = computeWristAndTilt(
                hand,
                sideSign,
                baseRadius,
              );
              const dx = wristTargetX - shoulder.x;
              const dy = wristTargetY - shoulder.y;
              const dist = Math.hypot(dx, dy) || 1;
              const midX = (shoulder.x + wristTargetX) / 2;
              const midY = (shoulder.y + wristTargetY) / 2;
              const perpX = -dy / dist;
              const perpY = dx / dist;
              const bendDir = -sideSign;
              const elbowX = midX + perpX * bendDir * 18;
              const elbowY = midY + perpY * bendDir * 18 + 6;

              ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
              ctx.lineWidth = 2.8;
              ctx.beginPath();
              ctx.moveTo(shoulder.x, shoulder.y);
              ctx.lineTo(elbowX, elbowY);
              ctx.lineTo(wristTargetX, wristTargetY);
              ctx.stroke();

              ctx.fillStyle = 'rgba(30, 41, 59, 0.4)';
              ctx.beginPath();
              ctx.arc(elbowX, elbowY, 1.8, 0, Math.PI * 2);
              ctx.fill();

              drawHumanHand(ctx, wristTargetX, wristTargetY, sideSign, baseRadius, tilt, hand.holding, true);
            };

            if (lh.py <= rh.py) {
              drawLabArm({ x: centerX + shoulderHalf, y: shoulderY }, rh, 1);
              drawLabArm({ x: centerX - shoulderHalf, y: shoulderY }, lh, -1);
            } else {
              drawLabArm({ x: centerX - shoulderHalf, y: shoulderY }, lh, -1);
              drawLabArm({ x: centerX + shoulderHalf, y: shoulderY }, rh, 1);
            }
            ctx.restore();
          }

          // Dynamic snow shadows under balls (shrink & soften with altitude for genuine gravity cue)
          const groundY = cfg.stickManMode ? stickMetrics.maxFootY - 1 : h - 14;

          for (const ball of frame.balls) {
            const { px } = toPx(ball.x, ball.y);
            const heightRatio = 1 / (1 + Math.max(0, ball.y) * 1.45);
            ctx.save();
            ctx.fillStyle = `rgba(127, 29, 29, ${(0.16 * heightRatio).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(px, groundY, baseRadius * 0.9 * heightRatio, 2.8 * heightRatio, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Draw tapered parabolic physics trails
          if (cfg.showTrails) {
            const timeMoved = Math.abs(elapsedRef.current - lastTrailElapsedRef.current) > 0.004;
            if (timeMoved) {
              lastTrailElapsedRef.current = elapsedRef.current;
            }
            for (const ball of frame.balls) {
              const { px, py } = toPx(ball.x, ball.y);
              const pts = trailsRef.current.get(ball.id) || [];
              if (timeMoved) {
                pts.push({ x: px, y: py });
                if (pts.length > 22) pts.shift();
                trailsRef.current.set(ball.id, pts);
              }

              if (pts.length > 2) {
                for (let i = 1; i < pts.length; i++) {
                  const alpha = (i / pts.length) * 0.28;
                  ctx.beginPath();
                  ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
                  ctx.lineTo(pts[i].x, pts[i].y);
                  ctx.strokeStyle =
                    cfg.ballSkin === 'fire'
                      ? `rgba(234, 88, 12, ${alpha.toFixed(2)})`
                      : `rgba(220, 38, 38, ${alpha.toFixed(2)})`;
                  ctx.lineWidth = 1.2 + (i / pts.length) * 2.4;
                  ctx.lineCap = 'round';
                  ctx.stroke();
                }
              }
            }
          }

          // Draw balls with depth scaling and velocity-based gravitational squash & stretch
          for (const ball of frame.balls) {
            const { px, py } = toPx(ball.x, ball.y);
            const depthScale = 1 + ball.z * 0.28;
            const speedMag = Math.abs(ball.vy);
            const stretch = ball.inHand ? -0.04 : Math.min(0.085, speedMag * 0.032);
            const squashY = 1 + stretch;
            const squashX = 1 - stretch * 0.55;
            const spin = elapsedRef.current * (4.4 + (ball.id % 2) * 0.7) + ball.id * 1.1;
            drawBall(
              ctx,
              px,
              py,
              baseRadius * depthScale,
              ball.id,
              cfg.ballSkin,
              spin,
              squashX,
              squashY,
            );
          }
        }
      }

      if (propsRef.current.playing && propsRef.current.stepElapsedSec === undefined) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, siteswap, style, speed, heightScale, ballSkin, showTrails, stickManMode, stepElapsedSec]);

  return (
    <canvas
      ref={canvasRef}
      data-testid={testId}
      aria-label={`Simulation of pattern ${siteswap}`}
      className={`w-full ${heightClass} rounded-2xl border border-red-950/10 bg-white block`}
    />
  );
}
