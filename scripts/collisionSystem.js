export class CollisionSystem {
  static collidesWithObstacles(player, obstacles) {
    const b = player.getBounds();
    for (const obs of obstacles) {
      if (
        b.right > obs.x &&
        b.left < obs.x + obs.width &&
        b.bottom > obs.y &&
        b.top < obs.y + obs.height
      ) {
        return true;
      }
    }
    return false;
  }
}
