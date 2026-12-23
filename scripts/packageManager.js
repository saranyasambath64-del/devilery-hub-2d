import { Package } from './entities.js';

export class PackageManager {
  constructor(audioManager) {
    this.audio = audioManager;
    this.packages = [];
    this.spawnTimer = 0;
    this.packageSeq = 1;
  }

  reset(initialDelay = 0.6) {
    this.packages = [];
    this.spawnTimer = initialDelay;
  }

  update(dt, level, zones, deliveredCount = 0, onExpire = null) {
    // Gradually increase spawn pace as player completes deliveries
    const progressRatio = Math.min(1, deliveredCount / level.targetDeliveries);
    const dynamicInterval = level.spawnInterval * (1 - progressRatio * 0.25);

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.packages.length < level.maxPackagesAtHub) {
      this.spawnPackage(level, zones);
      this.spawnTimer = dynamicInterval;
    }

    for (let i = this.packages.length - 1; i >= 0; i--) {
      this.packages[i].ttl -= dt;
      if (this.packages[i].ttl <= 0) {
        this.packages.splice(i, 1);
        this.audio.playExpired();
        if (onExpire) onExpire();
      }
    }
  }

  spawnPackage(level, zones) {
    const zone = zones[Math.floor(Math.random() * zones.length)];
    const pad = 20;
    const x = level.hub.x + pad + Math.random() * (level.hub.width - pad * 2);
    const y = level.hub.y + pad + Math.random() * (level.hub.height - pad * 2);

    const roll = Math.random();
    let priority = 'STANDARD';
    let ttlMultiplier = 1.0;
    if (roll < 0.2) {
      priority = 'URGENT';
      ttlMultiplier = 0.7;
    } else if (roll < 0.5) {
      priority = 'EXPRESS';
      ttlMultiplier = 0.85;
    }

    const formattedId = `PKG-${String(this.packageSeq++).padStart(3, '0')}`;

    this.packages.push(
      new Package({
        id: formattedId,
        x,
        y,
        zoneId: zone.id,
        destination: zone.name,
        color: zone.color,
        label: zone.label,
        priority,
        route: `HUB → ${zone.label}`,
        ttl: level.packageTtl * ttlMultiplier,
      })
    );
  }

  handlePickups(player, onPickup) {
    if (player.cargo.length >= player.maxCargo) return;

    for (let i = this.packages.length - 1; i >= 0; i--) {
      const pkg = this.packages[i];
      const dist = Math.hypot(player.x - pkg.x, player.y - pkg.y);
      if (dist < 28 && player.cargo.length < player.maxCargo) {
        player.cargo.push(pkg);
        this.packages.splice(i, 1);
        this.audio.playPickup();
        if (onPickup) onPickup(pkg);
      }
    }
  }
}
