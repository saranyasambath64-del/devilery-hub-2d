import { COLORS } from './constants.js';

export class Renderer {
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
  }

  render(state) {
    const { ctx } = this;
    const time = state.time || 0;
    ctx.clearRect(0, 0, this.width, this.height);

    this._drawWarehouseFloor(ctx);
    this._drawTruckParkingAreas(ctx);
    this._drawHubAndConveyor(ctx, state.hub, time);
    this._drawDeliveryStations(ctx, state.zones);
    this._drawObstacles(ctx, state.obstacles);
    this._drawPackages(ctx, state.packages);
    if (state.mouseTarget) {
      this._drawMouseTarget(ctx, state.mouseTarget, time);
    }
    this._drawPlayer(ctx, state.player);
    this._drawParticles(ctx, state.particles);
  }

  _drawWarehouseFloor(ctx) {
    // Base concrete warehouse floor
    ctx.fillStyle = '#141c2f';
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle concrete tile grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
    ctx.lineWidth = 1;
    const tileSize = 48;
    ctx.beginPath();
    for (let x = 0; x <= this.width; x += tileSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    for (let y = 0; y <= this.height; y += tileSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();

    // Main warehouse transport lanes
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, this.height / 2 - 34, this.width, 68);
    ctx.fillRect(this.width / 2 - 34, 0, 68, this.height);

    // Yellow safety lane borders
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(0, this.height / 2 - 34);
    ctx.lineTo(this.width, this.height / 2 - 34);
    ctx.moveTo(0, this.height / 2 + 34);
    ctx.lineTo(this.width, this.height / 2 + 34);
    ctx.moveTo(this.width / 2 - 34, 0);
    ctx.lineTo(this.width / 2 - 34, this.height);
    ctx.moveTo(this.width / 2 + 34, 0);
    ctx.lineTo(this.width / 2 + 34, this.height);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  _drawTruckParkingAreas(ctx) {
    const bays = [
      { x: 26, y: 24, w: 96, h: 48, label: 'BAY 1' },
      { x: this.width - 122, y: 24, w: 96, h: 48, label: 'BAY 2' },
      { x: 26, y: this.height - 72, w: 96, h: 48, label: 'BAY 3' },
      { x: this.width - 122, y: this.height - 72, w: 96, h: 48, label: 'BAY 4' },
    ];

    for (const bay of bays) {
      ctx.save();
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.roundRect(bay.x, bay.y, bay.w, bay.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Parked truck silhouette
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(bay.x + 10, bay.y + 10, 52, 28, 4);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(bay.x + 64, bay.y + 13, 18, 22, 3);
      ctx.fill();

      ctx.fillStyle = 'rgba(248, 250, 252, 0.55)';
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(bay.label, bay.x + bay.w / 2, bay.y + bay.h - 4);
      ctx.restore();
    }
  }

  _drawHubAndConveyor(ctx, hub, time) {
    ctx.save();
    // Sorting Hub pad
    ctx.fillStyle = 'rgba(14, 165, 233, 0.14)';
    ctx.strokeStyle = COLORS.hubStroke;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(hub.x, hub.y, hub.width, hub.height, 12);
    ctx.fill();
    ctx.stroke();

    // Conveyor belt track inside Hub
    const beltX = hub.x + 10;
    const beltY = hub.y + hub.height / 2 - 11;
    const beltW = hub.width - 20;
    const beltH = 22;

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(beltX, beltY, beltW, beltH, 5);
    ctx.fill();
    ctx.stroke();

    // Animated conveyor chevrons
    ctx.save();
    ctx.beginPath();
    ctx.rect(beltX + 2, beltY + 2, beltW - 4, beltH - 4);
    ctx.clip();

    const offset = (time * 28) % 16;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    for (let x = beltX - 16 + offset; x < beltX + beltW; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, beltY + 5);
      ctx.lineTo(x + 6, beltY + beltH / 2);
      ctx.lineTo(x, beltY + beltH - 5);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = COLORS.hubStroke;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SORTING HUB', hub.x + hub.width / 2, hub.y + 18);
    ctx.restore();
  }

  _drawDeliveryStations(ctx, zones) {
    for (const zone of zones) {
      ctx.save();
      ctx.fillStyle = `${zone.color}26`;
      ctx.strokeStyle = zone.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(zone.x, zone.y, zone.width, zone.height, 10);
      ctx.fill();
      ctx.stroke();

      // Station header badge
      ctx.fillStyle = zone.color;
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `${zone.name} (${zone.label})`,
        zone.x + zone.width / 2,
        zone.y + zone.height / 2 + 5
      );
      ctx.restore();
    }
  }

  _drawObstacles(ctx, obstacles) {
    for (const obs of obstacles) {
      ctx.save();
      if (obs.isMoving) {
        ctx.fillStyle = COLORS.hazardFill;
        ctx.strokeStyle = '#fde68a';
      } else {
        ctx.fillStyle = COLORS.obstacleFill;
        ctx.strokeStyle = COLORS.obstacleStroke;
      }
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawPackages(ctx, packages) {
    for (const pkg of packages) {
      ctx.save();
      ctx.fillStyle = pkg.color;
      ctx.beginPath();
      ctx.arc(pkg.x, pkg.y, pkg.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pkg.label, pkg.x, pkg.y + 0.5);

      const ratio = Math.max(0, pkg.ttl / pkg.maxTtl);
      ctx.strokeStyle = ratio < 0.3 ? '#ef4444' : '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pkg.x, pkg.y, pkg.radius + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
      ctx.restore();
    }
  }

  _drawMouseTarget(ctx, target, time) {
    ctx.save();
    const pulse = 8 + Math.sin(time * 8) * 3;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(target.x, target.y, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawPlayer(ctx, player) {
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Van body
    ctx.fillStyle = COLORS.playerBody;
    ctx.beginPath();
    ctx.roundRect(-player.width / 2, -player.height / 2, player.width, player.height, 5);
    ctx.fill();

    // Windshield / cab
    ctx.fillStyle = COLORS.playerCab;
    ctx.fillRect(player.width / 2 - 10, -player.height / 2 + 3, 7, player.height - 6);

    // Cargo indicator dots on roof
    player.cargo.forEach((item, idx) => {
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(-6 + idx * 9, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  _drawParticles(ctx, particles) {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
