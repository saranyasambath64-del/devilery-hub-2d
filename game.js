import { GameEngine } from './scripts/engine.js';

const canvas = document.getElementById('game-canvas');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlaySubtitle = document.getElementById('overlay-subtitle');
const btnStart = document.getElementById('btn-start');
const btnRestart = document.getElementById('btn-restart');
const btnPause = document.getElementById('btn-pause');
const btnMute = document.getElementById('btn-mute');

const hudLevel = document.getElementById('hud-level');
const hudScore = document.getElementById('hud-score');
const hudDelivered = document.getElementById('hud-delivered');
const hudCargo = document.getElementById('hud-cargo');
const hudTime = document.getElementById('hud-time');

const ui = {
  updateHud({ level, score, delivered, cargo, time }) {
    hudLevel.textContent = level;
    hudScore.textContent = score;
    hudDelivered.textContent = delivered;
    hudCargo.textContent = cargo;
    hudTime.textContent = time;
  },
  showOverlay(title, subtitle, primaryLabel, isRestart) {
    overlayTitle.textContent = title;
    overlaySubtitle.textContent = subtitle;
    btnStart.textContent = primaryLabel;
    btnStart.dataset.action = isRestart ? 'restart' : 'start';
    btnRestart.classList.toggle('hidden', !isRestart);
    overlay.classList.remove('hidden');
  },
  hideOverlay() {
    overlay.classList.add('hidden');
  },
};

const engine = new GameEngine(canvas, ui);

btnStart.addEventListener('click', () => {
  if (btnStart.dataset.action === 'restart') {
    engine.restartGame();
  } else if (engine.isPaused) {
    engine.togglePause();
  } else {
    engine.start();
  }
});

btnRestart.addEventListener('click', () => {
  engine.restartGame();
});

btnPause.addEventListener('click', () => {
  engine.togglePause();
});

btnMute.addEventListener('click', () => {
  const muted = engine.toggleMute();
  btnMute.textContent = muted ? '🔇' : '🔊';
});
