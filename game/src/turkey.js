// Turkey Run — the player. One job: the turkey's body, its run/jump/duck
// physics, and how it looks mid-escape. It never knows about the farmer
// or the obstacles; the game loop tells it what it hit.

import { GROUND_Y, GRAVITY, JUMP_VELOCITY, PLAYER_X, PALETTE } from './config.js';

export function createTurkey() {
  return {
    x: PLAYER_X,
    y: GROUND_Y,
    vy: 0,
    w: 74,
    h: 66,
    onGround: true,
    ducking: false,
    runPhase: 0,
    squash: 0, // landing squash, 0..1, decays
    invuln: 0, // seconds of post-hit flashing
    hiding: false,
    dead: false,
  };
}

export function updateTurkey(t, input, dt, speed) {
  t.runPhase += dt * (speed / 28);
  if (t.squash > 0) t.squash = Math.max(0, t.squash - dt * 4);
  if (t.invuln > 0) t.invuln -= dt;

  const wantJump = input.wasPressed('Space') || input.wasPressed('Up');
  if (wantJump && t.onGround && !t.hiding) {
    t.vy = JUMP_VELOCITY;
    t.onGround = false;
    t.ducking = false;
    return 'jump';
  }

  t.ducking = (input.held('Down') || input.held('S')) && t.onGround;

  if (!t.onGround) {
    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) {
      t.y = GROUND_Y;
      t.vy = 0;
      t.onGround = true;
      t.squash = 1;
      return 'land';
    }
  }
  return null;
}

// The turkey's hitbox: smaller than the drawing, forgiving on purpose —
// a narrow escape should feel fair, not pixel-perfect.
export function turkeyHitbox(t) {
  if (t.ducking) return { x: t.x - 30, y: t.y - 34, w: 62, h: 34 };
  return { x: t.x - 28, y: t.y - 58, w: 56, h: 58 };
}

export function drawTurkey(ctx, t, time) {
  const bob = t.onGround ? Math.sin(t.runPhase) * 3 : 0;
  const squashY = 1 - t.squash * 0.18;
  const squashX = 1 + t.squash * 0.14;
  const flash = t.invuln > 0 && Math.floor(time * 14) % 2 === 0;

  ctx.save();
  ctx.translate(t.x, t.y + bob);
  ctx.scale(squashX, squashY);
  if (flash) ctx.globalAlpha = 0.35;

  // Tail fan: five proud feathers.
  ctx.fillStyle = PALETTE.turkeyTail;
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-26, -34);
    ctx.rotate(i * 0.28);
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a4d1c';
    ctx.beginPath();
    ctx.ellipse(0, -40, 4, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyTail;
    ctx.restore();
  }

  // Body: a plump, worried oval.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -28, 34, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(0, -18, 26, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing, mid-flap.
  const flap = Math.sin(t.runPhase * 1.6) * 0.5;
  ctx.save();
  ctx.translate(-6, -30);
  ctx.rotate(-0.5 - flap * 0.4);
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(-14, 0, 20, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Legs: two orange sticks, running.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legSwing = t.onGround ? Math.sin(t.runPhase) * 10 : 8;
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -6);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Neck and head.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(24, -52, 10, 18, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(30, -66, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(40, -68);
  ctx.lineTo(54, -63);
  ctx.lineTo(40, -59);
  ctx.closePath();
  ctx.fill();
  // Red wattle, wobbling with panic.
  const wob = Math.sin(time * 10) * 2;
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(38, -54 + wob * 0.4, 5, 9 + wob * 0.3, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Wide, worried eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(33, -70, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(35, -70, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
