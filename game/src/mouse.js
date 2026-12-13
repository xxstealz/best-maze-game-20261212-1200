export function bindMouse(canvas, getView, callbacks) {
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const view = getView();
    const cell = {
      x: Math.floor((x - view.x) / view.cell),
      y: Math.floor((y - view.y) / view.cell),
    };
    callbacks.chartTo(cell);
  });
}
