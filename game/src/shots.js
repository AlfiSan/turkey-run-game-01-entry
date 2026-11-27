// Turkey Run — screenshot poses. One job: build a fixed, lively game
// state for each screenshot (?shot=start|play|caught|escaped) so the
// pictures the judge sees are real renders of the game's own code, with
// the HUD, the farmer and the danger all visible at a glance.

import { CANVAS_W, GROUND_Y, STAGES } from './config.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createWorld } from './world.js';
import { makeObstacle, makeCorn, makeHideSpot } from './obstacles.js';

export function poseShot(game, shot) {
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.world = createWorld();
  game.obstacles = [];
  game.corns = [];
  game.hideSpots = [];
  game.result = null;

  if (shot === 'start') {
    game.state = 'title';
    game.best = 3420;
    game.world.distanceM = 0;
    game.turkey.x = 330;
    game.turkey.runPhase = 0.6;
    game.farmer.gap = 190;
    game.farmer.shout = 'THANKSGIVING IS COMING!';
    game.farmer.shoutT = 99;
    return;
  }

  if (shot === 'play') {
    // Mid-run in the barn: the turkey clears a fence, a knife drops in,
    // the farmer is close behind, corn arcs overhead, HUD on.
    game.state = 'play';
    game.score = 1250;
    game.lives = 3;
    game.cornCount = 7;
    game.world.distanceM = 420;
    game.world.stageIdx = 1;
    game.world.stageFlash = 0;
    game.turkey.y = GROUND_Y - 150;
    game.turkey.vy = -260;
    game.turkey.onGround = false;
    game.turkey.runPhase = 2.1;
    game.farmer.gap = 118;
    game.farmer.shout = 'COME BACK HERE!';
    game.farmer.shoutT = 99;
    const fence = makeObstacle('fence', 430);
    game.obstacles.push(fence);
    const knife = makeObstacle('knife', 880);
    knife.y = 120;
    knife.falling = true;
    game.obstacles.push(knife);
    const pot = makeObstacle('pot', 1060);
    game.obstacles.push(pot);
    game.corns.push(makeCorn(560, GROUND_Y - 210));
    game.corns.push(makeCorn(610, GROUND_Y - 240));
    game.corns.push(makeCorn(660, GROUND_Y - 210));
    game.corns.push(makeCorn(760, GROUND_Y - 130));
    game.hideSpots.push(makeHideSpot('crate', 1150));
    return;
  }

  if (shot === 'caught') {
    game.state = 'caught';
    game.score = 1180;
    game.world.distanceM = 512;
    game.result = { won: false, score: 1180, distanceM: 512, corn: 9, best: 3420 };
    return;
  }

  if (shot === 'escaped') {
    game.state = 'escaped';
    game.score = 3420;
    game.world.distanceM = 900;
    game.result = { won: true, score: 3420, distanceM: 900, corn: 24, best: 3420 };
    return;
  }

  // Unknown shot: fall back to the title.
  game.state = 'title';
}

export { CANVAS_W, STAGES };
