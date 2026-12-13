export function bindTouch(canvas, callbacks) {
  document.querySelectorAll('.touch-pad [data-dir]').forEach((button) => {
    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      callbacks.move(button.dataset.dir);
    });
  });
  let start = null;
  canvas.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    start = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });
  canvas.addEventListener('touchend', (event) => {
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    start = null;
    if (Math.hypot(dx, dy) < 24) return;
    callbacks.move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'));
  }, { passive: true });
}
