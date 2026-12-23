export class MiniMap {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
  }

  render(state) {
    if (!this.ctx || !this.canvas) return;
    const { ctx, canvas } = this;
    const { level, player, restaurants, customers, obstacles, targetPoint } = state;
    if (!level) return;

    const scaleX = canvas.width / level.worldWidth;
    const scaleY = canvas.height / level.worldHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Roads
    ctx.fillStyle = '#334155';
    for (const r of level.roads) {
      ctx.fillRect(r.x * scaleX, r.y * scaleY, r.width * scaleX, r.height * scaleY);
    }

    // Obstacles & Roadblocks
    for (const obs of obstacles) {
      ctx.fillStyle = obs.isMoving ? '#f59e0b' : obs.isRoadblock ? '#ef4444' : '#1e293b';
      ctx.fillRect(obs.x * scaleX, obs.y * scaleY, Math.max(2, obs.width * scaleX), Math.max(2, obs.height * scaleY));
    }

    // Highlighted route guidance line from player to active target
    if (targetPoint) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(player.x * scaleX, player.y * scaleY);
      ctx.lineTo(targetPoint.x * scaleX, targetPoint.y * scaleY);
      ctx.stroke();
      ctx.restore();

      // Target marker pulse
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(targetPoint.x * scaleX, targetPoint.y * scaleY, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Restaurants (orange squares)
    for (const rest of restaurants) {
      ctx.fillStyle = rest.color;
      ctx.fillRect((rest.x + rest.width / 2) * scaleX - 4, (rest.y + rest.height / 2) * scaleY - 4, 8, 8);
    }

    // Customers (green/colored circles)
    for (const cust of customers) {
      ctx.fillStyle = cust.color;
      ctx.beginPath();
      ctx.arc(cust.x * scaleX, cust.y * scaleY, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player vehicle (bright white dot)
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(player.x * scaleX, player.y * scaleY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
