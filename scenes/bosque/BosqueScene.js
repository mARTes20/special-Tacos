/**
 * BosqueScene.js
 * Fase 1: Minijuego del bosque.
 * Implementa la interfaz de escena esperada por Engine: init, update(dt), render(ctx), destroy.
 *
 * Flujo:
 *  1. El jugador recorre el bosque evitando al gatito y recolectando 5 tacos.
 *  2. Al completar los 5, la meta se ilumina.
 *  3. Al llegar a la meta, se dispara la transición cinematográfica y se llama a
 *     sceneManager.startLetterPhase() — el gancho hacia la Fase 2 (todavía no implementada).
 */

import { Player } from './Player.js';
import { Cat } from './Cat.js';
import { Taco } from './Taco.js';
import { Goal } from './Goal.js';
import { Hud } from './Hud.js';
import { renderGround, renderPaths, renderObstacle } from './Environment.js';
import { WORLD_WIDTH, WORLD_HEIGHT, PLAYER_START, GOAL, OBSTACLES, TACOS, PATHS } from './mapData.js';
import { circleCollision } from '../../core/utils.js';

const CAT_START = { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT * 0.62 };
const CAUGHT_MESSAGES = [
  '¡El gatito te atrapó! 🐱',
  '¡Mlemlemlem, te tengo!',
  '¡Casi! Inténtalo otra vez',
];

export class BosqueScene {
  constructor(sceneManager) {
    this.sceneManager = sceneManager;
    this.input = sceneManager.input;
    this.audio = sceneManager.audio;

    this.player = new Player(PLAYER_START.x, PLAYER_START.y);
    this.cat = new Cat(CAT_START.x, CAT_START.y);
    this.tacos = TACOS.map((t) => new Taco(t.x, t.y));
    this.goal = new Goal(GOAL.x, GOAL.y, GOAL.radius);
    this.hud = new Hud(this.tacos.length);

    this.cameraX = 0;
    this.cameraY = 0; // la cámara sigue al jugador en ambos ejes
    this.finished = false;
    this._caughtCooldown = 0;
    this._goalTriggered = false;

    this._musicStarted = false;
  }

  init(engine) {
    this.engine = engine;
    // La música requiere que el audio esté "desbloqueado" por una interacción previa
    // (ver main.js, que llama a audio.unlock() en el primer toque/clic de la página).
    this._tryStartMusic();
  }

  _tryStartMusic() {
    if (this._musicStarted || !this.audio._unlocked) return;
    this._musicStarted = true;
    // Melodía sencilla y traviesa en escala mayor, loop suave — identidad sonora de esta fase.
    this.audio.playGeneratedLoop({
      notes: [392, 440, 523.25, 440, 392, 349.23, 392, 0],
      tempo: 0.42,
      wave: 'triangle',
      volume: 0.22,
    });
  }

  onResize(w, h) {
    this.viewW = w;
    this.viewH = h;
  }

  update(dt) {
    this._tryStartMusic();

    // La capa de transición siempre se actualiza, incluso durante el "finished"
    this.sceneManager.updateTransition(dt);

    if (this.finished) return; // congelar gameplay durante la transición final

    if (this._caughtCooldown > 0) {
      this._caughtCooldown -= dt;
    }

    this.player.update(dt, this.input.direction, OBSTACLES, WORLD_WIDTH, WORLD_HEIGHT);
    this.cat.update(dt, this.player, OBSTACLES);
    this.tacos.forEach((t) => t.update(dt));
    this.goal.update(dt);
    this.hud.update(dt);

    // Cámara: sigue al jugador en ambos ejes. Si el viewport es más grande que el
    // mundo en algún eje, se centra el mundo en ese eje en vez de "perseguir" (evita
    // bordes negros y da sensación de mapa fijo y enmarcado en pantallas anchas).
    const targetCameraX = this.player.x - this.viewW / 2;
    const targetCameraY = this.player.y - this.viewH / 2;
    this.cameraX += (targetCameraX - this.cameraX) * Math.min(1, dt * 6);
    this.cameraY += (targetCameraY - this.cameraY) * Math.min(1, dt * 6);

    this.cameraX = this._clampCamera(this.cameraX, this.viewW, WORLD_WIDTH);
    this.cameraY = this._clampCamera(this.cameraY, this.viewH, WORLD_HEIGHT);

    this._checkTacoPickups();
    this._checkCatCollision();
    this._checkGoal();
  }

