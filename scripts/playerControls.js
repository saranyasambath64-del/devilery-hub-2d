export class PlayerControls {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.mouseTarget = null;
    this.isMouseDown = false;
    this._onPauseCallback = null;
    this._bindEvents();
  }

  onPause(callback) {
    this._onPauseCallback = callback;
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      this.keys.add(key);

      // Keyboard movement cancels active mouse target
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        this.mouseTarget = null;
      }

      if ((key === 'p' || key === 'escape') && this._onPauseCallback) {
        this._onPauseCallback();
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
        if (this.isMouseDown) {
          this._setMouseTarget(e);
        }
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

  getMovementVector(playerX, playerY) {
    let dx = 0;
    let dy = 0;

    if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      return { dx: dx / len, dy: dy / len };
    }

    // Mouse click-to-move / drag steering
    if (this.mouseTarget && playerX !== undefined && playerY !== undefined) {
      const diffX = this.mouseTarget.x - playerX;
      const diffY = this.mouseTarget.y - playerY;
      const dist = Math.hypot(diffX, diffY);
      if (dist > 8) {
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
  }
}
