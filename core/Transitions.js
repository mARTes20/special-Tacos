/**
 * Transitions.js
 * Maneja fundidos a negro y mensajes cinematográficos entre fases.
 * Se dibuja como una capa superpuesta independiente del contenido de la escena,
 * para que cualquier fase futura pueda reutilizar exactamente el mismo efecto.
 */

export class TransitionLayer {
  constructor() {
    this.state = 'idle'; // idle | fading-out | holding | fading-in
    this.alpha = 0;
    this.text = '';
    this.textAlpha = 0;
    this._duration = { fadeOut: 0.9, hold: 1.4, fadeIn: 0.9 };
    this._elapsed = 0;
    this._onMidpoint = null; // callback al llegar a pantalla negra completa
    this._onComplete = null;
    this._midpointFired = false;
  }

  /**
   * Ejecuta un fade a negro, muestra `text`, espera, y desaparece.
   * onMidpoint: se llama justo cuando la pantalla está completamente negra
   *             (momento ideal para cambiar de escena por debajo).
   */
  play({ text = '', onMidpoint = null, onComplete = null, durations = {} } = {}) {
    this.text = text;
    this._onMidpoint = onMidpoint;
    this._onComplete = onComplete;
    this._duration = { ...this._duration, ...durations };
    this.state = 'fading-out';
    this._elapsed = 0;
    this.alpha = 0;
    this.textAlpha = 0;
    this._midpointFired = false;
  }

  get isActive() {
    return this.state !== 'idle';
  }

  update(dt) {
    if (this.state === 'idle') return;
    this._elapsed += dt;

    if (this.state === 'fading-out') {
      const t = Math.min(this._elapsed / this._duration.fadeOut, 1);
      this.alpha = t;
      this.textAlpha = Math.max(0, t - 0.4) / 0.6;
      if (t >= 1) {
        if (!this._midpointFired && this._onMidpoint) {
          this._onMidpoint();
          this._midpointFired = true;
        }
        this.state = 'holding';
        this._elapsed = 0;
      }
    } else if (this.state === 'holding') {
      this.alpha = 1;
      this.textAlpha = 1;
      if (this._elapsed >= this._duration.hold) {
        this.state = 'fading-in';
        this._elapsed = 0;
      }
    } else if (this.state === 'fading-in') {
      const t = Math.min(this._elapsed / this._duration.fadeIn, 1);
      this.alpha = 1 - t;
      this.textAlpha = Math.max(0, 1 - t / 0.5);
      if (t >= 1) {
        this.state = 'idle';
        this.alpha = 0;
        this.textAlpha = 0;
        if (this._onComplete) this._onComplete();
      }
    }
  }

  render(ctx, width, height) {
    if (this.state === 'idle' && this.alpha <= 0) return;

    ctx.save();
    ctx.fillStyle = `rgba(10, 8, 12, ${this.alpha})`;
    ctx.fillRect(0, 0, width, height);

    if (this.text && this.textAlpha > 0) {
      ctx.globalAlpha = this.textAlpha;
      ctx.fillStyle = '#F4ECD8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fontSize = Math.max(18, Math.min(30, width * 0.052));
      ctx.font = `500 ${fontSize}px 'Fredoka', sans-serif`;
      ctx.fillText(this.text, width / 2, height / 2);
    }
    ctx.restore();
  }
}