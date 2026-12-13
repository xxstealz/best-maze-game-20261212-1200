import { DIRECTIONS } from './config.js';
import { keyOf } from './utils.js';

export function drawMinimap(canvas, run, palette) {
  const ctx = canvas.getContext('2d');
  const { maze } = run;
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, palette.hidden);
  gradient.addColorStop(1, '#050b08');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  const cell = Math.min((width - 24) / maze.cols, (height - 24) / maze.rows);
  const ox = (width - cell * maze.cols) / 2;
  const oy = (height - cell * maze.rows) / 2;

  for (let y = 0; y < maze.rows; y += 1) {
    for (let x = 0; x < maze.cols; x += 1) {
      if (!run.explored.has(keyOf(x, y))) continue;
      ctx.fillStyle = (x + y) % 2 ? palette.floorA : palette.floorB;
      ctx.fillRect(ox + x * cell, oy + y * cell, cell + 0.5, cell + 0.5);
      const walls = maze.walls[y * maze.cols + x];
      ctx.strokeStyle = palette.wall;
      ctx.lineWidth = Math.max(1.2, cell * 0.14);
      ctx.beginPath();
      if (walls & DIRECTIONS.north.bit) { ctx.moveTo(ox + x * cell, oy + y * cell); ctx.lineTo(ox + (x + 1) * cell, oy + y * cell); }
      if (walls & DIRECTIONS.west.bit) { ctx.moveTo(ox + x * cell, oy + y * cell); ctx.lineTo(ox + x * cell, oy + (y + 1) * cell); }
      if (x === maze.cols - 1 && (walls & DIRECTIONS.east.bit)) { ctx.moveTo(ox + (x + 1) * cell, oy + y * cell); ctx.lineTo(ox + (x + 1) * cell, oy + (y + 1) * cell); }
      if (y === maze.rows - 1 && (walls & DIRECTIONS.south.bit)) { ctx.moveTo(ox + x * cell, oy + (y + 1) * cell); ctx.lineTo(ox + (x + 1) * cell, oy + (y + 1) * cell); }
      ctx.stroke();
    }
  }

  const dot = (cellPos, colour, radius = 4) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(ox + (cellPos.x + 0.5) * cell, oy + (cellPos.y + 0.5) * cell, radius, 0, Math.PI * 2);
    ctx.fill();
  };
  if (run.explored.has(keyOf(maze.key.x, maze.key.y)) && !run.hasKey) dot(maze.key, '#f6c453', 4.5);
  dot(maze.exit, '#34d399', 5.5);
  for (const sentry of run.sentryPositions || []) {
    if (run.explored.has(keyOf(sentry.cell.x, sentry.cell.y))) dot(sentry.cell, '#fb7185', 4);
  }
  dot(run.renderPos, '#fff7c2', 5.5);
  ctx.strokeStyle = 'rgba(255,255,255,.16)';
  ctx.strokeRect(ox - 3, oy - 3, cell * maze.cols + 6, cell * maze.rows + 6);
}
