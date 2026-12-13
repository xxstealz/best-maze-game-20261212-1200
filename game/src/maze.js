import { DIRECTION_LIST, DIRECTIONS } from './config.js';
import { createRng } from './rng.js';
import { distanceMap, edgeKey, findPath, inside, neighbours } from './pathfinding.js';
import { keyOf, manhattan, sameCell } from './utils.js';

function carve(walls, cols, a, b, directionName) {
  const dir = DIRECTIONS[directionName];
  walls[a.y * cols + a.x] &= ~dir.bit;
  walls[b.y * cols + b.x] &= ~DIRECTIONS[dir.opposite].bit;
}

function generateWalls(level, rng) {
  const { cols, rows } = level;
  const walls = new Uint8Array(cols * rows).fill(15);
  const visited = new Uint8Array(cols * rows);
  const stack = [{ x: 0, y: rows - 1 }];
  visited[stack[0].y * cols] = 1;
  while (stack.length) {
    const current = stack[stack.length - 1];
    const options = DIRECTION_LIST
      .map((dir) => ({ dir, next: { x: current.x + dir.dx, y: current.y + dir.dy } }))
      .filter(({ next }) => inside(level, next.x, next.y) && !visited[next.y * cols + next.x]);
    if (!options.length) { stack.pop(); continue; }
    const choice = rng.pick(options);
    carve(walls, cols, current, choice.next, choice.dir.name);
    visited[choice.next.y * cols + choice.next.x] = 1;
    stack.push(choice.next);
  }
  return walls;
}

function braidMaze(maze, level, rng, startRegion) {
  // Loops may shortcut either side of the locked door, never bypass it.
  for (let y = 0; y < level.rows; y += 1) {
    for (let x = 0; x < level.cols; x += 1) {
      for (const dir of [DIRECTIONS.east, DIRECTIONS.south]) {
        const next = { x: x + dir.dx, y: y + dir.dy };
        if (!inside(level, next.x, next.y)) continue;
        const sameSide = startRegion.has(keyOf(x, y)) === startRegion.has(keyOf(next.x, next.y));
        if (sameSide && (maze.walls[y * level.cols + x] & dir.bit) && rng.next() < level.braid) {
          carve(maze.walls, level.cols, { x, y }, next, dir.name);
        }
      }
    }
  }
}

function allCells(level) {
  const cells = [];
  for (let y = 0; y < level.rows; y += 1) for (let x = 0; x < level.cols; x += 1) cells.push({ x, y });
  return cells;
}

function degree(maze, cell) {
  return neighbours(maze, cell, { ignoreDoor: true }).length;
}

function chooseSpread(candidates, count, rng, occupied) {
  if (count <= 0) return [];
  const pool = rng.shuffle(candidates.filter((cell) => !occupied.has(keyOf(cell.x, cell.y))));
  const chosen = [];
  for (const cell of pool) {
    if (chosen.every((other) => manhattan(cell, other) >= 4)) chosen.push(cell);
    if (chosen.length >= count) break;
  }
  for (const cell of pool) {
    if (chosen.length >= count) break;
    if (!chosen.some((other) => sameCell(cell, other))) chosen.push(cell);
  }
  chosen.forEach((cell) => occupied.add(keyOf(cell.x, cell.y)));
  return chosen;
}

