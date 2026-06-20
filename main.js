/**
 * main.js
 * Punto de entrada. Conecta Engine + Input + AudioManager + SceneManager
 * y lanza la primera escena (BosqueScene).
 */

import { Engine } from './core/Engine.js';
import { Input } from './core/Input.js';
import { AudioManager } from './core/AudioManager.js';
import { SceneManager } from './core/SceneManager.js';
import { BosqueScene } from './scenes/bosque/BosqueScene.js';

const engine = new Engine('game-canvas');
const input = new Input(engine.canvas);
const audio = new AudioManager();
const sceneManager = new SceneManager(engine, input, audio);

const startOverlay = document.getElementById('start-overlay');

function beginExperience() {
  audio.unlock();
  startOverlay.classList.add('hidden');
  setTimeout(() => startOverlay.remove(), 700);

  sceneManager.engine.setScene(new BosqueScene(sceneManager));
  engine.start();
}

// La primera interacción del usuario desbloquea el audio (requisito de los navegadores)
// y da inicio a toda la experiencia. No es un "botón de juego": es la puerta de entrada,
// coherente con "regalo que se abre" y necesaria técnicamente.
startOverlay.addEventListener('click', beginExperience, { once: true });
startOverlay.addEventListener('touchend', (e) => {
  e.preventDefault();
  beginExperience();
}, { once: true });
window.addEventListener('keydown', function onFirstKey() {
  window.removeEventListener('keydown', onFirstKey);
  beginExperience();
}, { once: true });