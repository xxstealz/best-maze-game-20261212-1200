import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { boardView, drawBackdrop, drawDoor, drawFloor, drawRoute, drawWalls } from './drawMaze.js';
import { drawObjects, drawPlayer, drawSentry } from './drawActors.js';
import { drawEcho, drawParticles } from './drawEffects.js';
import { drawMinimap } from './minimap.js';
import { worldForLevel } from './worlds.js';
import { keyOf } from './utils.js';

export class Renderer {
  constructor(canvas, minimap) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.minimap = minimap;
  }

  view(run) {
    return boardView(run.maze, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  draw(run, time) {
    const world = worldForLevel(run.level.index);
    const palette = world.palette;
    const view = this.view(run);
    const ctx = this.ctx;
    drawBackdrop(ctx, CANVAS_WIDTH, CANVAS_HEIGHT, palette, time);
    drawFloor(ctx, run, view, palette);
    if (run.echo) drawRoute(ctx, run.echo.route, view, 'rgba(103,232,249,.42)', 0.13, true);
    if (run.hintPath.length && time < run.hintUntil) {
      drawRoute(ctx, [run.player, ...run.hintPath], view, 'rgba(255,224,138,.92)', 0.18, true);
    }
    if (run.autoPath.length) drawRoute(ctx, [run.player, ...run.autoPath], view, 'rgba(167,243,208,.55)', 0.11, true);
    drawObjects(ctx, run, view, palette, time);
    drawWalls(ctx, run, view, palette);
    drawDoor(ctx, run, view, palette, time);
    drawEcho(ctx, run, view, time);
    (run.sentryPositions || []).forEach((position, index) => {
      if (run.explored.has(keyOf(position.cell.x, position.cell.y))) {
        drawSentry(ctx, position, view, time, index);
      }
    });
    drawPlayer(ctx, run, view, time);
    drawParticles(ctx, run, view);
    drawMinimap(this.minimap, run, palette);
  }
}
