// Turkey Run — the world the turkey runs through. One job: the scrolling
// scenery (sky, hills, fences, barns, kitchen walls), the distance meter
// and the stage changes. It owns no gameplay rules, only the picture.

import { CANVAS_W, CANVAS_H, GROUND_Y, STAGES, stageAt, PALETTE } from './config.js';
import { drawHideSpot } from './obstacles.js';

export function createWorld() {
  return {
    scrollX: 0,
    distanceM: 0,
    stageIdx: 0,
    stageFlash: 0, // seconds left of the stage banner
    stageFlashName: '',
  };
}

function drawSky(ctx, stage, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, stage.sky[0]);
  g.addColorStop(0.55, stage.sky[1]);
  g.addColorStop(1, stage.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // A low autumn sun.
  ctx.fillStyle = 'rgba(255, 236, 170, 0.9)';
  ctx.beginPath();
  ctx.arc(w - 180, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 236, 170, 0.35)';
  ctx.beginPath();
  ctx.arc(w - 180, 110, 78, 0, Math.PI * 2);
  ctx.fill();

  // A few lazy clouds.
  ctx.fillStyle = 'rgba(255, 248, 230, 0.85)';
  for (const [cx, cy, s] of [[220, 90, 1], [560, 140, 0.7], [900, 70, 0.85]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 60 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30 * s, cy + 6 * s, 44 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, scrollX, w) {
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= w; x += 40) {
    const wx = x + scrollX * 0.25;
    ctx.lineTo(x, GROUND_Y - 90 - Math.sin(wx * 0.004) * 46);
  }
  ctx.lineTo(w, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= w; x += 40) {
    const wx = x + scrollX * 0.5;
    ctx.lineTo(x, GROUND_Y - 44 - Math.sin(wx * 0.006 + 2) * 26);
  }
  ctx.lineTo(w, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx, stage, scrollX, w) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, w, CANVAS_H - GROUND_Y);
  ctx.fillStyle = PALETTE.groundTop;
  ctx.fillRect(0, GROUND_Y, w, 10);

  // Dirt speckles and grass tufts scrolling by.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 26; i++) {
    const wx = ((i * 173 - scrollX) % (w + 80) + w + 80) % (w + 80) - 40;
    ctx.beginPath();
    ctx.ellipse(wx, GROUND_Y + 26 + ((i * 37) % 70), 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.grass;
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const wx = ((i * 211 - scrollX * 1.0) % (w + 60) + w + 60) % (w + 60) - 30;
    ctx.beginPath();
    ctx.moveTo(wx, GROUND_Y + 2);
    ctx.lineTo(wx - 4, GROUND_Y - 12);
    ctx.moveTo(wx + 4, GROUND_Y + 2);
    ctx.lineTo(wx + 8, GROUND_Y - 10);
    ctx.stroke();
  }
}

function drawFarmProps(ctx, stage, scrollX, w) {
  if (stage.id === 'farmyard') {
    // A red barn far in the background, drifting slowly.
    const bx = ((900 - scrollX * 0.4) % (w + 500) + w + 500) % (w + 500) - 250;
    ctx.fillStyle = PALETTE.barnRed;
    ctx.fillRect(bx, GROUND_Y - 150, 190, 150);
    ctx.fillStyle = PALETTE.barnDark;
    ctx.beginPath();
    ctx.moveTo(bx - 12, GROUND_Y - 150);
    ctx.lineTo(bx + 95, GROUND_Y - 215);
    ctx.lineTo(bx + 202, GROUND_Y - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.fillRect(bx + 78, GROUND_Y - 60, 34, 60);
    // Fence posts marching past.
    ctx.fillStyle = '#8a6b3a';
    for (let i = 0; i < 9; i++) {
      const fx = ((i * 160 - scrollX) % (w + 160) + w + 160) % (w + 160) - 80;
      ctx.fillRect(fx, GROUND_Y - 34, 8, 34);
    }
    ctx.fillRect(0, GROUND_Y - 30, w, 5);
  } else if (stage.id === 'barn') {
    // Wooden beams and a hanging lamp.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 0, w, 60);
    ctx.fillStyle = '#5a3a1c';
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 320 - scrollX * 0.6) % (w + 320) + w + 320) % (w + 320) - 160;
      ctx.fillRect(bx, 0, 26, GROUND_Y);
    }
    ctx.fillStyle = '#ffd23e';
    const lx = ((420 - scrollX * 0.6) % (w + 300) + w + 300) % (w + 300) - 150;
    ctx.beginPath();
    ctx.arc(lx, 96, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 210, 62, 0.18)';
    ctx.beginPath();
    ctx.arc(lx, 96, 60, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Kitchen: tiled wall band and hanging pans.
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(0, 0, w, 150);
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 150);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 75);
    ctx.lineTo(w, 75);
    ctx.stroke();
    ctx.fillStyle = '#3a3a44';
    for (let i = 0; i < 4; i++) {
      const px = ((i * 340 - scrollX * 0.5) % (w + 340) + w + 340) % (w + 340) - 170;
      ctx.beginPath();
      ctx.arc(px, 190, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#565664';
      ctx.beginPath();
      ctx.arc(px, 190, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a3a44';
    }
  }
}

export function drawForestBackdrop(ctx) {
  // The prize at the end of the run: green, quiet, no ovens.
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, '#a8d08d');
  g.addColorStop(0.55, '#7fae4c');
  g.addColorStop(1, '#4a7a2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(CANVAS_W - 180, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  // Pine trees marching to the horizon.
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 150;
    const h = 150 + ((i * 53) % 90);
    ctx.fillStyle = i % 2 === 0 ? '#2e5a22' : '#3a6e2a';
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - h);
    ctx.lineTo(x - 52, GROUND_Y - 40);
    ctx.lineTo(x + 52, GROUND_Y - 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - 8, GROUND_Y - 44, 16, 44);
  }
  ctx.fillStyle = '#4a7a2e';
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
  ctx.fillStyle = '#5d8f3a';
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 10);
}

export function drawWorld(ctx, world, hideSpots) {
  const stage = stageAt(world.distanceM);
  drawSky(ctx, stage, CANVAS_W, CANVAS_H);
  drawHills(ctx, world.scrollX, CANVAS_W);
  drawGround(ctx, stage, world.scrollX, CANVAS_W);
  drawFarmProps(ctx, stage, world.scrollX, CANVAS_W);
  for (const h of hideSpots) drawHideSpot(ctx, h);

  // Stage banner, fading in and out.
  if (world.stageFlash > 0) {
    const a = Math.min(1, world.stageFlash);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(58, 36, 16, 0.72)';
    ctx.fillRect(0, 250, CANVAS_W, 92);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 44px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.stageFlashName, CANVAS_W / 2, 296);
    ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
    const blurb = STAGES[world.stageIdx].blurb;
    ctx.fillText(blurb, CANVAS_W / 2, 326);
    ctx.restore();
  }
}
