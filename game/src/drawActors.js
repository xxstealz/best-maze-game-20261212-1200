import { cellCenter } from './drawMaze.js';
import { keyOf } from './utils.js';

function glowCircle(ctx, x, y, radius, colour, alpha = 0.35) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawObjects(ctx, run, view, palette, time) {
  const { maze } = run;
  const drawAt = (cell, painter) => {
    const point = cellCenter(view, cell);
    painter(point.x, point.y, view.cell);
  };

  for (const id of run.coinsLeft) {
    if (!run.explored.has(id)) continue;
    const [x, y] = id.split(',').map(Number);
    drawAt({ x, y }, (cx, cy, cell) => {
      const bob = Math.sin(time * 3 + x + y) * cell * 0.035;
      glowCircle(ctx, cx, cy + bob, cell * 0.42, '#f6c453', 0.28);
      ctx.fillStyle = '#ffd65c';
      ctx.strokeStyle = '#9a6208'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy + bob, cell * 0.17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8a5600';
      ctx.font = `900 ${Math.max(9, cell * 0.22)}px Georgia`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✦', cx, cy + bob + 1);
    });
  }

  for (const id of run.shardsLeft) {
    if (!run.explored.has(id)) continue;
    const [x, y] = id.split(',').map(Number);
    drawAt({ x, y }, (cx, cy, cell) => {
      const pulse = 1 + Math.sin(time * 4 + x) * 0.1;
      glowCircle(ctx, cx, cy, cell * 0.62, '#a5f3fc', 0.42);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 4); ctx.scale(pulse, pulse);
      ctx.fillStyle = '#a5f3fc'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      const s = cell * 0.22;
      ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.72, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.72, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    });
  }

  if (!run.hasKey && run.explored.has(keyOf(maze.key.x, maze.key.y))) {
    drawAt(maze.key, (cx, cy, cell) => {
      glowCircle(ctx, cx, cy, cell * 0.66, '#f6c453', 0.5);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.55);
      ctx.strokeStyle = '#ffd65c'; ctx.lineWidth = Math.max(3, cell * 0.1); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-cell * 0.16, 0, cell * 0.16, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cell * 0.34, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cell * 0.24, 0); ctx.lineTo(cell * 0.24, cell * 0.16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cell * 0.36, 0); ctx.lineTo(cell * 0.36, cell * 0.22); ctx.stroke();
      ctx.restore();
    });
  }

  for (const [id, type] of maze.traps) {
    if (!run.explored.has(id)) continue;
    const [x, y] = id.split(',').map(Number);
    drawAt({ x, y }, (cx, cy, cell) => {
      if (type === 'moon') {
        glowCircle(ctx, cx, cy, cell * 0.5, '#818cf8', 0.38);
        ctx.fillStyle = '#c7d2fe';
        ctx.font = `900 ${cell * 0.42}px Georgia`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('☾', cx, cy);
      } else {
        ctx.strokeStyle = type === 'ember' ? '#fb923c' : '#a3e635';
        ctx.lineWidth = Math.max(2, cell * 0.07); ctx.lineCap = 'round';
        for (let i = -1; i <= 1; i += 1) {
          ctx.beginPath();
          ctx.moveTo(cx + i * cell * 0.18, cy + cell * 0.24);
          ctx.lineTo(cx + i * cell * 0.1, cy - cell * 0.24);
          ctx.lineTo(cx + i * cell * 0.24, cy + cell * 0.24);
          ctx.stroke();
        }
      }
    });
  }

  maze.portals.forEach((cell, index) => {
    if (!run.explored.has(keyOf(cell.x, cell.y))) return;
    drawAt(cell, (cx, cy, cellSize) => {
      glowCircle(ctx, cx, cy, cellSize * 0.72, index ? '#22d3ee' : '#c084fc', 0.5);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * (index ? -1.4 : 1.4));
      ctx.strokeStyle = index ? '#67e8f9' : '#d8b4fe'; ctx.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath(); ctx.arc(0, 0, cellSize * (0.16 + i * 0.09), i * 2.1, i * 2.1 + 3.7); ctx.stroke();
      }
      ctx.restore();
    });
  });

  for (const id of run.marks) {
    const [x, y] = id.split(',').map(Number);
    drawAt({ x, y }, (cx, cy, cell) => {
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - cell * 0.16, cy - cell * 0.16); ctx.lineTo(cx + cell * 0.16, cy + cell * 0.16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + cell * 0.16, cy - cell * 0.16); ctx.lineTo(cx - cell * 0.16, cy + cell * 0.16); ctx.stroke();
    });
  }

  drawAt(maze.exit, (cx, cy, cell) => {
    const unlocked = run.hasKey && run.shardsLeft.size === 0;
    glowCircle(ctx, cx, cy, cell * 0.95, unlocked ? '#34d399' : palette.glow, unlocked ? 0.62 : 0.34);
    ctx.save(); ctx.translate(cx, cy);
    ctx.fillStyle = unlocked ? '#064e3b' : '#3f3005';
    ctx.strokeStyle = unlocked ? '#6ee7b7' : '#f6c453'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-cell * 0.28, cell * 0.34);
    ctx.lineTo(-cell * 0.28, -cell * 0.08);
    ctx.quadraticCurveTo(0, -cell * 0.46, cell * 0.28, -cell * 0.08);
    ctx.lineTo(cell * 0.28, cell * 0.34);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = unlocked ? '#a7f3d0' : '#ffe08a';
    ctx.font = `900 ${Math.max(10, cell * 0.24)}px Georgia`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('EXIT', 0, cell * 0.08);
    ctx.restore();
  });
}

