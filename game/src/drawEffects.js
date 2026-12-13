import { cellCenter } from './drawMaze.js';

export function burst(run, cell, colour, count = 16, label = '') {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.25;
    const speed = 0.7 + Math.random() * 1.5;
    run.particles.push({
      x: cell.x + 0.5, y: cell.y + 0.5,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.35,
      life: 0.75, maxLife: 0.75, colour, size: 2 + Math.random() * 3,
    });
  }
  if (label) {
    run.particles.push({
      x: cell.x + 0.5, y: cell.y + 0.15, vx: 0, vy: -0.75,
      life: 1.15, maxLife: 1.15, colour, size: 15, label,
    });
  }
}

export function updateParticles(run, dt) {
  for (const particle of run.particles) {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    if (!particle.label) particle.vy += 1.8 * dt;
  }
  run.particles = run.particles.filter((particle) => particle.life > 0);
}

export function drawParticles(ctx, run, view) {
  ctx.save();
  for (const particle of run.particles) {
    const alpha = Math.max(0, particle.life / particle.maxLife);
    const x = view.x + particle.x * view.cell;
    const y = view.y + particle.y * view.cell;
    ctx.globalAlpha = alpha;
    if (particle.label) {
      ctx.fillStyle = particle.colour;
      ctx.font = `900 ${particle.size}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,.65)';
      ctx.shadowBlur = 5;
      ctx.fillText(particle.label, x, y);
    } else {
      ctx.fillStyle = particle.colour;
      ctx.beginPath(); ctx.arc(x, y, particle.size, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawEcho(ctx, run, view, time) {
  if (!run.echo || run.echo.route.length < 2) return;
  const route = run.echo.route;
  const progress = Math.min(route.length - 1, run.echo.progress);
  const index = Math.min(route.length - 2, Math.floor(progress));
  const frac = progress - index;
  const a = route[index];
  const b = route[index + 1];
  const ghost = { x: a.x + (b.x - a.x) * frac, y: a.y + (b.y - a.y) * frac };
  const point = cellCenter(view, ghost);
  ctx.save();
  ctx.globalAlpha = 0.78;
  ctx.fillStyle = '#a5f3fc';
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(point.x, point.y + Math.sin(time * 6) * 2, view.cell * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#083344';
  ctx.beginPath(); ctx.arc(point.x - 4, point.y - 2, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(point.x + 4, point.y - 2, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
