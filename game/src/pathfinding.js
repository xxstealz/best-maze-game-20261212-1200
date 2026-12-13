import { DIRECTION_LIST } from './config.js';
import { keyOf, sameCell } from './utils.js';

export function edgeKey(a, b) {
  const left = keyOf(a.x, a.y);
  const right = keyOf(b.x, b.y);
  return left < right ? `${left}|${right}` : `${right}|${left}`;
}

export function inside(maze, x, y) {
  return x >= 0 && y >= 0 && x < maze.cols && y < maze.rows;
}

export function neighbours(maze, cell, options = {}) {
  const result = [];
  const walls = maze.walls[cell.y * maze.cols + cell.x];
  for (const dir of DIRECTION_LIST) {
    if (walls & dir.bit) continue;
    const next = { x: cell.x + dir.dx, y: cell.y + dir.dy };
    if (!inside(maze, next.x, next.y)) continue;
    if (maze.door && edgeKey(cell, next) === maze.door.edge && !options.hasKey && !options.ignoreDoor) continue;
    if (options.blocked?.has(keyOf(next.x, next.y))) continue;
    result.push({ cell: next, direction: dir.name });
  }
  return result;
}

export function findPath(maze, start, goal, options = {}) {
  if (sameCell(start, goal)) return [{ ...start }];
  const queue = [{ ...start }];
  const cameFrom = new Map([[keyOf(start.x, start.y), null]]);
  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head];
    for (const { cell } of neighbours(maze, current, options)) {
      const id = keyOf(cell.x, cell.y);
      if (cameFrom.has(id)) continue;
      cameFrom.set(id, current);
      if (sameCell(cell, goal)) {
        const path = [cell];
        let cursor = current;
        while (cursor) {
          path.push(cursor);
          cursor = cameFrom.get(keyOf(cursor.x, cursor.y));
        }
        return path.reverse();
      }
      queue.push(cell);
    }
  }
  return null;
}

export function distanceMap(maze, start, options = {}) {
  const distances = new Map([[keyOf(start.x, start.y), 0]]);
  const queue = [{ ...start }];
  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head];
    const distance = distances.get(keyOf(current.x, current.y));
    for (const { cell } of neighbours(maze, current, options)) {
      const id = keyOf(cell.x, cell.y);
      if (distances.has(id)) continue;
      distances.set(id, distance + 1);
      queue.push(cell);
    }
  }
  return distances;
}

export function directionBetween(a, b) {
  if (b.x > a.x) return 'east';
  if (b.x < a.x) return 'west';
  if (b.y > a.y) return 'south';
  return 'north';
}
