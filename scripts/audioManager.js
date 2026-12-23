export class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volumeScale = 0.8;
    this.musicTimer = null;
    this.musicStep = 0;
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

  setVolume(value) {
    this.volumeScale = Math.max(0, Math.min(1, value));
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  startMusic() {
    if (this.musicTimer) return;
    const notes = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23];
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const freq = notes[this.musicStep % notes.length];
      this.playTone(freq, 0.28, 'sine', 0.035);
      this.musicStep += 1;
    }, 450);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playTone(freq, duration = 0.12, type = 'sine', volume = 0.12) {
    if (this.muted) return;
    this._ensureContext();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      const scaledVolume = Math.max(0.001, volume * this.volumeScale);
      gain.gain.setValueAtTime(scaledVolume, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {
      // Ensure audio errors never interrupt gameplay
    }
  }

  playButtonClick() {
    this.playTone(640, 0.05, 'sine', 0.08);
  }

  playPickup() {
    this.playTone(520, 0.08, 'triangle', 0.12);
    setTimeout(() => this.playTone(680, 0.1, 'triangle', 0.12), 55);
  }

  playDropoff() {
    this.playTone(587, 0.08, 'sine', 0.14);
    setTimeout(() => this.playTone(880, 0.14, 'sine', 0.14), 60);
  }

  playHazardWarning() {
    this.playTone(440, 0.1, 'square', 0.07);
    setTimeout(() => this.playTone(440, 0.1, 'square', 0.07), 140);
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
