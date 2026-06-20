/**
 * Input.js
 * Sistema de entrada unificado. Expone un vector normalizado { x, y } de dirección
 * sin importar si el origen es teclado (WASD/flechas), touch (arrastre) o mouse (arrastre).
 * No crea ningún botón visible: el touch funciona como "joystick invisible" en cualquier
 * punto de la pantalla donde el usuario toque y arrastre.
 */

export class Input {
  constructor(targetEl = window) {
    this.target = targetEl;
    this.direction = { x: 0, y: 0 };

    this._keys = new Set();

    // Estado del gesto táctil/mouse tipo "joystick invisible"
    this._dragging = false;
    this._origin = { x: 0, y: 0 };
    this._current = { x: 0, y: 0 };
    this._maxRadius = 55; // px lógicos, distancia que da magnitud 1.0

    this._lastTapTime = 0;
    this.onTap = null; // callback opcional para "tap" simple (sin arrastre) - útil en fases futuras

    this._bind();
  }

  _bind() {
    // Teclado
    window.addEventListener('keydown', (e) => {
      this._keys.add(e.key.toLowerCase());
      this._updateFromKeys();
    });
    window.addEventListener('keyup', (e) => {
      this._keys.delete(e.key.toLowerCase());
      this._updateFromKeys();
    });

    // Touch
    this.target.addEventListener('touchstart', (e) => this._dragStart(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    this.target.addEventListener('touchmove', (e) => {
      this._dragMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    this.target.addEventListener('touchend', () => this._dragEnd());
    this.target.addEventListener('touchcancel', () => this._dragEnd());

    // Mouse (arrastrar para mover, igual que touch, en PC sin trackpad táctil)
    this.target.addEventListener('mousedown', (e) => this._dragStart(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => {
      if (this._dragging) this._dragMove(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', () => this._dragEnd());
  }

  _updateFromKeys() {
    if (this._dragging) return; // el touch/mouse tiene prioridad mientras se arrastra
    let x = 0, y = 0;
    if (this._keys.has('arrowup') || this._keys.has('w')) y -= 1;
    if (this._keys.has('arrowdown') || this._keys.has('s')) y += 1;
    if (this._keys.has('arrowleft') || this._keys.has('a')) x -= 1;
    if (this._keys.has('arrowright') || this._keys.has('d')) x += 1;

    const len = Math.hypot(x, y);
    if (len > 0) {
      this.direction.x = x / len;
      this.direction.y = y / len;
    } else {
      this.direction.x = 0;
      this.direction.y = 0;
    }
  }

  _dragStart(x, y) {
    this._dragging = true;
    this._origin.x = x;
    this._origin.y = y;
    this._current.x = x;
    this._current.y = y;
    this._lastTapTime = performance.now();
  }

  _dragMove(x, y) {
    if (!this._dragging) return;
    this._current.x = x;
    this._current.y = y;

    let dx = x - this._origin.x;
    let dy = y - this._origin.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 4) {
      // Movimiento mínimo, sin dirección todavía (evita jitter en taps)
      this.direction.x = 0;
      this.direction.y = 0;
      return;
    }

    const clamped = Math.min(dist, this._maxRadius);
    const nx = dx / dist;
    const ny = dy / dist;
    const magnitude = clamped / this._maxRadius;

    this.direction.x = nx * magnitude;
    this.direction.y = ny * magnitude;
  }

  _dragEnd() {
    const wasTap = this._dragging && (performance.now() - this._lastTapTime) < 200 &&
      Math.hypot(this._current.x - this._origin.x, this._current.y - this._origin.y) < 8;

    this._dragging = false;
    this.direction.x = 0;
    this.direction.y = 0;
    this._updateFromKeys(); // si hay teclas aún presionadas, retomarlas

    if (wasTap && this.onTap) {
      this.onTap(this._origin.x, this._origin.y);
    }
  }

  /** Posición actual del origen del gesto (para dibujar el indicador visual sutil, si se desea) */
  get dragOrigin() {
    return this._dragging ? this._origin : null;
  }

  get isDragging() {
    return this._dragging;
  }
}