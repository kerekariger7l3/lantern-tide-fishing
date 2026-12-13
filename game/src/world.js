// World state and rules: cast, wait, bite, hook, reel, shop, day timer.
import { DAY_SECONDS, QUOTA_COINS, CAST_MIN_X, CAST_MAX_X, ROD_TIP, WATER_Y, SHOP } from './config.js';
import { rand, randRange, clamp } from './random.js';
import { makeFish, updateFish, fishValue } from './fish.js';
import { input, holdingAction, tappedAction } from './input.js';
import { sfx, toggleMute } from './audio.js';

export const W = {
  phase: 'start', // start | aim | charge | flying | wait | bite | reel | caught | end
  paused: false,
  shopOpen: false,
  time: 0,
  dayLeft: DAY_SECONDS,
  coins: 0,
  catches: [], // {name, kg, value, color}
  upgrades: { bait: 0, line: 0, oil: 0 },
  fishes: [],
  angle: 34,          // cast angle, degrees
  power: 0,           // 0..100 while charging
  powerDir: 1,
  bobber: null,       // {x, y, vx, vy}
  targetX: 700,
  waitT: 0,
  biteT: 0,
  biteWindow: 0,
  curiousFish: null,
  hooked: null,       // fish on the line
  tension: 0,         // 0..100, green zone 35..75
  progress: 0,        // 0..100 reeled in
  overT: 0,           // time spent over-tensioned
  slackT: 0,          // time spent slack
  pullPhase: 0,
  reelTickT: 0,
  banner: '',
  bannerT: 0,
  lastCatch: null,
  splashes: [],       // {x, y, t, big}
  message: '',
};

export function resetDay() {
  W.phase = 'aim';
  W.paused = false;
  W.shopOpen = false;
  W.dayLeft = DAY_SECONDS;
  W.coins = 0;
  W.catches = [];
  W.upgrades = { bait: 0, line: 0, oil: 0 };
  W.fishes = [];
  for (let i = 0; i < 9; i++) W.fishes.push(makeFish(0, 0, true));
  W.angle = 34;
  W.power = 0;
  W.bobber = null;
  W.hooked = null;
  W.curiousFish = null;
  W.banner = 'Dawn at Lantern Harbor — earn ' + QUOTA_COINS + ' coins before dusk!';
  W.bannerT = 3.2;
  W.lastCatch = null;
  W.splashes = [];
}

export function quotaMet() {
  return W.coins >= QUOTA_COINS;
}

function say(text, seconds) {
  W.banner = text;
  W.bannerT = seconds || 2.4;
}

function addSplash(x, y, big) {
  W.splashes.push({ x, y, t: 0, big: !!big });
  if (W.splashes.length > 24) W.splashes.shift();
}

function ensureFishPopulation() {
  while (W.fishes.length < 9) {
    W.fishes.push(makeFish(W.upgrades.bait, W.upgrades.oil, false));
  }
  W.fishes = W.fishes.filter((f) => f.x > 300 && f.x < 1020);
}

function startCast() {
  const power01 = W.power / 100;
  W.targetX = CAST_MIN_X + power01 * (CAST_MAX_X - CAST_MIN_X);
  const rad = (W.angle * Math.PI) / 180;
  const flight = 0.55 + power01 * 0.55;
  W.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y,
    vx: (W.targetX - ROD_TIP.x) / flight,
    vy: -Math.sin(rad) * 260 - power01 * 130,
    flight,
  };
  W.phase = 'flying';
  sfx.cast();
}

function landBobber() {
  W.bobber.y = WATER_Y + 2;
  W.phase = 'wait';
  const bait = W.upgrades.bait;
  W.waitT = randRange(1.4, 3.6) * (1 - bait * 0.16);
  // The fish nearest the bobber's depth gets curious and swims over.
  let best = null;
  let bestScore = 1e9;
  for (const f of W.fishes) {
    if (f.state !== 'swim') continue;
    const score = Math.abs(f.x - W.bobber.x) + Math.abs(f.y - (WATER_Y + 60)) * 0.6
      - f.sp.depth * W.upgrades.oil * 60;
    if (score < bestScore) { bestScore = score; best = f; }
  }
  W.curiousFish = best;
  if (best) best.state = 'curious';
  addSplash(W.bobber.x, WATER_Y, false);
  sfx.splash();
}

