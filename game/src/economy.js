import { SCORE } from './config.js';

export function hintCost(profile, hintsUsed) {
  if (hintsUsed === 0) return 0;
  const discount = (profile.upgrades.compass || 0) * 3;
  return Math.max(4, 14 + hintsUsed * 6 - discount);
}

export function completionReward(level, run) {
  const stepBonus = Math.max(0, run.par - run.steps) * SCORE.parBonusPerStep;
  const timeBonus = Math.max(0, Math.round(240 - run.elapsed * 2));
  const score = SCORE.finish + run.coins * SCORE.coin + run.shards * SCORE.shard
    + run.hearts * SCORE.heartBonus + stepBonus + timeBonus;
  const lumen = level.reward + run.coins * 2 + run.hearts * 6 + Math.floor(stepBonus / 12);
  let stars = 1;
  if (run.steps <= run.par * 1.18 && run.catches === 0) stars += 1;
  if (run.steps <= run.par && run.elapsed <= level.cols * level.rows * 0.72) stars += 1;
  return { score, lumen, stars, stepBonus, timeBonus };
}
