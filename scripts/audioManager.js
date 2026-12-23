export class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volumeScale = 0.8;
  }

  setVolume(value) {
    this.volumeScale = Math.max(0, Math.min(1, value));
  }

  _ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration = 0.12, type = 'sine', volume = 0.12) {
    if (this.muted) return;
    this._ensureContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    const scaledVolume = volume * this.volumeScale;
    gain.gain.setValueAtTime(scaledVolume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playPickup() {
    this.playTone(520, 0.08, 'triangle', 0.12);
    setTimeout(() => this.playTone(680, 0.1, 'triangle', 0.12), 55);
  }

  playDropoff() {
    this.playTone(587, 0.08, 'sine', 0.14);
    setTimeout(() => this.playTone(880, 0.14, 'sine', 0.14), 60);
  }

  playLevelComplete() {
    [523, 659, 784, 1046].forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.16, 'triangle', 0.13), idx * 90);
    });
  }

  playExpired() {
    this.playTone(220, 0.18, 'sawtooth', 0.09);
  }
}
