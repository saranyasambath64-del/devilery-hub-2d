export class ConveyorSystem {
  constructor() {
    this.belts = [];
    this.minSpacing = 28;
  }

  reset(hub, levelId = 1) {
    if (levelId >= 2) {
      // Level 2: Dual parallel conveyor lanes (top -> right, bottom -> left)
      this.belts = [
        {
          x: hub.x + 10,
          y: hub.y + 26,
          width: hub.width - 20,
          height: 20,
          speed: 52,
          dirX: 1,
          dirY: 0,
          stopX: hub.x + hub.width - 24,
        },
        {
          x: hub.x + 10,
          y: hub.y + hub.height - 42,
          width: hub.width - 20,
          height: 20,
          speed: 52,
          dirX: -1,
          dirY: 0,
          stopX: hub.x + 24,
        },
      ];
    } else {
      // Level 1: Single central conveyor lane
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
        let targetX = belt.stopX;
        if (i > 0) {
          const ahead = onBeltPackages[i - 1];
          targetX =
            belt.dirX > 0
              ? Math.min(targetX, ahead.x - this.minSpacing)
              : Math.max(targetX, ahead.x + this.minSpacing);
        }

        if (belt.dirX > 0 && pkg.x < targetX) {
          pkg.x = Math.min(targetX, pkg.x + belt.speed * dt);
        } else if (belt.dirX < 0 && pkg.x > targetX) {
          pkg.x = Math.max(targetX, pkg.x - belt.speed * dt);
        }

        // Keep within hub bounds
        pkg.x = Math.max(hub.x + 16, Math.min(hub.x + hub.width - 16, pkg.x));
        pkg.y = Math.max(hub.y + 16, Math.min(hub.y + hub.height - 16, pkg.y));
      }
    }
  }
}
