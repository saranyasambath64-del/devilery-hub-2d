import { CANVAS_WIDTH, CANVAS_HEIGHT, FOOD_ITEMS } from './constants.js';
import { Player, FoodOrder, Particle } from './entities.js';
import { Renderer } from './renderer.js';
import { MiniMap } from './minimap.js';
import { AudioManager } from './audioManager.js';
import { PlayerControls } from './playerControls.js';
import { CollisionSystem } from './collisionSystem.js';
import { ScoreManager } from './scoreManager.js';
import { TimerManager } from './timerManager.js';
import { LevelManager } from './levelManager.js';

export class GameEngine {
  constructor(canvas, minimapCanvas, ui) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ui = ui;

    this.renderer = new Renderer(this.ctx, CANVAS_WIDTH, CANVAS_HEIGHT);
    this.minimap = new MiniMap(minimapCanvas);
    this.audio = new AudioManager();
    this.controls = new PlayerControls(this.canvas);
    this.scoreManager = new ScoreManager();
    this.timerManager = new TimerManager();
    this.levelManager = new LevelManager();

    this.state = 'MENU';
    this.isRunning = false;
    this.isPaused = false;
    this.lastTimestamp = 0;
    this.elapsedTime = 0;

    this.player = new Player(160, 300);
    this.player.skin = this.levelManager.selectedSkin;
    this.camera = { x: 0, y: 0 };

    this.restaurants = [];
    this.customers = [];
    this.obstacles = [];
    this.signals = [];
    this.orders = [];
    this.particles = [];
    this.orderSeq = 1;
    this.spawnTimer = 0;
    this.confirmation = null;
    this.nearbyCustomer = null;
    this.nearbyRestaurant = null;
    this.shake = 0;
    this.vehicleCondition = 'Good';

    this.controls.onPause(() => {
      if (this.isRunning) this.togglePause();
    });
    this.controls.onHorn(() => {
      if (this.isRunning && !this.isPaused) this.audio.playHorn();
    });
    this.controls.onDeliver(() => {
      if (this.isRunning && !this.isPaused) {
        if (this.nearbyRestaurant) this.collectFromNearbyRestaurant();
        else if (this.nearbyCustomer) this.deliverToNearbyCustomer();
      }
    });

