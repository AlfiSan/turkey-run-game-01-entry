// Turkey Run — obstacles and pickups. One job: everything the turkey must
// dodge, jump or grab, how it moves, and how it is drawn. The game loop
// owns spawning; this file owns behaviour and art.

import { GROUND_Y, CANVAS_H, PALETTE } from './config.js';

// kind -> {w, h, deadly, score}
// deadly obstacles cost a life on touch; fences/pots only trip the turkey.
export function makeObstacle(kind, x) {
  const base = { kind, x, t: 0, passed: false, hit: false };
  switch (kind) {
    case 'fence':
      return { ...base, w: 46, h: 64, deadly: false };
    case 'crate':
      return { ...base, w: 64, h: 62, deadly: false };
    case 'pitchfork':
      return { ...base, w: 30, h: 84, deadly: true };
    case 'puddle':
      return { ...base, w: 110, h: 14, deadly: false, slip: true };
    case 'knife':
      // Falls from the sky: starts above the screen, drops fast.
      return { ...base, w: 22, h: 74, deadly: true, y: -90, vy: 640, falling: true };
    case 'oven':
      return { ...base, w: 120, h: 96, deadly: true, flame: 0 };
    case 'pot':
      return { ...base, w: 70, h: 48, deadly: false };
    default:
      return { ...base, w: 40, h: 50, deadly: false };
  }
}

export function updateObstacle(o, dt, speed) {
  o.t += dt;
  if (o.kind === 'knife' && o.falling) {
    o.y += o.vy * dt;
    o.x -= speed * dt;
    if (o.y > GROUND_Y - o.h) {
      o.y = GROUND_Y - o.h;
      o.falling = false;
    }
    return;
  }
  if (o.kind === 'oven') o.flame = Math.sin(o.t * 9) * 0.5 + 0.5;
  o.x -= speed * dt;
}

export function obstacleHitbox(o) {
  if (o.kind === 'knife') {
    return { x: o.x - 8, y: (o.y ?? GROUND_Y - o.h) - 4, w: 16, h: o.h };
  }
  if (o.kind === 'puddle') {
    return { x: o.x - 50, y: GROUND_Y - 10, w: 100, h: 10 };
  }
  return { x: o.x - o.w / 2, y: GROUND_Y - o.h, w: o.w, h: o.h };
}

export function makeCorn(x, y) {
  return { x, y, taken: false, bob: Math.random() * Math.PI * 2 };
}

export function makeHideSpot(kind, x) {
  return { kind, x, w: kind === 'hay' ? 110 : 96, used: false };
}

