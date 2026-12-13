import { SCORE } from './config.js';
import { hintCost } from './economy.js';
import { objectiveText, questList } from './objectives.js';
import { formatTime } from './utils.js';
import { worldForLevel } from './worlds.js';

export function collectHud() {
  const ids = [
    'world-label', 'level-title', 'objective-text', 'seed-label', 'run-state',
    'stat-time', 'stat-steps', 'stat-par', 'stat-score', 'stat-hearts', 'stat-key',
    'stat-shards', 'stat-purse', 'map-percent', 'map-progress', 'hint-cost',
    'quest-count', 'quest-list', 'tool-text',
  ];
  return Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));
}

export function liveScore(run) {
  return run.coins * SCORE.coin + run.shards * SCORE.shard + (run.hasKey ? SCORE.key : 0)
    + Math.floor(run.explored.size / 4);
}

export function updateHud(hud, run, profile) {
  const world = worldForLevel(run.level.index);
  hud['world-label'].textContent = world.name;
  hud['level-title'].textContent = `Level ${run.level.id} · ${run.level.name}`;
  hud['objective-text'].textContent = objectiveText(run);
  hud['seed-label'].textContent = run.seed;
  hud['run-state'].textContent = run.finished ? 'Complete' : run.paused ? 'Paused' : run.started ? 'Exploring' : 'Ready';
  hud['stat-time'].textContent = formatTime(run.elapsed);
  hud['stat-steps'].textContent = String(run.steps);
  hud['stat-par'].textContent = String(run.par);
  hud['stat-score'].textContent = liveScore(run).toLocaleString('en-US');
  hud['stat-hearts'].textContent = '♥'.repeat(Math.max(0, run.hearts)) + '♡'.repeat(Math.max(0, run.maxHearts - run.hearts));
  hud['stat-key'].textContent = run.hasKey ? 'Brass key held' : 'Not found';
  hud['stat-shards'].textContent = `${run.shards} / ${run.shards + run.shardsLeft.size}`;
  hud['stat-purse'].textContent = `${profile.purse} lumen`;
  const percent = Math.round((run.explored.size / (run.maze.cols * run.maze.rows)) * 100);
  hud['map-percent'].textContent = `${percent}%`;
  hud['map-progress'].style.width = `${percent}%`;
  const cost = hintCost(profile, run.hintsUsed);
  hud['hint-cost'].textContent = cost === 0 ? 'first free' : `${cost} lumen`;
  const quests = questList(run);
  hud['quest-count'].textContent = `${quests.filter((q) => q.done).length} / ${quests.length}`;
  hud['quest-list'].innerHTML = quests.map((quest) => `
    <li class="${quest.done ? 'done' : ''}"><span>${quest.done ? '✓' : '○'} ${quest.label}</span><b>${quest.value}</b></li>
  `).join('');
}
