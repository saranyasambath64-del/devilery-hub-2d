export const Sprites = {
  drawConveyorBelt(ctx, x, y, width, height, time) {
    ctx.save();
    // Outer metallic rails
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 6);
    ctx.fill();

    // Inner belt surface
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 3, width - 4, height - 6, 4);
    ctx.fill();

    // Animated chevrons
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 3, y + 3, width - 6, height - 6);
    ctx.clip();

    const offset = (time * 32) % 16;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    for (let cx = x - 16 + offset; cx < x + width; cx += 16) {
      ctx.beginPath();
      ctx.moveTo(cx, y + 6);
      ctx.lineTo(cx + 6, y + height / 2);
      ctx.lineTo(cx, y + height - 6);
      ctx.stroke();
    }
    ctx.restore();

    // End rollers
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(x + 6, y + height / 2, 3, 0, Math.PI * 2);
    ctx.arc(x + width - 6, y + height / 2, 3, 0, Math.PI * 2);
    ctx.fill();
    // Selection highlight ring
    if (isSelected) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pkg.x, pkg.y, pkg.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  },

  drawSortingMachine(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);

    // Base housing
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-12, -10, 24, 20, 4);
    ctx.fill();
    ctx.stroke();

    // Animated scanner bar
    const scanOffset = Math.sin(time * 4) * 5;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-8, scanOffset - 1.5, 16, 3);

    // Status LED
    const pulse = 0.5 + 0.5 * Math.sin(time * 6);
    ctx.fillStyle = `rgba(34, 197, 94, ${0.4 + pulse * 0.6})`;
    ctx.beginPath();
    ctx.arc(7, -5, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Selection highlight ring
    if (isSelected) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pkg.x, pkg.y, pkg.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  },

  drawWarehouseWorker(ctx, x, y, angle, vestColor, time, phase = 0) {
    ctx.save();
    const bob = Math.sin(time * 3 + phase) * 1.2;
    ctx.translate(x, y + bob);
    ctx.rotate(angle);

    // Shoulders / safety vest
    ctx.fillStyle = vestColor;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-7, -9, 14, 18, 6);
    ctx.fill();
    ctx.stroke();

    // Reflective vest stripes
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-5, -6, 3, 12);
    ctx.fillRect(2, -6, 3, 12);

    // Hard hat
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hard hat brim
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(3, 0, 4, -Math.PI / 2, Math.PI / 2);
    ctx.fill();

    // Selection highlight ring
    if (isSelected) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pkg.x, pkg.y, pkg.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  },

  drawParkedTruck(ctx, x, y, w, h, color = '#38bdf8') {
    ctx.save();
    // Wheels
    ctx.fillStyle = '#020617';
    ctx.fillRect(x + 12, y + 6, 10, 4);
    ctx.fillRect(x + 42, y + 6, 10, 4);
    ctx.fillRect(x + 12, y + h - 10, 10, 4);
    ctx.fillRect(x + 42, y + h - 10, 10, 4);

    // Cargo trailer
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x + 8, y + 9, 50, h - 18, 4);
    ctx.fill();
    ctx.stroke();

    // Cab
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x + 60, y + 11, 18, h - 22, 4);
    ctx.fill();

    // Windshield
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x + 71, y + 14, 5, h - 28);

    // Headlights
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x + 77, y + 13, 2, 4);
    ctx.fillRect(x + 77, y + h - 17, 2, 4);
    // Selection highlight ring
    if (isSelected) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pkg.x, pkg.y, pkg.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  },

  drawPlayerVan(ctx, player) {
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Soft drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.roundRect(-player.width / 2 + 2, -player.height / 2 + 3, player.width, player.height, 6);
    ctx.fill();

    // Van body
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-player.width / 2, -player.height / 2, player.width, player.height, 6);
    ctx.fill();
    ctx.stroke();

    // Cab / Windshield
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(player.width / 2 - 11, -player.height / 2 + 3, 8, player.height - 6, 2);
    ctx.fill();

    // Headlights
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(player.width / 2 - 2, -player.height / 2 + 3, 2, 4);
    ctx.fillRect(player.width / 2 - 2, player.height / 2 - 7, 2, 4);

    // Cargo slots on roof
    player.cargo.forEach((item, idx) => {
      ctx.fillStyle = item.color;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-11 + idx * 10, -4, 8, 8, 2);
      ctx.fill();
      ctx.stroke();
    });

    // Selection highlight ring
    if (isSelected) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pkg.x, pkg.y, pkg.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  },

  drawPackage(ctx, pkg, isSelected = false) {
    ctx.save();
    const size = pkg.radius * 1.75;
    const half = size / 2;

    // Parcel box
    ctx.fillStyle = pkg.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(pkg.x - half, pkg.y - half, size, size, 4);
    ctx.fill();
    ctx.stroke();

    // Packing tape strip
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(pkg.x - half + 2, pkg.y - 2, size - 4, 4);

    // Destination label
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pkg.label, pkg.x, pkg.y + 0.5);

    // Priority indicator dot (red for URGENT, amber for EXPRESS)
    if (pkg.priority === 'URGENT' || pkg.priority === 'EXPRESS') {
      ctx.fillStyle = pkg.priority === 'URGENT' ? '#ef4444' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(pkg.x + half - 2, pkg.y - half + 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Urgency ring
    const ratio = Math.max(0, pkg.ttl / pkg.maxTtl);
    ctx.strokeStyle = ratio < 0.3 ? '#ef4444' : '#f8fafc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pkg.x, pkg.y, pkg.radius + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
    ctx.stroke();
    // Selection highlight ring
    if (isSelected) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pkg.x, pkg.y, pkg.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  },

  drawDestinationSign(ctx, zone) {
    ctx.save();
    const cx = zone.x + zone.width / 2;
    const cy = zone.y + zone.height / 2;

    // Signpost pill
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = zone.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - 38, cy - 13, 76, 26, 13);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = zone.color;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${zone.name.toUpperCase()} (${zone.label})`, cx, cy + 0.5);
    // Selection highlight ring
    if (isSelected) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pkg.x, pkg.y, pkg.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  },
};