export function drawObstacle(ctx, o) {
  const gy = GROUND_Y;
  ctx.save();
  if (o.kind === 'fence') {
    ctx.fillStyle = '#8a6b3a';
    ctx.fillRect(o.x - 20, gy - 64, 8, 64);
    ctx.fillRect(o.x + 12, gy - 64, 8, 64);
    ctx.fillRect(o.x - 26, gy - 56, 52, 8);
    ctx.fillRect(o.x - 26, gy - 30, 52, 8);
  } else if (o.kind === 'crate') {
    ctx.fillStyle = '#a87a3a';
    ctx.fillRect(o.x - 32, gy - 62, 64, 62);
    ctx.strokeStyle = '#7a5a26';
    ctx.lineWidth = 3;
    ctx.strokeRect(o.x - 32, gy - 62, 64, 62);
    ctx.beginPath();
    ctx.moveTo(o.x - 32, gy - 62);
    ctx.lineTo(o.x + 32, gy);
    ctx.moveTo(o.x + 32, gy - 62);
    ctx.lineTo(o.x - 32, gy);
    ctx.stroke();
  } else if (o.kind === 'pitchfork') {
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(o.x, gy);
    ctx.lineTo(o.x, gy - 70);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.knifeSteel;
    ctx.lineWidth = 3;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(o.x + dx, gy - 70);
      ctx.lineTo(o.x + dx, gy - 88);
      ctx.stroke();
    }
  } else if (o.kind === 'puddle') {
    ctx.fillStyle = 'rgba(90, 140, 200, 0.75)';
    ctx.beginPath();
    ctx.ellipse(o.x, gy - 4, 55, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(o.x - 18, gy - 6, 16, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.kind === 'knife') {
    const y = o.y ?? gy - o.h;
    ctx.save();
    ctx.translate(o.x, y + 36);
    ctx.rotate(0.5);
    ctx.scale(1.35, 1.35);
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-5, -36, 10, 22);
    ctx.fillStyle = PALETTE.knifeSteel;
    ctx.beginPath();
    ctx.moveTo(-7, -14);
    ctx.lineTo(7, -14);
    ctx.lineTo(0, 38);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (o.kind === 'oven') {
    // A squat black oven, door glowing, flames licking out.
    ctx.fillStyle = PALETTE.ovenBody;
    ctx.fillRect(o.x - 60, gy - 96, 120, 96);
    ctx.fillStyle = '#33333a';
    ctx.fillRect(o.x - 60, gy - 96, 120, 12);
    const glow = 0.55 + o.flame * 0.45;
    ctx.fillStyle = `rgba(255, ${Math.floor(90 + glow * 80)}, 20, ${0.85})`;
    ctx.fillRect(o.x - 44, gy - 70, 88, 56);
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.moveTo(o.x - 30, gy - 14);
    ctx.quadraticCurveTo(o.x - 34, gy - 44 - o.flame * 16, o.x - 12, gy - 14);
    ctx.quadraticCurveTo(o.x - 4, gy - 40 - o.flame * 14, o.x + 8, gy - 14);
    ctx.quadraticCurveTo(o.x + 18, gy - 42 - o.flame * 16, o.x + 30, gy - 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', o.x, gy - 106);
  } else if (o.kind === 'pot') {
    ctx.fillStyle = '#5a5a66';
    ctx.beginPath();
    ctx.ellipse(o.x, gy - 24, 36, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a7a88';
    ctx.fillRect(o.x - 44, gy - 34, 10, 6);
    ctx.fillRect(o.x + 34, gy - 34, 10, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.ellipse(o.x, gy - 44, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCorn(ctx, c, time) {
  const y = c.y + Math.sin(time * 3 + c.bob) * 4;
  ctx.save();
  ctx.translate(c.x, y);
  ctx.rotate(0.5);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41f';
  for (let r = -1; r <= 1; r++) {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(r * 5, i * 6, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#7fae4c';
  ctx.beginPath();
  ctx.moveTo(-7, 10);
  ctx.lineTo(0, 24);
  ctx.lineTo(7, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHideSpot(ctx, h) {
  const gy = GROUND_Y;
  if (h.kind === 'hay') {
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.ellipse(h.x, gy - 26, 56, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(h.x, gy - 26, 34 + i * 5, 0.3 + i * 0.2, 2.6 + i * 0.2);
      ctx.stroke();
    }
  } else if (h.kind === 'crate') {
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(h.x - 48, gy - 78, 96, 78);
    ctx.strokeStyle = '#6a4e26';
    ctx.lineWidth = 3;
    ctx.strokeRect(h.x - 48, gy - 78, 96, 78);
    ctx.beginPath();
    ctx.moveTo(h.x - 48, gy - 78);
    ctx.lineTo(h.x + 48, gy);
    ctx.stroke();
  } else {
    // Cupboard: a kitchen cabinet to duck behind.
    ctx.fillStyle = '#7a4a2b';
    ctx.fillRect(h.x - 46, gy - 88, 92, 88);
    ctx.fillStyle = '#96603a';
    ctx.fillRect(h.x - 38, gy - 80, 34, 72);
    ctx.fillRect(h.x + 4, gy - 80, 34, 72);
    ctx.fillStyle = '#d9b380';
    ctx.beginPath();
    ctx.arc(h.x - 10, gy - 44, 4, 0, Math.PI * 2);
    ctx.arc(h.x + 10, gy - 44, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export { CANVAS_H };
