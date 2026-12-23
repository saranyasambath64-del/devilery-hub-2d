import { CANVAS_WIDTH, CANVAS_HEIGHT } from './constants.js';
import { Player, Particle } from './entities.js';
import { Renderer } from './renderer.js';
import { AudioManager } from './audioManager.js';
import { PlayerControls } from './playerControls.js';
import { PackageManager } from './packageManager.js';
import { ConveyorSystem } from './conveyorSystem.js';
import { RouteManager } from './routeManager.js';
import { CollisionSystem } from './collisionSystem.js';
import { ScoreManager } from './scoreManager.js';
import { TimerManager } from './timerManager.js';
import { LevelManager } from './levelManager.js';
import { TutorialManager } from './tutorialManager.js';
import { HazardManager } from './hazardManager.js';

export class GameEngine {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ui = ui;

    this.renderer = new Renderer(this.ctx, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.audio = new AudioManager();
    this.controls = new PlayerControls(this.canvas);
    this.packageManager = new PackageManager(this.audio);
    this.conveyorSystem = new ConveyorSystem();
    this.routeManager = new RouteManager();
    this.scoreManager = new ScoreManager();
    this.timerManager = new TimerManager();
    this.levelManager = new LevelManager();
    this.tutorialManager = new TutorialManager();
    this.hazardManager = new HazardManager();

    this.state = 'MENU'; // 'MENU' | 'TUTORIAL' | 'PLAYING' | 'PAUSED' | 'LEVEL_COMPLETE' | 'GAME_OVER' | 'VICTORY'
    this.isRunning = false;
    this.isPaused = false;
    this.lastTimestamp = 0;
    this.elapsedTime = 0;
    this.maxMistakes = 5;

    this.player = new Player(480, 375);
    this.zones = [];
    this.obstacles = [];
    this.particles = [];
    this.selectedPackageId = null;

    this.controls.onPause(() => {
      if (this.isRunning) this.togglePause();
    });

    this.canvas.addEventListener('click', (e) => this._handleCanvasClick(e));

    this.loadLevel(0);
    this._startIdleLoop();
  }

  _startIdleLoop() {
    const animateIdle = (ts) => {
      if (this.isRunning) return;
      this.elapsedTime = ts / 1000;
      this.renderer.render(this._getRenderState());
      requestAnimationFrame(animateIdle);
    };
    requestAnimationFrame(animateIdle);
  }

  loadLevel(index) {
    const { level, zones, obstacles } = this.levelManager.loadLevel(index);
    this.zones = zones;
    this.obstacles = obstacles;
    this.particles = [];

    this.scoreManager.resetLevel();
    this.timerManager.reset(level.duration);
    this.packageManager.reset(0.6);
    this.conveyorSystem.reset(level.hub, level.id);
    this.routeManager.setZones(this.zones);
    this.player.reset(level.playerStart.x, level.playerStart.y);
    this.tutorialManager.reset(index);
    this.hazardManager.reset(level.id);

    this._updateHud();
  }

  start() {
    this.isRunning = true;
    this.isPaused = false;
    this.state = this.levelManager.levelIndex === 0 ? 'TUTORIAL' : 'PLAYING';
    this.ui.hideOverlay();
    this.lastTimestamp = performance.now();
    requestAnimationFrame((ts) => this._loop(ts));
  }

  returnToMenu() {
    this.isRunning = false;
    this.isPaused = false;
    this.state = 'MENU';
    this.scoreManager.resetAll();
    this.loadLevel(0);
    this.ui.showOverlay(
      'DELIVERY HUB',
      'Sort, load, and dispatch packages across the warehouse before time runs out.',
      'Start Game',
      false,
      false
    );
    this._startIdleLoop();
  }

  restartGame() {
    this.scoreManager.resetAll();
    this.loadLevel(0);
    this.start();
  }

