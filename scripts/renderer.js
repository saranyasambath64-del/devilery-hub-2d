import { Sprites } from './sprites.js';

export class Renderer {
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.rainDrops = Array.from({ length: 70 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 10 + Math.random() * 10,
      speed: 380 + Math.random() * 140,
    }));
  }

  render(state) {
    const { ctx } = this;
    const { level, camera, time, player, restaurants, customers, obstacles, signals, orders, particles, targetPoint, confirmation, shake } = state;
    if (!level) return;

    ctx.clearRect(0, 0, this.width, this.height);

    ctx.save();
    const shakeX = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    const shakeY = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    ctx.translate(-camera.x + shakeX, -camera.y + shakeY);

    this._drawCityGround(ctx, level);
    this._drawRoads(ctx, level.roads);

    // Highlighted route guidance line on main map
    if (targetPoint) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(player.x, player.y);
      ctx.lineTo(targetPoint.x, targetPoint.y);
      ctx.stroke();
      ctx.restore();
    }

    // Obstacles & moving traffic
    for (const obs of obstacles) {
      if (obs.isMoving) {
        Sprites.drawTrafficVehicle(ctx, obs);
      } else {
        ctx.save();
        ctx.fillStyle = obs.color || '#1e293b';
        ctx.strokeStyle = obs.isRoadblock ? '#ef4444' : '#475569';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Restaurants
    for (const rest of restaurants) {
      const hasOrder = orders.some((o) => o.status === 'WAITING_PICKUP' && o.restaurantId === rest.id);
      Sprites.drawRestaurant(ctx, rest, hasOrder, time);
    }

    // Customers
    for (const cust of customers) {
      const isTarget = player.cargo.some((o) => o.customerId === cust.id);
      Sprites.drawCustomer(ctx, cust, isTarget, time);
    }

    // Traffic signals
    for (const sig of signals) {
      Sprites.drawTrafficSignal(ctx, sig);
    }

    // Player Vehicle
    Sprites.drawPlayerVan(ctx, player, level.timeOfDay === 'NIGHT');

    // Particles
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Day / Dusk / Night overlay
    if (level.timeOfDay === 'DUSK') {
      ctx.fillStyle = 'rgba(249, 115, 22, 0.12)';
      ctx.fillRect(0, 0, this.width, this.height);
    } else if (level.timeOfDay === 'NIGHT') {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // Rain weather effect
    if (level.weather === 'RAIN') {
      this._drawRain(ctx, time);
    }

    // Confirmation banner
    if (confirmation) {
      this._drawConfirmation(ctx, confirmation);
    }
  }

  _drawCityGround(ctx, level) {
    ctx.fillStyle = '#0f291e';
    ctx.fillRect(0, 0, level.worldWidth, level.worldHeight);
  }

  _drawRoads(ctx, roads) {
    for (const r of roads) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(r.x, r.y, r.width, r.height);

      // Dashed center line
      ctx.save();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([14, 12]);
      ctx.beginPath();
      if (r.width > r.height) {
        ctx.moveTo(r.x, r.y + r.height / 2);
        ctx.lineTo(r.x + r.width, r.y + r.height / 2);
      } else {
        ctx.moveTo(r.x + r.width / 2, r.y);
        ctx.lineTo(r.x + r.width / 2, r.y + r.height);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawRain(ctx) {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const drop of this.rainDrops) {
      drop.y = (drop.y + 8) % this.height;
      drop.x = (drop.x - 2 + this.width) % this.width;
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 4, drop.y + drop.len);
    }
    ctx.stroke();
    ctx.restore();
  }

  _drawConfirmation(ctx, confirmation) {
    ctx.save();
    const alpha = Math.min(1, confirmation.ttl / 0.5);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = confirmation.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.width / 2 - 170, 14, 340, 34, 17);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(confirmation.text, this.width / 2, 31);
    ctx.restore();
  }
}
