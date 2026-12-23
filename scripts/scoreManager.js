export class ScoreManager {
  constructor() {
    this.score = 0;
    this.delivered = 0;
    this.incorrectAssignments = 0;
    this.streak = 0;
  }

  resetAll() {
    this.score = 0;
    this.delivered = 0;
    this.incorrectAssignments = 0;
    this.streak = 0;
  }

  resetLevel() {
    this.delivered = 0;
    this.incorrectAssignments = 0;
    this.streak = 0;
  }

  recordDelivery(points = 100) {
    this.delivered += 1;
    this.streak += 1;
    const streakBonus = Math.min(75, Math.max(0, this.streak - 1) * 25);
    this.score += points + streakBonus;
  }

  recordIncorrect() {
    this.incorrectAssignments += 1;
    this.streak = 0;
  }
}
