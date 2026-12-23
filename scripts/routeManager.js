export class RouteManager {
  constructor() {
    this.zones = [];
    this.routes = new Map();
    this.confirmation = null;
  }

  setZones(zones) {
    this.zones = zones;
    this.routes.clear();
    zones.forEach((zone, idx) => {
      this.routes.set(zone.id, {
        routeId: `ROUTE-${zone.label}`,
        zoneId: zone.id,
        destination: zone.name,
        truckBay: `BAY ${idx + 1}`,
        color: zone.color,
        dispatchedCount: 0,
      });
    });
    this.confirmation = null;
  }

  validateAndAssign(pkg, zone) {
    if (!pkg || !zone || pkg.zoneId !== zone.id) {
      return { valid: false, route: null };
    }

    const route = this.routes.get(zone.id);
    pkg.status = 'DELIVERED';
    if (route) {
      route.dispatchedCount += 1;
      this.confirmation = {
        text: `✓ ${pkg.id} → ${route.truckBay} (${route.destination})`,
        color: route.color,
        ttl: 2.2,
      };
    }
    return { valid: true, route };
  }

  update(dt) {
    if (this.confirmation) {
      this.confirmation.ttl -= dt;
      if (this.confirmation.ttl <= 0) {
        this.confirmation = null;
      }
    }
  }

  handleDropoffs(player, onDropoff) {
    if (player.cargo.length === 0) return;

    for (const zone of this.zones) {
      const insideZone =
        player.x >= zone.x &&
        player.x <= zone.x + zone.width &&
        player.y >= zone.y &&
        player.y <= zone.y + zone.height;

      if (!insideZone) continue;

      for (let i = player.cargo.length - 1; i >= 0; i--) {
        const pkg = player.cargo[i];
        const result = this.validateAndAssign(pkg, zone);
        if (result.valid) {
          player.cargo.splice(i, 1);
          if (onDropoff) onDropoff(zone, result.route);
        }
      }
    }
  }
}