function beginBite() {
  W.phase = 'bite';
  W.biteWindow = 0.95;
  if (W.bobber) W.bobber.y = WATER_Y + 12;
  addSplash(W.bobber ? W.bobber.x : 700, WATER_Y, true);
  sfx.bite();
}

function hookFish() {
  const f = W.curiousFish;
  if (!f) { W.phase = 'aim'; W.bobber = null; return; }
  f.state = 'hooked';
  W.hooked = f;
  W.curiousFish = null;
  W.phase = 'reel';
  W.tension = 48;
  W.progress = 8;
  W.overT = 0;
  W.slackT = 0;
  W.pullPhase = randRange(0, Math.PI * 2);
  say('HOOKED! ' + f.sp.name + ' — hold to reel, keep tension in the GREEN!', 2.6);
  sfx.hook();
}

function loseFish(reason) {
  const f = W.hooked;
  if (f) {
    f.state = 'flee';
    f.fleeT = 1.4;
    f.dir = f.x > 620 ? 1 : -1;
    addSplash(f.x, WATER_Y, true);
  }
  W.hooked = null;
  W.bobber = null;
  W.phase = 'aim';
  if (reason === 'snap') { say('The line SNAPPED! Ease off when tension hits red.', 2.6); sfx.snap(); }
  else { say('It slipped away… keep some tension on the line.', 2.6); sfx.escape(); }
}

function landFish() {
  const f = W.hooked;
  const value = fishValue(f);
  const entry = { name: f.sp.name, kg: f.kg, value, color: f.sp.body };
  W.catches.push(entry);
  W.coins += value;
  W.lastCatch = entry;
  W.fishes = W.fishes.filter((x) => x !== f);
  W.hooked = null;
  W.bobber = null;
  W.phase = 'caught';
  W.bannerT = 1.9;
  W.banner = 'Caught ' + entry.name + ' · ' + entry.kg.toFixed(1) + ' kg · +' + value + ' coins!';
  addSplash(300, WATER_Y, true);
  sfx.coin();
  ensureFishPopulation();
}

function endDay() {
  W.phase = 'end';
  W.shopOpen = false;
  if (quotaMet()) sfx.fanfare();
}

export function buyItem(item) {
  const level = W.upgrades[item.id];
  if (level >= item.max) { say(item.name + ' is already maxed out.', 1.8); sfx.deny(); return; }
  if (W.coins < item.cost) { say('Not enough coins for ' + item.name + ' (' + item.cost + ').', 1.8); sfx.deny(); return; }
  W.coins -= item.cost;
  W.upgrades[item.id] = level + 1;
  say('Bought ' + item.name + ' Lv ' + (level + 1) + '!', 2.0);
  sfx.buy();
}

function handleGlobalKeys() {
  if (input.pressed.has('m')) say(toggleMute() ? 'Sound off (M)' : 'Sound on (M)', 1.2);
  if (input.pressed.has('p') && W.phase !== 'start' && W.phase !== 'end') {
    W.paused = !W.paused;
  }
  if (input.pressed.has('r') && W.phase !== 'start') resetDay();
  if (input.pressed.has('b') && (W.phase === 'aim' || W.phase === 'caught')) {
    W.shopOpen = !W.shopOpen;
  }
  if (W.shopOpen) {
    for (const item of SHOP) {
      if (input.pressed.has(item.key)) buyItem(item);
    }
  }
}

