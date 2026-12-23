export class AudioManager {
  constructor() {
    this.ctx = null;
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.volumeScale = 0.8;
    this.musicTimer = null;
    this.musicStep = 0;
    this.isIntense = false;
  }

  _ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setVolume(value) {
    this.volumeScale = Math.max(0, Math.min(1, value));
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    return this.musicEnabled;
  }

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    return this.sfxEnabled;
  }

  setIntensity(intense) {
    if (this.isIntense === intense) return;
    this.isIntense = intense;
    if (this.musicTimer) {
      this.stopMusic();
      this.startMusic();
    }
  }

  startMusic() {
    if (this.musicTimer) return;
    // Thriller-style suspenseful bassline + pulse
    const bassNotes = [110.0, 110.0, 130.81, 116.54, 110.0, 146.83, 130.81, 98.0];
    const intervalMs = this.isIntense ? 240 : 380;

    this.musicTimer = setInterval(() => {
      if (!this.musicEnabled) return;
      const freq = bassNotes[this.musicStep % bassNotes.length];
      this._playRawTone(freq, 0.22, 'sawtooth', 0.032, true);
      if (this.isIntense && this.musicStep % 2 === 0) {
        this._playRawTone(freq * 2, 0.1, 'triangle', 0.025, true);
      }
      this.musicStep += 1;
    }, intervalMs);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _playRawTone(freq, duration, type, volume, isMusic = false) {
    if (isMusic && !this.musicEnabled) return;
    if (!isMusic && !this.sfxEnabled) return;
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
      // Never interrupt gameplay
    }
  }

  playButtonClick() {
    this._playRawTone(660, 0.05, 'sine', 0.08);
  }

  playPickup() {
    this._playRawTone(523, 0.08, 'triangle', 0.12);
    setTimeout(() => this._playRawTone(659, 0.1, 'triangle', 0.12), 55);
  }

  playDelivery() {
    this._playRawTone(587, 0.08, 'sine', 0.14);
    setTimeout(() => this._playRawTone(880, 0.16, 'sine', 0.14), 60);
  }

  playHorn() {
    this._playRawTone(340, 0.14, 'sawtooth', 0.09);
    this._playRawTone(425, 0.14, 'sawtooth', 0.07);
  }

  playBrake() {
    this._playRawTone(160, 0.08, 'sawtooth', 0.05);
  }

  playTrafficWarning() {
    this._playRawTone(480, 0.09, 'square', 0.06);
  }

  playCollision() {
    this._playRawTone(95, 0.28, 'sawtooth', 0.18);
    setTimeout(() => this._playRawTone(65, 0.35, 'square', 0.14), 70);
  }

  playLevelComplete() {
    [523, 659, 784, 1046].forEach((freq, idx) => {
      setTimeout(() => this._playRawTone(freq, 0.16, 'triangle', 0.13), idx * 90);
    });
  }

  playFail() {
    this._playRawTone(220, 0.18, 'sawtooth', 0.1);
    setTimeout(() => this._playRawTone(165, 0.25, 'sawtooth', 0.1), 160);
  }
}
