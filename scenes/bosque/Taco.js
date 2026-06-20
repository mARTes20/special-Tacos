/**
 * Taco.js
 * Coleccionable. Flota suavemente y gira un poco para llamar la atención.
 * Al recogerse dispara una pequeña explosión de partículas (confeti simple).
 */

export class Taco {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 16;
    this.collected = false;
    this.bobPhase = Math.random() * Math.PI * 2;
    this.particles = [];
  }

  update(dt) {
    this.bobPhase += dt * 2.4;
    this.particles.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 220 * dt; // gravedad ligera
      p.life -= dt;
    });
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  collect() {
    if (this.collected) return;
    this.collected = true;
    for (let i = 0; i < 10; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 90;
      this.particles.push({
        x: this.x,
        y: this.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.5 + Math.random() * 0.3,
        maxLife: 0.8,
        color: Math.random() > 0.5 ? '#FFB23F' : '#FFD97A',
      });
    }
  }

  get isDone() {
    return this.collected && this.particles.length === 0;
  }

  render(ctx) {
    // Partículas (se dibujan incluso si ya fue recolectado, hasta que se agoten)
    this.particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    if (this.collected) return;

    const bob = Math.sin(this.bobPhase) * 4;
    const tilt = Math.sin(this.bobPhase * 0.7) * 0.15;

    ctx.save();
    ctx.translate(this.x, this.y + bob);

    // Sombra en el suelo (fija, no flota)
    ctx.beginPath();
    ctx.ellipse(0, 18 - bob * 0.3, 14, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20,30,15,0.25)';
    ctx.fill();

    ctx.rotate(tilt);

    // Taco: tortilla doblada (forma de "C" rellena de color)
    ctx.beginPath();
    ctx.arc(0, 2, 15, Math.PI * 0.15, Math.PI * 0.85, false);
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#F2C879';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Relleno (lechuga/carne) que sobresale del borde superior
    ctx.fillStyle = '#7CB35C';
    ctx.beginPath();
    ctx.ellipse(0, -5, 11, 4, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C9694A';
    ctx.beginPath();
    ctx.ellipse(-3, -6.5, 6, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(4, -7, 5, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F4E14C';
    ctx.beginPath();
    ctx.arc(1, -5.5, 1.6, 0, Math.PI * 2);
    ctx.arc(-5, -4.5, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Brillo sutil
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 2, 15, Math.PI * 0.2, Math.PI * 0.4, false);
    ctx.stroke();

    ctx.restore();
  }
}