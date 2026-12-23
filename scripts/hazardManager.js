export class HazardManager {
  constructor() {
    this.enabled = false;
    this.phase = 'IDLE'; // 'IDLE' | 'WARNING' | 'ACTIVE'
    this.timer = 0;
    this.type = null; // 'CONVEYOR_JAM' | 'BLOCKED_STATION'
    this.blockedZoneId = null;
    this.cycleCount = 0;
  }

  reset(levelId) {
    this.enabled = levelId >= 2;
    this.phase = 'IDLE';
    this.timer = 8.0; // Initial grace period in Level 2
    this.type = null;
    this.blockedZoneId = null;
    this.cycleCount = 0;
  }

  update(dt, zones) {
    if (!this.enabled) return;

    this.timer -= dt;
    if (this.timer > 0) return;

    if (this.phase === 'IDLE') {
      // Alternate predictably between conveyor jam and blocked station
      this.type = this.cycleCount % 2 === 0 ? 'CONVEYOR_JAM' : 'BLOCKED_STATION';
      if (this.type === 'BLOCKED_STATION' && zones.length > 0) {
        const zone = zones[this.cycleCount % zones.length];
        this.blockedZoneId = zone.id;
      } else {
        this.blockedZoneId = null;
      }
      this.phase = 'WARNING';
      this.timer = 2.5; // Clear 2.5s warning before activation
    } else if (this.phase === 'WARNING') {
      this.phase = 'ACTIVE';
      this.timer = 4.5; // Active for 4.5s
    } else if (this.phase === 'ACTIVE') {
      this.phase = 'IDLE';
      this.type = null;
      this.blockedZoneId = null;
      this.cycleCount += 1;
      this.timer = 9.0; // 9s cooldown before next hazard
    }
  }

  isConveyorJammed() {
    return this.enabled && this.phase === 'ACTIVE' && this.type === 'CONVEYOR_JAM';
  }

  isZoneBlocked(zoneId) {
    return (
      this.enabled &&
      this.phase === 'ACTIVE' &&
      this.type === 'BLOCKED_STATION' &&
      this.blockedZoneId === zoneId
    );
  }

  getState() {
    if (!this.enabled || this.phase === 'IDLE') return null;
    return {
      phase: this.phase,
      type: this.type,
      blockedZoneId: this.blockedZoneId,
    };
  }
}
