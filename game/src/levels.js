const seeds = [
  'ATLAS-01-VERDANT-76-82', 'ATLAS-02-VERDANT-88-7', 'ATLAS-03-VERDANT-38',
  'ATLAS-04-VERDANT-24-58', 'ATLAS-05-VERDANT-59-36', 'ATLAS-06-EMBER-5-5',
  'ATLAS-07-EMBER-8-19', 'ATLAS-08-EMBER-16-2', 'ATLAS-09-EMBER-12-76',
  'ATLAS-10-EMBER-24', 'ATLAS-11-MOON-2-4', 'ATLAS-12-MOON-2-6',
  'ATLAS-13-MOON-6-12', 'ATLAS-14-MOON-16-2', 'ATLAS-15-MOON-5-2',
];
const names = [
  'First Ink', 'Ivy Crossings', 'The Brass Door', 'Lantern Rows', 'Archive Heart',
  'Warm Stone', 'Sentry Garden', 'Cinder Switchbacks', 'The Gilded Grate', 'Vault of Embers',
  'Moon Rune Steps', 'Portal Conservatory', 'The Narrow Meridian', 'Observatory Deep', 'The Final Star Chart',
];

export const LEVELS = names.map((name, index) => {
  const world = Math.floor(index / 5);
  const step = index % 5;
  return {
    index,
    id: index + 1,
    name,
    cols: 13 + world * 3 + step * 2,
    rows: 9 + world * 2 + Math.floor(step * 1.4),
    braid: 0.035 + index * 0.006,
    shards: 2 + Math.min(3, Math.floor(index / 4)),
    coins: 10 + index * 2,
    traps: index < 2 ? 0 : 2 + Math.floor(index * 0.8),
    sentries: index < 3 ? 0 : Math.min(4, 1 + Math.floor((index - 3) / 3)),
    portals: world === 2 ? 1 : (index === 8 ? 1 : 0),
    reward: 35 + index * 9,
    seed: seeds[index],
  };
});

export function levelByIndex(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}
