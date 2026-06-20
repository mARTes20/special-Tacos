/**
 * Cat.js
 * El "enemigo" adorable. Persigue al jugador constantemente con un seek simple
 * (vector hacia el jugador, normalizado, multiplicado por su velocidad).
 * Es más lento que el jugador a propósito (ver SPEED vs Player.SPEED) para que
 * sea evitable con habilidad y no se sienta injusto.
 */

import { circleRectCollision } from '../../core/utils.js';

const SPEED = 165; // más lento que el jugador (230)
const RADIUS = 16;

export class Cat {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = RADIUS;
    this.walkCycle = Math.random() * 10;
    this.facing = 'down';
    this.pounceCooldown = 0;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
  }

  update(dt, target, obstacles) {
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;

    const moveX = (dx / dist) * SPEED * dt;
    const moveY = (dy / dist) * SPEED * dt;

    this._tryMove(moveX, 0, obstacles);
    this._tryMove(0, moveY, obstacles);

    if (Math.abs(dx) > Math.abs(dy)) {
      this.facing = dx > 0 ? 'right' : 'left';
    } else {
      this.facing = dy > 0 ? 'down' : 'up';
    }

    this.walkCycle += dt * 10;
  }

  _tryMove(dx, dy, obstacles) {
    const nx = this.x + dx;
    const ny = this.y + dy;
    for (const ob of obstacles) {
      if (ob.type === 'flower') continue;
      if (circleRectCollision(nx, ny, this.radius * 0.85, ob.x - ob.r, ob.y - ob.r, ob.r * 2, ob.r * 2)) {
        return;
      }
    }
    this.x = nx;
    this.y = ny;
  }

  render(ctx) {
    const bob = Math.sin(this.walkCycle) * 2.5;

    ctx.save();
    ctx.translate(this.x, this.y + bob * 0.3);

    // Sombra
    ctx.beginPath();
    ctx.ellipse(0, this.radius * 0.85, this.radius * 0.75, this.radius * 0.3, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20, 30, 15, 0.22)';
    ctx.fill();

    // Cola (se mece)
    const tailSwing = Math.sin(this.walkCycle * 0.6) * 0.4;
    ctx.save();
    ctx.translate(-this.radius * 0.7, this.radius * 0.1);
    ctx.rotate(0.8 + tailSwing);
    ctx.beginPath();
    ctx.ellipse(0, 0, 4, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#F2A65A';
    ctx.fill();
    ctx.restore();

    // Cuerpo
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    const grad = ctx.createLinearGradient(0, -this.radius, 0, this.radius);
    grad.addColorStop(0, '#FFC98B');
    grad.addColorStop(1, '#F2A65A');
    ctx.fillStyle = grad;
    ctx.fill();

    // Orejas
    ctx.fillStyle = '#F2A65A';
    ctx.beginPath();
    ctx.moveTo(-this.radius * 0.6, -this.radius * 0.7);
    ctx.lineTo(-this.radius * 0.9, -this.radius * 1.35);
    ctx.lineTo(-this.radius * 0.1, -this.radius * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(this.radius * 0.6, -this.radius * 0.7);
    ctx.lineTo(this.radius * 0.9, -this.radius * 1.35);
    ctx.lineTo(this.radius * 0.1, -this.radius * 0.95);
    ctx.closePath();
    ctx.fill();

    // Cara
    ctx.fillStyle = '#2B1B14';
    const eo = this._eyeOffset();
    ctx.beginPath();
    ctx.arc(eo.x1, eo.y1, 2.3, 0, Math.PI * 2);
    ctx.arc(eo.x2, eo.y2, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Nariz
    ctx.fillStyle = '#D9778A';
    ctx.beginPath();
    ctx.moveTo(-1.6, eo.y1 + 4);
    ctx.lineTo(1.6, eo.y1 + 4);
    ctx.lineTo(0, eo.y1 + 6.5);
    ctx.closePath();
    ctx.fill();

    // Bigotes
    ctx.strokeStyle = 'rgba(60, 40, 20, 0.5)';
    ctx.lineWidth = 1;
    [-1, 1].forEach((side) => {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(side * this.radius * 0.5, eo.y1 + 5 + i * 2);
        ctx.lineTo(side * this.radius * 1.1, eo.y1 + 3 + i * 3);
        ctx.stroke();
      }
    });

    ctx.restore();
  }

  _eyeOffset() {
    const d = 5.5;
    switch (this.facing) {
      case 'left': return { x1: -d - 1, y1: -2, x2: -d - 5, y2: -2 };
      case 'right': return { x1: d + 1, y1: -2, x2: d + 5, y2: -2 };
      case 'up': return { x1: -d * 0.6, y1: -5, x2: d * 0.6, y2: -5 };
      default: return { x1: -d * 0.6, y1: 1, x2: d * 0.6, y2: 1 };
    }
  }
}