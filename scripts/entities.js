export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 36;
    this.height = 22;
    this.angle = 0;
    this.speed = 0;
    this.maxSpeed = 260;
    this.accelRate = 420;
    this.decelRate = 280;
    this.brakeRate = 650;
    this.isBraking = false;
    this.cargo = [];
    this.maxCargo = 2;
    this.fuel = 100;
    this.skin = 'classic';
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.angle = 0;
    this.speed = 0;
    this.isBraking = false;
    this.cargo = [];
    this.fuel = 100;
  }

  getBounds() {
    const r = 13;
    return {
      left: this.x - r,
      right: this.x + r,
      top: this.y - r,
      bottom: this.y + r,
    };
  }
}

export class Restaurant {
  constructor({ id, name, x, y, width = 88, height = 64, color = '#f97316' }) {
    this.id = id;
    this.name = name;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
  }
}

export class Customer {
  constructor({ id, name, x, y, color = '#38bdf8', shirtColor = '#22c55e' }) {
    this.id = id;
    this.name = name;
    this.x = x;
    this.y = y;
    this.radius = 18;
    this.color = color;
    this.shirtColor = shirtColor;
  }
}

export class FoodOrder {
  constructor({ id, foodName, icon, color, restaurantId, restaurantName, customerId, customerName, priority, ttl }) {
    this.id = id;
    this.foodName = foodName;
    this.icon = icon;
    this.color = color;
    this.restaurantId = restaurantId;
    this.restaurantName = restaurantName;
    this.customerId = customerId;
    this.customerName = customerName;
    this.priority = priority;
    this.ttl = ttl;
    this.maxTtl = ttl;
    this.status = 'WAITING_PICKUP'; // 'WAITING_PICKUP' | 'IN_TRANSIT' | 'DELIVERED'
  }
}

export class Obstacle {
  constructor({ x, y, width, height, vx = 0, vy = 0, minX = 0, maxX = 0, minY = 0, maxY = 0, isMoving = false, color = '#475569', isRoadblock = false, trafficType = 'car' }) {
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
    this.color = color;
    this.isRoadblock = isRoadblock;
    this.trafficType = trafficType;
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

export class TrafficSignal {
  constructor({ x, y, cycle = 8, offset = 0 }) {
    this.x = x;
    this.y = y;
    this.cycle = cycle;
    this.timer = offset;
    this.state = 'GREEN'; // 'GREEN' | 'YELLOW' | 'RED'
  }

  update(dt) {
    this.timer = (this.timer + dt) % this.cycle;
    const ratio = this.timer / this.cycle;
    if (ratio < 0.55) this.state = 'GREEN';
    else if (ratio < 0.7) this.state = 'YELLOW';
    else this.state = 'RED';
  }
}

export class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 140;
    this.vy = (Math.random() - 0.5) * 140;
    this.life = 0.5;
    this.maxLife = 0.5;
    this.color = color;
    this.size = 3 + Math.random() * 3;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
  }
}
