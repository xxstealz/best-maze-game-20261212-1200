import { bindPanelClose, panelHead, showPanel } from './panels.js';

export function openHelp(root, callbacks) {
  const panel = showPanel(root, `
    ${panelHead('Field guide', 'How to chart a maze', 'Every expedition is timed and counted. The map fills as your lantern reveals corridors; the exit is always marked, but its door demands the brass key and every star shard.')}
    <ul class="help-list">
      <li><strong>Move:</strong> WASD, arrow keys, swipe, touch pad, or click an explored tile to chart a route.</li>
      <li><strong>Wrong turns cost:</strong> sentries steal a heart and return you to the start; thorns and embers wound and slow you.</li>
      <li><strong>Tools:</strong> compass hints trace turns, chalk marks a junction, and the echo replays the solver route.</li>
      <li><strong>Portals:</strong> paired rings fold the maze; moon runes restore time and mend the route.</li>
      <li><strong>Par:</strong> the solver's clean route plus shard detours. Beat it for stars and lumen.</li>
      <li><strong>Upgrades:</strong> spend lumen between levels on lantern, boots, hearts, compass and magnet.</li>
    </ul>
    <div class="panel-actions"><button class="primary" type="button" data-close>Start exploring</button></div>`, { wide: true });
  bindPanelClose(root, callbacks.close);
}
