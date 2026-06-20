/**
 * HeartTreeScene.js
 * Fase 3: El Árbol de Corazones.
 * Un árbol interactivo que crece procedimentalmente y florece con hojas de corazón
 * cuando el usuario interactúa con la pantalla, revelando mensajes románticos.
 */

export class HeartTreeScene {
  constructor(sceneManager) {
    this.sceneManager = sceneManager;
    this.input = sceneManager.input;
    this.audio = sceneManager.audio;

    this.time = 0;
    this.viewW = 0;
    this.viewH = 0;

    this.state = 'growing'; // growing | blooming | complete
    this.growTimer = 0;

    // Estructura del árbol (ramas)
    this.branches = [];
    this.maxDepth = 4; // profundidad de ramificación

    // Hojas de corazón (acopladas al árbol)
    this.leaves = [];

    // Hojas/pétalos de corazón flotantes/cayendo
    this.particles = [];

    // Partículas de estrellas de fondo
    this.stars = [];

    // Mensajes románticos
    this.messages = [
      "Cada segundo contigo es un regalo... 💖",
      "Me encanta la forma en que me haces sonreír. 😊",
      "Tu felicidad es mi lugar favorito. ✨",
      "Gracias por este primer mes tan lleno de luz. 🌟",
      "Contigo, incluso lo más simple se vuelve especial. 🌸",
      "Me gusta la dirección que está tomando nuestra historia. 📖",
      "Eres mi casualidad más bonita. 💕"
    ];
    this.currentMessageIdx = 0;
    this.messageText = "";
    this.messageAlpha = 0;
    this.messageTimer = 0;

    // Conteo de clics para dosificar mensajes
    this.sproutCountSinceLastMessage = 0;
    this.totalSprouted = 0;

    // Botón de continuar al finalizar
    this.showContinueButton = false;
    this.buttonAlpha = 0;
    this.buttonScale = 1;
  }

  init(engine) {
    this.engine = engine;
    this.audio.stopMusic();
    this._tryStartMusic();

    // Registrar callback de toques/clics
    this.input.onTap = (x, y) => this.handleTap(x, y);

    this.viewW = engine.width;
    this.viewH = engine.height;

    // Inicializar estrellas de fondo
    this._initStars();

    // Generar la estructura del árbol
    this._generateTree();
  }

  _tryStartMusic() {
    this.audio.playGeneratedLoop({
      notes: [329.63, 392.00, 523.25, 587.33, 523.25, 392.00, 329.63, 0],
      tempo: 0.70,
      wave: 'sine',
      volume: 0.14,
    });
  }

  _initStars() {
    this.stars = [];
    for (let i = 0; i < 40; i++) {
      this.stars.push({
        x: Math.random() * this.viewW,
        y: Math.random() * this.viewH,
        size: 0.8 + Math.random() * 2.0,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.5,
        alpha: 0.1 + Math.random() * 0.7
      });
    }
  }

  _generateTree() {
    this.branches = [];
    const baseLength = Math.min(this.viewH * 0.22, 160);
    const baseThickness = 12;
    const startX = this.viewW / 2;
    const startY = this.viewH * 0.88; // Base del árbol

    this._addBranch(startX, startY, -Math.PI / 2, baseLength, baseThickness, 0);
  }

  _addBranch(x, y, angle, length, thickness, depth) {
    const x2 = x + Math.cos(angle) * length;
    const y2 = y + Math.sin(angle) * length;

    const growStart = depth * 0.5;
    const growDuration = 0.6;

    const branch = {
      x1: x,
      y1: y,
      x2: x2,
      y2: y2,
      angle: angle,
      length: length,
      thickness: thickness,
      depth: depth,
      growStart: growStart,
      growDuration: growDuration,
      progress: 0
    };

    this.branches.push(branch);

    if (depth < this.maxDepth) {
      const spread = 0.32 + Math.random() * 0.12; 
      const nextLength = length * (0.72 + Math.random() * 0.1);
      const nextThickness = thickness * 0.7;

      this._addBranch(x2, y2, angle - spread, nextLength, nextThickness, depth + 1);
      this._addBranch(x2, y2, angle + spread, nextLength, nextThickness, depth + 1);
    }
  }

  onResize(w, h) {
    this.viewW = w;
    this.viewH = h;
    this._initStars();
    this._generateTree();
    this.leaves.forEach(l => {
      l.x = w / 2 + (l.relX * w * 0.3);
      l.y = h * 0.88 - (l.relY * h * 0.4);
    });
  }

