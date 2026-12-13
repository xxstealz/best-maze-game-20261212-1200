import { SoundBank } from './audio.js';
import { Game } from './engine.js';
import { bindKeyboard } from './keyboard.js';
import { bindMouse } from './mouse.js';
import { Renderer } from './renderer.js';
import { prepareShot } from './shots.js';
import { loadProfile, saveProfile } from './storage.js';
import { bindTouch } from './touch.js';

const app = document.getElementById('app');
const canvas = document.getElementById('game-canvas');
const minimap = document.getElementById('minimap');
const panelRoot = document.getElementById('panel-root');
const toast = document.getElementById('toast');
const profile = loadProfile();
const sound = new SoundBank(profile.sound);
const renderer = new Renderer(canvas, minimap);
const game = new Game({ app, canvas, minimap, panelRoot, toast, profile, renderer, sound });

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) prepareShot(game, shot);
else if (params.get('level')) {
  const level = Number(params.get('level')) - 1;
  if (Number.isInteger(level) && level >= 0 && level < 15) game.startLevel(level, { countAttempt: false });
}

const soundButton = document.getElementById('btn-sound');
function syncSoundButton() {
  soundButton.textContent = `Sound: ${profile.sound ? 'On' : 'Off'}`;
  soundButton.setAttribute('aria-pressed', String(profile.sound));
}
syncSoundButton();

document.getElementById('btn-atlas').addEventListener('click', () => game.openAtlas());
document.getElementById('btn-shop').addEventListener('click', () => game.openShop());
document.getElementById('btn-honours').addEventListener('click', () => game.openHonours());
document.getElementById('btn-stats').addEventListener('click', () => game.openLedger());
document.getElementById('btn-help').addEventListener('click', () => game.openHelp());
document.getElementById('btn-hint').addEventListener('click', () => game.hint());
document.getElementById('btn-echo').addEventListener('click', () => game.startEcho());
document.getElementById('btn-mark').addEventListener('click', () => game.mark());
document.getElementById('btn-restart').addEventListener('click', () => game.restart());
soundButton.addEventListener('click', () => {
  profile.sound = !profile.sound;
  sound.setEnabled(profile.sound);
  saveProfile(profile);
  syncSoundButton();
  if (profile.sound) sound.key();
});

bindKeyboard({
  move: (direction) => game.move(direction),
  hint: () => game.hint(),
  restart: () => game.restart(),
  pause: () => game.pause(),
  mark: () => game.mark(),
  primary: () => game.primary(),
});
bindMouse(canvas, () => renderer.view(game.run), {
  chartTo: (cell) => game.chartTo(cell),
});
bindTouch(canvas, {
  move: (direction) => game.move(direction),
});

function loop(timestamp) {
  game.frame(timestamp);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
