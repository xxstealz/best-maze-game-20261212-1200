import { LEVELS } from './levels.js';
import { WORLDS } from './worlds.js';
import { bindPanelClose, panelHead, showPanel } from './panels.js';
import { starsText } from './utils.js';

export function openAtlas(root, profile, currentLevel, callbacks) {
  const worlds = WORLDS.map((world, worldIndex) => {
    const levels = LEVELS.slice(worldIndex * 5, worldIndex * 5 + 5).map((level) => {
      const locked = level.id > profile.unlocked;
      const done = profile.completed[level.id];
      return `
        <button class="level-button ${level.index === currentLevel ? 'current' : ''}" type="button"
          data-level="${level.index}" ${locked ? 'disabled' : ''} title="${level.name}">
          ${locked ? '🔒' : level.id}<small>${done ? starsText(done.stars) : locked ? 'locked' : 'open'}</small>
        </button>`;
    }).join('');
    return `
      <article class="world-card world-${world.id}">
        <h3>${world.name}</h3><p>${world.tagline}</p>
        <div class="level-grid">${levels}</div>
      </article>`;
  }).join('');
  const panel = showPanel(root, `
    ${panelHead('Expedition atlas', 'Fifteen seeded mazes', 'Three worlds, rising size, sentries, traps and portals. Every route is deterministic from its seed; the solver can replay the clean line.')}
    <div class="world-grid">${worlds}</div>
    <div class="panel-actions">
      <button class="primary" type="button" data-continue>Continue level ${currentLevel + 1}</button>
      <button type="button" data-shop>Spend lumen on upgrades</button>
    </div>`, { wide: true });
  bindPanelClose(root, callbacks.close);
  panel.querySelectorAll('[data-level]').forEach((button) => {
    button.addEventListener('click', () => callbacks.startLevel(Number(button.dataset.level)));
  });
  panel.querySelector('[data-continue]').addEventListener('click', callbacks.close);
  panel.querySelector('[data-shop]').addEventListener('click', callbacks.openShop);
}
