export class ConveyorSystem {
  constructor() {
    this.belts = [];
    this.minSpacing = 28;
  }

  reset(hub) {
    // Define conveyor belt lane inside the central Sorting Hub with a stopping zone at the right end
    this.belts = [
      {
        x: hub.x + 10,
        y: hub.y + hub.height / 2 - 11,
        width: hub.width - 20,
        height: 22,
        speed: 32,
        dirX: 1,
        dirY: 0,
        stopX: hub.x + hub.width - 24,
      },
    ];
  }

  update(dt, packages, hub) {
    for (const belt of this.belts) {
      // Collect packages currently on this belt and sort front-to-back along belt direction
      const onBeltPackages = packages
        .filter(
          (pkg) =>
            pkg.x >= belt.x &&
            pkg.x <= belt.x + belt.width &&
            pkg.y >= belt.y - 6 &&
            pkg.y <= belt.y + belt.height + 6
        )
        .sort((a, b) => (b.x - a.x) * belt.dirX);

      for (let i = 0; i < onBeltPackages.length; i++) {
        const pkg = onBeltPackages[i];

        // Smoothly align package vertically toward the belt center
        const centerY = belt.y + belt.height / 2;
        pkg.y += (centerY - pkg.y) * Math.min(1, dt * 6);

        // Determine maximum allowed X (stopping zone or package ahead)
        let maxAllowedX = belt.stopX;
        if (i > 0) {
          const ahead = onBeltPackages[i - 1];
          maxAllowedX = Math.min(maxAllowedX, ahead.x - this.minSpacing);
        }

        if (pkg.x < maxAllowedX) {
          pkg.x = Math.min(maxAllowedX, pkg.x + belt.dirX * belt.speed * dt);
        }

        // Keep within hub bounds
        pkg.x = Math.max(hub.x + 16, Math.min(hub.x + hub.width - 16, pkg.x));
        pkg.y = Math.max(hub.y + 16, Math.min(hub.y + hub.height - 16, pkg.y));
      }
    }
  }
}
