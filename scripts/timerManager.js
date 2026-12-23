export class TimerManager {
  constructor() {
    this.timeLeft = 0;
  }

  reset(duration) {
    this.timeLeft = duration;
  }

  update(dt) {
    this.timeLeft = Math.max(0, this.timeLeft - dt);
    return this.timeLeft <= 0;
  }

  getRemainingSeconds() {
    return Math.ceil(this.timeLeft);
  }
}