    this.loadLevel(0);
    this._startIdleLoop();
  }

  _startIdleLoop() {
    const animateIdle = (ts) => {
      if (this.isRunning) return;
      this.elapsedTime = ts / 1000;
      const renderState = this._getRenderState();
      this.renderer.render(renderState);
      this.minimap.render(renderState);
      requestAnimationFrame(animateIdle);
    };
    requestAnimationFrame(animateIdle);
  }

  loadLevel(index) {
    const { level, restaurants, customers, obstacles, signals } = this.levelManager.loadLevel(index);
    this.restaurants = restaurants;
    this.customers = customers;
    this.obstacles = obstacles;
    this.signals = signals;
    this.orders = [];
    this.particles = [];
    this.confirmation = null;
    this.nearbyCustomer = null;
    this.nearbyRestaurant = null;
    this.shake = 0;
    this.vehicleCondition = 'Good';
    this.spawnTimer = 0.5;

    this.scoreManager.resetLevel();
    this.timerManager.reset(level.duration);
    this.player.reset(level.playerStart.x, level.playerStart.y);
    this.player.skin = this.levelManager.selectedSkin;
    this._updateCamera(level);
    this._updateHud();
  }

  start(levelIndex = this.levelManager.levelIndex) {
    this.loadLevel(levelIndex);
    this.isRunning = true;
    this.isPaused = false;
    this.state = 'PLAYING';
    this.ui.hideOverlay();
    this.audio.setIntensity(false);
    this.audio.startMusic();
    this.lastTimestamp = performance.now();
    requestAnimationFrame((ts) => this._loop(ts));
  }

  restartGame() {
    this.scoreManager.resetAll();
    this.start(this.levelManager.levelIndex);
  }

  returnToMenu() {
    this.isRunning = false;
    this.isPaused = false;
    this.state = 'MENU';
    this.audio.setIntensity(false);
    this.loadLevel(0);
    this.ui.showMenu();
    this._startIdleLoop();
  }

  togglePause() {
    if (!this.isRunning) return;
    this.isPaused = !this.isPaused;
    if (this.isPaused) {
      this.state = 'PAUSED';
      this.ui.showOverlay('Paused', 'Take a breather! Press Resume or P to continue.', 'Resume', true, true);
    } else {
      this.state = 'PLAYING';
      this.ui.hideOverlay();
      this.lastTimestamp = performance.now();
      requestAnimationFrame((ts) => this._loop(ts));
    }
  }

  setMaxSpeed(speed) {
    this.player.maxSpeed = speed;
  }

  setSkin(skinKey) {
    this.player.skin = skinKey;
    this.levelManager.selectedSkin = skinKey;
    this.levelManager.saveProgress();
  }

  _loop(timestamp) {
    if (!this.isRunning || this.isPaused) return;

    const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
    this.lastTimestamp = timestamp;
    this.elapsedTime += dt;

    this._update(dt);
    const renderState = this._getRenderState();
    this.renderer.render(renderState);
    this.minimap.render(renderState);

    if (this.isRunning && !this.isPaused) {
      requestAnimationFrame((ts) => this._loop(ts));
    }
  }

  _update(dt) {
    const level = this.levelManager.getCurrentLevel();

    // Timer & thriller music intensity (scales with low time or high speed)
    const expired = this.timerManager.update(dt);
    this.audio.setIntensity(this.timerManager.getRemainingSeconds() <= 15 || this.player.speed > 180);

    if (expired) {
      this.isRunning = false;
      this.state = 'GAME_OVER';
      this.audio.playFail();
      this._updateHud();
      this.ui.showOverlay(
        'Time Up!',
        `Delivered ${this.scoreManager.delivered} / ${level.targetDeliveries} orders. Score: ${this.scoreManager.score}.`,
        'Try Again',
        true,
        true
      );
      return;
    }

    // Spawn food orders
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.orders.length < level.maxOrders) {
      this._spawnOrder(level);
      this.spawnTimer = level.spawnInterval;
    }

    // Update order TTL
    for (let i = this.orders.length - 1; i >= 0; i--) {
      this.orders[i].ttl -= dt;
      if (this.orders[i].ttl <= 0) {
        const ord = this.orders.splice(i, 1)[0];
        const cargoIdx = this.player.cargo.indexOf(ord);
        if (cargoIdx !== -1) this.player.cargo.splice(cargoIdx, 1);
        this.scoreManager.recordFailed();
        this.audio.playFail();
      }
    }

    // Update moving traffic & signals
    for (const obs of this.obstacles) obs.update(dt);
    for (const sig of this.signals) sig.update(dt);

    // Update player vehicle movement & check traffic collisions
    this._updatePlayer(dt, level);
    if (this._checkTrafficCollision()) {
      return;
    }
    this._updateCamera(level);

    // Check nearby restaurant pickup & nearby customer delivery
    this._checkNearbyRestaurant();
    this._checkNearbyCustomer();

    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 28);
    }

    // Update confirmation & particles
    if (this.confirmation) {
      this.confirmation.ttl -= dt;
      if (this.confirmation.ttl <= 0) this.confirmation = null;
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update(dt);
      if (this.particles[i].life <= 0) this.particles.splice(i, 1);
    }

    this._updateHud();
  }

  _updatePlayer(dt, level) {
    const { dx, dy } = this.controls.getMovementVector(this.player.x, this.player.y, this.camera);
    const braking = this.controls.isBraking();
    const accelerating = this.controls.isAccelerating();
    this.player.isBraking = braking;

    if (braking && this.player.speed > 40) {
      this.audio.playBrake();
    }

    if (braking) {
      this.player.speed = Math.max(0, this.player.speed - this.player.brakeRate * dt);
    } else if (dx !== 0 || dy !== 0) {
      const targetMax = accelerating ? this.player.maxSpeed * 1.25 : this.player.maxSpeed;
      this.player.speed = Math.min(targetMax, this.player.speed + this.player.accelRate * dt);

      // Smooth steering rotation
      const targetAngle = Math.atan2(dy, dx);
      let diff = targetAngle - this.player.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.player.angle += diff * Math.min(1, dt * 12);
    } else {
      this.player.speed = Math.max(0, this.player.speed - this.player.decelRate * dt);
    }

    if (this.levelManager.fuelEnabled && this.player.speed > 5) {
      this.player.fuel = Math.max(0, this.player.fuel - dt * 1.8);
      if (this.player.fuel <= 0) this.player.speed *= 0.4;
    }

    const vx = Math.cos(this.player.angle) * this.player.speed * dt;
    const vy = Math.sin(this.player.angle) * this.player.speed * dt;

    const prevX = this.player.x;
    const prevY = this.player.y;

    this.player.x = Math.max(20, Math.min(level.worldWidth - 20, this.player.x + vx));
    if (CollisionSystem.collidesWithObstacles(this.player, this.obstacles)) {
      this.player.x = prevX;
      this.player.speed *= 0.4;
    }

    this.player.y = Math.max(20, Math.min(level.worldHeight - 20, this.player.y + vy));
    if (CollisionSystem.collidesWithObstacles(this.player, this.obstacles)) {
      this.player.y = prevY;
      this.player.speed *= 0.4;
    }
  }

  _updateCamera(level) {
    this.camera.x = Math.max(0, Math.min(level.worldWidth - CANVAS_WIDTH, this.player.x - CANVAS_WIDTH / 2));
    this.camera.y = Math.max(0, Math.min(level.worldHeight - CANVAS_HEIGHT, this.player.y - CANVAS_HEIGHT / 2));
  }

  _spawnOrder(level) {
    const rest = this.restaurants[Math.floor(Math.random() * this.restaurants.length)];
    const cust = this.customers[Math.floor(Math.random() * this.customers.length)];
    const food = FOOD_ITEMS[Math.floor(Math.random() * FOOD_ITEMS.length)];
    const priority = level.id >= 4 && Math.random() < 0.35 ? 'URGENT' : 'STANDARD';

    this.orders.push(
      new FoodOrder({
        id: `ORD-${String(this.orderSeq++).padStart(3, '0')}`,
        foodName: food.name,
        icon: food.icon,
        color: food.color,
        restaurantId: rest.id,
        restaurantName: rest.name,
        customerId: cust.id,
        customerName: cust.name,
        priority,
        ttl: priority === 'URGENT' ? level.orderTtl * 0.75 : level.orderTtl,
      })
    );
  }

  _checkTrafficCollision() {
    const b = this.player.getBounds();
    for (const obs of this.obstacles) {
      if (!obs.isMoving) continue;
      if (CollisionSystem.aabbOverlap(b, obs)) {
        this.player.speed = 0;
        this.vehicleCondition = 'Crashed!';
        this.shake = 16;
        this.isRunning = false;
        this.state = 'GAME_OVER';
        this.audio.playCollision();
        this.audio.playFail();
        this._spawnParticles(this.player.x, this.player.y, '#ef4444', 24);
        this._spawnParticles(this.player.x, this.player.y, '#f59e0b', 16);
        this._updateHud();
        this.ui.showOverlay(
          '💥 Vehicle Collision — GAME OVER',
          `You crashed into incoming traffic! Delivered: ${this.scoreManager.delivered}. Score: ${this.scoreManager.score}.`,
          'Restart Level',
          true,
          true
        );
        return true;
      }
    }
    return false;
  }

  _checkNearbyRestaurant() {
    this.nearbyRestaurant = null;
    if (this.player.cargo.length < this.player.maxCargo) {
      for (const rest of this.restaurants) {
        const rx = rest.x + rest.width / 2;
        const ry = rest.y + rest.height / 2;
        if (Math.hypot(this.player.x - rx, this.player.y - ry) < 68) {
          const order = this.orders.find((o) => o.status === 'WAITING_PICKUP' && o.restaurantId === rest.id);
          if (order) {
            this.nearbyRestaurant = { restaurant: rest, order };
            break;
          }
        }
      }
    }
    this.ui.setCollectButtonVisible(Boolean(this.nearbyRestaurant), this.nearbyRestaurant);
  }

  collectFromNearbyRestaurant() {
    if (!this.nearbyRestaurant || this.player.cargo.length >= this.player.maxCargo) return;
    const { restaurant, order } = this.nearbyRestaurant;
    const rx = restaurant.x + restaurant.width / 2;
    const ry = restaurant.y + restaurant.height / 2;

    order.status = 'IN_TRANSIT';
    this.player.cargo.push(order);
    this.audio.playPickup();
    this._spawnParticles(rx, ry, order.color, 12);
    this.confirmation = {
      text: `Food Collected Successfully! (${order.icon} ${order.foodName})`,
      color: order.color,
      ttl: 2.4,
    };
    if (this.levelManager.fuelEnabled) {
      this.player.fuel = Math.min(100, this.player.fuel + 25);
    }
    this.nearbyRestaurant = null;
    this.ui.setCollectButtonVisible(false, null);
    this._updateHud();
  }

  _checkNearbyCustomer() {
    this.nearbyCustomer = null;
    for (const cust of this.customers) {
      if (Math.hypot(this.player.x - cust.x, this.player.y - cust.y) < 52) {
        const matchingOrder = this.player.cargo.find((o) => o.customerId === cust.id);
        if (matchingOrder) {
          this.nearbyCustomer = { customer: cust, order: matchingOrder };
          break;
        }
      }
    }
    this.ui.setDeliverButtonVisible(Boolean(this.nearbyCustomer), this.nearbyCustomer);
  }

  deliverToNearbyCustomer() {
    if (!this.nearbyCustomer) return;
    const { customer, order } = this.nearbyCustomer;

    const cargoIdx = this.player.cargo.indexOf(order);
    if (cargoIdx !== -1) this.player.cargo.splice(cargoIdx, 1);

    const ordIdx = this.orders.indexOf(order);
    if (ordIdx !== -1) this.orders.splice(ordIdx, 1);

    order.status = 'DELIVERED';
    this.scoreManager.recordDelivery(100, order.priority);
    this.levelManager.coins += order.priority === 'URGENT' ? 25 : 15;
    this.levelManager.saveProgress();

    this.audio.playDelivery();
    this._spawnParticles(customer.x, customer.y, customer.color, 16);
    this.confirmation = {
      text: `✓ Delivered ${order.icon} to ${customer.name}! (+${order.priority === 'URGENT' ? 150 : 100} pts)`,
      color: '#22c55e',
      ttl: 2.5,
    };

    this.nearbyCustomer = null;
    this.ui.setDeliverButtonVisible(false, null);
    this._updateHud();

    const level = this.levelManager.getCurrentLevel();
    if (this.scoreManager.delivered >= level.targetDeliveries) {
      this._onLevelComplete();
    }
  }

  _onLevelComplete() {
    this.isRunning = false;
    this.audio.playLevelComplete();
    this.scoreManager.applyTimeBonus(this.timerManager.getRemainingSeconds());
    this.levelManager.unlockNextLevel();
    const summary = this.scoreManager.getBreakdownText();

    if (this.levelManager.hasNextLevel()) {
      this.state = 'LEVEL_COMPLETE';
      this.levelManager.loadLevel(this.levelManager.levelIndex + 1);
      this.ui.showOverlay('Level Complete!', summary, 'Continue to Next Level', false, true);
    } else {
      this.state = 'VICTORY';
      this.ui.showOverlay('🏆 Ultimate Victory!', `You completed all 5 levels! ${summary}`, 'Play Again', true, true);
    }
  }

  _spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(x, y, color));
    }
  }

  _getTargetPoint() {
    if (this.player.cargo.length > 0) {
      const cust = this.customers.find((c) => c.id === this.player.cargo[0].customerId);
      if (cust) return { x: cust.x, y: cust.y };
    }
    const waiting = this.orders.find((o) => o.status === 'WAITING_PICKUP');
    if (waiting) {
      const rest = this.restaurants.find((r) => r.id === waiting.restaurantId);
      if (rest) return { x: rest.x + rest.width / 2, y: rest.y + rest.height / 2 };
    }
    return null;
  }

  _getRenderState() {
    return {
      level: this.levelManager.getCurrentLevel(),
      camera: this.camera,
      time: this.elapsedTime,
      player: this.player,
      restaurants: this.restaurants,
      customers: this.customers,
      obstacles: this.obstacles,
      signals: this.signals,
      orders: this.orders,
      particles: this.particles,
      targetPoint: this._getTargetPoint(),
      confirmation: this.confirmation,
      shake: this.shake,
    };
  }

  _updateHud() {
    const level = this.levelManager.getCurrentLevel();
    const remaining = Math.max(0, level.targetDeliveries - this.scoreManager.delivered);
    const progressPercent = Math.min(100, Math.round((this.scoreManager.delivered / level.targetDeliveries) * 100));

    let destinationText = 'Pick up an order';
    if (this.player.cargo.length > 0) {
      const o = this.player.cargo[0];
      destinationText = `${o.icon} → ${o.customerName}`;
    } else if (this.orders.length > 0) {
      const o = this.orders[0];
      destinationText = `Go to ${o.restaurantName}`;
    }

    const speedKmh = Math.round(this.player.speed * 0.25);
    const gear = speedKmh === 0 ? 'P' : speedKmh < 30 ? '1' : speedKmh < 55 ? '2' : '3';
    const cargoStatus = this.player.cargo.length > 0 ? 'Food Collected' : 'Empty';
    const nearbyTraffic = this.obstacles.some(
      (o) => o.isMoving && Math.hypot(o.x - this.player.x, o.y - this.player.y) < 130
    );

    this.ui.updateHud({
      level: `${this.levelManager.levelIndex + 1} / ${this.levelManager.getTotalLevels()}`,
      objective: `Deliver ${remaining} more`,
      score: this.scoreManager.score,
      coins: this.levelManager.coins,
      ordersCount: this.orders.length,
      delivered: `${this.scoreManager.delivered} / ${level.targetDeliveries}`,
      progressPercent,
      speedKmh,
      gear,
      condition: this.vehicleCondition,
      cargoStatus,
      trafficWarning: nearbyTraffic ? '⚠ Traffic Near!' : 'Clear',
      destination: destinationText,
      time: `${this.timerManager.getRemainingSeconds()}s`,
    });
  }
}
