import { UPGRADES, upgradeCost } from './upgrades.js';
import { bindPanelClose, panelHead, showPanel } from './panels.js';

export function openShop(root, profile, callbacks) {
  const items = UPGRADES.map((upgrade) => {
    const rank = profile.upgrades[upgrade.id] || 0;
    const cost = upgradeCost(profile, upgrade);
    const pips = '●'.repeat(rank) + '○'.repeat(upgrade.max - rank);
    return `
      <article class="shop-item">
        <h3>${upgrade.icon} ${upgrade.name}</h3>
        <p>${upgrade.description}</p>
        <p class="pips" aria-label="Rank ${rank} of ${upgrade.max}">${pips}</p>
        <button type="button" data-upgrade="${upgrade.id}" ${cost === null || profile.purse < cost ? 'disabled' : ''}>
          ${cost === null ? 'Fully upgraded' : `Upgrade · ${cost} lumen`}
        </button>
      </article>`;
  }).join('');
  const panel = showPanel(root, `
    ${panelHead('Cartographer outfitter', 'Upgrades', `Your purse holds <strong>${profile.purse} lumen</strong>. Coins, hearts kept and under-par finishes refill it after every expedition.`)}
    <div class="shop-grid">${items}</div>
    <div class="panel-actions"><button class="primary" type="button" data-close>Back to the maze</button></div>`, { wide: true });
  bindPanelClose(root, callbacks.close);
  panel.querySelectorAll('[data-upgrade]').forEach((button) => {
    button.addEventListener('click', () => callbacks.buy(button.dataset.upgrade));
  });
}