  update(dt) {
    this.time += dt;

    // Actualizar la transición global
    this.sceneManager.updateTransition(dt);

    this.stars.forEach(s => {
      s.phase += dt * s.speed;
    });

    this.growTimer += dt;
    let allDone = true;
    this.branches.forEach(b => {
      const elapsed = this.growTimer - b.growStart;
      if (elapsed > 0) {
        b.progress = Math.min(1.0, elapsed / b.growDuration);
      } else {
        b.progress = 0;
      }
      if (b.progress < 1.0) {
        allDone = false;
      }
    });

    if (allDone && this.state === 'growing') {
      this.state = 'blooming';
    }

    this.leaves.forEach(l => {
      if (l.scale < 1.0) {
        l.scale = Math.min(1.0, l.scale + dt * 2.5);
      }
      l.swayPhase += dt * l.swaySpeed;
      l.currentRotation = l.baseRotation + Math.sin(l.swayPhase) * 0.12;
    });

    this.particles.forEach(p => {
      p.y += p.speedY * dt;
      p.x += Math.sin(p.phase) * p.swayRange * dt;
      p.phase += p.swaySpeed * dt;
      p.rotation += p.rotSpeed * dt;
      p.life -= dt;
    });
    this.particles = this.particles.filter(p => p.life > 0);

    if (this.messageText) {
      this.messageTimer -= dt;
      if (this.messageTimer > 2.5) {
        this.messageAlpha = Math.min(1.0, this.messageAlpha + dt * 2.0);
      } else if (this.messageTimer < 0.6) {
        this.messageAlpha = Math.max(0, this.messageAlpha - dt * 2.0);
        if (this.messageAlpha === 0) {
          this.messageText = "";
        }
      }
    }

    if (this.totalSprouted >= 20 && !this.showContinueButton) {
      this.showContinueButton = true;
      this.state = 'complete';
    }

    if (this.showContinueButton && this.buttonAlpha < 1.0) {
      this.buttonAlpha = Math.min(1.0, this.buttonAlpha + dt * 1.5);
    }
  }

  handleTap(x, y) {
    if (this.state === 'growing') return;

    if (this.showContinueButton && this.buttonAlpha >= 0.9) {
      const btnW = 200;
      const btnH = 46;
      const btnX = this.viewW / 2 - btnW / 2;
      const btnY = this.viewH * 0.90 - btnH / 2;

      if (x >= btnX && x <= btnX + btnW && y >= btnY && y <= btnY + btnH) {
        this._transitionToNextPhase();
        return;
      }
    }

    let closestBranch = null;
    let minDist = Infinity;

    this.branches.forEach(b => {
      if (b.progress >= 0.9) {
        const d = Math.hypot(x - b.x2, y - b.y2);
        if (d < minDist) {
          minDist = d;
          closestBranch = b;
        }
      }
    });

    if (closestBranch && minDist < 220) {
      this._sproutHeartLeaf(closestBranch);
      this._spawnFallingHearts(x, y);
      this.audio.sfxCollect();
    }
  }

  _sproutHeartLeaf(branch) {
    this.totalSprouted++;
    this.sproutCountSinceLastMessage++;

    const angleOffset = (Math.random() - 0.5) * 0.8;
    const dist = Math.random() * 12;
    const leafX = branch.x2 + Math.cos(branch.angle + angleOffset) * dist;
    const leafY = branch.y2 + Math.sin(branch.angle + angleOffset) * dist;

    this.leaves.push({
      x: leafX,
      y: leafY,
      relX: (leafX - this.viewW / 2) / (this.viewW * 0.3 || 1),
      relY: (this.viewH * 0.88 - leafY) / (this.viewH * 0.4 || 1),
      scale: 0,
      baseRotation: Math.random() * Math.PI * 2,
      currentRotation: 0,
      swayPhase: Math.random() * 100,
      swaySpeed: 1.5 + Math.random() * 2.0,
      size: 10 + Math.random() * 6,
      color: this._randomRoseColor()
    });

    if (this.sproutCountSinceLastMessage >= 4 && this.currentMessageIdx < this.messages.length) {
      this._triggerNextMessage();
      this.sproutCountSinceLastMessage = 0;
    }
  }

