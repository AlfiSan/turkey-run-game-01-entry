// Turkey Run — the game loop. One job: the state machine (title, play,
// caught, escaped), the rules that connect the turkey, the farmer, the
// obstacles and the world, and the frame that draws them all.

import {
  CANVAS_W, CANVAS_H, GROUND_Y, TOTAL_DISTANCE_M,
  stageAt, stageIndexAt, STAGES, PALETTE,
} from './config.js';
import { createInput } from './input.js';
import { sfx, unlockAudio, toggleMute, startMusic, stopMusic } from './audio.js';
import { createTurkey, updateTurkey, turkeyHitbox, drawTurkey } from './turkey.js';
import { createFarmer, updateFarmer, farmerCaught, drawFarmer } from './farmer.js';
import {
  makeObstacle, makeCorn, makeHideSpot, updateObstacle,
  obstacleHitbox, drawObstacle, drawCorn, drawHideSpot,
} from './obstacles.js';
import { createWorld, drawWorld, drawForestBackdrop } from './world.js';
import { drawHud, drawControlsHint } from './hud.js';
import { drawTitle, drawEnd } from './screens.js';
import { poseShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);

const game = {
  state: 'title', // title | play | caught | escaped
  turkey: createTurkey(),
  farmer: createFarmer(),
  world: createWorld(),
  obstacles: [],
  corns: [],
  hideSpots: [],
  score: 0,
  lives: 3,
  cornCount: 0,
  speed: 0,
  spawnIn: 500, // px of scroll until the next spawn
  hideIn: 1500,
  slipT: 0,
  shakeT: 0,
  time: 0,
  best: 0,
  result: null,
  buttons: {},
};

try {
  game.best = Number(localStorage.getItem('turkey-run-best') || 0);
} catch (e) {
  game.best = 0;
}

function saveBest() {
  try {
    localStorage.setItem('turkey-run-best', String(game.best));
  } catch (e) {
    /* storage unavailable: best score just lives for the session */
  }
}

function resetRun() {
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.world = createWorld();
  game.obstacles = [];
  game.corns = [];
  game.hideSpots = [];
  game.score = 0;
  game.lives = 3;
  game.cornCount = 0;
  game.spawnIn = 500;
  game.hideIn = 1400;
  game.slipT = 0;
  game.shakeT = 0;
  game.result = null;
  game.state = 'play';
  game.world.stageFlash = 2.2;
  game.world.stageFlashName = STAGES[0].name;
  unlockAudio();
  startMusic();
  sfx.gobble();
}

function endRun(won) {
  game.state = won ? 'escaped' : 'caught';
  stopMusic();
  if (won) sfx.escaped();
  else sfx.caught();
  const score = game.score + (won ? 500 : 0);
  game.score = score;
  if (score > game.best) {
    game.best = score;
    saveBest();
  }
  game.result = {
    won,
    score,
    distanceM: game.world.distanceM,
    corn: game.cornCount,
    best: game.best,
  };
}

function currentSpeed(dt) {
  const stage = stageAt(game.world.distanceM);
  let s = stage.baseSpeed;
  if (input.held('Right') || input.held('D')) s += 70;
  if (input.held('Left') || input.held('A')) s -= 80;
  if (game.slipT > 0) s -= 90;
  return Math.max(140, Math.min(430, s));
}

function spawnPattern() {
  const stage = stageAt(game.world.distanceM);
  const kinds = stage.obstacles;
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  const x = CANVAS_W + 120;
  if (kind === 'knife') {
    const o = makeObstacle('knife', CANVAS_W * (0.55 + Math.random() * 0.4));
    game.obstacles.push(o);
  } else {
    game.obstacles.push(makeObstacle(kind, x));
  }
  // Corn often trails an obstacle: risk a jump, get a reward.
  if (Math.random() < 0.65) {
    const cy = kind === 'fence' || kind === 'oven' ? GROUND_Y - 190 : GROUND_Y - 130;
    for (let i = 0; i < 3; i++) {
      game.corns.push(makeCorn(x + 40 + i * 46, cy - Math.abs(i - 1) * 26));
    }
  }
  const gap = stage.spawnGap;
  game.spawnIn = gap[0] + Math.random() * (gap[1] - gap[0]);
}

