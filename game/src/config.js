export const GAME_TITLE = 'Lumen Atlas';
export const SAVE_KEY = 'lumen-atlas-profile-v1';
export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 640;

export const DIRECTIONS = {
  north: { name: 'north', dx: 0, dy: -1, bit: 1, opposite: 'south' },
  east: { name: 'east', dx: 1, dy: 0, bit: 2, opposite: 'west' },
  south: { name: 'south', dx: 0, dy: 1, bit: 4, opposite: 'north' },
  west: { name: 'west', dx: -1, dy: 0, bit: 8, opposite: 'east' },
};
export const DIRECTION_LIST = Object.values(DIRECTIONS);

export const KEY_DIRECTIONS = {
  ArrowUp: 'north', KeyW: 'north',
  ArrowRight: 'east', KeyD: 'east',
  ArrowDown: 'south', KeyS: 'south',
  ArrowLeft: 'west', KeyA: 'west',
};

export const SCORE = {
  coin: 25,
  shard: 180,
  key: 120,
  portal: 15,
  finish: 1000,
  heartBonus: 160,
  parBonusPerStep: 8,
};