  _spawnFallingHearts(x, y) {
    const count = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x,
        y: y,
        speedY: 60 + Math.random() * 80,
        swaySpeed: 2.0 + Math.random() * 3.0,
        swayRange: 20 + Math.random() * 30,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 4,
        size: 8 + Math.random() * 6,
        color: this._randomRoseColor(),
        life: 1.5 + Math.random() * 0.8,
        maxLife: 2.3
      });
    }
  }

  _triggerNextMessage() {
    this.messageText = this.messages[this.currentMessageIdx];
    this.currentMessageIdx++;
    this.messageAlpha = 0;
    this.messageTimer = 4.2;
  }

  _randomRoseColor() {
    const colors = ['#FF8FA3', '#E96A82', '#FF4D6D', '#FF758F', '#C94A64', '#FF5C8A'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

   _transitionToNextPhase() {
    this.audio.sfxUnlock();
    // Llama al SceneManager para cargar el Universo Cósmico
    this.sceneManager.startSolarSystemPhase();
  }

  render(ctx, width, height) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#100c1e');
    bgGrad.addColorStop(1, '#05030a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    this.stars.forEach(s => {
      ctx.save();
      const alpha = s.alpha + Math.sin(s.phase) * 0.25;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, Math.min(1, alpha))})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    if (this.state === 'blooming' && this.leaves.length === 0) {
      ctx.save();
      const pulse = 0.5 + Math.sin(this.time * 3.0) * 0.25;
      ctx.fillStyle = `rgba(255, 223, 140, ${pulse})`;
      ctx.font = "500 14px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('Toca las ramas para florecer corazones 🌸', width / 2, height * 0.18);
      ctx.restore();
    }

    this.branches.forEach(b => {
      if (b.progress <= 0) return;

      ctx.save();
      ctx.strokeStyle = '#5c3a21';
      ctx.lineWidth = b.thickness;
      ctx.lineCap = 'round';

      const currentX = b.x1 + (b.x2 - b.x1) * b.progress;
      const currentY = b.y1 + (b.y2 - b.y1) * b.progress;

      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(currentX, currentY);
      ctx.stroke();
      ctx.restore();
    });

    this.leaves.forEach(l => {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.scale(l.scale, l.scale);
      ctx.rotate(l.currentRotation);
      this._drawHeart(ctx, 0, 0, l.size, l.color);
      ctx.restore();
    });

    this.particles.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      this._drawHeart(ctx, 0, 0, p.size, p.color);
      ctx.restore();
    });

    if (this.messageText && this.messageAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = this.messageAlpha;

      ctx.font = "600 16px 'Fredoka', sans-serif";
      const textW = ctx.measureText(this.messageText).width;
      const boxW = textW + 40;
      const boxH = 50;

      ctx.fillStyle = 'rgba(20, 12, 28, 0.55)';
      this._roundRect(ctx, width / 2 - boxW / 2, height * 0.24 - boxH / 2, boxW, boxH, 25);
      ctx.fill();

      ctx.fillStyle = '#FFE0B2';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.messageText, width / 2, height * 0.24);
      ctx.restore();
    }

    if (this.showContinueButton && this.buttonAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = this.buttonAlpha;

      const btnW = 200;
      const btnH = 46;
      const btnX = width / 2 - btnW / 2;
      const btnY = height * 0.90 - btnH / 2;

      ctx.shadowColor = 'rgba(233, 106, 130, 0.4)';
      ctx.shadowBlur = 15;

      ctx.fillStyle = '#E96A82';
      this._roundRect(ctx, btnX, btnY, btnW, btnH, 23);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = "600 15px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Mirar al cielo ❤️', width / 2, height * 0.90 + 1);

      ctx.restore();
    }

    // Dibujar la transición cinematográfica global encima de todo
    this.sceneManager.renderTransition(ctx, width, height);
  }

  _drawHeart(ctx, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.3);
    ctx.bezierCurveTo(x - size * 0.5, y - size * 0.4, x - size, y - size * 0.1, x - size, y + size * 0.3);
    ctx.bezierCurveTo(x - size, y + size * 0.7, x - size * 0.4, y + size, x, y + size * 1.1);
    ctx.bezierCurveTo(x + size * 0.4, y + size, x + size, y + size * 0.7, x + size, y + size * 0.3);
    ctx.bezierCurveTo(x + size, y - size * 0.1, x + size * 0.5, y - size * 0.4, x, y + size * 0.3);
    ctx.closePath();
    ctx.fill();
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  destroy() {
    this.input.onTap = null;
    this.audio.stopMusic();
  }
}