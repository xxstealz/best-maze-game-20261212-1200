import { panelHead, showPanel } from './panels.js';
import { formatTime, starsText } from './utils.js';

export function openVictory(root, run, result, callbacks) {
  const panel = showPanel(root, `
    ${panelHead('Chart complete', `${run.level.name} solved`, `Seed <code>${run.seed}</code> · ${run.catches ? `${run.catches} catch${run.catches === 1 ? '' : 'es'}` : 'never caught'} · map ${Math.round(run.explored.size / (run.maze.cols * run.maze.rows) * 100)}% inked`)}
    <div class="result-stars" aria-label="${result.stars} of 3 stars">${starsText(result.stars)}</div>
    <div class="result-grid">
      <div><span>Time</span><strong>${formatTime(run.elapsed)}</strong></div>
      <div><span>Steps / par</span><strong>${run.steps} / ${run.par}</strong></div>
      <div><span>Score</span><strong>${result.score.toLocaleString('en-US')}</strong></div>
      <div><span>Lumen earned</span><strong>+${result.lumen}</strong></div>
    </div>
    <p>Watch the echo replay the solver's clean route, spend your lumen, or push into the next seeded maze.</p>
    <div class="panel-actions">
      <button class="primary" type="button" data-next>${run.level.index >= 14 ? 'Open the atlas' : 'Next level'}</button>
      <button type="button" data-echo>Echo replay</button>
      <button type="button" data-shop>Upgrades</button>
      <button type="button" data-retry>Run it again</button>
    </div>`, { wide: true });
  panel.querySelector('[data-next]').addEventListener('click', callbacks.next);
  panel.querySelector('[data-echo]').addEventListener('click', callbacks.echo);
  panel.querySelector('[data-shop]').addEventListener('click', callbacks.openShop);
  panel.querySelector('[data-retry]').addEventListener('click', callbacks.retry);
}

export function openDefeat(root, run, reason, callbacks) {
  const panel = showPanel(root, `
    ${panelHead('Expedition halted', 'The maze keeps its secret', `${reason} Your map reached ${Math.round(run.explored.size / (run.maze.cols * run.maze.rows) * 100)}% before the lantern went out.`)}
    <div class="result-grid">
      <div><span>Time</span><strong>${formatTime(run.elapsed)}</strong></div>
      <div><span>Steps</span><strong>${run.steps}</strong></div>
      <div><span>Shards</span><strong>${run.shards}</strong></div>
      <div><span>Coins</span><strong>${run.coins}</strong></div>
    </div>
    <p>The same seed waits. Use the echo to study the clean route, mark the bad junction, then fix the run.</p>
    <div class="panel-actions">
      <button class="primary" type="button" data-retry>Retry this seed</button>
      <button type="button" data-echo>Echo route</button>
      <button type="button" data-atlas>Atlas</button>
    </div>`, { wide: true });
  panel.querySelector('[data-retry]').addEventListener('click', callbacks.retry);
  panel.querySelector('[data-echo]').addEventListener('click', callbacks.echo);
  panel.querySelector('[data-atlas]').addEventListener('click', callbacks.openAtlas);
}
