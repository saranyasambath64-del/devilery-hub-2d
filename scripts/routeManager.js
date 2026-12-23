export class RouteManager {
  constructor() {
    this.zones = [];
  }

  setZones(zones) {
    this.zones = zones;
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
        if (player.cargo[i].zoneId === zone.id) {
          player.cargo.splice(i, 1);
          if (onDropoff) onDropoff(zone);
        }
      }
    }
  }
}
