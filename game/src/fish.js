// Fish species of Lantern Harbor and their swimming behaviour.
// Every species is drawn in code in render.js from these traits.
import { rand, randRange, clamp } from './random.js';
import { WATER_Y, FLOOR_Y } from './config.js';

// depth: 0 = just under the surface, 1 = near the sand.
// pull: how hard it fights on the line. rarity: spawn weight (lower = rarer).
export const SPECIES = [
  { id: 'minnow', name: 'Glass Minnow', coins: 6, depth: 0.16, size: 0.55,
    body: '#bfe8f2', belly: '#eefcff', fin: '#7fc7dd', pattern: 'stripe',
    pull: 0.55, rarity: 30, kg: [0.1, 0.4] },
  { id: 'carp', name: 'Brass Carp', coins: 12, depth: 0.42, size: 0.95,
    body: '#d9a441', belly: '#f4d488', fin: '#a8742a', pattern: 'scales',
    pull: 0.9, rarity: 26, kg: [0.8, 2.4] },
  { id: 'koi', name: 'Ember Koi', coins: 20, depth: 0.34, size: 1.05,
    body: '#f06423', belly: '#ffd9b0', fin: '#c23d12', pattern: 'spots',
    pull: 1.1, rarity: 18, kg: [1.0, 3.2] },
  { id: 'puffer', name: 'Star Puffer', coins: 28, depth: 0.55, size: 0.85,
    body: '#f2d24b', belly: '#fdf3c0', fin: '#d9a92e', pattern: 'stars',
    pull: 1.25, rarity: 12, kg: [0.6, 1.8] },
  { id: 'eel', name: 'Moon Eel', coins: 36, depth: 0.78, size: 1.25,
    body: '#cfd8ec', belly: '#f4f7ff', fin: '#93a5c9', pattern: 'bands',
    pull: 1.45, rarity: 9, kg: [1.4, 4.0] },
  { id: 'lantern', name: 'Deep Lanternfish', coins: 55, depth: 0.88, size: 1.0,
    body: '#14586b', belly: '#2b8aa5', fin: '#0b3a4a', pattern: 'glow',
    pull: 1.7, rarity: 5, kg: [1.8, 5.0] },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// Pick a species; better bait and lantern oil shift weight toward the deep,
// valuable end of the table.
export function rollSpecies(baitLevel, oilLevel) {
  let total = 0;
  const weights = SPECIES.map((s, i) => {
    let w = s.rarity;
    if (i >= 3) w += baitLevel * 4 + oilLevel * 5;
    if (i >= 4) w += oilLevel * 6;
    total += w;
    return w;
  });
  let roll = rand() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

let nextFishId = 1;

export function makeFish(baitLevel, oilLevel, anywhere) {
  const sp = rollSpecies(baitLevel, oilLevel);
  const depthY = WATER_Y + 34 + sp.depth * (FLOOR_Y - WATER_Y - 70);
  const dir = rand() < 0.5 ? -1 : 1;
  return {
    id: nextFishId++,
    sp,
    x: anywhere ? randRange(360, 970) : (dir > 0 ? 330 : 985),
    y: depthY + randRange(-16, 16),
    homeY: depthY,
    dir,
    speed: randRange(16, 34) * (1.25 - sp.size * 0.3),
    phase: randRange(0, Math.PI * 2),
    kg: randRange(sp.kg[0], sp.kg[1]),
    state: 'swim', // swim | curious | hooked | flee
    fleeT: 0,
  };
}

export function fishValue(fish) {
  const sizeBonus = Math.round((fish.kg - fish.sp.kg[0]) * 4);
  return fish.sp.coins + Math.max(0, sizeBonus);
}

// Free-swimming update. `lure` is the bobber position or null.
export function updateFish(fish, dt, t, lure) {
  fish.phase += dt * (4 + fish.speed * 0.08);
  if (fish.state === 'hooked') return;
  if (fish.state === 'flee') {
    fish.fleeT -= dt;
    fish.x += fish.dir * 190 * dt;
    fish.y += Math.sin(t * 9 + fish.phase) * 26 * dt;
    if (fish.fleeT <= 0) fish.state = 'swim';
  } else if (fish.state === 'curious' && lure) {
    const dx = lure.x - fish.x;
    const dy = lure.y + 14 - fish.y;
    const d = Math.hypot(dx, dy) || 1;
    const sp = Math.min(95, 30 + d * 0.7);
    fish.x += (dx / d) * sp * dt;
    fish.y += (dy / d) * sp * dt;
    fish.dir = dx >= 0 ? 1 : -1;
  } else {
    fish.x += fish.dir * fish.speed * dt;
    fish.y += Math.sin(t * 1.6 + fish.phase) * 7 * dt;
    fish.y += (fish.homeY - fish.y) * 0.25 * dt;
    if (fish.x < 330) { fish.x = 330; fish.dir = 1; }
    if (fish.x > 990) { fish.x = 990; fish.dir = -1; }
  }
  fish.y = clamp(fish.y, WATER_Y + 22, FLOOR_Y - 18);
}
