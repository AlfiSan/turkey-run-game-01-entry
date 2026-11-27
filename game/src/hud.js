// Turkey Run — the HUD. One job: everything the player needs at a glance:
// score, distance to the forest, lives, stage, and the farmer's proximity.
// It draws on the canvas so the screenshots carry it too.

import { CANVAS_W, TOTAL_DISTANCE_M, PALETTE } from './config.js';

export function drawHud(ctx, state) {
  const { score, distanceM, lives, stageName, farmerGap, time } = state;

  // Top bar.
  ctx.fillStyle = 'rgba(58, 36, 16, 0.78)';
  ctx.fillRect(0, 0, CANVAS_W, 64);

  ctx.fillStyle = PALETTE.cream;
  ctx.textBaseline = 'middle';

  // Score, left.
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${score}`, 24, 34);

  // Stage, centre.
  ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(stageName, CANVAS_W / 2, 34);

  // Lives as hearts, right.
  ctx.textAlign = 'right';
  for (let i = 0; i < 3; i++) {
    const x = CANVAS_W - 34 - i * 40;
    drawHeart(ctx, x, 32, i < lives);
  }

  // Distance bar: farm on the left, forest gate on the right.
  const barX = 24;
  const barY = 78;
  const barW = CANVAS_W - 48;
  const barH = 14;
  const p = Math.min(1, distanceM / TOTAL_DISTANCE_M);
  ctx.fillStyle = 'rgba(58, 36, 16, 0.6)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 7);
  ctx.fill();
  ctx.fillStyle = '#7fae4c';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW * p, barH, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🏠 FARM', barX + 4, barY + 30);
  ctx.textAlign = 'right';
  ctx.fillText(`🌲 FOREST  ${Math.floor(distanceM)}m / ${TOTAL_DISTANCE_M}m`, barX + barW - 4, barY + 30);

  // Farmer proximity: a red pulsing warning when he is close.
  if (farmerGap < 150) {
    const pulse = 0.55 + Math.sin(time * 8) * 0.3;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#d92b2b';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ THE FARMER IS RIGHT BEHIND YOU! ⚠', CANVAS_W / 2, 170);
    ctx.restore();
  }
}

function drawHeart(ctx, x, y, full) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = full ? '#e63946' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-14, -4, -8, -14, 0, -6);
  ctx.bezierCurveTo(8, -14, 14, -4, 0, 8);
  ctx.fill();
  ctx.restore();
}

export function drawControlsHint(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(58, 36, 16, 0.66)';
  ctx.beginPath();
  ctx.roundRect(24, 640, 560, 56, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '18px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPACE / ↑ jump    ↓ duck & hide    → sprint    M mute', 40, 669);
  ctx.restore();
}
