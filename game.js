import { GameEngine } from './scripts/engine.js';

const canvas = document.getElementById('game-canvas');
const overlay = document.getElementById('overlay');
const menuMain = document.getElementById('menu-main');
const menuInstructions = document.getElementById('menu-instructions');
const menuSound = document.getElementById('menu-sound');

const overlayTitle = document.getElementById('overlay-title');
const overlaySubtitle = document.getElementById('overlay-subtitle');

const btnStart = document.getElementById('btn-start');
const btnInstructions = document.getElementById('btn-instructions');
const btnSoundSettings = document.getElementById('btn-sound-settings');
const btnExit = document.getElementById('btn-exit');
const btnRestart = document.getElementById('btn-restart');
const btnMainMenu = document.getElementById('btn-main-menu');

const btnBackInstructions = document.getElementById('btn-back-instructions');
const btnBackSound = document.getElementById('btn-back-sound');
const btnToggleSound = document.getElementById('btn-toggle-sound');
const volumeSlider = document.getElementById('volume-slider');

const btnPause = document.getElementById('btn-pause');
const btnMute = document.getElementById('btn-mute');

const hudLevel = document.getElementById('hud-level');
const hudObjective = document.getElementById('hud-objective');
const hudScore = document.getElementById('hud-score');
const hudTotalPackages = document.getElementById('hud-total-packages');
const hudDelivered = document.getElementById('hud-delivered');
const hudProgressFill = document.getElementById('hud-progress-fill');
const hudCargo = document.getElementById('hud-cargo');
const hudHazard = document.getElementById('hud-hazard');
const hudTime = document.getElementById('hud-time');

function showPanel(panel) {
  menuMain.classList.add('hidden');
  menuInstructions.classList.add('hidden');
  menuSound.classList.add('hidden');
  panel.classList.remove('hidden');
}

const ui = {
  updateHud({ level, objective, score, totalPackages, delivered, progressPercent, cargo, hazardText, hazardClass, time }) {
    hudLevel.textContent = level;
    hudObjective.textContent = objective;
    hudScore.textContent = score;
    hudTotalPackages.textContent = totalPackages;
    hudDelivered.textContent = delivered;
    hudProgressFill.style.width = `${progressPercent}%`;
    hudCargo.textContent = cargo;
    hudHazard.textContent = hazardText;
    hudHazard.className = `stat-value ${hazardClass}`;
    hudTime.textContent = time;
  },
  showOverlay(title, subtitle, primaryLabel, isRestart, showMainMenu = false) {
    overlayTitle.textContent = title;
    overlaySubtitle.textContent = subtitle;
    btnStart.textContent = primaryLabel;
    btnStart.dataset.action = isRestart && !engine.isPaused ? 'restart' : 'start';
    btnRestart.classList.toggle('hidden', !isRestart);
    btnMainMenu.classList.toggle('hidden', !showMainMenu);
    showPanel(menuMain);
    overlay.classList.remove('hidden');
  },
  hideOverlay() {
    overlay.classList.add('hidden');
  },
};

const engine = new GameEngine(canvas, ui);

btnStart.addEventListener('click', () => {
  engine.audio.playButtonClick();
  engine.audio.startMusic();
  if (btnStart.dataset.action === 'restart') {
    engine.restartGame();
  } else if (engine.isPaused) {
    engine.togglePause();
  } else {
    engine.start();
  }
});

btnInstructions.addEventListener('click', () => {
  showPanel(menuInstructions);
});

btnBackInstructions.addEventListener('click', () => {
  showPanel(menuMain);
});

btnSoundSettings.addEventListener('click', () => {
  showPanel(menuSound);
});

btnBackSound.addEventListener('click', () => {
  showPanel(menuMain);
});

btnToggleSound.addEventListener('click', () => {
  const muted = engine.toggleMute();
  btnToggleSound.textContent = muted ? 'Muted' : 'Enabled';
  btnMute.textContent = muted ? '🔇' : '🔊';
});

volumeSlider.addEventListener('input', (e) => {
  engine.setVolume(Number(e.target.value) / 100);
});

btnExit.addEventListener('click', () => {
  overlayTitle.textContent = 'SESSION ENDED';
  overlaySubtitle.textContent = 'Thanks for playing Delivery Hub! You can close this tab or return to the menu.';
  btnStart.textContent = 'Return to Menu';
  btnStart.dataset.action = 'restart';
  btnRestart.classList.add('hidden');
});

btnRestart.addEventListener('click', () => {
  engine.audio.playButtonClick();
  engine.restartGame();
});

btnMainMenu.addEventListener('click', () => {
  engine.audio.playButtonClick();
  engine.returnToMenu();
});

btnPause.addEventListener('click', () => {
  engine.togglePause();
});

btnMute.addEventListener('click', () => {
  const muted = engine.toggleMute();
  btnMute.textContent = muted ? '🔇' : '🔊';
  btnToggleSound.textContent = muted ? 'Muted' : 'Enabled';
});
