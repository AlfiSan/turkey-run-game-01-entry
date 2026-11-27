// Turkey Run — the farmer. One job: the chase. He starts behind the
// turkey and gains ground whenever the turkey dawdles or stumbles; he
// searches (and loses ground) when the turkey hides. Touch him and the
// run is over — dinner is served.

import { CANVAS_W, GROUND_Y, PALETTE } from './config.js';

export function createFarmer() {
  return {
    gap: 190, // px behind the turkey; 0 means caught
    state: 'chase', // chase | search | fallback
    stateT: 0,
    runPhase: 0,
    shout: '', // speech bubble text, '' = none
    shoutT: 0,
  };
}

// dt seconds, playerSpeed px/s, turkeyHidden bool, stumbled bool.
export function updateFarmer(f, dt, playerSpeed, turkeyHidden, stumbled) {
  f.runPhase += dt * (playerSpeed / 22);
  if (f.shoutT > 0) {
    f.shoutT -= dt;
    if (f.shoutT <= 0) f.shout = '';
  }
  f.stateT += dt;

  if (f.state === 'search') {
    // He stops, scratches his head, looks under the hay.
    if (f.stateT > 2.4) {
      f.state = 'fallback';
      f.stateT = 0;
      f.shout = 'Hmph. Must’ve imagined it.';
      f.shoutT = 1.6;
    }
    return;
  }
  if (f.state === 'fallback') {
    f.gap = Math.min(260, f.gap + 70 * dt);
    if (f.stateT > 1.6) {
      f.state = 'chase';
      f.stateT = 0;
    }
    return;
  }

  // Chase: he gains when the turkey is slow, loses when it sprints.
  const gain = (268 - playerSpeed) * 0.55;
  f.gap -= gain * dt;
  if (stumbled) f.gap -= 46;
  if (turkeyHidden) {
    f.state = 'search';
    f.stateT = 0;
    f.shout = 'Where’d that bird go?!';
    f.shoutT = 1.8;
  }
  if (f.gap < 130 && !f.shout) {
    f.shout = 'COME BACK HERE!';
    f.shoutT = 1.2;
  }
  f.gap = Math.max(0, Math.min(420, f.gap));
}

export function farmerCaught(f) {
  return f.gap <= 0;
}

export function drawFarmer(ctx, f, turkeyX, time) {
  const x = turkeyX - f.gap;
  const y = GROUND_Y;
  const bob = Math.sin(f.runPhase) * 2;

  ctx.save();
  ctx.translate(x, y + bob);

  // Pitchfork, held high and menacing.
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-18, -10);
  ctx.lineTo(-30, -96);
  ctx.stroke();
  ctx.strokeStyle = '#c9ccd4';
  ctx.lineWidth = 3;
  for (const dx of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.moveTo(-30 + dx, -96);
    ctx.lineTo(-30 + dx, -112);
    ctx.stroke();
  }

  // Legs, stomping.
  const swing = Math.sin(f.runPhase) * 12;
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(8, -34);
  ctx.lineTo(8 - swing, 0);
  ctx.stroke();

  // Overalls and shirt.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-18, -78, 38, 46);
  ctx.fillStyle = '#4a6b8a';
  ctx.fillRect(-16, -58, 34, 28);
  ctx.fillStyle = '#3e5a74';
  ctx.fillRect(-16, -58, 8, 28);
  ctx.fillRect(10, -58, 8, 28);

  // Arms: one pumping, one gripping the fork.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(16, -70);
  ctx.lineTo(26 + Math.sin(f.runPhase) * 6, -52);
  ctx.stroke();

  // Head: red-faced, moustached, determined.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(2, -90, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-8, -92, 20, 5); // moustache
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(6, -94, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(2, -102, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -106, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Speech bubble.
  if (f.shout) {
    ctx.save();
    ctx.font = 'bold 20px "Trebuchet MS", Verdana, sans-serif';
    const w = ctx.measureText(f.shout).width + 24;
    const bx = Math.max(8, Math.min(CANVAS_W - w - 8, x - w / 2));
    const by = y - 168;
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, w, 34, 10);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 6, by + 34);
    ctx.lineTo(x + 6, by + 34);
    ctx.lineTo(x, by + 46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.shout, bx + w / 2, by + 18);
    ctx.restore();
  }
}
