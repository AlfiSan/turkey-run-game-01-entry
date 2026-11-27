// Turkey Run — Great Thanksgiving Escape: shared tuning and stage data.
// One job: every number the game balances on, in one place, so the stages,
// the farmer chase and the scoring all read from the same source of truth.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const GROUND_Y = 600; // y of the farmyard floor
export const GRAVITY = 2400; // px / s^2
export const JUMP_VELOCITY = -880; // px / s
export const PLAYER_X = 360; // the turkey stays near here; the world scrolls

// How far the turkey must run to reach the forest gate, in metres.
export const TOTAL_DISTANCE_M = 900;

export const PALETTE = {
  skyTop: '#f7c873',
  skyMid: '#f2a65a',
  skyBottom: '#e07b39',
  hillFar: '#c97e2e',
  hillNear: '#a8641f',
  ground: '#8a5a2b',
  groundTop: '#b07a3e',
  grass: '#7fae4c',
  hay: '#e8c15a',
  hayDark: '#c9a13b',
  barnRed: '#a63d2f',
  barnDark: '#7e2c21',
  ovenGlow: '#ff7a1a',
  ovenBody: '#4a4a52',
  knifeSteel: '#dfe6ee',
  knifeHandle: '#5a2d1a',
  farmerShirt: '#3e6b34',
  farmerHat: '#8a6b3a',
  turkeyBody: '#7a4a21',
  turkeyDark: '#5c3617',
  turkeyTail: '#b4712f',
  wattle: '#d92b2b',
  cream: '#fff3d6',
  ink: '#3a2410',
};

// The three legs of the escape. Each stage changes the scenery, the
// obstacles that can appear and how fast the world scrolls.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    startM: 0,
    endM: 300,
    baseSpeed: 250,
    spawnGap: [420, 760],
    obstacles: ['fence', 'puddle', 'knife'],
    hide: 'hay',
    sky: ['#f7c873', '#f2a65a', '#e07b39'],
    ground: '#8a5a2b',
    blurb: 'Dawn. The farmer is up — and so is your appetite for freedom.',
  },
  {
    id: 'barn',
    name: 'THE BARN',
    startM: 300,
    endM: 600,
    baseSpeed: 300,
    spawnGap: [360, 640],
    obstacles: ['crate', 'pitchfork', 'knife', 'puddle'],
    hide: 'crate',
    sky: ['#e8a34c', '#c97a35', '#9a5424'],
    ground: '#6e4520',
    blurb: 'Dark, dusty, full of things to trip over. And hay to hide in.',
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    startM: 600,
    endM: 900,
    baseSpeed: 350,
    spawnGap: [320, 560],
    obstacles: ['oven', 'knife', 'pot', 'fence'],
    hide: 'cupboard',
    sky: ['#d98a3d', '#b25a28', '#7e3a18'],
    ground: '#54331a',
    blurb: 'It smells like gravy in here. The oven is lit. RUN.',
  },
];

export function stageAt(distanceM) {
  for (const s of STAGES) {
    if (distanceM < s.endM) return s;
  }
  return STAGES[STAGES.length - 1];
}

export function stageIndexAt(distanceM) {
  return STAGES.findIndex((s) => distanceM < s.endM);
}
