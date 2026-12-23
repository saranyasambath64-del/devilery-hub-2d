import { GameEngine } from './scripts/engine.js';
import { LEVELS } from './scripts/levels.js';

const canvas = document.getElementById('game-canvas');
const minimapCanvas = document.getElementById('minimap-canvas');
const overlay = document.getElementById('overlay');
const menuMain = document.getElementById('menu-main');
const menuLevels = document.getElementById('menu-levels');
const menuInstructions = document.getElementById('menu-instructions');
const menuSettings = document.getElementById('menu-settings');

const overlayTitle = document.getElementById('overlay-title');
const overlaySubtitle = document.getElementById('overlay-subtitle');
const levelListEl = document.getElementById('level-list');

const btnStart = document.getElementById('btn-start');
const btnLevels = document.getElementById('btn-levels');
const btnInstructions = document.getElementById('btn-instructions');
const btnSettings = document.getElementById('btn-settings');
const btnRestart = document.getElementById('btn-restart');
const btnMainMenu = document.getElementById('btn-main-menu');
const btnBackHome = document.getElementById('btn-back-home');
const btnCollect = document.getElementById('btn-collect');
const btnDeliver = document.getElementById('btn-deliver');

const btnBackLevels = document.getElementById('btn-back-levels');
const btnBackInstructions = document.getElementById('btn-back-instructions');
const btnBackSettings = document.getElementById('btn-back-settings');

const btnToggleMusic = document.getElementById('btn-toggle-music');
const btnToggleSfx = document.getElementById('btn-toggle-sfx');
const volumeSlider = document.getElementById('volume-slider');
const skinSelect = document.getElementById('skin-select');
const btnToggleFuel = document.getElementById('btn-toggle-fuel');

const btnPause = document.getElementById('btn-pause');
const btnMute = document.getElementById('btn-mute');

const hudLevel = document.getElementById('hud-level');
const hudObjective = document.getElementById('hud-objective');
const hudScore = document.getElementById('hud-score');
const hudCoins = document.getElementById('hud-coins');
const hudOrders = document.getElementById('hud-orders');
const hudDelivered = document.getElementById('hud-delivered');
const hudProgressFill = document.getElementById('hud-progress-fill');
const hudDestination = document.getElementById('hud-destination');
const hudCargo = document.getElementById('hud-cargo');
const hudTraffic = document.getElementById('hud-traffic');
const hudSpeed = document.getElementById('hud-speed');
const hudTime = document.getElementById('hud-time');

const panelSpeed = document.getElementById('panel-speed');
const panelGear = document.getElementById('panel-gear');
const panelCondition = document.getElementById('panel-condition');
const panelStatus = document.getElementById('panel-status');

function showPanel(panel) {
  [menuMain, menuLevels, menuInstructions, menuSettings].forEach((p) => p.classList.add('hidden'));
  panel.classList.remove('hidden');
}

const ui = {
  updateHud({ level, objective, score, coins, ordersCount, delivered, progressPercent, speedKmh, gear, condition, cargoStatus, trafficWarning, destination, time }) {
    hudLevel.textContent = level;
    hudObjective.textContent = objective;
    hudScore.textContent = score;
    hudCoins.textContent = `🪙 ${coins}`;
    hudOrders.textContent = ordersCount;
    hudDelivered.textContent = delivered;
    hudProgressFill.style.width = `${progressPercent}%`;
    hudCargo.textContent = cargoStatus;
    hudTraffic.textContent = trafficWarning;
    hudDestination.textContent = destination;
    hudSpeed.textContent = `${speedKmh} km/h`;
    hudTime.textContent = time;

    panelSpeed.textContent = `${speedKmh} km/h`;
    panelGear.textContent = gear;
    panelCondition.textContent = condition;
    panelStatus.textContent = cargoStatus;
  },
  showOverlay(title, subtitle, primaryLabel, isRestart, showMainMenu = false) {
    overlayTitle.textContent = title;
    overlaySubtitle.textContent = subtitle;
    btnStart.textContent = primaryLabel;
    btnStart.dataset.action = isRestart && !engine.isPaused ? 'restart' : 'start';
    btnRestart.classList.toggle('hidden', !isRestart);
    btnMainMenu.classList.toggle('hidden', !showMainMenu);
    btnBackHome.classList.toggle('hidden', !showMainMenu);
    showPanel(menuMain);
    overlay.classList.remove('hidden');
  },
  showMenu() {
    this.showOverlay(
      'DELIVERY HUB',
      'Pick up hot food orders from city restaurants and deliver them to waiting customers!',
      'Play Game',
      false,
      false
    );
  },
  hideOverlay() {
    overlay.classList.add('hidden');
  },
  setCollectButtonVisible(visible, info) {
    btnCollect.classList.toggle('hidden', !visible);
    if (visible && info) {
      btnCollect.textContent = `🍔 COLLECT FOOD: ${info.order.foodName} (E)`;
    }
  },
  setDeliverButtonVisible(visible, info) {
    btnDeliver.classList.toggle('hidden', !visible);
    if (visible && info) {
      btnDeliver.textContent = `📦 DELIVER FOOD to ${info.customer.name} (E)`;
    }
  },
};

