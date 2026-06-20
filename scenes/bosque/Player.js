/**
 * Player.js
 * Personaje controlable. Vista top-down, dibujado como un personaje redondeado simple
 * (sin depender de spritesheets externos) con animación de "paso" (bobbing) y
 * orientación según la dirección de movimiento.
 */

import { clamp, circleRectCollision } from '../../core/utils.js';

const SPEED = 230; // unidades de mundo por segundo
const RADIUS = 20;

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = RADIUS;
    this.facing = 'down'; // up | down | left | right
    this.moving = false;
    this.walkCycle = 0;
    this.squash = 1; // efecto de "aterrizaje" sutil tras ser atrapado/reiniciado
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.squash = 0.7;
  }

  update(dt, direction, obstacles, worldW, worldH) {
    const len = Math.hypot(direction.x, direction.y);
    this.moving = len > 0.05;

    if (this.moving) {
      const dx = direction.x * SPEED * dt;
      const dy = direction.y * SPEED * dt;

      // Resolver eje X e Y por separado para "deslizar" en obstáculos en vez de trabarse
      this._tryMove(dx, 0, obstacles);
      this._tryMove(0, dy, obstacles);

      if (Math.abs(direction.x) > Math.abs(direction.y)) {
        this.facing = direction.x > 0 ? 'right' : 'left';
      } else {
        this.facing = direction.y > 0 ? 'down' : 'up';
      }

      this.walkCycle += dt * 9;
    } else {
      this.walkCycle *= 0.9;
    }

    this.x = clamp(this.x, this.radius, worldW - this.radius);
    this.y = clamp(this.y, this.radius, worldH - this.radius);

    // recuperar el "squash" de aterrizaje
    this.squash = this.squash + (1 - this.squash) * Math.min(1, dt * 8);
  }

  _tryMove(dx, dy, obstacles) {
    const nx = this.x + dx;
    const ny = this.y + dy;

    for (const ob of obstacles) {
      if (ob.type === 'flower') continue; // decorativo, no bloquea
      if (circleRectCollision(nx, ny, this.radius * 0.9, ob.x - ob.r, ob.y - ob.r, ob.r * 2, ob.r * 2)) {
        return; // bloqueado en este eje, no se mueve
      }
    }
    this.x = nx;
    this.y = ny;
  }

  render(ctx) {
    const bob = this.moving ? Math.sin(this.walkCycle) * 3 : 0;
    const squashY = this.squash;
    const squashX = 1 + (1 - this.squash) * 0.4;

    ctx.save();
    ctx.translate(this.x, this.y + bob * 0.3);
    ctx.scale(squashX, squashY);

    // Sombra
    ctx.beginPath();
    ctx.ellipse(0, this.radius * 0.85, this.radius * 0.8, this.radius * 0.35, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20, 30, 15, 0.25)';
    ctx.fill();

    // Cuerpo (sudadera redondeada)
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    const grad = ctx.createLinearGradient(0, -this.radius, 0, this.radius);
    grad.addColorStop(0, '#FF8FA3');
    grad.addColorStop(1, '#E96A82');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#B84A60';
    ctx.stroke();

    // Cara: ojos según dirección
    ctx.fillStyle = '#2B1B14';
    const eyeOffset = this._eyeOffset();
    ctx.beginPath();
    ctx.arc(eyeOffset.x1, eyeOffset.y1, 2.6, 0, Math.PI * 2);
    ctx.arc(eyeOffset.x2, eyeOffset.y2, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Mejillas
    ctx.fillStyle = 'rgba(255, 180, 170, 0.7)';
    ctx.beginPath();
    ctx.arc(-this.radius * 0.55, this.radius * 0.15, 3.2, 0, Math.PI * 2);
    ctx.arc(this.radius * 0.55, this.radius * 0.15, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _eyeOffset() {
    const d = 6.5;
    switch (this.facing) {
      case 'left': return { x1: -d - 1, y1: -2, x2: -d - 6, y2: -2 };
      case 'right': return { x1: d + 1, y1: -2, x2: d + 6, y2: -2 };
      case 'up': return { x1: -d * 0.6, y1: -6, x2: d * 0.6, y2: -6 };
      default: return { x1: -d * 0.6, y1: 1, x2: d * 0.6, y2: 1 };
    }
  }
}