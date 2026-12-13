import { KEY_DIRECTIONS } from './config.js';

export function bindKeyboard(callbacks) {
  window.addEventListener('keydown', (event) => {
    const direction = KEY_DIRECTIONS[event.code];
    if (direction) {
      event.preventDefault();
      callbacks.move(direction);
      return;
    }
    if (event.code === 'KeyH') callbacks.hint();
    if (event.code === 'KeyR') callbacks.restart();
    if (event.code === 'KeyP' || event.code === 'Escape') callbacks.pause();
    if (event.code === 'KeyM') callbacks.mark();
    if (event.code === 'Space') {
      event.preventDefault();
      callbacks.primary();
    }
  });
}
