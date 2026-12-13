import { bindPanelClose, panelHead, showPanel } from './panels.js';
import { formatClock, starsText } from './utils.js';

export function openLedger(root, profile, callbacks) {
  const stats = profile.stats;
  const completed = Object.entries(profile.completed)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([id, record]) => `<tr><td>Level ${id}</td><td>${starsText(record.stars)}</td><td>${formatClock(record.bestTime)}</td><td>${record.bestSteps}</td><td>${record.bestScore.toLocaleString('en-US')}</td></tr>`)
    .join('') || '<tr><td colspan="5">No completed charts yet.</td></tr>';
  const failures = stats.failures.map((failure) => `
    <tr><td>Level ${failure.level}</td><td>${failure.reason}</td><td>${formatClock(failure.time)}</td><td>${failure.steps}</td><td>${failure.map}%</td></tr>
  `).join('') || '<tr><td colspan="5">No failed expeditions recorded.</td></tr>';
  const panel = showPanel(root, `
    ${panelHead('Expedition ledger', 'Saved progress & strain board', `Attempts ${stats.attempts} · Wins ${stats.wins} · Catches ${stats.catches} · Traps ${stats.traps} · Coins ${stats.coins} · Shards ${stats.shards}`)}
    <h3>Best charts</h3>
    <table class="ledger-table"><thead><tr><th>Level</th><th>Stars</th><th>Best time</th><th>Steps</th><th>Score</th></tr></thead><tbody>${completed}</tbody></table>
    <h3>Recent failures</h3>
    <table class="ledger-table"><thead><tr><th>Level</th><th>What stopped you</th><th>Time</th><th>Steps</th><th>Map</th></tr></thead><tbody>${failures}</tbody></table>
    <div class="panel-actions"><button class="primary" type="button" data-close>Back to the maze</button></div>`, { wide: true });
  bindPanelClose(root, callbacks.close);
}
