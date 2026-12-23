export class ScoreManager {
  constructor() {
    this.score = 0;
    this.delivered = 0;
    this.incorrectAssignments = 0;
    this.failedDeliveries = 0;
    this.priorityDelivered = 0;
    this.streak = 0;
    this.timeBonus = 0;
  }

  resetAll() {
    this.score = 0;
    this.resetLevel();
  }

  resetLevel() {
    this.delivered = 0;
    this.incorrectAssignments = 0;
    this.failedDeliveries = 0;
    this.priorityDelivered = 0;
    this.streak = 0;
    this.timeBonus = 0;
  }

  recordDelivery(basePoints = 100, priority = 'STANDARD') {
    this.delivered += 1;
    this.streak += 1;

    let priorityBonus = 0;
    if (priority === 'URGENT') {
      priorityBonus = 50;
      this.priorityDelivered += 1;
    } else if (priority === 'EXPRESS') {
      priorityBonus = 25;
      this.priorityDelivered += 1;
    }

    const streakBonus = Math.min(75, Math.max(0, this.streak - 1) * 25);
    this.score += basePoints + priorityBonus + streakBonus;
  }

  recordIncorrect() {
    this.incorrectAssignments += 1;
    this.streak = 0;
    this.score = Math.max(0, this.score - 35);
  }

  recordFailed() {
    this.failedDeliveries += 1;
    this.streak = 0;
    this.score = Math.max(0, this.score - 25);
  }

  applyTimeBonus(remainingSeconds) {
    this.timeBonus = Math.max(0, remainingSeconds) * 10;
    this.score += this.timeBonus;
    return this.timeBonus;
  }

  getAccuracyPercent() {
    const totalAttempts = this.delivered + this.incorrectAssignments + this.failedDeliveries;
    if (totalAttempts === 0) return 100;
    return Math.round((this.delivered / totalAttempts) * 100);
  }

  getPerformanceRating() {
    const acc = this.getAccuracyPercent();
    if (acc >= 95 && this.failedDeliveries === 0) return 'S (Master Dispatcher)';
    if (acc >= 85) return 'A (Expert)';
    if (acc >= 70) return 'B (Reliable)';
    return 'C (Trainee)';
  }

  getBreakdownText() {
    return (
      `Score: ${this.score} (Time Bonus: +${this.timeBonus}) • ` +
      `Accuracy: ${this.getAccuracyPercent()}% • ` +
      `Priority: ${this.priorityDelivered} • ` +
      `Mistakes: ${this.incorrectAssignments} • ` +
      `Expired: ${this.failedDeliveries} • ` +
      `Rating: ${this.getPerformanceRating()}`
    );
  }
}
