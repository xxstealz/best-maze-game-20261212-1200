export const UPGRADES = [
  {
    id: 'lantern', icon: '◉', name: 'Bright Lantern', max: 3,
    description: 'Reveal one extra ring of corridors around you per rank.',
    costs: [45, 90, 150],
  },
  {
    id: 'boots', icon: '»', name: 'Wayfinder Boots', max: 3,
    description: 'Move 12% faster per rank without losing control.',
    costs: [40, 85, 140],
  },
  {
    id: 'heart', icon: '♥', name: 'Padded Satchel', max: 2,
    description: 'Carry one extra heart into every expedition per rank.',
    costs: [70, 130],
  },
  {
    id: 'compass', icon: '✦', name: 'Star Compass', max: 3,
    description: 'Hints trace farther and cost less lumen.',
    costs: [35, 75, 125],
  },
  {
    id: 'magnet', icon: '◎', name: 'Lumen Magnet', max: 2,
    description: 'Coins in neighbouring explored cells drift into your purse.',
    costs: [55, 110],
  },
];

export function upgradeCost(profile, upgrade) {
  const rank = profile.upgrades[upgrade.id] || 0;
  return rank >= upgrade.max ? null : upgrade.costs[rank];
}

export function buyUpgrade(profile, upgrade) {
  const cost = upgradeCost(profile, upgrade);
  if (cost === null || profile.purse < cost) return false;
  profile.purse -= cost;
  profile.upgrades[upgrade.id] += 1;
  return true;
}