const engine = new GameEngine(canvas, minimapCanvas, ui);
skinSelect.value = engine.levelManager.selectedSkin;
btnToggleFuel.textContent = engine.levelManager.fuelEnabled ? 'ON' : 'OFF';

function renderLevelList() {
  levelListEl.innerHTML = '';
  LEVELS.forEach((lvl, idx) => {
    const unlocked = lvl.id <= engine.levelManager.unlockedLevel;
    const row = document.createElement('div');
    row.className = 'level-item';
    row.innerHTML = `<span>${lvl.name}</span>`;
    const btn = document.createElement('button');
    btn.className = unlocked ? 'primary-btn small-btn' : 'ghost-btn small-btn';
    btn.textContent = unlocked ? 'Play' : '🔒 Locked';
    btn.disabled = !unlocked;
    if (unlocked) {
      btn.addEventListener('click', () => {
        engine.audio.playButtonClick();
        engine.start(idx);
      });
    }
    row.appendChild(btn);
    levelListEl.appendChild(row);
  });
}

btnStart.addEventListener('click', () => {
  engine.audio.playButtonClick();
  if (btnStart.dataset.action === 'restart') {
    engine.restartGame();
  } else if (engine.isPaused) {
    engine.togglePause();
  } else {
    engine.start();
  }
});

btnLevels.addEventListener('click', () => {
  engine.audio.playButtonClick();
  renderLevelList();
  showPanel(menuLevels);
});
btnBackLevels.addEventListener('click', () => { engine.audio.playButtonClick(); showPanel(menuMain); });

btnInstructions.addEventListener('click', () => { engine.audio.playButtonClick(); showPanel(menuInstructions); });
btnBackInstructions.addEventListener('click', () => { engine.audio.playButtonClick(); showPanel(menuMain); });

btnSettings.addEventListener('click', () => { engine.audio.playButtonClick(); showPanel(menuSettings); });
btnBackSettings.addEventListener('click', () => { engine.audio.playButtonClick(); showPanel(menuMain); });

btnToggleMusic.addEventListener('click', () => {
  const on = engine.audio.toggleMusic();
  btnToggleMusic.textContent = on ? 'ON' : 'OFF';
  btnMute.textContent = on ? '🎵' : '🔇';
});

btnToggleSfx.addEventListener('click', () => {
  const on = engine.audio.toggleSfx();
  btnToggleSfx.textContent = on ? 'ON' : 'OFF';
});

volumeSlider.addEventListener('input', (e) => {
  engine.audio.setVolume(Number(e.target.value) / 100);
});

skinSelect.addEventListener('change', (e) => {
  engine.setSkin(e.target.value);
});

btnToggleFuel.addEventListener('click', () => {
  engine.levelManager.fuelEnabled = !engine.levelManager.fuelEnabled;
  engine.levelManager.saveProgress();
  btnToggleFuel.textContent = engine.levelManager.fuelEnabled ? 'ON' : 'OFF';
});

btnRestart.addEventListener('click', () => { engine.audio.playButtonClick(); engine.restartGame(); });
btnMainMenu.addEventListener('click', () => { engine.audio.playButtonClick(); engine.returnToMenu(); });
btnBackHome.addEventListener('click', () => {
  engine.audio.playButtonClick();
  engine.audio.stopMusic();
  engine.returnToMenu();
});
btnPause.addEventListener('click', () => { engine.audio.playButtonClick(); engine.togglePause(); });
btnMute.addEventListener('click', () => {
  const on = engine.audio.toggleMusic();
  btnMute.textContent = on ? '🎵' : '🔇';
  btnToggleMusic.textContent = on ? 'ON' : 'OFF';
});
btnCollect.addEventListener('click', () => engine.collectFromNearbyRestaurant());
btnDeliver.addEventListener('click', () => engine.deliverToNearbyCustomer());

// On-screen Vehicle Control Panel bindings
function bindHoldControl(id, controlName) {
  const el = document.getElementById(id);
  if (!el) return;
  const start = (e) => { e.preventDefault(); engine.controls.setVirtualInput(controlName, true); };
  const end = (e) => { e.preventDefault(); engine.controls.setVirtualInput(controlName, false); };
  el.addEventListener('mousedown', start);
  el.addEventListener('touchstart', start);
  window.addEventListener('mouseup', end);
  window.addEventListener('touchend', end);
}

bindHoldControl('ctrl-up', 'up');
bindHoldControl('ctrl-down', 'down');
bindHoldControl('ctrl-left', 'left');
bindHoldControl('ctrl-right', 'right');
bindHoldControl('ctrl-accel', 'accel');
bindHoldControl('ctrl-brake', 'brake');

document.getElementById('ctrl-horn').addEventListener('click', () => engine.audio.playHorn());
document.getElementById('speed-slider').addEventListener('input', (e) => engine.setMaxSpeed(Number(e.target.value)));
