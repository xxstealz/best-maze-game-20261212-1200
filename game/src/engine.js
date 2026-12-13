import { DIRECTIONS } from './config.js';
import { levelByIndex } from './levels.js';
import { sentryPosition } from './maze.js';
import { directionBetween, findPath, neighbours } from './pathfinding.js';
import { createRun, revealAround } from './state.js';
import { collectHud, updateHud } from './hud.js';
import { completionReward, hintCost } from './economy.js';
import { refreshHonours } from './honours.js';
import { recordFailure, recordWin } from './stats.js';
import { saveProfile } from './storage.js';
import { buyUpgrade, UPGRADES } from './upgrades.js';
import { routeDirections, solveRoute } from './solver.js';
import { burst, updateParticles } from './drawEffects.js';
import { closePanel } from './panels.js';
import { openAtlas } from './atlas.js';
import { openShop } from './shop.js';
import { openHonours } from './honoursPanel.js';
import { openLedger } from './ledger.js';
import { openHelp } from './helpPanel.js';
import { openDefeat, openVictory } from './resultPanel.js';
import { keyOf, sameCell } from './utils.js';
import { worldForLevel } from './worlds.js';

export class Game {
  constructor({ app, canvas, minimap, panelRoot, toast, profile, renderer, sound }) {
    this.app = app;
    this.canvas = canvas;
    this.minimap = minimap;
    this.panelRoot = panelRoot;
    this.toastEl = toast;
    this.profile = profile;
    this.renderer = renderer;
    this.sound = sound;
    this.hud = collectHud();
    this.panelOpen = false;
    this.toastTimer = 0;
    this.lastHud = 0;
    this.globalTime = 0;
    this.levelIndex = Math.max(0, Math.min(14, (profile.unlocked || 1) - 1));
    this.startLevel(this.levelIndex, { countAttempt: false });
  }

  startLevel(index, { countAttempt = true, seed = null } = {}) {
    this.levelIndex = Math.max(0, Math.min(14, index));
    const level = levelByIndex(this.levelIndex);
    this.run = createRun(level, this.profile, seed);
    this.run.trapsTriggered = new Set();
    revealAround(this.run, this.profile);
    this.updateSentries();
    this.closePanels();
    const world = worldForLevel(level.index);
    this.app.className = `app ${world.themeClass}`;
    if (countAttempt) {
      this.profile.stats.attempts += 1;
      saveProfile(this.profile);
    }
    updateHud(this.hud, this.run, this.profile);
  }

