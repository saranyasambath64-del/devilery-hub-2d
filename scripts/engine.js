import { CANVAS_WIDTH, CANVAS_HEIGHT } from './constants.js';
import { LEVELS } from './levels.js';
import { Player, Package, DeliveryZone, Obstacle, Particle } from './entities.js';
import { Renderer } from './renderer.js';
import { AudioManager } from './audioManager.js';

export class GameEngine {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ui = ui;

    this.renderer = new Renderer(this.ctx, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.audio = new AudioManager();

    this.levelIndex = 0;
    this.score = 0;
    this.delivered = 0;
    this.timeLeft = 0;
    this.spawnTimer = 0;
    this.packageSeq = 1;

    this.isRunning = false;
    this.isPaused = false;
    this.lastTimestamp = 0;

    this.keys = new Set();
    this.player = new Player(480, 375);
    this.zones = [];
    this.obstacles = [];
    this.packages = [];
    this.particles = [];

    this._bindEvents();
    this.loadLevel(0);
    this.renderer.render(this._getRenderState());
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      this.keys.add(key);

      if (key === 'p' || key === 'escape') {
        if (this.isRunning) this.togglePause();
      }
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });
  }

  loadLevel(index) {
    this.levelIndex = index;
    const level = LEVELS[this.levelIndex];

    this.delivered = 0;
    this.timeLeft = level.duration;
    this.spawnTimer = 0.6;
    this.packages = [];
    this.particles = [];

    this.player.reset(level.playerStart.x, level.playerStart.y);
    this.zones = level.zones.map((z) => new DeliveryZone(z));
    this.obstacles = level.obstacles.map((o) => new Obstacle(o));

    this._updateHud();
  }

  start() {
    this.isRunning = true;
    this.isPaused = false;
    this.ui.hideOverlay();
    this.lastTimestamp = performance.now();
    requestAnimationFrame((ts) => this._loop(ts));
  }

  restartGame() {
    this.score = 0;
    this.loadLevel(0);
    this.start();
  }

  togglePause() {
    if (!this.isRunning) return;
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.ui.showOverlay('Paused', 'Take a breather! Press Resume or P to continue.', 'Resume', false);
    } else {
      this.ui.hideOverlay();
      this.lastTimestamp = performance.now();
      requestAnimationFrame((ts) => this._loop(ts));
    }
  }

  toggleMute() {
    return this.audio.toggleMute();
  }

  _loop(timestamp) {
    if (!this.isRunning || this.isPaused) return;

    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
    this.lastTimestamp = timestamp;

    this._update(dt);
    this.renderer.render(this._getRenderState());

    if (this.isRunning && !this.isPaused) {
      requestAnimationFrame((ts) => this._loop(ts));
    }
  }

  _update(dt) {
    const level = LEVELS[this.levelIndex];

    // Countdown timer
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.isRunning = false;
      this._updateHud();
      this.ui.showOverlay(
        'Time Up!',
        `You delivered ${this.delivered} / ${level.targetDeliveries} packages with a score of ${this.score}.`,
        'Try Again',
        true
      );
      return;
    }

    // Spawn packages at hub
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.packages.length < level.maxPackagesAtHub) {
      this._spawnPackage(level);
      this.spawnTimer = level.spawnInterval;
    }

    // Update moving obstacles
    for (const obs of this.obstacles) {
      obs.update(dt);
    }

    // Update player movement
    this._updatePlayer(dt);

    // Update packages TTL
    for (let i = this.packages.length - 1; i >= 0; i--) {
      this.packages[i].ttl -= dt;
      if (this.packages[i].ttl <= 0) {
        this.packages.splice(i, 1);
        this.audio.playExpired();
      }
    }

    // Check pickups & dropoffs
    this._handlePickups();
    this._handleDropoffs(level);

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(dt);
      if (this.particles[i].life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    this._updateHud();
  }

  _updatePlayer(dt) {
    let dx = 0;
    let dy = 0;

    if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      this.player.angle = Math.atan2(dy, dx);
    }

    const prevX = this.player.x;
    const prevY = this.player.y;

    // Move X and check collisions
    this.player.x += dx * this.player.speed * dt;
    this.player.x = Math.max(20, Math.min(CANVAS_WIDTH - 20, this.player.x));
    if (this._collidesWithObstacles()) {
      this.player.x = prevX;
    }

    // Move Y and check collisions
    this.player.y += dy * this.player.speed * dt;
    this.player.y = Math.max(20, Math.min(CANVAS_HEIGHT - 20, this.player.y));
    if (this._collidesWithObstacles()) {
      this.player.y = prevY;
    }
  }

  _collidesWithObstacles() {
    const b = this.player.getBounds();
    for (const obs of this.obstacles) {
      if (
        b.right > obs.x &&
        b.left < obs.x + obs.width &&
        b.bottom > obs.y &&
        b.top < obs.y + obs.height
      ) {
        return true;
      }
    }
    return false;
  }

  _spawnPackage(level) {
    const zone = this.zones[Math.floor(Math.random() * this.zones.length)];
    const pad = 20;
    const x = level.hub.x + pad + Math.random() * (level.hub.width - pad * 2);
    const y = level.hub.y + pad + Math.random() * (level.hub.height - pad * 2);

    this.packages.push(
      new Package({
        id: this.packageSeq++,
        x,
        y,
        zoneId: zone.id,
        color: zone.color,
        label: zone.label,
        ttl: level.packageTtl,
      })
    );
  }

  _handlePickups() {
    if (this.player.cargo.length >= this.player.maxCargo) return;

    for (let i = this.packages.length - 1; i >= 0; i--) {
      const pkg = this.packages[i];
      const dist = Math.hypot(this.player.x - pkg.x, this.player.y - pkg.y);
      if (dist < 28 && this.player.cargo.length < this.player.maxCargo) {
        this.player.cargo.push(pkg);
        this.packages.splice(i, 1);
        this.audio.playPickup();
        this._spawnParticles(pkg.x, pkg.y, pkg.color, 6);
      }
    }
  }

  _handleDropoffs(level) {
    if (this.player.cargo.length === 0) return;

    for (const zone of this.zones) {
      const insideZone =
        this.player.x >= zone.x &&
        this.player.x <= zone.x + zone.width &&
        this.player.y >= zone.y &&
        this.player.y <= zone.y + zone.height;

      if (!insideZone) continue;

      for (let i = this.player.cargo.length - 1; i >= 0; i--) {
        if (this.player.cargo[i].zoneId === zone.id) {
          this.player.cargo.splice(i, 1);
          this.delivered += 1;
          this.score += 100;
          this.audio.playDropoff();
          this._spawnParticles(this.player.x, this.player.y, zone.color, 12);

          if (this.delivered >= level.targetDeliveries) {
            this._onLevelComplete();
            return;
          }
        }
      }
    }
  }

  _onLevelComplete() {
    this.isRunning = false;
    this.audio.playLevelComplete();

    if (this.levelIndex + 1 < LEVELS.length) {
      const nextLevel = LEVELS[this.levelIndex + 1];
      this.loadLevel(this.levelIndex + 1);
      this.ui.showOverlay(
        'Level Complete!',
        `Great job! Ready for ${nextLevel.name}? ${nextLevel.description}`,
        'Start Level 2',
        false
      );
    } else {
      this.ui.showOverlay(
        'All Levels Complete!',
        `You mastered Delivery Hub with a final score of ${this.score}!`,
        'Play Again',
        true
      );
    }
  }

  _spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(x, y, color));
    }
  }

  _getRenderState() {
    return {
      hub: LEVELS[this.levelIndex].hub,
      zones: this.zones,
      obstacles: this.obstacles,
      packages: this.packages,
      player: this.player,
      particles: this.particles,
    };
  }

  _updateHud() {
    const level = LEVELS[this.levelIndex];
    this.ui.updateHud({
      level: `${this.levelIndex + 1} / ${LEVELS.length}`,
      score: this.score,
      delivered: `${this.delivered} / ${level.targetDeliveries}`,
      cargo:
        this.player.cargo.length === 0
          ? 'Empty'
          : this.player.cargo.map((c) => c.label).join(', '),
      time: `${Math.ceil(this.timeLeft)}s`,
    });
  }
}
