/**
 * SceneManager.js
 * Orquesta el flujo completo entre fases: bosque -> carta -> árbol -> sistema solar.
 * Cada fase nueva se conecta aquí implementando la transición correspondiente.
 */

import { TransitionLayer } from './Transitions.js';
import { LetterScene } from '../scenes/Carta/LetterScene.js';
import { HeartTreeScene } from '../scenes/Arbol/HeartTreeScene.js';
import { UniversoScene } from '../scenes/Universo/UniversoScene.js'; // <-- Importar la nueva Fase 4

export class SceneManager {
  constructor(engine, input, audio) {
    this.engine = engine;
    this.input = input;
    this.audio = audio;
    this.transition = new TransitionLayer();
  }

  /** Llamado por cualquier escena para dibujar la capa de transición encima de todo */
  renderTransition(ctx, width, height) {
    this.transition.render(ctx, width, height);
  }

  updateTransition(dt) {
    this.transition.update(dt);
  }

  /**
   * Cambia de escena con un fundido cinematográfico.
   * `text`: mensaje mostrado en pantalla negra.
   * `factory`: función que retorna la nueva instancia de escena.
   */
  transitionTo(factory, { text = '', durations = {} } = {}) {
    this.transition.play({
      text,
      durations,
      onMidpoint: () => {
        const scene = factory();
        this.engine.setScene(scene);
      },
    });
  }

  // ---- Puntos de entrada para cada fase ----
  startLetterPhase() {
    const scene = new LetterScene(this);
    this.engine.setScene(scene);
  }

  startHeartTreePhase() {
    this.transitionTo(
      () => new HeartTreeScene(this),
      {
        text: 'Donde el cariño echa raíces... 🌲❤️',
        durations: { fadeOut: 1.0, hold: 2.0, fadeIn: 1.0 }
      }
    );
  }

  startSolarSystemPhase() {
    // Al hacer clic en continuar en el árbol, se activa la transición cinematográfica
    // que nos lleva directamente al Universo de los Dos (Fase 4).
    this.transitionTo(
      () => new UniversoScene(this),
      {
        text: 'El Universo de los Dos... 🌌❤️',
        durations: { fadeOut: 1.2, hold: 2.2, fadeIn: 1.0 }
      }
    );
  }
}