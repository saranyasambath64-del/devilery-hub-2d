import { COLORS } from './constants.js';
import { Sprites } from './sprites.js';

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
    this._drawTruckParkingAreas(ctx, state.levelId || 1);
    this._drawHubAndConveyor(ctx, state.hub, state.belts, time);
    this._drawDeliveryStations(ctx, state.zones);
    this._drawObstacles(ctx, state.obstacles);
    this._drawPackages(ctx, state.packages, state.selectedPackageId);
    if (state.mouseTarget) {
      this._drawMouseTarget(ctx, state.mouseTarget, time);
    }
    this._drawPlayer(ctx, state.player);
    this._drawParticles(ctx, state.particles);
    if (state.confirmation) {
      this._drawConfirmation(ctx, state.confirmation);
    }
    if (state.tutorialBanner) {
      this._drawTutorialBanner(ctx, state.tutorialBanner);
    }
    if (state.hazard) {
      this._drawHazardOverlay(ctx, state.hazard, state.zones, state.hub, time);
    }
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

  _drawTruckParkingAreas(ctx, levelId = 1) {
    const bays = [
      { x: 26, y: 24, w: 96, h: 48, label: 'TRUCK N', color: '#22c55e' },
      { x: this.width - 122, y: 24, w: 96, h: 48, label: 'TRUCK E', color: '#f59e0b' },
      { x: 26, y: this.height - 72, w: 96, h: 48, label: 'TRUCK S', color: '#ec4899' },
      { x: this.width - 122, y: this.height - 72, w: 96, h: 48, label: 'TRUCK W', color: '#a855f7' },
    ];

    if (levelId >= 2) {
      bays.push(
        { x: 560, y: 24, w: 96, h: 48, label: 'TRUCK NE', color: '#06b6d4' },
        { x: 300, y: this.height - 72, w: 96, h: 48, label: 'TRUCK SW', color: '#84cc16' }
      );
    }

    for (const bay of bays) {
      ctx.save();
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.strokeStyle = bay.color;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.roundRect(bay.x, bay.y, bay.w, bay.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Parked delivery truck sprite with destination color
      Sprites.drawParkedTruck(ctx, bay.x, bay.y, bay.w, bay.h, bay.color);

      ctx.fillStyle = bay.color;
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(bay.label, bay.x + bay.w / 2, bay.y + bay.h - 4);
      ctx.restore();
    }
  }

  _drawHubAndConveyor(ctx, hub, belts, time) {
    ctx.save();
    // Sorting Hub pad
    ctx.fillStyle = 'rgba(14, 165, 233, 0.14)';
    ctx.strokeStyle = COLORS.hubStroke;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(hub.x, hub.y, hub.width, hub.height, 12);
    ctx.fill();
    ctx.stroke();

    // Conveyor belt sprites inside Hub
    if (belts && belts.length > 0) {
      for (const belt of belts) {
        Sprites.drawConveyorBelt(ctx, belt.x, belt.y, belt.width, belt.height, time);
      }
    } else {
      Sprites.drawConveyorBelt(ctx, hub.x + 10, hub.y + hub.height / 2 - 11, hub.width - 20, 22, time);
    }

    // Sorting machines flanking the conveyor
    Sprites.drawSortingMachine(ctx, hub.x + 22, hub.y + hub.height - 16, time);
    Sprites.drawSortingMachine(ctx, hub.x + hub.width - 22, hub.y + hub.height - 16, time);

    // Warehouse workers stationed at the Sorting Hub
    Sprites.drawWarehouseWorker(ctx, hub.x - 16, hub.y + hub.height / 2, 0, '#f97316', time, 0);
    Sprites.drawWarehouseWorker(ctx, hub.x + hub.width + 16, hub.y + hub.height / 2, Math.PI, '#22c55e', time, 1.5);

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

      // Destination sign sprite
      Sprites.drawDestinationSign(ctx, zone);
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

  _drawPackages(ctx, packages, selectedPackageId) {
    for (const pkg of packages) {
      Sprites.drawPackage(ctx, pkg, pkg.id === selectedPackageId);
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
    Sprites.drawPlayerVan(ctx, player);
  }

  _drawConfirmation(ctx, confirmation) {
    ctx.save();
    const alpha = Math.min(1, confirmation.ttl / 0.5);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = confirmation.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.width / 2 - 150, 14, 300, 32, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(confirmation.text, this.width / 2, 30);
    ctx.restore();
  }

  _drawHazardOverlay(ctx, hazard, zones, hub, time) {
    ctx.save();
    const isWarning = hazard.phase === 'WARNING';
    const color = isWarning ? '#f59e0b' : '#ef4444';
    const pulse = 0.5 + 0.5 * Math.sin(time * 8);

    // Highlight affected zone or hub
    if (hazard.type === 'CONVEYOR_JAM' && hub) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.4 + pulse * 0.5;
      ctx.beginPath();
      ctx.roundRect(hub.x - 4, hub.y - 4, hub.width + 8, hub.height + 8, 14);
      ctx.stroke();
    } else if (hazard.type === 'BLOCKED_STATION' && hazard.blockedZoneId) {
      const zone = zones.find((z) => z.id === hazard.blockedZoneId);
      if (zone) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.4 + pulse * 0.5;
        ctx.beginPath();
        ctx.roundRect(zone.x - 3, zone.y - 3, zone.width + 6, zone.height + 6, 12);
        ctx.stroke();
      }
    }

    // Warning / Active status pill
    ctx.globalAlpha = 1;
    const text =
      hazard.type === 'CONVEYOR_JAM'
        ? isWarning
          ? '⚠ CONVEYOR JAM IMMINENT'
          : '⛔ CONVEYOR PAUSED (MANUAL SORTING)'
        : isWarning
        ? '⚠ STATION MAINTENANCE IMMINENT'
        : '⛔ STATION TEMPORARILY BLOCKED';

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.width / 2 - 170, 54, 340, 28, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, this.width / 2, 68);
    ctx.restore();
  }

  _drawTutorialBanner(ctx, banner) {
    ctx.save();
    const w = 540;
    const h = 34;
    const x = this.width / 2 - w / 2;
    const y = this.height - 46;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(banner.progress, x + 14, y + h / 2);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(banner.text, x + 90, y + h / 2);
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
