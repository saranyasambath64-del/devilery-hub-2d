import { COLORS } from './constants.js';

export class Renderer {
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
  }

  render(state) {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.width, this.height);

    this._drawBackground(ctx);
    this._drawHub(ctx, state.hub);
    this._drawZones(ctx, state.zones);
    this._drawObstacles(ctx, state.obstacles);
    this._drawPackages(ctx, state.packages);
    this._drawPlayer(ctx, state.player);
    this._drawParticles(ctx, state.particles);
  }

  _drawBackground(ctx) {
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle road grid
    ctx.strokeStyle = COLORS.road;
    ctx.lineWidth = 48;

    // Horizontal & vertical main avenues
    ctx.beginPath();
    ctx.moveTo(0, this.height / 2);
    ctx.lineTo(this.width, this.height / 2);
    ctx.moveTo(this.width / 2, 0);
    ctx.lineTo(this.width / 2, this.height);
    ctx.stroke();

    // Dashed center lines
    ctx.save();
    ctx.strokeStyle = COLORS.roadLine;
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(0, this.height / 2);
    ctx.lineTo(this.width, this.height / 2);
    ctx.moveTo(this.width / 2, 0);
    ctx.lineTo(this.width / 2, this.height);
    ctx.stroke();
    ctx.restore();
  }

  _drawHub(ctx, hub) {
    ctx.save();
    ctx.fillStyle = 'rgba(14, 165, 233, 0.16)';
    ctx.strokeStyle = COLORS.hubStroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(hub.x, hub.y, hub.width, hub.height, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = COLORS.hubStroke;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HUB', hub.x + hub.width / 2, hub.y + hub.height / 2 + 4);
    ctx.restore();
  }

  _drawZones(ctx, zones) {
    for (const zone of zones) {
      ctx.save();
      ctx.fillStyle = `${zone.color}28`;
      ctx.strokeStyle = zone.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(zone.x, zone.y, zone.width, zone.height, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = zone.color;
      ctx.font = 'bold 15px system-ui, sans-serif';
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

      // Label
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pkg.label, pkg.x, pkg.y + 0.5);

      // Urgency ring
      const ratio = Math.max(0, pkg.ttl / pkg.maxTtl);
      ctx.strokeStyle = ratio < 0.3 ? '#ef4444' : '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pkg.x, pkg.y, pkg.radius + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
      ctx.restore();
    }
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
