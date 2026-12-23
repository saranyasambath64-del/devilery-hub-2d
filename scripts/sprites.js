import { VEHICLE_SKINS } from './constants.js';

export const Sprites = {
  drawRestaurant(ctx, rest, hasPendingOrder, time) {
    ctx.save();
    // Building shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.roundRect(rest.x + 4, rest.y + 4, rest.width, rest.height, 8);
    ctx.fill();

    // Restaurant building
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = rest.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(rest.x, rest.y, rest.width, rest.height, 8);
    ctx.fill();
    ctx.stroke();

    // Awning stripes
    ctx.fillStyle = rest.color;
    ctx.beginPath();
    ctx.roundRect(rest.x + 4, rest.y + 4, rest.width - 8, 16, 4);
    ctx.fill();

    // Restaurant Sign
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(rest.name, rest.x + rest.width / 2, rest.y + rest.height / 2 + 6);

    // Visible Restaurant Worker standing at the pickup counter
    const workerX = rest.x + rest.width / 2;
    const workerY = rest.y + rest.height + 10 + Math.sin(time * 4) * 1.2;
    ctx.fillStyle = rest.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(workerX - 8, workerY - 5, 16, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(workerX, workerY, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(workerX, workerY - 2, 4.5, Math.PI, 0);
    ctx.fill();

    // Pickup indicator if order is waiting
    if (hasPendingOrder) {
      const bob = Math.sin(time * 6) * 3;
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('🍔 PICKUP', rest.x + rest.width / 2, rest.y - 10 + bob);
    }
    ctx.restore();
  },

  drawCustomer(ctx, cust, isTarget, time) {
    ctx.save();
    const bob = Math.sin(time * 4 + cust.x) * 1.5;
    ctx.translate(cust.x, cust.y + bob);

    // Waiting ring if this customer is an active delivery target
    if (isTarget) {
      const pulse = 22 + Math.sin(time * 6) * 3;
      ctx.strokeStyle = cust.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Shoulders / shirt
    ctx.fillStyle = cust.shirtColor;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-9, -7, 18, 14, 6);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Name tag
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cust.name, 0, -14);
    ctx.restore();
  },

  drawPlayerVan(ctx, player, isNight = false) {
    const skin = VEHICLE_SKINS[player.skin] || VEHICLE_SKINS.classic;
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Night headlights cone
    if (isNight) {
      const grad = ctx.createLinearGradient(player.width / 2, 0, player.width / 2 + 110, 0);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
      grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(player.width / 2, -8);
      ctx.lineTo(player.width / 2 + 110, -34);
      ctx.lineTo(player.width / 2 + 110, 34);
      ctx.lineTo(player.width / 2, 8);
      ctx.closePath();
      ctx.fill();
    }

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.roundRect(-player.width / 2 + 2, -player.height / 2 + 3, player.width, player.height, 6);
    ctx.fill();

    // Van body
    ctx.fillStyle = skin.body;
    ctx.strokeStyle = skin.accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-player.width / 2, -player.height / 2, player.width, player.height, 6);
    ctx.fill();
    ctx.stroke();

    // Cab / Windshield
    ctx.fillStyle = skin.cab;
    ctx.beginPath();
    ctx.roundRect(player.width / 2 - 11, -player.height / 2 + 3, 8, player.height - 6, 2);
    ctx.fill();

    // Headlights
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(player.width / 2 - 2, -player.height / 2 + 3, 2, 4);
    ctx.fillRect(player.width / 2 - 2, player.height / 2 - 7, 2, 4);

    // Brake lights
    ctx.fillStyle = player.isBraking ? '#ef4444' : '#7f1d1d';
    ctx.fillRect(-player.width / 2, -player.height / 2 + 3, 2.5, 5);
    ctx.fillRect(-player.width / 2, player.height / 2 - 8, 2.5, 5);

    // Food cargo indicator on roof
    player.cargo.forEach((order, idx) => {
      ctx.fillStyle = order.color;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-10 + idx * 10, -4, 8, 8, 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.restore();
  },

  drawTrafficVehicle(ctx, obs) {
    ctx.save();
    const cx = obs.x + obs.width / 2;
    const cy = obs.y + obs.height / 2;
    ctx.translate(cx, cy);
    if (obs.vx < 0) ctx.rotate(Math.PI);

    // Vehicle body
    ctx.fillStyle = obs.color || '#f59e0b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-obs.width / 2, -obs.height / 2, obs.width, obs.height, 5);
    ctx.fill();
    ctx.stroke();

    // Headlight
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(obs.width / 2 - 3, -obs.height / 2 + 3, 3, 4);
    ctx.fillRect(obs.width / 2 - 3, obs.height / 2 - 7, 3, 4);

    // Rider / windshield
    if (obs.trafficType === 'bicycle' || obs.trafficType === 'scooter' || obs.trafficType === 'motorcycle') {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(obs.width / 2 - 10, -obs.height / 2 + 3, 6, obs.height - 6);
    }
    ctx.restore();
  },

  drawTrafficSignal(ctx, signal) {
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(signal.x - 8, signal.y - 20, 16, 40, 4);
    ctx.fill();
    ctx.stroke();

    const lights = [
      { y: signal.y - 12, color: signal.state === 'RED' ? '#ef4444' : '#450a0a' },
      { y: signal.y, color: signal.state === 'YELLOW' ? '#f59e0b' : '#451a03' },
      { y: signal.y + 12, color: signal.state === 'GREEN' ? '#22c55e' : '#052e16' },
    ];
    for (const l of lights) {
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.arc(signal.x, l.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },
};