  toast(message) {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('show'), 2400);
  }

  closePanels() {
    closePanel(this.panelRoot);
    this.panelOpen = false;
  }

  panelCallbacks() {
    return {
      close: () => this.closePanels(),
      startLevel: (index) => this.startLevel(index),
      openShop: () => this.openShop(),
      openAtlas: () => this.openAtlas(),
      buy: (id) => this.buy(id),
      next: () => {
        if (this.levelIndex >= 14) this.openAtlas();
        else this.startLevel(this.levelIndex + 1);
      },
      retry: () => this.startLevel(this.levelIndex, { seed: this.run.seed }),
      echo: () => this.startEcho(),
    };
  }

  openAtlas() {
    this.panelOpen = true;
    openAtlas(this.panelRoot, this.profile, this.levelIndex, this.panelCallbacks());
  }

  openShop() {
    this.panelOpen = true;
    openShop(this.panelRoot, this.profile, this.panelCallbacks());
  }

  openHonours() {
    this.panelOpen = true;
    openHonours(this.panelRoot, this.profile, this.panelCallbacks());
  }

  openLedger() {
    this.panelOpen = true;
    openLedger(this.panelRoot, this.profile, this.panelCallbacks());
  }

  openHelp() {
    this.panelOpen = true;
    openHelp(this.panelRoot, this.panelCallbacks());
  }

  buy(id) {
    const upgrade = UPGRADES.find((item) => item.id === id);
    if (!upgrade || !buyUpgrade(this.profile, upgrade)) {
      this.toast('Not enough lumen for that upgrade.');
      return;
    }
    saveProfile(this.profile);
    this.toast(`${upgrade.name} upgraded.`);
    this.sound.key();
    this.openShop();
    updateHud(this.hud, this.run, this.profile);
  }

  frame(timestamp) {
    if (!this.lastFrame) this.lastFrame = timestamp;
    const dt = Math.min(0.05, (timestamp - this.lastFrame) / 1000);
    this.lastFrame = timestamp;
    this.globalTime += dt;
    this.update(dt);
    this.renderer.draw(this.run, this.globalTime);
    if (timestamp - this.lastHud > 90) {
      this.lastHud = timestamp;
      updateHud(this.hud, this.run, this.profile);
    }
  }

  update(dt) {
    const run = this.run;
    if (run.frozen) return;
    updateParticles(run, dt);
    if (run.echo) {
      run.echo.progress += dt * 5.2;
      if (run.echo.progress >= run.echo.route.length - 1) {
        run.echo.progress = run.echo.route.length - 1;
      }
    }
    if (this.panelOpen || run.paused || run.finished) return;
    run.hurtCooldown = Math.max(0, run.hurtCooldown - dt);
    run.portalCooldown = Math.max(0, run.portalCooldown - dt);
    if (run.started) run.elapsed += dt;
    this.updateSentries();
    this.updateMovement(dt);
    this.checkSentryContact();
  }

  updateSentries() {
    this.run.sentryPositions = this.run.maze.sentries.map((sentry) => sentryPosition(sentry, this.run.elapsed));
  }

  move(direction) {
    const run = this.run;
    if (this.panelOpen || run.finished) return;
    run.paused = false;
    run.autoPath = [];
    run.queuedDirection = direction;
    run.facing = direction;
  }

  updateMovement(dt) {
    const run = this.run;
    if (!run.moving) {
      let direction = run.queuedDirection;
      run.queuedDirection = null;
      if (!direction && run.autoPath.length) {
        direction = directionBetween(run.player, run.autoPath[0]);
      }
      if (direction) this.tryMove(direction);
      if (!run.moving) return;
    }
    const boots = this.profile.upgrades.boots || 0;
    const slowed = run.elapsed < run.slowUntil ? 0.52 : 1;
    const speed = (5.1 + boots * 0.62) * slowed;
    run.moving.progress += dt * speed;
    const t = Math.min(1, run.moving.progress);
    run.renderPos = {
      x: run.moving.from.x + (run.moving.to.x - run.moving.from.x) * t,
      y: run.moving.from.y + (run.moving.to.y - run.moving.from.y) * t,
    };
    if (t >= 1) {
      const arrived = run.moving.to;
      const wasAuto = run.autoPath.length && sameCell(run.autoPath[0], arrived);
      run.moving = null;
      if (wasAuto) run.autoPath.shift();
      this.arrive(arrived);
    }
  }

  tryMove(direction) {
    const run = this.run;
    const option = neighbours(run.maze, run.player, { hasKey: run.hasKey })
      .find((item) => item.direction === direction);
    run.facing = direction;
    if (!option) {
      const dir = DIRECTIONS[direction];
      const target = { x: run.player.x + dir.dx, y: run.player.y + dir.dy };
      const lockedDoor = run.maze.door
        && ((sameCell(run.player, run.maze.door.a) && sameCell(target, run.maze.door.b))
          || (sameCell(run.player, run.maze.door.b) && sameCell(target, run.maze.door.a)));
      this.toast(lockedDoor && !run.hasKey ? 'Locked. The brass key is somewhere behind you.' : 'A wall blocks that turn.');
      run.autoPath = [];
      return false;
    }
    run.started = true;
    run.moving = { from: { ...run.player }, to: option.cell, progress: 0 };
    return true;
  }

  arrive(cell) {
    const run = this.run;
    run.player = { ...cell };
    run.renderPos = { ...cell };
    run.steps += 1;
    run.trail.push({ ...cell });
    revealAround(run, this.profile);
    if (run.steps % 2 === 0) this.sound.step();
    this.collectAt(cell);
    this.collectMagnet();
    this.triggerTrap(cell);
    if (run.finished) return;
    this.triggerPortal(cell);
    if (sameCell(cell, run.maze.exit)) {
      if (run.hasKey && run.shardsLeft.size === 0) this.win();
      else this.toast(`The exit needs ${run.hasKey ? '' : 'the brass key and '}${run.shardsLeft.size} more shard${run.shardsLeft.size === 1 ? '' : 's'}.`);
    }
  }

  collectAt(cell) {
    const run = this.run;
    const id = keyOf(cell.x, cell.y);
    if (run.coinsLeft.delete(id)) {
      run.coins += 1;
      this.profile.stats.coins += 1;
      burst(run, cell, '#ffd65c', 10, '+25');
      this.sound.coin();
    }
    if (run.shardsLeft.delete(id)) {
      run.shards += 1;
      this.profile.stats.shards += 1;
      burst(run, cell, '#a5f3fc', 24, 'STAR SHARD');
      this.toast(`Star shard gathered · ${run.shards} of ${run.shards + run.shardsLeft.size}`);
      this.sound.shard();
    }
    if (!run.hasKey && sameCell(cell, run.maze.key)) {
      run.hasKey = true;
      burst(run, cell, '#f6c453', 28, 'BRASS KEY');
      this.toast('Brass key found — the gated door will open.');
      this.sound.key();
    }
    saveProfile(this.profile);
  }

  collectMagnet() {
    const rank = this.profile.upgrades.magnet || 0;
    if (!rank) return;
    const { x, y } = this.run.player;
    for (let yy = y - rank; yy <= y + rank; yy += 1) {
      for (let xx = x - rank; xx <= x + rank; xx += 1) {
        const id = keyOf(xx, yy);
        if (this.run.explored.has(id) && this.run.coinsLeft.delete(id)) {
          this.run.coins += 1;
          this.profile.stats.coins += 1;
          burst(this.run, { x: xx, y: yy }, '#ffd65c', 5);
        }
      }
    }
  }

  triggerTrap(cell) {
    const run = this.run;
    const id = keyOf(cell.x, cell.y);
    const type = run.maze.traps.get(id);
    if (!type || run.trapsTriggered.has(id)) return;
    run.trapsTriggered.add(id);
    if (type === 'moon') {
      run.elapsed = Math.max(0, run.elapsed - 8);
      if (run.hearts < run.maxHearts) run.hearts += 1;
      burst(run, cell, '#c7d2fe', 22, 'MOON RUNE −8s');
      this.toast('Moon rune: time folds back and the lantern steadies.');
      this.sound.portal();
      return;
    }
    this.profile.stats.traps += 1;
    run.slowUntil = run.elapsed + 2.6;
    this.damage(1, type === 'ember' ? 'An ember grate burned the chart.' : 'Thorns tore the expedition pack.', false);
  }

  triggerPortal(cell) {
    const run = this.run;
    if (run.portalCooldown > 0 || run.maze.portals.length !== 2) return;
    const index = run.maze.portals.findIndex((portal) => sameCell(portal, cell));
    if (index < 0) return;
    if (!run.hasKey) {
      run.portalCooldown = 1;
      this.toast('The portal is sealed until the brass key turns.');
      return;
    }
    const target = run.maze.portals[1 - index];
    run.player = { ...target };
    run.renderPos = { ...target };
    run.trail.push({ ...target });
    run.portalCooldown = 2;
    run.autoPath = [];
    this.profile.stats.portals += 1;
    revealAround(run, this.profile);
    burst(run, target, '#67e8f9', 30, 'PORTAL');
    this.toast('The portal folds the maze around you.');
    this.sound.portal();
    saveProfile(this.profile);
  }

  checkSentryContact() {
    const run = this.run;
    if (!run.started || run.finished || run.hurtCooldown > 0) return;
    const caught = (run.sentryPositions || []).some((position) => {
      const dx = position.x - run.renderPos.x;
      const dy = position.y - run.renderPos.y;
      return Math.hypot(dx, dy) < 0.42;
    });
    if (!caught) return;
    run.catches += 1;
    this.profile.stats.catches += 1;
    this.damage(1, 'A sentry caught the cartographer.', true);
  }

  damage(amount, reason, resetToStart) {
    const run = this.run;
    if (run.hurtCooldown > 0 || run.finished) return;
    run.hearts -= amount;
    run.hurtCooldown = 1.25;
    run.autoPath = [];
    run.moving = null;
    burst(run, run.player, '#fb7185', 24, '−1 ♥');
    this.sound.hurt();
    if (run.hearts <= 0) {
      this.defeat(reason);
      return;
    }
    if (resetToStart) {
      run.player = { ...run.maze.start };
      run.renderPos = { ...run.maze.start };
      run.trail.push({ ...run.maze.start });
      revealAround(run, this.profile);
      this.toast('Caught! Back to the first ink, one heart lighter.');
    } else {
      this.toast(reason);
    }
    saveProfile(this.profile);
  }

  chartTo(cell) {
    const run = this.run;
    if (this.panelOpen || run.finished || run.moving) return;
    if (cell.x < 0 || cell.y < 0 || cell.x >= run.maze.cols || cell.y >= run.maze.rows) return;
    if (!run.explored.has(keyOf(cell.x, cell.y))) {
      this.toast('That tile is still uninked. Explore closer first.');
      return;
    }
    const path = findPath(run.maze, run.player, cell, { hasKey: run.hasKey });
    if (!path || path.length < 2) {
      this.toast(path ? 'You are already there.' : 'No open route to that tile yet.');
      return;
    }
    run.started = true;
    run.paused = false;
    run.autoPath = path.slice(1);
    this.toast(`Route charted · ${run.autoPath.length} steps.`);
  }

  hint() {
    const run = this.run;
    if (this.panelOpen || run.finished) return;
    const cost = hintCost(this.profile, run.hintsUsed);
    if (this.profile.purse < cost) {
      this.toast('Not enough lumen for a compass hint.');
      return;
    }
    const route = solveRoute(run.maze, run.player, run.hasKey, run.shardsLeft);
    if (!route) return;
    this.profile.purse -= cost;
    run.hintsUsed += 1;
    this.profile.stats.hints += 1;
    const length = 7 + (this.profile.upgrades.compass || 0) * 4;
    run.hintPath = route.slice(1, length + 1);
    run.hintUntil = this.globalTime + 6;
    const directions = routeDirections(route).slice(0, 6).join(' → ');
    this.hud['tool-text'].textContent = `Compass: ${directions}. Gold dashes mark the next turns.`;
    this.toast(cost ? `Compass hint · −${cost} lumen` : 'First compass hint is free.');
    this.sound.shard();
    saveProfile(this.profile);
  }

  startEcho() {
    const route = solveRoute(this.run.maze, this.run.maze.start, false, new Set(this.run.maze.shards));
    if (!route) return;
    this.closePanels();
    this.run.echo = { route, progress: 0 };
    this.hud['tool-text'].textContent = `Echo route: ${route.length - 1} clean steps from first ink to exit.`;
    this.toast('Echo replay: watch the solver\'s clean route.');
    this.sound.portal();
  }

  mark() {
    const id = keyOf(this.run.player.x, this.run.player.y);
    if (this.run.marks.has(id)) this.run.marks.delete(id);
    else this.run.marks.add(id);
    this.toast(this.run.marks.has(id) ? 'Chalk mark placed.' : 'Chalk mark rubbed out.');
  }

  restart() {
    this.startLevel(this.levelIndex, { seed: this.run.seed });
    this.toast('Same seed, fresh ink. Fix the route.');
  }

  pause() {
    if (this.panelOpen) {
      this.closePanels();
      return;
    }
    this.run.paused = !this.run.paused;
    this.toast(this.run.paused ? 'Paused. Press P or Space to resume.' : 'Exploring again.');
  }

  primary() {
    if (this.panelOpen) this.closePanels();
    else if (this.run.paused) this.pause();
    else if (!this.run.started) this.toast('Move with WASD, arrows, swipe, or click an explored tile.');
  }

  win() {
    const run = this.run;
    run.finished = true;
    run.moving = null;
    run.autoPath = [];
    const result = completionReward(run.level, run);
    this.profile.purse += result.lumen;
    this.profile.stats.wins += 1;
    this.profile.stats.totalTime += run.elapsed;
    this.profile.stats.totalSteps += run.steps;
    recordWin(this.profile, run.level, run, result);
    const fresh = refreshHonours(this.profile);
    saveProfile(this.profile);
    burst(run, run.maze.exit, '#6ee7b7', 46, 'EXIT OPEN');
    burst(run, run.player, '#ffd65c', 36);
    this.sound.win();
    this.panelOpen = true;
    openVictory(this.panelRoot, run, result, this.panelCallbacks());
    if (fresh.length) this.toast(`Honour earned: ${fresh.map((h) => h.name).join(', ')}`);
    updateHud(this.hud, run, this.profile);
  }

  defeat(reason) {
    const run = this.run;
    run.finished = true;
    run.moving = null;
    run.autoPath = [];
    this.profile.stats.totalTime += run.elapsed;
    this.profile.stats.totalSteps += run.steps;
    recordFailure(this.profile, run.level, reason, run);
    refreshHonours(this.profile);
    saveProfile(this.profile);
    this.sound.lose();
    this.panelOpen = true;
    openDefeat(this.panelRoot, run, reason, this.panelCallbacks());
    updateHud(this.hud, run, this.profile);
  }
}
