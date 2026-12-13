import { SAVE_KEY } from './config.js';

export function defaultProfile() {
  return {
    purse: 40,
    unlocked: 1,
    completed: {},
    upgrades: { lantern: 0, boots: 0, heart: 0, compass: 0, magnet: 0 },
    honours: [],
    stats: {
      attempts: 0, wins: 0, catches: 0, traps: 0, coins: 0, shards: 0,
      hints: 0, portals: 0, totalTime: 0, totalSteps: 0, failures: [],
    },
    sound: false,
  };
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultProfile();
    const parsed = JSON.parse(raw);
    const base = defaultProfile();
    return {
      ...base,
      ...parsed,
      upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
      stats: { ...base.stats, ...(parsed.stats || {}), failures: parsed.stats?.failures || [] },
      completed: parsed.completed || {},
      honours: parsed.honours || [],
    };
  } catch {
    return defaultProfile();
  }
}

export function saveProfile(profile) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(profile)); } catch { /* in-memory fallback */ }
}