export function update(dt) {
  handleGlobalKeys();
  if (W.paused) return;
  W.time += dt;
  if (W.bannerT > 0) W.bannerT -= dt;
  for (const s of W.splashes) s.t += dt;
  W.splashes = W.splashes.filter((s) => s.t < 0.9);

  const lure = (W.phase === 'wait' || W.phase === 'bite') && W.bobber ? W.bobber : null;
  for (const f of W.fishes) updateFish(f, dt, W.time, lure);
  ensureFishPopulation();

  if (W.phase === 'start') {
    if (tappedAction() || input.pressed.has('enter')) resetDay();
    return;
  }
  if (W.phase === 'end') {
    if (input.pressed.has('r') || tappedAction()) resetDay();
    return;
  }

  W.dayLeft -= dt;
  if (W.dayLeft <= 0) { W.dayLeft = 0; endDay(); return; }
  if (W.shopOpen) return;

  if (W.phase === 'aim') {
    if (input.keys.has('arrowup') || input.keys.has('w')) W.angle = clamp(W.angle + 55 * dt, 8, 62);
    if (input.keys.has('arrowdown') || input.keys.has('s')) W.angle = clamp(W.angle - 55 * dt, 8, 62);
    if (holdingAction()) {
      W.phase = 'charge';
      W.power = 0;
      W.powerDir = 1;
    }
  } else if (W.phase === 'charge') {
    if (input.keys.has('arrowup') || input.keys.has('w')) W.angle = clamp(W.angle + 55 * dt, 8, 62);
    if (input.keys.has('arrowdown') || input.keys.has('s')) W.angle = clamp(W.angle - 55 * dt, 8, 62);
    W.power += W.powerDir * 95 * dt;
    if (W.power >= 100) { W.power = 100; W.powerDir = -1; }
    if (W.power <= 0) { W.power = 0; W.powerDir = 1; }
    if (!holdingAction()) startCast();
  } else if (W.phase === 'flying') {
    const b = W.bobber;
    b.vy += 620 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y >= WATER_Y && b.vy > 0) landBobber();
  } else if (W.phase === 'wait') {
    W.bobber.y = WATER_Y + 2 + Math.sin(W.time * 3.2) * 2.5;
    W.waitT -= dt;
    if (W.waitT <= 0) beginBite();
    if (tappedAction()) { // reel in early, no bite yet
      if (W.curiousFish) { W.curiousFish.state = 'swim'; W.curiousFish = null; }
      W.bobber = null;
      W.phase = 'aim';
    }
  } else if (W.phase === 'bite') {
    W.bobber.y = WATER_Y + 12 + Math.sin(W.time * 22) * 3;
    W.biteWindow -= dt;
    if (tappedAction()) hookFish();
    else if (W.biteWindow <= 0) {
      if (W.curiousFish) {
        W.curiousFish.state = 'flee';
        W.curiousFish.fleeT = 1.2;
        W.curiousFish = null;
      }
      W.bobber = null;
      W.phase = 'aim';
      say('Too slow — it took the bait and left!', 2.0);
      sfx.escape();
    }
  } else if (W.phase === 'reel') {
    updateReel(dt);
  } else if (W.phase === 'caught') {
    if (W.bannerT <= 0) W.phase = 'aim';
  }
}

function updateReel(dt) {
  const f = W.hooked;
  if (!f) { W.phase = 'aim'; return; }
  W.pullPhase += dt * 2.1;
  // The fish surges in bursts; between surges it tires.
  const surge = Math.max(0, Math.sin(W.pullPhase)) ** 2;
  const pull = f.sp.pull * (0.55 + surge * 1.15);
  const lineHelp = 1 - W.upgrades.line * 0.16;
  if (holdingAction()) {
    W.tension += (26 * pull - 13) * lineHelp * dt * 2.2;
    const inGreen = W.tension >= 35 && W.tension <= 75;
    W.progress += (inGreen ? 13.5 : 7.5) * dt;
    W.reelTickT -= dt;
    if (W.reelTickT <= 0) { W.reelTickT = 0.09; sfx.reelTick(); }
    if (W.tension > 82 && rand() < dt * 3) sfx.strain();
  } else {
    W.tension -= 34 * dt;
    W.progress -= 2.6 * dt * pull;
  }
  W.tension = clamp(W.tension, 0, 100);
  W.progress = clamp(W.progress, 0, 100);

  // Fish position: dragged from its depth toward the dock as progress grows.
  const startX = clamp(W.targetX, CAST_MIN_X, CAST_MAX_X);
  f.x = startX + (322 - startX) * (W.progress / 100)
    + Math.sin(W.time * 7 + f.phase) * 7;
  f.y = (WATER_Y + 46 + f.sp.depth * 190) * (1 - W.progress / 130)
    + Math.sin(W.time * 9 + f.phase) * 6;
  f.dir = -1;
  if (rand() < dt * 2.4) addSplash(f.x, WATER_Y, false);

  if (W.tension >= 99) W.overT += dt; else W.overT = Math.max(0, W.overT - dt * 2);
  if (W.tension <= 3) W.slackT += dt; else W.slackT = Math.max(0, W.slackT - dt * 2);
  if (W.overT > 0.55) { loseFish('snap'); return; }
  if (W.slackT > 2.4) { loseFish('slack'); return; }
  if (W.progress >= 100) landFish();
}