function spawnHideSpot() {
  const stage = stageAt(game.world.distanceM);
  game.hideSpots.push(makeHideSpot(stage.hide, CANVAS_W + 140));
  game.hideIn = 1500 + Math.random() * 900;
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function updatePlay(dt) {
  const t = game.turkey;
  const f = game.farmer;
  const w = game.world;

  game.speed = currentSpeed(dt);
  const speed = game.speed;
  if (game.slipT > 0) game.slipT -= dt;

  // World scrolls; distance grows; score ticks with every metre.
  w.scrollX += speed * dt;
  const metres = (speed * dt) / 50;
  w.distanceM += metres;
  game.score += Math.floor(metres * 2);

  // Stage changes get a banner and a jingle.
  const idx = stageIndexAt(w.distanceM);
  if (idx !== w.stageIdx && idx >= 0) {
    w.stageIdx = idx;
    w.stageFlash = 2.2;
    w.stageFlashName = STAGES[idx].name;
    sfx.stage();
  }
  if (w.stageFlash > 0) w.stageFlash -= dt;

  // Turkey.
  const ev = updateTurkey(t, input, dt, speed);
  if (ev === 'jump') sfx.jump();
  if (ev === 'land') sfx.land();

  // Hiding: duck inside a fresh hide spot and the farmer loses you.
  t.hiding = false;
  const tb = turkeyHitbox(t);
  for (const h of game.hideSpots) {
    const hb = { x: h.x - h.w / 2, y: GROUND_Y - 90, w: h.w, h: 90 };
    if (!h.used && t.ducking && rectsOverlap(tb, hb)) {
      t.hiding = true;
      h.used = true;
      sfx.hide();
      break;
    }
  }

  // Spawning.
  game.spawnIn -= speed * dt;
  if (game.spawnIn <= 0) spawnPattern();
  game.hideIn -= speed * dt;
  if (game.hideIn <= 0) spawnHideSpot();

  // Obstacles move, fall, and get passed or hit.
  let stumbled = false;
  for (const o of game.obstacles) {
    updateObstacle(o, dt, speed);
    if (!o.passed && o.x + o.w / 2 < t.x - 30) {
      o.passed = true;
      game.score += 25;
    }
    if (!o.hit && t.invuln <= 0 && !t.hiding && rectsOverlap(tb, obstacleHitbox(o))) {
      o.hit = true;
      if (o.kind === 'puddle') {
        game.slipT = 0.7;
        sfx.land();
      } else {
        stumbled = true;
        game.shakeT = 0.35;
        if (o.deadly) {
          game.lives -= 1;
          t.invuln = 1.6;
          sfx.hurt();
        } else {
          sfx.hurt();
        }
      }
    }
  }
  game.obstacles = game.obstacles.filter((o) => o.x > -220 && !(o.kind === 'knife' && !o.falling && o.x < -60));

  // Corn.
  for (const c of game.corns) {
    c.x -= speed * dt;
    if (!c.taken && rectsOverlap(tb, { x: c.x - 14, y: c.y - 18, w: 28, h: 36 })) {
      c.taken = true;
      game.cornCount += 1;
      game.score += 50;
      sfx.corn();
    }
  }
  game.corns = game.corns.filter((c) => !c.taken && c.x > -40);

  // Hide spots scroll by.
  for (const h of game.hideSpots) h.x -= speed * dt;
  game.hideSpots = game.hideSpots.filter((h) => h.x > -160);

  // Farmer.
  updateFarmer(f, dt, speed, t.hiding, stumbled);
  if (f.state === 'search' && !f.shout) sfx.spotted();

  if (game.shakeT > 0) game.shakeT -= dt;

  // Endings.
  if (game.lives <= 0 || farmerCaught(f)) {
    endRun(false);
    return;
  }
  if (w.distanceM >= TOTAL_DISTANCE_M) {
    endRun(true);
  }
}

function pointIn(rect, p) {
  return p && p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h;
}

function render() {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.save();
  if (game.shakeT > 0) {
    ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8);
  }

  const st = game.state;
  if (st === 'title') {
    drawWorld(ctx, game.world, []);
    drawTurkey(ctx, game.turkey, game.time);
    drawFarmer(ctx, game.farmer, game.turkey.x, game.time);
    const p = input.pointer();
    game.buttons = drawTitle(ctx, game.best, pointIn(game.buttons.play || {}, p));
  } else if (st === 'play') {
    drawWorld(ctx, game.world, game.hideSpots);
    for (const c of game.corns) drawCorn(ctx, c, game.time);
    for (const o of game.obstacles) drawObstacle(ctx, o);
    drawTurkey(ctx, game.turkey, game.time);
    drawFarmer(ctx, game.farmer, game.turkey.x, game.time);
    if (game.turkey.hiding) {
      ctx.save();
      ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.fillText('SHHH…', game.turkey.x, game.turkey.y - 110);
      ctx.restore();
    }
    drawHud(ctx, {
      score: game.score,
      distanceM: game.world.distanceM,
      lives: game.lives,
      stageName: stageAt(game.world.distanceM).name,
      farmerGap: game.farmer.gap,
      time: game.time,
    });
    drawControlsHint(ctx);
  } else {
    // Caught or escaped: the farmyard behind the panel — or the forest,
    // when the turkey actually made it out.
    if (game.result && game.result.won) drawForestBackdrop(ctx);
    else drawWorld(ctx, game.world, []);
    const p = input.pointer();
    game.buttons = drawEnd(ctx, game.result, pointIn(game.buttons.restart || {}, p));
  }
  ctx.restore();
}

function frame(now) {
  const dt = Math.min(0.033, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;
  game.time += dt;

  if (input.wasPressed('KeyM')) {
    const m = toggleMute();
    void m;
  }

  if (game.state === 'title') {
    const p = input.pointer();
    const clicked = input.wasClicked() || input.wasPressed('Enter') || input.wasPressed('Space');
    if (clicked && (!game.buttons.play || pointIn(game.buttons.play, p) || input.wasPressed('Enter') || input.wasPressed('Space'))) {
      resetRun();
    }
    // Idle farmyard drift behind the title.
    game.world.scrollX += 24 * dt;
    game.turkey.runPhase += dt * 6;
    game.farmer.runPhase += dt * 6;
  } else if (game.state === 'play') {
    updatePlay(dt);
  } else {
    const p = input.pointer();
    const clicked = input.wasClicked() || input.wasPressed('KeyR') || input.wasPressed('Enter') || input.wasPressed('Space');
    if (clicked && (!game.buttons.restart || pointIn(game.buttons.restart, p) || input.wasPressed('KeyR') || input.wasPressed('Enter'))) {
      resetRun();
    }
  }

  render();
  input.endFrame();
  requestAnimationFrame(frame);
}

// Screenshot mode: pose one frozen frame (?shot=start|play|caught|escaped)
// and render it once, so the screenshots are real renders of this code.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  game.time = 1.6;
  poseShot(game, shot);
  render();
} else {
  requestAnimationFrame(frame);
}
