import { LEVELS } from './levels.js';
import { Restaurant, Customer, Obstacle, TrafficSignal } from './entities.js';

const STORAGE_KEY = 'delivery_hub_progress_v1';

export class LevelManager {
  constructor() {
    this.levelIndex = 0;
    this.unlockedLevel = 1;
    this.coins = 0;
    this.selectedSkin = 'classic';
    this.fuelEnabled = false;
    this._loadProgress();
  }

  _loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        this.unlockedLevel = Math.max(1, Math.min(LEVELS.length, data.unlockedLevel || 1));
        this.coins = data.coins || 0;
        this.selectedSkin = data.selectedSkin || 'classic';
        this.fuelEnabled = Boolean(data.fuelEnabled);
      }
    } catch {
      // Ignore storage errors
    }
  }

  saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          unlockedLevel: this.unlockedLevel,
          coins: this.coins,
          selectedSkin: this.selectedSkin,
          fuelEnabled: this.fuelEnabled,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  unlockNextLevel() {
    if (this.levelIndex + 2 > this.unlockedLevel && this.levelIndex + 1 < LEVELS.length) {
      this.unlockedLevel = this.levelIndex + 2;
      this.saveProgress();
    }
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
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const level = LEVELS[this.levelIndex];
    return {
      level,
      restaurants: level.restaurants.map((r) => new Restaurant(r)),
      customers: level.customers.map((c) => new Customer(c)),
      obstacles: level.obstacles.map((o) => new Obstacle(o)),
      signals: (level.signals || []).map((s) => new TrafficSignal(s)),
    };
  }
}
