// Turkey Run — the screens around the run. One job: title, caught and
// escaped, each drawn big and readable at a glance, each with a restart
// the player can hit with a key or a click.

import { CANVAS_W, CANVAS_H, PALETTE, TOTAL_DISTANCE_M } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(58, 36, 16, 0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hay;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function bigButton(ctx, x, y, w, h, label, hover) {
  ctx.fillStyle = hover ? '#ff9a2e' : '#e8862e';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  return { x, y, w, h };
}

export function drawTitle(ctx, best, hoverPlay) {
  ctx.fillStyle = 'rgba(58, 36, 16, 0.35)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 92px "Trebuchet MS", Verdana, sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 5;
  ctx.fillText('TURKEY RUN', CANVAS_W / 2, 170);
  ctx.shadowOffsetY = 0;
  ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('THE GREAT THANKSGIVING ESCAPE', CANVAS_W / 2, 222);

  ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('The farmer wants you for dinner. The oven is already lit.', CANVAS_W / 2, 278);
  ctx.fillText('Run 900m to the forest — jump the fences, dodge the knives,', CANVAS_W / 2, 308);
  ctx.fillText('hide in the hay when he gets close, and grab the corn.', CANVAS_W / 2, 338);

  const btn = bigButton(ctx, CANVAS_W / 2 - 170, 400, 340, 64, '▶  START RUNNING', hoverPlay);

  ctx.font = '19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('SPACE / ↑ jump      ↓ duck & hide      → sprint      M mute', CANVAS_W / 2, 500);
  if (best > 0) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 21px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`BEST SCORE: ${best}`, CANVAS_W / 2, 648);
  }
  ctx.font = '17px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = 'rgba(255, 243, 214, 0.75)';
  ctx.fillText('An original game. No turkeys were harmed — this one got away.', CANVAS_W / 2, 690);
  return { play: btn };
}

export function drawEnd(ctx, result, hoverRestart) {
  const won = result.won;
  ctx.fillStyle = won ? 'rgba(38, 90, 40, 0.55)' : 'rgba(90, 20, 10, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  panel(ctx, CANVAS_W / 2 - 330, 120, 660, 420);

  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#b6f09a' : '#ffb3a0';
  ctx.font = 'bold 72px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', CANVAS_W / 2, 210);

  ctx.fillStyle = '#fff3d6';
  ctx.font = '24px "Trebuchet MS", Verdana, sans-serif';
  if (won) {
    ctx.fillText('You made it to the forest. The gravy boat sails without you.', CANVAS_W / 2, 268);
    ctx.fillText('Somewhere, a farmer is eating salad. Alone.', CANVAS_W / 2, 300);
  } else {
    ctx.fillText('DINNER IS SERVED… and you are the main course.', CANVAS_W / 2, 268);
    ctx.fillText('The farmer is already sharpening the carving knife.', CANVAS_W / 2, 300);
  }

  ctx.font = 'bold 30px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText(`SCORE  ${result.score}`, CANVAS_W / 2, 366);
  ctx.font = '22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#fff3d6';
  const dist = Math.min(TOTAL_DISTANCE_M, Math.floor(result.distanceM));
  ctx.fillText(`Distance: ${dist}m / ${TOTAL_DISTANCE_M}m    •    Corn: ${result.corn}`, CANVAS_W / 2, 404);
  if (result.best > 0) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`BEST: ${result.best}`, CANVAS_W / 2, 438);
  }

  const btn = bigButton(ctx, CANVAS_W / 2 - 150, 470, 300, 60, '↻  RUN AGAIN  (R)', hoverRestart);
  return { restart: btn };
}
