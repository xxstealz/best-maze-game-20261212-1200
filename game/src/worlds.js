export const WORLDS = [
  {
    id: 'verdant',
    name: 'Verdant Archive',
    tagline: 'Ink, ivy and the first brass keys.',
    themeClass: 'theme-verdant',
    palette: {
      floorA: '#173d2b', floorB: '#1d4a32', hidden: '#0b2118', wall: '#d8c58f',
      wallShadow: '#07150f', accent: '#34d399', glow: '#ffe08a', path: '#f6c453',
    },
  },
  {
    id: 'ember',
    name: 'Ember Vault',
    tagline: 'Hot grates, watchful sentries and richer seams.',
    themeClass: 'theme-ember',
    palette: {
      floorA: '#3b1d24', floorB: '#4a2430', hidden: '#211016', wall: '#f0b27a',
      wallShadow: '#16080d', accent: '#fb7185', glow: '#ffd166', path: '#ffb703',
    },
  },
  {
    id: 'moon',
    name: 'Moonlit Observatory',
    tagline: 'Portals, moon runes and the final star chart.',
    themeClass: 'theme-moon',
    palette: {
      floorA: '#1d2752', floorB: '#27336a', hidden: '#101735', wall: '#c7d2fe',
      wallShadow: '#070b24', accent: '#818cf8', glow: '#a5f3fc', path: '#facc15',
    },
  },
];

export function worldForLevel(levelIndex) {
  return WORLDS[Math.min(WORLDS.length - 1, Math.floor(levelIndex / 5))];
}