  togglePause() {
    if (!this.isRunning) return;
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.state = 'PAUSED';
      this.ui.showOverlay('Paused', 'Take a breather! Press Resume or P to continue.', 'Resume', true, true);
    } else {
      this.state = this.levelManager.levelIndex === 0 ? 'TUTORIAL' : 'PLAYING';
      this.ui.hideOverlay();
      this.lastTimestamp = performance.now();
      requestAnimationFrame((ts) => this._loop(ts));
    }
  }

  toggleMute() {
    return this.audio.toggleMute();
  }

  setVolume(value) {
    this.audio.setVolume(value);
  }

  _loop(timestamp) {
    if (!this.isRunning || this.isPaused) return;

    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
    this.lastTimestamp = timestamp;
    this.elapsedTime += dt;

    this._update(dt);
    this.renderer.render(this._getRenderState());

    if (this.isRunning && !this.isPaused) {
      requestAnimationFrame((ts) => this._loop(ts));
    }
  }

  _update(dt) {
    const level = this.levelManager.getCurrentLevel();

    // Timer
    if (this.timerManager.update(dt)) {
      this.isRunning = false;
      this._updateHud();
      this.ui.showOverlay(
        'Time Up!',
        `You delivered ${this.scoreManager.delivered} / ${level.targetDeliveries} packages with a score of ${this.scoreManager.score}.`,
        'Try Again',
        true
      );
      return;
    }

    // Packages, Conveyor, Hazards & Routes
    this.hazardManager.update(dt, this.zones);
    this.packageManager.update(dt, level, this.zones, this.scoreManager.delivered, () => {
      this.scoreManager.recordFailed();
    });
    if (!this.hazardManager.isConveyorJammed()) {
      this.conveyorSystem.update(dt, this.packageManager.packages, level.hub);
    }
    CollisionSystem.resolvePackageOverlap(this.packageManager.packages, level.hub);
    this.routeManager.update(dt);

    // Moving obstacles
    for (const obs of this.obstacles) {
      obs.update(dt);
    }

    // Player movement & collision
    this._updatePlayer(dt);

    // Pickups & Dropoffs
    this.packageManager.handlePickups(this.player, (pkg) => {
      this._spawnParticles(pkg.x, pkg.y, pkg.color, 6);
      this.tutorialManager.onPackageSelectedOrPickedUp();
    });

    this.routeManager.handleDropoffs(this.player, (zone) => {
      this.scoreManager.recordDelivery(100);
      this.audio.playDropoff();
      this._spawnParticles(this.player.x, this.player.y, zone.color, 12);
      this.tutorialManager.onPackageDelivered(this.scoreManager.delivered);

      if (this.scoreManager.delivered >= level.targetDeliveries) {
        this._onLevelComplete();
      }
    });

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(dt);
      if (this.particles[i].life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    this._updateHud();
  }

  _updatePlayer(dt) {
    const { dx, dy } = this.controls.getMovementVector(this.player.x, this.player.y);

    if (dx !== 0 || dy !== 0) {
      this.player.angle = Math.atan2(dy, dx);
    }

    const prevX = this.player.x;
    const prevY = this.player.y;

    this.player.x += dx * this.player.speed * dt;
    this.player.x = Math.max(20, Math.min(CANVAS_WIDTH - 20, this.player.x));
    if (CollisionSystem.collidesWithObstacles(this.player, this.obstacles)) {
      this.player.x = prevX;
    }

    this.player.y += dy * this.player.speed * dt;
    this.player.y = Math.max(20, Math.min(CANVAS_HEIGHT - 20, this.player.y));
    if (CollisionSystem.collidesWithObstacles(this.player, this.obstacles)) {
      this.player.y = prevY;
    }
  }

  _onLevelComplete() {
    this.isRunning = false;
    this.audio.playLevelComplete();
    this.scoreManager.applyTimeBonus(this.timerManager.getRemainingSeconds());
    const summary = this.scoreManager.getBreakdownText();

    if (this.levelManager.hasNextLevel()) {
      this.state = 'LEVEL_COMPLETE';
      this.loadLevel(this.levelManager.levelIndex + 1);
      this.ui.showOverlay(
        'Level 1 Complete!',
        summary,
        'Continue to Level 2',
        false,
        true
      );
    } else {
      this.state = 'VICTORY';
      this.ui.showOverlay(
        'All Levels Complete!',
        summary,
        'Play Again',
        true,
        true
      );
    }
  }

  _spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(x, y, color));
    }
  }

  _handleCanvasClick(e) {
    if (!this.isRunning || this.isPaused) return;

    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    // 1. Check if clicking a package to select it
    for (const pkg of this.packageManager.packages) {
      if (CollisionSystem.pointInCircle(clickX, clickY, pkg.x, pkg.y, pkg.radius + 8)) {
        this.selectedPackageId = pkg.id;
        this.controls.mouseTarget = null;
        this.audio.playPickup();
        this.tutorialManager.onPackageSelectedOrPickedUp();
        return;
      }
    }

    // 2. If a package is selected, check if clicking a sorting/delivery station
    if (this.selectedPackageId) {
      const selectedPkg = this.packageManager.packages.find(
        (p) => p.id === this.selectedPackageId
      );

      for (const zone of this.zones) {
        const insideZone = CollisionSystem.pointInRect(clickX, clickY, zone);

        if (insideZone && selectedPkg) {
          this.controls.mouseTarget = null;
          if (this.hazardManager.isZoneBlocked(zone.id)) {
            this.audio.playExpired();
            this._spawnParticles(clickX, clickY, '#f59e0b', 10);
            return;
          }
          const result = this.routeManager.validateAndAssign(selectedPkg, zone);
          if (result.valid) {
            // Valid assignment
            const idx = this.packageManager.packages.indexOf(selectedPkg);
            if (idx !== -1) this.packageManager.packages.splice(idx, 1);
            this.selectedPackageId = null;
            this.scoreManager.recordDelivery(100, selectedPkg.priority);
            this.audio.playDropoff();
            this._spawnParticles(zone.x + zone.width / 2, zone.y + zone.height / 2, zone.color, 14);
            this.tutorialManager.onPackageDelivered(this.scoreManager.delivered);
            this._updateHud();

            const level = this.levelManager.getCurrentLevel();
            if (this.scoreManager.delivered >= level.targetDeliveries) {
              this._onLevelComplete();
            }
          } else {
            // Invalid assignment: prevent, track, and show red feedback
            this.scoreManager.recordIncorrect();
            this.audio.playExpired();
            this._spawnParticles(clickX, clickY, '#ef4444', 10);

            if (this.scoreManager.incorrectAssignments >= this.maxMistakes) {
              this.isRunning = false;
              this._updateHud();
              this.ui.showOverlay(
                'Too Many Mistakes!',
                `You made ${this.scoreManager.incorrectAssignments} incorrect route assignments. Final score: ${this.scoreManager.score}.`,
                'Try Again',
                true
              );
            }
          }
          return;
        }
      }

      // Clicked elsewhere: deselect package
      this.selectedPackageId = null;
    }
  }

  _getRenderState() {
    return {
      hub: this.levelManager.getCurrentLevel().hub,
      levelId: this.levelManager.getCurrentLevel().id,
      belts: this.conveyorSystem.belts,
      zones: this.zones,
      obstacles: this.obstacles,
      packages: this.packageManager.packages,
      player: this.player,
      particles: this.particles,
      time: this.elapsedTime,
      mouseTarget: this.controls.mouseTarget,
      selectedPackageId: this.selectedPackageId,
      confirmation: this.routeManager.confirmation,
      tutorialBanner: this.isRunning ? this.tutorialManager.getBanner() : null,
      hazard: this.isRunning ? this.hazardManager.getState() : null,
    };
  }

  _updateHud() {
    const level = this.levelManager.getCurrentLevel();
    const totalPackages = this.packageManager.packages.length + this.player.cargo.length;
    const remaining = Math.max(0, level.targetDeliveries - this.scoreManager.delivered);
    const progressPercent = Math.min(
      100,
      Math.round((this.scoreManager.delivered / level.targetDeliveries) * 100)
    );

    const hazard = this.hazardManager.getState();
    let hazardText = 'Clear';
    let hazardClass = 'status-clear';
    if (hazard) {
      hazardText = hazard.phase === 'WARNING' ? 'Warning' : 'Active!';
      hazardClass = hazard.phase === 'WARNING' ? 'status-warning' : 'status-active';
    }

    this.ui.updateHud({
      level: `${this.levelManager.levelIndex + 1} / ${this.levelManager.getTotalLevels()}`,
      objective: `Objective: Deliver ${remaining} more`,
      score: this.scoreManager.score,
      totalPackages,
      delivered: `${this.scoreManager.delivered} / ${level.targetDeliveries}`,
      progressPercent,
      cargo:
        this.player.cargo.length === 0
          ? 'Empty'
          : this.player.cargo.map((c) => c.label).join(', '),
      hazardText,
      hazardClass,
      time: `${this.timerManager.getRemainingSeconds()}s`,
    });
  }
}
