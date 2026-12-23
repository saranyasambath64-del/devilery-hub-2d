export class ScoreManager {
  constructor() {
    this.score = 0;
    this.delivered = 0;
    this.incorrectAssignments = 0;
  }

  resetAll() {
    this.score = 0;
    this.delivered = 0;
    this.incorrectAssignments = 0;
  }

  resetLevel() {
    this.delivered = 0;
    this.incorrectAssignments = 0;
  }

  recordDelivery(points = 100) {
    this.delivered += 1;
    this.score += points;
  }

  recordIncorrect() {
    this.incorrectAssignments += 1;
  }
}
