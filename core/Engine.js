/**
 * Engine.js
 * Motor central: maneja el canvas, el game loop y el cambio entre escenas.
 * Cualquier fase futura (carta, árbol, sistema solar) se conecta aquí
 * implementando la interfaz de "escena": { init, update(dt), render(ctx), destroy }
 */

export class Engine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d', { alpha: false });

    this.currentScene = null;
    this.nextScene = null;

    this.lastTime = 0;
    this.running = false;

    // Tamaño lógico de diseño (coordenadas internas, independientes del DPI)
    this.width = 0;
    this.height = 0;

    this._onResize = this._onResize.bind(this);
    this._loop = this._loop.bind(this);

    window.addEventListener('resize', this._onResize);
    window.addEventListener('orientationchange', this._onResize);
    this._onResize();
  }

  _onResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2); // limitar DPR en móviles para rendimiento
    const w = window.innerWidth;
    const h = window.innerHeight;

    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.width = w;
    this.height = h;

    if (this.currentScene && this.currentScene.onResize) {
      this.currentScene.onResize(w, h);
    }
  }

  /** Cambia de escena con fade simple manejado por el SceneManager externo (ver transitions.js) */
  setScene(scene) {
    if (this.currentScene && this.currentScene.destroy) {
      this.currentScene.destroy();
    }
    this.currentScene = scene;
    if (this.currentScene.init) {
      this.currentScene.init(this);
    }
    if (this.currentScene.onResize) {
      this.currentScene.onResize(this.width, this.height);
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame(this._loop);
  }

  stop() {
    this.running = false;
  }

  _loop(now) {
    if (!this.running) return;

    let dt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    // Clamp dt para evitar saltos grandes (cambio de pestaña, lag, etc.)
    if (dt > 0.05) dt = 0.05;

    if (this.currentScene) {
      if (this.currentScene.update) this.currentScene.update(dt);
      if (this.currentScene.render) {
        this.ctx.save();
        this.currentScene.render(this.ctx, this.width, this.height);
        this.ctx.restore();
      }
    }

    requestAnimationFrame(this._loop);
  }
}