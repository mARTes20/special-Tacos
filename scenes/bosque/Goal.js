/**
 * Goal.js
 * La salida del bosque. Visualmente es un arco entre dos árboles que permanece
 * "apagado" (oscuro, cerrado con enredaderas) hasta que se desbloquea, momento
 * en que brilla con luz cálida invitando al jugador a entrar.
 */

export class Goal {
  constructor(x, y, radius) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.unlocked = false;
    this.glowPhase = 0;
    this._unlockFlashTimer = 0;
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    this._unlockFlashTimer = 0.6;
  }

  update(dt) {
    this.glowPhase += dt * 1.6;
    if (this._unlockFlashTimer > 0) this._unlockFlashTimer -= dt;
  }

  containsPoint(x, y) {
    return Math.hypot(x - this.x, y - this.y) < this.radius * 0.6;
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    const glow = this.unlocked ? (0.6 + Math.sin(this.glowPhase) * 0.25) : 0;

    if (this.unlocked) {
      const auraR = this.radius * (1.2 + Math.sin(this.glowPhase) * 0.08);
      const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, auraR);
      grad.addColorStop(0, `rgba(255, 223, 140, ${0.5 * glow})`);
      grad.addColorStop(1, 'rgba(255, 223, 140, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, Math.PI * 2);
      ctx.fill();
    }

    const trunkColor = this.unlocked ? '#7A5739' : '#4A3826';
    ctx.fillStyle = trunkColor;
    ctx.fillRect(-this.radius * 0.75, -10, 16, 70);
    ctx.fillRect(this.radius * 0.75 - 16, -10, 16, 70);

    const canopyColor = this.unlocked ? '#7FB86A' : '#33502E';
    ctx.fillStyle = canopyColor;
    ctx.beginPath();
    ctx.arc(-this.radius * 0.67, -20, 30, 0, Math.PI * 2);
    ctx.arc(this.radius * 0.67, -20, 30, 0, Math.PI * 2);
    ctx.arc(0, -45, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(0, 25, this.radius * 0.55, 38, 0, Math.PI, Math.PI * 2);
    if (this.unlocked) {
      const innerGrad = ctx.createRadialGradient(0, 10, 5, 0, 10, 50);
      innerGrad.addColorStop(0, 'rgba(255, 244, 214, 0.9)');
      innerGrad.addColorStop(1, 'rgba(255, 200, 120, 0.3)');
      ctx.fillStyle = innerGrad;
    } else {
      ctx.fillStyle = '#15120F';
    }
    ctx.fill();

    if (!this.unlocked) {
      ctx.strokeStyle = '#2E4A28';
      ctx.lineWidth = 5;
      for (let i = 0; i < 4; i++) {
        const xx = -this.radius * 0.5 + i * (this.radius * 0.33);
        ctx.beginPath();
        ctx.moveTo(xx, -10);
        ctx.quadraticCurveTo(xx + 12, 15, xx - 6, 45);
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}