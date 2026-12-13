import { HONOURS } from './honours.js';
import { bindPanelClose, panelHead, showPanel } from './panels.js';

export function openHonours(root, profile, callbacks) {
  const items = HONOURS.map((honour) => {
    const earned = profile.honours.includes(honour.id);
    return `
      <article class="honour-item ${earned ? '' : 'locked'}">
        <h3>${honour.icon} ${honour.name}</h3>
        <p>${honour.description}</p>
        <strong>${earned ? 'Earned' : 'Not yet earned'}</strong>
      </article>`;
  }).join('');
  const panel = showPanel(root, `
    ${panelHead('Hall of charts', 'Honours', `${profile.honours.length} of ${HONOURS.length} honours earned. Clean runs, portals, shards and par-breaking routes all leave a mark.`)}
    <div class="honour-grid">${items}</div>
    <div class="panel-actions"><button class="primary" type="button" data-close>Back to the maze</button></div>`, { wide: true });
  bindPanelClose(root, callbacks.close);
}
