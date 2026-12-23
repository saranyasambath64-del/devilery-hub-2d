export class PlayerControls {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.virtual = { up: false, down: false, left: false, right: false, brake: false, accel: false };
    this.mouseTarget = null;
    this.isMouseDown = false;
    this._onPauseCallback = null;
    this._onHornCallback = null;
    this._onDeliverCallback = null;
    this._bindEvents();
  }

  onPause(cb) { this._onPauseCallback = cb; }
  onHorn(cb) { this._onHornCallback = cb; }
  onDeliver(cb) { this._onDeliverCallback = cb; }

  setVirtualInput(control, active) {
    if (control in this.virtual) {
      this.virtual[control] = active;
      if (active) this.mouseTarget = null;
    }
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      this.keys.add(key);

      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        this.mouseTarget = null;
      }

      if ((key === 'p' || key === 'escape') && this._onPauseCallback) {
        this._onPauseCallback();
      }
      if (key === 'h' && this._onHornCallback) {
        this._onHornCallback();
      }
      if ((key === 'e' || key === 'enter') && this._onDeliverCallback) {
        this._onDeliverCallback();
      }
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    if (this.canvas) {
      this.canvas.addEventListener('mousedown', (e) => {
        this.isMouseDown = true;
        this._setMouseTarget(e);
      });
      window.addEventListener('mousemove', (e) => {
        if (this.isMouseDown) this._setMouseTarget(e);
      });
      window.addEventListener('mouseup', () => {
        this.isMouseDown = false;
      });
    }
  }

  _setMouseTarget(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    this.mouseTarget = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  isBraking() {
    return this.keys.has(' ') || this.virtual.brake;
  }

  isAccelerating() {
    return this.keys.has('shift') || this.virtual.accel;
  }

  getMovementVector(playerX, playerY, camera = { x: 0, y: 0 }) {
    let dx = 0;
    let dy = 0;

    if (this.keys.has('w') || this.keys.has('arrowup') || this.virtual.up) dy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown') || this.virtual.down) dy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft') || this.virtual.left) dx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright') || this.virtual.right) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      return { dx: dx / len, dy: dy / len };
    }

    if (this.mouseTarget && playerX !== undefined && playerY !== undefined) {
      const worldTargetX = this.mouseTarget.x + camera.x;
      const worldTargetY = this.mouseTarget.y + camera.y;
      const diffX = worldTargetX - playerX;
      const diffY = worldTargetY - playerY;
      const dist = Math.hypot(diffX, diffY);
      if (dist > 10) {
        return { dx: diffX / dist, dy: diffY / dist };
      } else {
        this.mouseTarget = null;
      }
    }

    return { dx: 0, dy: 0 };
  }

  clear() {
    this.keys.clear();
    this.mouseTarget = null;
    this.isMouseDown = false;
    Object.keys(this.virtual).forEach((k) => (this.virtual[k] = false));
  }
}
