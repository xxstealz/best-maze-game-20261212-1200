import { findPath } from './pathfinding.js';
import { keyOf } from './utils.js';

export function solveRoute(maze, from, hasKey, shardsRemaining) {
  const legs = [];
  let cursor = from;
  let keyHeld = hasKey;
  if (!keyHeld) {
    const toKey = findPath(maze, cursor, maze.key, { hasKey: false });
    if (!toKey) return null;
    legs.push(toKey);
    cursor = maze.key;
    keyHeld = true;
  }
  const remaining = [...shardsRemaining].map((id) => {
    const [x, y] = id.split(',').map(Number);
    return { x, y };
  });
  while (remaining.length) {
    let best = null;
    for (const shard of remaining) {
      const path = findPath(maze, cursor, shard, { hasKey: keyHeld });
      if (path && (!best || path.length < best.path.length)) best = { shard, path };
    }
    if (!best) return null;
    legs.push(best.path);
    cursor = best.shard;
    remaining.splice(remaining.indexOf(best.shard), 1);
  }
  const toExit = findPath(maze, cursor, maze.exit, { hasKey: keyHeld });
  if (!toExit) return null;
  legs.push(toExit);
  const route = [];
  for (const leg of legs) route.push(...(route.length ? leg.slice(1) : leg));
  return route;
}

export function routeDirections(route) {
  const names = [];
  for (let i = 1; i < route.length; i += 1) {
    const a = route[i - 1];
    const b = route[i];
    names.push(b.x > a.x ? 'east' : b.x < a.x ? 'west' : b.y > a.y ? 'south' : 'north');
  }
  return names;
}

export function exploredAlong(route, count) {
  return new Set(route.slice(0, count).map((cell) => keyOf(cell.x, cell.y)));
}
