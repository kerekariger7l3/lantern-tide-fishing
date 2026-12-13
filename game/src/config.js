// Lantern Tide — shared constants for the whole game.
export const VIEW = { w: 1280, h: 480 };
export const WATER_Y = 158;          // surface line of the harbor
export const FLOOR_Y = 452;          // sandy bottom
export const DOCK_X = 238;           // fisher stands here
export const ROD_TIP = { x: 318, y: 92 };
export const LOG_X = 1012;           // right-hand day-log panel
export const DAY_SECONDS = 180;
export const QUOTA_COINS = 120;
export const CAST_MIN_X = 400;
export const CAST_MAX_X = 962;

export const SHOP = [
  { key: '1', id: 'bait', name: 'Better Bait', cost: 30, max: 3,
    blurb: 'Fish bite sooner, rare fish visit' },
  { key: '2', id: 'line', name: 'Strong Line', cost: 35, max: 3,
    blurb: 'Tension rises slower, fewer snaps' },
  { key: '3', id: 'oil', name: 'Lantern Oil', cost: 25, max: 3,
    blurb: 'Glow draws deep, valuable fish up' },
];

export const COLORS = {
  ink: '#10222e',
  paper: '#fff6e3',
  gold: '#ffc94d',
  green: '#3ddc84',
  red: '#ff5a4e',
  panel: 'rgba(8, 32, 46, 0.86)',
  panelEdge: 'rgba(255, 201, 77, 0.85)',
};
