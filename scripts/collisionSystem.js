export class CollisionSystem {
  static aabbOverlap(a, b) {
    return (
      a.right > b.x &&
      a.left < b.x + b.width &&
      a.bottom > b.y &&
      a.top < b.y + b.height
    );
  }

  static pointInRect(px, py, rect) {
    return (
      px >= rect.x &&
      px <= rect.x + rect.width &&
      py >= rect.y &&
      py <= rect.y + rect.height
    );
  }

  static pointInCircle(px, py, cx, cy, radius) {
    return Math.hypot(px - cx, py - cy) <= radius;
  }

  static circleOverlap(a, b) {
    const minDist = a.radius + b.radius;
    return Math.hypot(a.x - b.x, a.y - b.y) < minDist;
  }

  static collidesWithObstacles(player, obstacles) {
    const b = player.getBounds();
    for (const obs of obstacles) {
      if (this.aabbOverlap(b, obs)) {
        return true;
      }
    }
    return false;
  }

  static resolvePackageOverlap(packages, hub) {
    for (let i = 0; i < packages.length; i++) {
      for (let j = i + 1; j < packages.length; j++) {
        const a = packages[i];
        const b = packages[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.radius + b.radius + 2;

        if (dist > 0 && dist < minDist) {
          const overlap = (minDist - dist) / 2;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          if (hub) {
            a.x = Math.max(hub.x + 16, Math.min(hub.x + hub.width - 16, a.x));
            a.y = Math.max(hub.y + 16, Math.min(hub.y + hub.height - 16, a.y));
            b.x = Math.max(hub.x + 16, Math.min(hub.x + hub.width - 16, b.x));
            b.y = Math.max(hub.y + 16, Math.min(hub.y + hub.height - 16, b.y));
          }
        }
      }
    }
  }
}
