// Screenshot poses: real game states arranged for the three cover shots.
// Loaded only when the page URL carries ?shot=start|play|end.
import { W } from './world.js';
import { makeFish, speciesById } from './fish.js';
import { seedRng } from './random.js';
import { WATER_Y } from './config.js';

function stockHarbor() {
  W.fishes = [];
  const spots = [
    ['koi', 520, 236, 1], ['carp', 760, 300, -1], ['minnow', 640, 206, 1],
    ['puffer', 880, 330, -1], ['eel', 560, 392, 1], ['lantern', 830, 416, -1],
    ['minnow', 430, 222, -1], ['carp', 950, 262, 1],
  ];
  for (const [id, x, y, dir] of spots) {
    const f = makeFish(2, 2, true);
    f.sp = speciesById(id);
    f.x = x; f.y = y; f.homeY = y; f.dir = dir;
    f.phase = x * 0.01;
    W.fishes.push(f);
  }
}

function logEntries(list) {
  W.catches = list.map(([id, kg, value]) => {
    const sp = speciesById(id);
    return { name: sp.name, kg, value, color: sp.body };
  });
  W.coins = W.catches.reduce((sum, c) => sum + c.value, 0);
}

export function poseShot(kind, seed) {
  seedRng(seed || 1);
  W.time = 6.4;
  W.paused = false;
  W.shopOpen = false;
  W.banner = '';
  W.bannerT = 0;
  W.splashes = [];
  W.upgrades = { bait: 1, line: 1, oil: 1 };
  stockHarbor();

  if (kind === 'start') {
    W.phase = 'start';
    W.dayLeft = 180;
    W.catches = [];
    W.coins = 0;
    W.hooked = null;
    // A cast already out past the title panel, an Ember Koi rising to it.
    W.bobber = { x: 962, y: WATER_Y + 3, vx: 0, vy: 0 };
    const koi = W.fishes[0];
    koi.x = 924; koi.y = WATER_Y + 48; koi.dir = 1;
    W.splashes.push({ x: 962, y: WATER_Y, t: 0.25, big: false });
  } else if (kind === 'play') {
    W.phase = 'reel';
    W.dayLeft = 97;
    logEntries([
      ['minnow', 0.3, 7], ['carp', 1.9, 16], ['koi', 2.4, 26], ['puffer', 1.2, 31],
    ]);
    W.coins = 80;
    const koi = W.fishes[0];
    koi.state = 'hooked';
    koi.kg = 2.8;
    koi.x = 648; koi.y = 268; koi.dir = -1;
    W.hooked = koi;
    W.bobber = null;
    W.targetX = 880;
    W.tension = 57;
    W.progress = 62;
    W.banner = 'HOOKED! Ember Koi — hold to reel, keep tension in the GREEN!';
    W.bannerT = 9;
    W.splashes.push({ x: 648, y: WATER_Y, t: 0.3, big: true });
    W.splashes.push({ x: 590, y: WATER_Y, t: 0.55, big: false });
  } else if (kind === 'end') {
    W.phase = 'end';
    W.dayLeft = 0;
    logEntries([
      ['minnow', 0.3, 7], ['carp', 1.9, 16], ['koi', 2.4, 26], ['puffer', 1.2, 31],
      ['eel', 2.6, 41], ['carp', 2.1, 17], ['lantern', 3.4, 61],
    ]);
    W.hooked = null;
    W.bobber = { x: 700, y: WATER_Y + 3, vx: 0, vy: 0 };
  }
}