function buildMazeOnce(level, seedText) {
  const rng = createRng(seedText);
  const maze = {
    cols: level.cols,
    rows: level.rows,
    walls: generateWalls(level, rng),
    start: { x: 0, y: level.rows - 1 },
    exit: null,
    door: null,
    key: null,
    shards: new Set(),
    coins: new Set(),
    traps: new Map(),
    portals: [],
    sentries: [],
    seed: seedText,
    level,
  };
  let distances = distanceMap(maze, maze.start, { ignoreDoor: true });
  const exitCandidates = allCells(level)
    .filter((cell) => !sameCell(cell, maze.start))
    .sort((a, b) => {
      const scoreA = distances.get(keyOf(a.x, a.y)) + a.x * 0.7 - a.y * 0.5;
      const scoreB = distances.get(keyOf(b.x, b.y)) + b.x * 0.7 - b.y * 0.5;
      return scoreB - scoreA;
    });
  maze.exit = exitCandidates[rng.int(0, Math.min(5, exitCandidates.length - 1))];
  let directSolution = findPath(maze, maze.start, maze.exit, { ignoreDoor: true });
  const doorIndex = Math.max(2, Math.min(directSolution.length - 3, Math.floor(directSolution.length * 0.58)));
  maze.door = {
    a: directSolution[doorIndex],
    b: directSolution[doorIndex + 1],
    edge: edgeKey(directSolution[doorIndex], directSolution[doorIndex + 1]),
  };
  const startRegion = new Set(distanceMap(maze, maze.start, { hasKey: false }).keys());
  braidMaze(maze, level, rng, startRegion);
  distances = distanceMap(maze, maze.start, { ignoreDoor: true });
  directSolution = findPath(maze, maze.start, maze.exit, { ignoreDoor: true });
  const beforeDoor = distanceMap(maze, maze.start, { hasKey: false });
  const occupied = new Set([keyOf(maze.start.x, maze.start.y), keyOf(maze.exit.x, maze.exit.y)]);
  const keyCandidates = allCells(level)
    .filter((cell) => beforeDoor.has(keyOf(cell.x, cell.y)) && !occupied.has(keyOf(cell.x, cell.y)))
    .sort((a, b) => {
      const scoreA = beforeDoor.get(keyOf(a.x, a.y)) + (degree(maze, a) === 1 ? 14 : 0);
      const scoreB = beforeDoor.get(keyOf(b.x, b.y)) + (degree(maze, b) === 1 ? 14 : 0);
      return scoreB - scoreA;
    });
  maze.key = keyCandidates[rng.int(0, Math.min(8, keyCandidates.length - 1))];
  occupied.add(keyOf(maze.key.x, maze.key.y));

  const farCells = allCells(level)
    .filter((cell) => distances.get(keyOf(cell.x, cell.y)) > directSolution.length * 0.28)
    .sort((a, b) => (degree(maze, a) === 1 ? -1 : 0) - (degree(maze, b) === 1 ? -1 : 0));
  const shardCells = chooseSpread(farCells, level.shards, rng, occupied);
  shardCells.forEach((cell) => maze.shards.add(keyOf(cell.x, cell.y)));

  const solutionCells = new Set(directSolution.map((cell) => keyOf(cell.x, cell.y)));
  const coinCells = chooseSpread(allCells(level), level.coins, rng, occupied);
  coinCells.forEach((cell) => maze.coins.add(keyOf(cell.x, cell.y)));

  const trapCandidates = allCells(level).filter((cell) => {
    const id = keyOf(cell.x, cell.y);
    return !occupied.has(id) && !solutionCells.has(id) && distances.get(id) > 5;
  });
  const trapCells = chooseSpread(trapCandidates, level.traps, rng, occupied);
  trapCells.forEach((cell, index) => {
    maze.traps.set(keyOf(cell.x, cell.y), index % 3 === 2 ? 'moon' : (level.index >= 5 ? 'ember' : 'thorn'));
  });

  if (level.portals > 0) {
    const portalCells = chooseSpread(
      allCells(level).filter((cell) => distances.get(keyOf(cell.x, cell.y)) > directSolution.length * 0.35),
      2, rng, occupied,
    );
    if (portalCells.length === 2) maze.portals = portalCells;
  }

  for (let i = 0; i < level.sentries; i += 1) {
    const anchors = rng.shuffle(allCells(level).filter((cell) => {
      const id = keyOf(cell.x, cell.y);
      return !occupied.has(id) && distances.get(id) > directSolution.length * (0.35 + i * 0.12);
    }));
    let patrol = null;
    for (const anchor of anchors.slice(0, 40)) {
      const targets = anchors.filter((cell) => manhattan(anchor, cell) >= 5 && manhattan(anchor, cell) <= 11);
      for (const target of targets.slice(0, 20)) {
        const path = findPath(maze, anchor, target, { hasKey: false });
        if (path && path.length >= 6 && path.length <= 15) { patrol = path; break; }
      }
      if (patrol) break;
    }
    if (patrol) {
      maze.sentries.push({
        path: patrol,
        offset: rng.next() * patrol.length,
        speed: 0.62 + level.index * 0.035 + i * 0.06,
        phase: rng.next() * Math.PI * 2,
      });
    }
  }

  const toKey = findPath(maze, maze.start, maze.key, { hasKey: false });
  const toExit = findPath(maze, maze.key, maze.exit, { hasKey: true });
  maze.solution = [...toKey, ...toExit.slice(1)];
  // Par follows the solver's greedy shard route, not just the key-to-exit line.
  let parCursor = maze.key;
  let parSteps = toKey.length - 1;
  const remainingShards = [...shardCells];
  while (remainingShards.length) {
    let best = null;
    for (const shard of remainingShards) {
      const leg = findPath(maze, parCursor, shard, { hasKey: true });
      if (leg && (!best || leg.length < best.leg.length)) best = { shard, leg };
    }
    parSteps += best.leg.length - 1;
    parCursor = best.shard;
    remainingShards.splice(remainingShards.indexOf(best.shard), 1);
  }
  parSteps += findPath(maze, parCursor, maze.exit, { hasKey: true }).length - 1;
  maze.par = parSteps;
  return maze;
}

export function generateMaze(level, seedText, exactSeed = false) {
  const targetPar = 46 + level.index * 7;
  let best = null;
  let bestScore = Number.POSITIVE_INFINITY;
  const attempts = exactSeed ? 1 : 90;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const candidateSeed = attempt === 0 ? seedText : `${seedText}-${attempt + 1}`;
    const candidate = buildMazeOnce(level, candidateSeed);
    const sentryPenalty = Math.abs(candidate.sentries.length - level.sentries) * 45;
    const score = Math.abs(candidate.par - targetPar) + sentryPenalty;
    if (score < bestScore) {
      best = candidate;
      bestScore = score;
    }
    if (candidate.par >= targetPar * 0.84 && candidate.par <= targetPar * 1.18
      && candidate.sentries.length === level.sentries) {
      return candidate;
    }
  }
  return best;
}

export function sentryPosition(sentry, elapsed) {
  const path = sentry.path;
  if (!path.length) return { x: 0, y: 0, cell: { x: 0, y: 0 } };
  const cycle = Math.max(1, (path.length - 1) * 2);
  let t = (sentry.offset + elapsed * sentry.speed) % cycle;
  if (t > path.length - 1) t = cycle - t;
  const index = Math.min(path.length - 2, Math.floor(t));
  const frac = t - index;
  const a = path[index];
  const b = path[index + 1] || a;
  return {
    x: a.x + (b.x - a.x) * frac,
    y: a.y + (b.y - a.y) * frac,
    cell: frac < 0.5 ? a : b,
  };
}