export function drawPlayer(ctx, run, view, time) {
  const point = cellCenter(view, run.renderPos);
  const cell = view.cell;
  const bob = run.moving ? Math.sin(time * 18) * cell * 0.025 : Math.sin(time * 3) * cell * 0.018;
  glowCircle(ctx, point.x, point.y, cell * 1.05, '#ffe08a', 0.42);
  ctx.save();
  ctx.translate(point.x, point.y + bob);
  ctx.fillStyle = 'rgba(0,0,0,.32)';
  ctx.beginPath(); ctx.ellipse(0, cell * 0.34, cell * 0.27, cell * 0.09, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2563eb';
  ctx.beginPath(); ctx.moveTo(-cell * 0.24, cell * 0.34); ctx.quadraticCurveTo(0, -cell * 0.05, cell * 0.24, cell * 0.34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f6c453';
  ctx.fillRect(-cell * 0.24, cell * 0.2, cell * 0.48, cell * 0.07);
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath(); ctx.arc(0, -cell * 0.13, cell * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14532d';
  ctx.beginPath(); ctx.arc(0, -cell * 0.2, cell * 0.23, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-cell * 0.3, -cell * 0.22, cell * 0.6, cell * 0.07);
  const look = { north: [0, -2], south: [0, 2], west: [-2, 0], east: [2, 0] }[run.facing] || [0, 0];
  ctx.fillStyle = '#172033';
  ctx.beginPath(); ctx.arc(-cell * 0.07 + look[0], -cell * 0.12 + look[1], 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cell * 0.07 + look[0], -cell * 0.12 + look[1], 2.2, 0, Math.PI * 2); ctx.fill();
  const lanternX = run.facing === 'west' ? -cell * 0.34 : cell * 0.34;
  ctx.strokeStyle = '#7c4a12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(run.facing === 'west' ? -cell * 0.16 : cell * 0.16, cell * 0.08); ctx.lineTo(lanternX, cell * 0.16); ctx.stroke();
  ctx.fillStyle = '#ffe08a'; ctx.strokeStyle = '#92400e';
  ctx.beginPath(); ctx.roundRect(lanternX - 6, cell * 0.12, 12, 16, 4); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawSentry(ctx, position, view, time, index) {
  const point = cellCenter(view, position);
  const cell = view.cell;
  glowCircle(ctx, point.x, point.y, cell * 0.72, '#fb7185', 0.34);
  ctx.save();
  ctx.translate(point.x, point.y + Math.sin(time * 5 + index) * 2);
  ctx.fillStyle = '#4c0519';
  ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -cell * 0.36);
  ctx.quadraticCurveTo(cell * 0.34, -cell * 0.08, cell * 0.24, cell * 0.3);
  ctx.lineTo(cell * 0.1, cell * 0.18); ctx.lineTo(0, cell * 0.34); ctx.lineTo(-cell * 0.1, cell * 0.18); ctx.lineTo(-cell * 0.24, cell * 0.3);
  ctx.quadraticCurveTo(-cell * 0.34, -cell * 0.08, 0, -cell * 0.36);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff1f2';
  ctx.beginPath(); ctx.ellipse(0, -cell * 0.08, cell * 0.17, cell * 0.11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e11d48';
  ctx.beginPath(); ctx.arc(Math.sin(time * 3 + index) * 3, -cell * 0.08, cell * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
