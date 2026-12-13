export function recordFailure(profile, level, reason, run) {
  profile.stats.failures.unshift({
    level: level.id,
    name: level.name,
    reason,
    time: Math.round(run.elapsed),
    steps: run.steps,
    map: Math.round((run.explored.size / (level.cols * level.rows)) * 100),
  });
  profile.stats.failures = profile.stats.failures.slice(0, 8);
}

export function recordWin(profile, level, run, result) {
  const previous = profile.completed[level.id];
  profile.completed[level.id] = {
    stars: Math.max(previous?.stars || 0, result.stars),
    bestTime: previous ? Math.min(previous.bestTime, run.elapsed) : run.elapsed,
    bestSteps: previous ? Math.min(previous.bestSteps, run.steps) : run.steps,
    bestScore: Math.max(previous?.bestScore || 0, result.score),
  };
  profile.unlocked = Math.max(profile.unlocked, Math.min(15, level.id + 1));
  if (run.catches === 0) profile.stats.cleanWins = (profile.stats.cleanWins || 0) + 1;
  if (run.steps < run.par) profile.stats.underPar = true;
}
