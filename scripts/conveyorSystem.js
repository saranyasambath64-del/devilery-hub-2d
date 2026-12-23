export class ConveyorSystem {
  constructor() {
    this.belts = [];
  }

  reset(hub) {
    // Define subtle conveyor belt lanes inside the central Hub
    this.belts = [
      {
        x: hub.x + 12,
        y: hub.y + hub.height / 2 - 8,
        width: hub.width - 24,
        height: 16,
        speed: 22,
        dirX: 1,
        dirY: 0,
      },
    ];
  }

  update(dt, packages, hub) {
    for (const pkg of packages) {
      for (const belt of this.belts) {
        const onBelt =
          pkg.x >= belt.x &&
          pkg.x <= belt.x + belt.width &&
          pkg.y >= belt.y &&
          pkg.y <= belt.y + belt.height;

        if (onBelt) {
          pkg.x += belt.dirX * belt.speed * dt;
          pkg.y += belt.dirY * belt.speed * dt;

          // Keep package within hub bounds
          pkg.x = Math.max(hub.x + 16, Math.min(hub.x + hub.width - 16, pkg.x));
          pkg.y = Math.max(hub.y + 16, Math.min(hub.y + hub.height - 16, pkg.y));
        }
      }
    }
  }
}
