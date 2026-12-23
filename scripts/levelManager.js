import { LEVELS } from './levels.js';
import { DeliveryZone, Obstacle } from './entities.js';

export class LevelManager {
  constructor() {
    this.levelIndex = 0;
  }

  getCurrentLevel() {
    return LEVELS[this.levelIndex];
  }

  getTotalLevels() {
    return LEVELS.length;
  }

  hasNextLevel() {
    return this.levelIndex + 1 < LEVELS.length;
  }

  loadLevel(index) {
    this.levelIndex = index;
    const level = LEVELS[this.levelIndex];
    return {
      level,
      zones: level.zones.map((z) => new DeliveryZone(z)),
      obstacles: level.obstacles.map((o) => new Obstacle(o)),
    };
  }
}
