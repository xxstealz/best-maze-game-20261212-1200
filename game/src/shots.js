import { completionReward } from './economy.js';
import { sentryPosition } from './maze.js';
import { revealAround } from './state.js';
import { solveRoute } from './solver.js';
import { openVictory } from './resultPanel.js';
import { keyOf, sameCell } from './utils.js';

function revealRoute(game, route, upto) {
  const run = game.run;
  for (const cell of route.slice(0, upto + 1)) {
    run.player = { ...cell };
    revealAround(run, game.profile);
  }
}

function collectAlong(game, route, upto) {
  const run = game.run;
  for (const cell of route.slice(0, upto + 1)) {
    const id = keyOf(cell.x, cell.y);
    if (run.coinsLeft.delete(id)) run.coins += 1;
    if (run.shardsLeft.delete(id)) run.shards += 1;
    if (sameCell(cell, run.maze.key)) run.hasKey = true;
  }
}

function stageRun(game, levelIndex, fraction, elapsed) {
  game.profile.unlocked = 15;
  game.profile.purse = 214;
  game.profile.upgrades = { lantern: 1, boots: 1, heart: 1, compass: 2, magnet: 1 };
  game.startLevel(levelIndex, { countAttempt: false });
  const run = game.run;
  const route = solveRoute(run.maze, run.maze.start, false, new Set(run.maze.shards));
  const target = Math.floor(route.length * fraction);
  let index = Math.max(4, Math.min(route.length - 5, target));
  let bestScore = Number.POSITIVE_INFINITY;
  for (let i = 4; i < route.length - 4; i += 1) {
    const cell = route[i];
    const edgePenalty = Math.max(0, 4 - cell.x) * 8 + Math.max(0, cell.x - (run.maze.cols - 5)) * 8
      + Math.max(0, 2 - cell.y) * 5 + Math.max(0, cell.y - (run.maze.rows - 3)) * 5;
    const doorPenalty = run.maze.door && (sameCell(cell, run.maze.door.a) || sameCell(cell, run.maze.door.b)) ? 18 : 0;
    const score = Math.abs(i - target) + edgePenalty + doorPenalty;
    if (score < bestScore) { bestScore = score; index = i; }
  }
  revealRoute(game, route, index);
  collectAlong(game, route, index);
  run.player = { ...route[index] };
  run.renderPos = { ...route[index] };
  run.trail = route.slice(0, index + 1);
  run.steps = index + 3;
  run.elapsed = elapsed;
  run.started = true;
  run.hintPath = route.slice(index + 1, index + 10);
  run.hintUntil = Number.POSITIVE_INFINITY;
  run.marks.add(keyOf(route[Math.max(0, index - 6)].x, route[Math.max(0, index - 6)].y));
  if (run.maze.sentries.length) {
    let bestTime = elapsed;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (let t = 25; t <= 150; t += 0.5) {
      const positions = run.maze.sentries.map((sentry) => sentryPosition(sentry, t));
      const visible = positions.some((position) => run.explored.has(keyOf(Math.round(position.x), Math.round(position.y)))
        && Math.hypot(position.x - run.player.x, position.y - run.player.y) > 3);
      if (visible && Math.abs(t - elapsed) < bestDistance) {
        bestTime = t;
        bestDistance = Math.abs(t - elapsed);
      }
    }
    run.elapsed = bestTime;
  }
  game.updateSentries();
  run.frozen = true;
  return route;
}

export function prepareShot(game, shot) {
  if (shot === 'cover') {
    stageRun(game, 6, 0.58, 74.6);
    game.toast('Key found · two shards still glitter');
  } else if (shot === 'atlas') {
    stageRun(game, 6, 0.42, 58.2);
    for (let id = 1; id <= 11; id += 1) {
      game.profile.completed[id] = {
        stars: id % 3 === 0 ? 2 : 3,
        bestTime: 54 + id * 7,
        bestSteps: 42 + id * 5,
        bestScore: 1400 + id * 90,
      };
    }
    game.profile.honours = ['first-chart', 'five-roads', 'coin-diver', 'unseen'];
    game.openAtlas();
  } else if (shot === 'replay') {
    const route = stageRun(game, 11, 0.72, 126.4);
    game.run.echo = { route, progress: route.length * 0.64 };
    game.hud['tool-text'].textContent = `Echo route: ${route.length - 1} clean steps · seed ${game.run.seed}`;
    game.toast('Echo replay · solver route');
  } else if (shot === 'victory') {
    const route = stageRun(game, 14, 0.96, 168.8);
    const run = game.run;
    run.player = { ...run.maze.exit };
    run.renderPos = { ...run.maze.exit };
    run.hasKey = true;
    run.shards += run.shardsLeft.size;
    run.shardsLeft.clear();
    run.steps = Math.max(20, run.par - 4);
    run.finished = true;
    game.panelOpen = true;
    openVictory(game.panelRoot, run, completionReward(run.level, run), game.panelCallbacks());
    game.run.echo = { route, progress: route.length * 0.82 };
  }
}
