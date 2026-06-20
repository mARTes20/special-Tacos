/**
 * Hud.js
 * Interfaz superpuesta: contador de tacos y mensaje breve al ser atrapado.
 * Puramente informativo — no contiene ningún control táctil/clickeable,
 * tal como exige el requisito de "no usar botones visibles en pantalla".
 */

export class Hud {
  constructor(totalTacos) {
    this.collected = 0;
    this.total = totalTacos;
    this.message = '';
    this.messageTimer = 0;
    this.bumpTimer = 0; // animación de "pulso" al subir el contador
  }

  addTaco() {
    this.collected = Math.min(this.total, this.collected + 1);
    this.bumpTimer = 0.35;
  }

  showMessage(text, duration = 1.4) {
    this.message = text;
    this.messageTimer = duration;
  }

  update(dt) {
    if (this.messageTimer > 0) this.messageTimer -= dt;
    if (this.bumpTimer > 0) this.bumpTimer -= dt;
  }

  render(ctx, width, height) {
    ctx.save();

    // --- Contador de tacos (esquina superior, estilo "chip" flotante) ---
    const padding = 16;
    const chipW = 132;
    const chipH = 46;
    const x = padding;
    const y = padding;
    const scale = this.bumpTimer > 0 ? 1 + Math.sin((this.bumpTimer / 0.35) * Math.PI) * 0.12 : 1;

    ctx.save();
    ctx.translate(x + chipW / 2, y + chipH / 2);
    ctx.scale(scale, scale);
    ctx.translate(-chipW / 2, -chipH / 2);

    ctx.fillStyle = 'rgba(20, 16, 12, 0.45)';
    roundRect(ctx, 0, 0, chipW, chipH, 23);
    ctx.fill();

    ctx.save();
    ctx.translate(28, chipH / 2);
    ctx.beginPath();
    ctx.arc(0, 1, 11, Math.PI * 0.15, Math.PI * 0.85, false);
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#F2C879';
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.fillStyle = '#7CB35C';
    ctx.beginPath();
    ctx.ellipse(0, -4, 8, 3, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#FBF3E3';
    ctx.font = "600 19px 'Fredoka', sans-serif";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${this.collected}/${this.total}`, 50, chipH / 2 + 1);

    ctx.restore();

    // --- Mensaje temporal (atrapado, etc.) ---
    if (this.messageTimer > 0 && this.message) {
      const clampedAlpha = Math.max(0, Math.min(1, this.messageTimer > 1.1 ? (1.4 - this.messageTimer) / 0.3 : this.messageTimer / 0.3));

      ctx.globalAlpha = clampedAlpha;
      ctx.font = "600 22px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const textW = ctx.measureText(this.message).width;
      const boxW = textW + 48;
      const boxH = 56;
      const cy = height * 0.28;

      ctx.fillStyle = 'rgba(20, 16, 12, 0.55)';
      roundRect(ctx, width / 2 - boxW / 2, cy - boxH / 2, boxW, boxH, 28);
      ctx.fill();

      ctx.fillStyle = '#FFE3A0';
      ctx.fillText(this.message, width / 2, cy + 1);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}