import { generateMaze } from './maze.js';
import { keyOf } from './utils.js';

export function createRun(level, profile, seedOverride = null) {
  const requestedSeed = seedOverride || level.seed;
  const maze = generateMaze(level, requestedSeed, Boolean(seedOverride));
  const seed = maze.seed;
  return {
    level,
    maze,
    seed,
    player: { ...maze.start },
    renderPos: { ...maze.start },
    facing: 'east',
    moving: null,
    queuedDirection: null,
    autoPath: [],
    explored: new Set([keyOf(maze.start.x, maze.start.y)]),
    trail: [{ ...maze.start }],
    marks: new Set(),
    coinsLeft: new Set(maze.coins),
    shardsLeft: new Set(maze.shards),
    hasKey: false,
    hearts: 3 + (profile.upgrades.heart || 0),
    maxHearts: 3 + (profile.upgrades.heart || 0),
    steps: 0,
    coins: 0,
    shards: 0,
    catches: 0,
    elapsed: 0,
    started: false,
    finished: false,
    paused: false,
    hintsUsed: 0,
    hintPath: [],
    hintUntil: 0,
    echo: null,
    portalCooldown: 0,
    hurtCooldown: 0,
    slowUntil: 0,
    particles: [],
    message: '',
    par: maze.par,
  };
}

export function revealAround(run, profile) {
  const radius = 1 + (profile.upgrades.lantern || 0);
  const { x, y } = run.player;
  for (let yy = y - radius; yy <= y + radius; yy += 1) {
    for (let xx = x - radius; xx <= x + radius; xx += 1) {
      if (xx < 0 || yy < 0 || xx >= run.maze.cols || yy >= run.maze.rows) continue;
      if (Math.abs(xx - x) + Math.abs(yy - y) <= radius) run.explored.add(keyOf(xx, yy));
    }
  }
}