  _clampCamera(value, viewSize, worldSize) {
    if (worldSize <= viewSize) {
      // El mundo es más pequeño que la pantalla en este eje: centrarlo.
      return -(viewSize - worldSize) / 2;
    }
    return Math.max(0, Math.min(worldSize - viewSize, value));
  }

  _checkTacoPickups() {
    this.tacos.forEach((taco) => {
      if (taco.collected) return;
      if (circleCollision(this.player.x, this.player.y, this.player.radius, taco.x, taco.y, taco.radius)) {
        taco.collect();
        this.hud.addTaco();
        this.audio.sfxCollect();

        if (this.hud.collected >= this.hud.total) {
          this.goal.unlock();
          this.audio.sfxUnlock();
        }
      }
    });
  }

  _checkCatCollision() {
    if (this._caughtCooldown > 0) return;
    if (circleCollision(this.player.x, this.player.y, this.player.radius * 0.85, this.cat.x, this.cat.y, this.cat.radius * 0.85)) {
      this.player.reset(PLAYER_START.x, PLAYER_START.y);
      this.cat.reset(CAT_START.x, CAT_START.y);
      const msg = CAUGHT_MESSAGES[Math.floor(Math.random() * CAUGHT_MESSAGES.length)];
      this.hud.showMessage(msg);
      this.audio.sfxCaught();
      this._caughtCooldown = 1.0; // breve gracia para no quedar en loop de colisión
    }
  }

  _checkGoal() {
    if (!this.goal.unlocked || this._goalTriggered) return;
    if (this.goal.containsPoint(this.player.x, this.player.y)) {
      this._goalTriggered = true;
      this.finished = true;
      this.sceneManager.transition.play({
        text: 'Has desbloqueado algo especial...',
        durations: { fadeOut: 1.1, hold: 1.8, fadeIn: 0.8 },
        onMidpoint: () => {
          // Punto exacto donde se entrega el control a la siguiente fase.
          this.sceneManager.startLetterPhase();
        },
      });
    }
  }

  render(ctx, width, height) {
    // Fondo fuera de los límites del mundo (visible cuando el mundo es más chico
    // que el viewport, p. ej. en pantallas anchas de escritorio).
    ctx.fillStyle = '#233A1E';
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(-this.cameraX, -this.cameraY);

    renderGround(ctx, WORLD_WIDTH, WORLD_HEIGHT);
    renderPaths(ctx, PATHS);

    // Ordenar por "y" todos los elementos dinámicos + obstáculos para que el que esté
    // más abajo en pantalla se dibuje encima (sensación de profundidad top-down correcta).
    const drawables = [
      ...OBSTACLES.map((o) => ({ y: o.y, draw: () => renderObstacle(ctx, o) })),
      ...this.tacos.map((t) => ({ y: t.y, draw: () => t.render(ctx) })),
      { y: this.goal.y - 40, draw: () => this.goal.render(ctx) },
      { y: this.player.y, draw: () => this.player.render(ctx) },
      { y: this.cat.y, draw: () => this.cat.render(ctx) },
    ];
    drawables.sort((a, b) => a.y - b.y);
    drawables.forEach((d) => d.draw());

    ctx.restore();

    // HUD en espacio de pantalla (no de mundo)
    this.hud.render(ctx, width, height);

    // Transición cinematográfica por encima de todo
    this.sceneManager.renderTransition(ctx, width, height);
  }

  destroy() {
    this.audio.stopMusic();
  }
}