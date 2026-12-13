export const HONOURS = [
  { id: 'first-chart', icon: '✎', name: 'First Chart', description: 'Complete any maze.', test: (p) => p.stats.wins >= 1 },
  { id: 'five-roads', icon: '⌘', name: 'Five Roads', description: 'Complete five levels.', test: (p) => Object.keys(p.completed).length >= 5 },
  { id: 'atlas-keeper', icon: '✦', name: 'Atlas Keeper', description: 'Complete all fifteen levels.', test: (p) => Object.keys(p.completed).length >= 15 },
  { id: 'coin-diver', icon: '●', name: 'Coin Diver', description: 'Collect 100 lumen coins.', test: (p) => p.stats.coins >= 100 },
  { id: 'shard-bearer', icon: '◆', name: 'Shard Bearer', description: 'Gather 25 star shards.', test: (p) => p.stats.shards >= 25 },
  { id: 'unseen', icon: '◐', name: 'Unseen Walker', description: 'Win three runs without being caught.', test: (p) => (p.stats.cleanWins || 0) >= 3 },
  { id: 'portalist', icon: '◎', name: 'Portalist', description: 'Step through five portals.', test: (p) => p.stats.portals >= 5 },
  { id: 'par-breaker', icon: '⚑', name: 'Par Breaker', description: 'Finish a level under par.', test: (p) => Boolean(p.stats.underPar) },
];

export function refreshHonours(profile) {
  const fresh = [];
  for (const honour of HONOURS) {
    if (!profile.honours.includes(honour.id) && honour.test(profile)) {
      profile.honours.push(honour.id);
      fresh.push(honour);
    }
  }
  return fresh;
}
