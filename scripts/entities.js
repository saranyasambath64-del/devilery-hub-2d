import { PLAYER_CONFIG } from './constants.js';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = PLAYER_CONFIG.width;
    this.height = PLAYER_CONFIG.height;
    this.speed = PLAYER_CONFIG.speed;
    this.angle = 0;
    this.cargo = [];
    this.maxCargo = PLAYER_CONFIG.maxCargo;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.angle = 0;
    this.cargo = [];
  }

  getBounds() {
    const halfW = this.width / 2;
    const halfH = this.height / 2;
    return {
      left: this.x - halfW,
      right: this.x + halfW,
      top: this.y - halfH,
      bottom: this.y + halfH,
    };
  }
}

export class Package {
  constructor({ id, x, y, zoneId, destination, color, label, priority, route, ttl }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.radius = 13;
    this.zoneId = zoneId;
    this.destination = destination;
    this.color = color;
    this.label = label;
    this.priority = priority;
    this.route = route;
    this.ttl = ttl;
    this.maxTtl = ttl;
  }
}

export class DeliveryZone {
  constructor({ id, name, x, y, width, height, color, label }) {
    this.id = id;
    this.name = name;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
    this.label = label;
    this.pulse = 0;
  }
}

export class Obstacle {
  constructor({ x, y, width, height, vx = 0, vy = 0, minX = 0, maxX = 0, minY = 0, maxY = 0, isMoving = false }) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.vx = vx;
    this.vy = vy;
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.isMoving = isMoving;
  }

  update(dt) {
    if (!this.isMoving) return;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this.vx !== 0 && (this.x < this.minX || this.x + this.width > this.maxX)) {
      this.vx *= -1;
      this.x = Math.max(this.minX, Math.min(this.x, this.maxX - this.width));
    }
    if (this.vy !== 0 && (this.y < this.minY || this.y + this.height > this.maxY)) {
      this.vy *= -1;
      this.y = Math.max(this.minY, Math.min(this.y, this.maxY - this.height));
    }
  }
}

export class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 120;
    this.vy = (Math.random() - 0.5) * 120;
    this.life = 0.45;
    this.maxLife = 0.45;
    this.color = color;
    this.size = 3 + Math.random() * 3;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
  }
}
