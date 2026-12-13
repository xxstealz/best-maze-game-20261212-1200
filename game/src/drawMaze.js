import { DIRECTIONS } from './config.js';
import { keyOf } from './utils.js';

export function boardView(maze, width, height) {
  const cell = Math.floor(Math.min((width - 56) / maze.cols, (height - 56) / maze.rows));
  const boardWidth = cell * maze.cols;
  const boardHeight = cell * maze.rows;
  return { cell, x: (width - boardWidth) / 2, y: (height - boardHeight) / 2, width: boardWidth, height: boardHeight };
}

export function cellCenter(view, cell) {
  return { x: view.x + (cell.x + 0.5) * view.cell, y: view.y + (cell.y + 0.5) * view.cell };
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawBackdrop(ctx, width, height, palette, time) {
  const gradient = ctx.createRadialGradient(width * 0.5, height * 0.42, 80, width * 0.5, height * 0.5, width * 0.72);
  gradient.addColorStop(0, palette.floorB);
  gradient.addColorStop(0.58, palette.hidden);
  gradient.addColorStop(1, '#040907');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  for (let i = 0; i < 90; i += 1) {
    const x = ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1 * width;
    const y = ((Math.sin(i * 311.7) * 12543.123) % 1 + 1) % 1 * height;
    const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 1.7 + i));
    ctx.globalAlpha = twinkle * 0.5;
    ctx.fillStyle = i % 5 === 0 ? palette.glow : '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, i % 7 === 0 ? 2 : 1.15, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawFloor(ctx, run, view, palette) {
  const { maze } = run;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  roundedRect(ctx, view.x - 10, view.y - 10, view.width + 20, view.height + 20, 24);
  ctx.fillStyle = palette.wallShadow;
  ctx.fill();
  ctx.restore();

  for (let y = 0; y < maze.rows; y += 1) {
    for (let x = 0; x < maze.cols; x += 1) {
      const explored = run.explored.has(keyOf(x, y));
      ctx.fillStyle = explored ? ((x + y) % 2 ? palette.floorA : palette.floorB) : palette.hidden;
      ctx.fillRect(view.x + x * view.cell, view.y + y * view.cell, view.cell + 0.5, view.cell + 0.5);
      if (!explored && (x * 7 + y * 11) % 13 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,.045)';
        ctx.beginPath();
        ctx.arc(view.x + (x + 0.5) * view.cell, view.y + (y + 0.5) * view.cell, Math.max(1.5, view.cell * 0.05), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(246,196,83,.34)';
  ctx.lineWidth = Math.max(3, view.cell * 0.13);
  ctx.beginPath();
  run.trail.slice(-90).forEach((cell, index) => {
    const point = cellCenter(view, cell);
    if (index === 0) ctx.moveTo(point.x, point.y); else ctx.lineTo(point.x, point.y);
  });
  ctx.stroke();
  ctx.restore();
}

export function drawRoute(ctx, route, view, colour, widthScale = 0.16, dashed = false) {
  if (!route || route.length < 2) return;
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = Math.max(3, view.cell * widthScale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (dashed) ctx.setLineDash([view.cell * 0.28, view.cell * 0.2]);
  ctx.beginPath();
  route.forEach((cell, index) => {
    const point = cellCenter(view, cell);
    if (index === 0) ctx.moveTo(point.x, point.y); else ctx.lineTo(point.x, point.y);
  });
  ctx.stroke();
  ctx.restore();
}

export function drawWalls(ctx, run, view, palette) {
  const { maze } = run;
  ctx.save();
  ctx.lineCap = 'round';
  for (let y = 0; y < maze.rows; y += 1) {
    for (let x = 0; x < maze.cols; x += 1) {
      const walls = maze.walls[y * maze.cols + x];
      const explored = run.explored.has(keyOf(x, y));
      const left = view.x + x * view.cell;
      const top = view.y + y * view.cell;
      const right = left + view.cell;
      const bottom = top + view.cell;
      ctx.strokeStyle = explored ? palette.wall : 'rgba(220,225,205,.20)';
      ctx.lineWidth = explored ? Math.max(3, view.cell * 0.13) : Math.max(2, view.cell * 0.07);
      ctx.shadowColor = explored ? 'rgba(0,0,0,.42)' : 'transparent';
      ctx.shadowBlur = explored ? 4 : 0;
      ctx.shadowOffsetY = explored ? 2 : 0;
      const segment = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
      if (walls & DIRECTIONS.north.bit) segment(left, top, right, top);
      if (walls & DIRECTIONS.west.bit) segment(left, top, left, bottom);
      if (x === maze.cols - 1 && (walls & DIRECTIONS.east.bit)) segment(right, top, right, bottom);
      if (y === maze.rows - 1 && (walls & DIRECTIONS.south.bit)) segment(left, bottom, right, bottom);
    }
  }
  ctx.restore();
}

export function drawDoor(ctx, run, view, palette, time) {
  const { door } = run.maze;
  if (!door) return;
  const a = cellCenter(view, door.a);
  const b = cellCenter(view, door.b);
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const vertical = door.a.x !== door.b.x;
  const length = view.cell * 0.92;
  ctx.save();
  ctx.translate(mid.x, mid.y);
  if (!vertical) ctx.rotate(Math.PI / 2);
  const open = run.hasKey;
  ctx.fillStyle = open ? 'rgba(52,211,153,.34)' : 'rgba(80,42,18,.95)';
  roundedRect(ctx, -8, -length / 2, 16, length, 6); ctx.fill();
  ctx.strokeStyle = open ? palette.accent : '#f6c453';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath(); ctx.moveTo(-9, i * length / 5); ctx.lineTo(9, i * length / 5); ctx.stroke();
  }
  if (!open) {
    const pulse = 1 + Math.sin(time * 4) * 0.08;
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#f6c453';
    ctx.beginPath(); ctx.arc(0, 0, view.cell * 0.19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a2b08';
    ctx.beginPath(); ctx.arc(0, -2, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-1.6, 0, 3.2, 7);
  }
  ctx.restore();
}
