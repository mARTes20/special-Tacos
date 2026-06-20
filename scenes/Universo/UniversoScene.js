/**
 * UniversoScene.js
 * Fase 4: El Universo de los Dos.
 * Un sistema solar interactivo con órbitas en perspectiva inclinada,
 * un Big Bang cósmico inicial, un corazón de polvo estelar parpadeante y planetas clickeables
 * que revelan hermosas dedicatorias románticas con zoom cinemático.
 */

export class UniversoScene {
  constructor(sceneManager) {
    this.sceneManager = sceneManager;
    this.input = sceneManager.input;
    this.audio = sceneManager.audio;

    this.time = 0;
    this.viewW = 0;
    this.viewH = 0;

    this.state = 'explosion'; // explosion | reveal | explore | focused
    this.introTimer = 0;
    this.revealTimer = 0;
    this.revealAlpha = 0;

    // Cámara (Paneo y Zoom)
    this.cameraX = 0;
    this.cameraY = 0;
    this.cameraZoom = 1.0;
    this.targetCameraX = 0;
    this.targetCameraY = 0;
    this.targetZoom = 1.0;

    // Partículas de la explosión (Big Bang)
    this.explosionParticles = [];

    // Estrellas de fondo (Parallax)
    this.starsBG = []; // estrellas lentas
    this.starsFG = []; // estrellas medias

    // Polvo estelar girando en espiral (Galaxia)
    this.galaxyParticles = [];

    // Corazón cósmico hecho de polvo de estrellas
    this.heartParticles = [];

    // Planetas del sistema solar (¡Aquí puedes cambiar o añadir tus frases!)
    this.planets = [
      {
        id: 1,
        name: "Planeta Auris 🎵",
        sub: "Tu voz y tu risa",
        colorGrad: ["#4ea8de", "#56cfe1"],
        radius: 155, // <-- Súbelo de 120 a 155 (se aleja del Sol)
        size: 22,
        angle: 0,
        speed: 0.28,
        messages: [
          "Tu risa es, sin duda, mi sonido favorito en todo el mundo y eso que aveces te ries en silencio. 💖",
          "Me encanta cuando me hablas de cualquier cosa, solo por escucharte.",
          "Tienes una voz que me da una paz increíble, que al escucharte me haces sonreir.",
          "Escucharte reír hace que todo valga la pena. 😊"
        ]
      },
      {
        id: 2,
        name: "Planeta Lumina 🌟",
        sub: "Tus detalles y esencia",
        colorGrad: ["#ffb703", "#fb8500"],
        radius: 220, // <-- Súbelo de 180 a 220
        size: 26,
        angle: Math.PI * 0.4,
        speed: 0.20,
        messages: [
          "Adoro la forma tan única y linda en la que te preocupas por mi. ✨",
          "Tus detalles espontáneos siempre logran alegrarme el día.",
          "Tienes una luz propia que ilumina cualquier lugar al que entras.",
          "Aprecio muchísimo lo generoso y atento que eres conmigo. 💕"
        ]
      },
      {
        id: 3,
        name: "Planeta Coelum 🪐",
        sub: "Nuestros momentos",
        colorGrad: ["#9b5de5", "#f15bb5"],
        radius: 285, // <-- Súbelo de 250 a 285
        size: 30,
        angle: Math.PI * 0.9,
        speed: 0.14,
        hasRing: true,
        messages: [
          "Este primer mes ha estado lleno de momentos que guardo en mi corazón. 📖",
          "Cada cita aunque no hayan sido muchas al menos solos, cada paseo y cada mensaje tuyo me hace sonreír.",
          "aunque solo llevemos un mes de novios, llevamos ya bastante de conocernos.",
          "Gracias por cada recuerdo bonito que estamos construyendo. 🌸"
        ]
      },
      {
        id: 4,
        name: "Planeta Nova 🌸",
        sub: "Lo que me atrae de ti",
        colorGrad: ["#ff70a6", "#ff9770"],
        radius: 350, // <-- Súbelo de 310 a 350
        size: 24,
        angle: Math.PI * 1.3,
        speed: 0.10,
        messages: [
          "Me fascina tu mirada, tiene un brillo del que es imposible no enamorarse.",
          "Tu sonrisa tiene el poder mágico de desarmarme por completo. 😍",
          "Adoro tu calidez física y emocional; se siente como estar en casa.",
          "Me atrae tanto tu forma de pensar como tu forma de sonreír. ❤️"
        ]
      },
      {
        id: 5,
        name: "Planeta Aeternum ✨",
        sub: "Nuestro futuro",
        colorGrad: ["#ef476f", "#ff006e"],
        radius: 410, // <-- Súbelo de 380 a 410
        size: 28,
        angle: Math.PI * 1.7,
        speed: 0.07,
        messages: [
          "Siento que este es solo el prólogo de una historia hermosa. 📝",
          "Me emociona muchísimo pensar en todo lo que nos queda por descubrir juntos.",
          "Quiero seguir construyendo recuerdos, risas y aventuras a tu lado.",
          "Este primer mes es el inicio de un camino maravilloso. 🌌",
          "Sigamos escribiendo páginas juntos. Con cariño, hoy y siempre. ❤️"
        ]
      }
    ];

    this.focusedPlanet = null;
    this.panelTextProgress = 0;
    this.totalPanelChars = 0;
  }

  init(engine) {
    this.engine = engine;
    this.audio.stopMusic();
    this._tryStartMusic();

    this.viewW = engine.width;
    this.viewH = engine.height;

    // Registrar callback de toques/clics mediante Input unificado
    this.input.onTap = (x, y) => this.handleTap(x, y);

    // Inicializar estrellas parallax y galaxia
    this._initStars();
    this._initGalaxy();
    this._generateCosmicHeart();

    // Generar partículas del Big Bang
    this._triggerBigBang();
  }

  _tryStartMusic() {
    // Atmósfera espacial dulce y sostenida (armónicos relajantes)
    this.audio.playGeneratedLoop({
      notes: [130.81, 196.00, 261.63, 293.66, 329.63, 392.00, 0, 0],
      tempo: 0.85,
      wave: 'sine',
      volume: 0.12,
    });
  }

  _initStars() {
    this.starsBG = [];
    this.starsFG = [];
    for (let i = 0; i < 40; i++) {
      this.starsBG.push({ x: Math.random() * this.viewW * 2 - this.viewW, y: Math.random() * this.viewH * 2 - this.viewH, size: 0.8 + Math.random() * 1.2 });
      this.starsFG.push({ x: Math.random() * this.viewW * 2 - this.viewW, y: Math.random() * this.viewH * 2 - this.viewH, size: 1.4 + Math.random() * 1.4 });
    }
  }

  _initGalaxy() {
    this.galaxyParticles = [];
    const count = 120;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 50 + Math.random() * 320;
      this.galaxyParticles.push({
        r: r,
        angle: angle,
        speed: 0.08 + (350 - r) * 0.0004, // más rápido cerca del centro
        size: 0.8 + Math.random() * 2.2,
        color: Math.random() > 0.6 ? 'rgba(241, 91, 181, 0.45)' : 'rgba(86, 207, 225, 0.45)',
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  _generateCosmicHeart() {
    this.heartParticles = [];
    const count = 68;
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));

      this.heartParticles.push({
        relX: hx * 6.5,
        relY: hy * 6.5 - 120, // posicionado arriba del sol
        size: 1 + Math.random() * 2.5,
        alpha: 0.3 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        speed: 2 + Math.random() * 3
      });
    }
  }

  _triggerBigBang() {
    this.explosionParticles = [];
    const count = 140;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 120 + Math.random() * 220;
      this.explosionParticles.push({
        x: 0,
        y: 0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.45, // estiramiento inclinado
        size: 1.5 + Math.random() * 4.0,
        color: Math.random() > 0.5 ? '#f15bb5' : '#ffb703',
        life: 0.8 + Math.random() * 0.7,
        maxLife: 1.5
      });
    }
  }

  onResize(w, h) {
    this.viewW = w;
    this.viewH = h;
    this._initStars();
  }

  update(dt) {
    this.time += dt;

    this.sceneManager.updateTransition(dt);

    if (this.state === 'explore') {
      if (this.input.isDragging) {
        this.targetCameraX -= this.input.direction.x * 240 * dt;
        this.targetCameraY -= this.input.direction.y * 240 * dt * 0.45;

        this.targetCameraX = Math.max(-280, Math.min(280, this.targetCameraX));
        this.targetCameraY = Math.max(-140, Math.min(140, this.targetCameraY));
      }
    }

    this.cameraX += (this.targetCameraX - this.cameraX) * Math.min(1, dt * 5);
    this.cameraY += (this.targetCameraY - this.cameraY) * Math.min(1, dt * 5);
    this.cameraZoom += (this.targetZoom - this.cameraZoom) * Math.min(1, dt * 5);

    switch (this.state) {
      case 'explosion':
        this.introTimer += dt;
        this.explosionParticles.forEach(p => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
        });
        this.explosionParticles = this.explosionParticles.filter(p => p.life > 0);

        if (this.introTimer >= 1.5) {
          this.state = 'reveal';
          this.revealTimer = 0;
          this.revealAlpha = 0;
        }
        break;

      case 'reveal':
        this.revealTimer += dt;
        this.revealAlpha = Math.min(1.0, this.revealTimer / 2.0);

        this.planets.forEach(p => {
          p.angle += p.speed * dt;
        });

        if (this.revealTimer >= 3.0) {
          this.state = 'explore';
        }
        break;

      case 'explore':
        this.galaxyParticles.forEach(gp => {
          gp.angle += gp.speed * dt;
          gp.phase += dt * 2.0;
        });

        this.planets.forEach(p => {
          p.angle += p.speed * dt;
        });

        this.heartParticles.forEach(hp => {
          hp.phase += dt * hp.speed;
        });
        break;

      case 'focused':
        this.planets.forEach(p => {
          if (p !== this.focusedPlanet) {
            p.angle += p.speed * dt;
          }
        });
        this.galaxyParticles.forEach(gp => {
          gp.angle += gp.speed * dt;
          gp.phase += dt * 2.0;
        });
        this.heartParticles.forEach(hp => {
          hp.phase += dt * hp.speed;
        });

        this.targetCameraX = this.focusedPlanet.x;
        this.targetCameraY = this.focusedPlanet.y - 60;

        if (this.panelTextProgress < this.totalPanelChars) {
          this.panelTextProgress += dt * 38.0;
          if (this.panelTextProgress > this.totalPanelChars) {
            this.panelTextProgress = this.totalPanelChars;
          }
        }
        break;
    }
  }

  handleTap(x, y) {
    if (this.state === 'explosion' || this.state === 'reveal') return;

    if (this.state === 'focused') {
      const panelW = Math.min(this.viewW * 0.86, 400);
      const panelH = Math.min(this.viewH * 0.44, 320);
      const panelX = (this.viewW - panelW) / 2;
      const panelY = this.viewH * 0.52;

      const btnW = 100;
      const btnH = 34;
      const btnX = panelX + panelW - btnW - 20;
      const btnY = panelY + panelH - btnH - 20;

      if (x >= btnX && x <= btnX + btnW && y >= btnY && y <= btnY + btnH) {
        this._unfocusPlanet();
        return;
      }

      if (x < panelX || x > panelX + panelW || y < panelY || y > panelY + panelH) {
        this._unfocusPlanet();
      }
      return;
    }

    const cx = this.viewW / 2;
    const cy = this.viewH / 2;

    let clickedPlanet = null;

    this.planets.forEach(p => {
      const px_world = Math.cos(p.angle) * p.radius;
      const py_world = Math.sin(p.angle) * p.radius * 0.45;

      const px_screen = cx + (px_world - this.cameraX) * this.cameraZoom;
      const py_screen = cy + (py_world - this.cameraY) * this.cameraZoom;

      const dist = Math.hypot(x - px_screen, y - py_screen);
      if (dist < (p.size + 15) * this.cameraZoom) {
        clickedPlanet = p;
      }
    });

    if (clickedPlanet) {
      this._focusPlanet(clickedPlanet);
    }
  }

  _focusPlanet(planet) {
    this.focusedPlanet = planet;
    this.state = 'focused';
    this.audio.sfxCollect();

    planet.x = Math.cos(planet.angle) * planet.radius;
    planet.y = Math.sin(planet.angle) * planet.radius * 0.45;

    this.targetZoom = 1.6;
    this.panelTextProgress = 0;
    this.totalPanelChars = planet.messages.join('\\n\\n').length;
  }

  _unfocusPlanet() {
    this.focusedPlanet = null;
    this.state = 'explore';
    this.audio.sfxCaught();

    this.targetCameraX = 0;
    this.targetCameraY = 0;
    this.targetZoom = 1.0;
  }

  render(ctx, width, height) {
    ctx.fillStyle = '#05030a';
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(this.cameraZoom, this.cameraZoom);
    ctx.translate(-this.cameraX, -this.cameraY);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    this.starsBG.forEach(s => {
      ctx.fillRect(s.x + this.cameraX * 0.4, s.y + this.cameraY * 0.4, s.size, s.size);
    });
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    this.starsFG.forEach(s => {
      ctx.fillRect(s.x + this.cameraX * 0.2, s.y + this.cameraY * 0.2, s.size, s.size);
    });

    if (this.state === 'explosion') {
      this.explosionParticles.forEach(p => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else {
      ctx.save();
      ctx.globalAlpha = this.revealAlpha;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      this.planets.forEach(p => {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius, p.radius * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      this.galaxyParticles.forEach(gp => {
        ctx.save();
        const gx = Math.cos(gp.angle) * gp.r;
        const gy = Math.sin(gp.angle) * gp.r * 0.45;
        const sizePulse = gp.size + Math.sin(gp.phase) * 0.4;
        ctx.fillStyle = gp.color;
        ctx.beginPath();
        ctx.arc(gx, gy, sizePulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

     const sunPulse = 75 + Math.sin(this.time * 2.5) * 3;

      const diskW = sunPulse * 2.3;
      const diskH = sunPulse * 1.0;
      const diskGrad = ctx.createRadialGradient(0, 0, sunPulse * 0.5, 0, 0, diskW);
      diskGrad.addColorStop(0, 'rgba(255, 183, 3, 0.9)');
      diskGrad.addColorStop(0.3, 'rgba(251, 133, 0, 0.5)');
      diskGrad.addColorStop(1, 'rgba(251, 133, 0, 0)');
      ctx.fillStyle = diskGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, diskW, diskH, 0, 0, Math.PI * 2);
      ctx.fill();

      const sunGrad = ctx.createRadialGradient(0, -2, 2, 0, 0, sunPulse);
      sunGrad.addColorStop(0, '#FFFFFF');
      sunGrad.addColorStop(0.15, '#FFE57F');
      sunGrad.addColorStop(0.7, '#FFB703');
      sunGrad.addColorStop(1, '#FB8500');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(0, 0, sunPulse, 0, Math.PI * 2);
      ctx.fill();

      this.heartParticles.forEach(hp => {
        ctx.save();
        const sizePulse = hp.size + Math.sin(hp.phase) * 0.45;
        const alpha = hp.alpha + Math.sin(hp.phase * 0.5) * 0.15;
        ctx.fillStyle = `rgba(255, 117, 143, ${Math.max(0.2, Math.min(1, alpha))})`;
        ctx.beginPath();
        ctx.arc(hp.relX, hp.relY, sizePulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      this.planets.forEach(p => {
        const px = Math.cos(p.angle) * p.radius;
        const py = Math.sin(p.angle) * p.radius * 0.45;

        ctx.save();
        ctx.translate(px, py);

        if (p === this.focusedPlanet) {
          ctx.save();
          const haloGrad = ctx.createRadialGradient(0, 0, p.size * 0.9, 0, 0, p.size * 1.5);
          haloGrad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
          haloGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 1.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.beginPath();
        ctx.ellipse(0, p.size * 0.85, p.size * 0.8, p.size * 0.28, 0.12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(5, 3, 10, 0.45)';
        ctx.fill();

        if (p.hasRing) {
          ctx.save();
          ctx.strokeStyle = 'rgba(241, 91, 181, 0.55)';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.6, p.size * 0.6, -0.15, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        const grad = ctx.createRadialGradient(-p.size * 0.3, -p.size * 0.3, p.size * 0.1, 0, 0, p.size);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.2, p.colorGrad[0]);
        grad.addColorStop(1, p.colorGrad[1]);
        ctx.fillStyle = grad;

        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
      });

      ctx.restore();
    }

    ctx.restore();

    if (this.state === 'explore') {
      ctx.save();
      const pulse = 0.5 + Math.sin(this.time * 2.8) * 0.25;
      ctx.fillStyle = `rgba(255, 223, 140, ${pulse})`;
      ctx.font = "500 14px 'Fredoka', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('Desliza para explorar el espacio • Toca un planeta 🌌', width / 2, height * 0.14);
      ctx.restore();
    }

    if (this.state === 'focused') {
      this._drawFocusedPanel(ctx, width, height);
    }

    this.sceneManager.renderTransition(ctx, width, height);
  }

  _drawFocusedPanel(ctx, width, height) {
    if (!this.focusedPlanet) return;

    const panelW = Math.min(width * 0.88, 400);
    const panelH = Math.min(height * 0.44, 320);
    const panelX = (width - panelW) / 2;
    const panelY = height * 0.52;

    ctx.save();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 25;

    ctx.fillStyle = 'rgba(20, 14, 30, 0.88)';
    this._roundRect(ctx, panelX, panelY, panelW, panelH, 16);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1.5;
    this._roundRect(ctx, panelX, panelY, panelW, panelH, 16);
    ctx.stroke();

    const margin = 20;
    ctx.fillStyle = '#FFAA9B';
    ctx.font = "600 18px 'Fredoka', sans-serif";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(this.focusedPlanet.name, panelX + margin, panelY + margin);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = "500 13px 'Fredoka', sans-serif";
    ctx.fillText(this.focusedPlanet.sub, panelX + margin, panelY + margin + 24);

    ctx.fillStyle = '#FCEADE';
    ctx.font = "400 14px 'Fredoka', 'Segoe UI', sans-serif";
    let currentY = panelY + margin + 55;
    const lineHeight = 20;
    const maxTextW = panelW - margin * 2;

    const fullText = this.focusedPlanet.messages.join('\\n\\n');
    const visibleLength = Math.floor(this.panelTextProgress);
    const visibleText = fullText.substring(0, visibleLength);

    const lines = this._wrapText(ctx, visibleText, maxTextW);
    lines.forEach(line => {
      if (line === '') {
        currentY += lineHeight * 0.5;
      } else {
        ctx.fillText(line, panelX + margin, currentY);
        currentY += lineHeight;
      }
    });

    const btnW = 100;
    const btnH = 34;
    const btnX = panelX + panelW - btnW - margin;
    const btnY = panelY + panelH - btnH - margin;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    this._roundRect(ctx, btnX, btnY, btnW, btnH, 17);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = "600 13px 'Fredoka', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Cerrar', btnX + btnW / 2, btnY + btnH / 2 + 1);

    ctx.restore();
  }

  _wrapText(ctx, text, maxWidth) {
    const paragraphs = text.split('\\n');
    const allLines = [];
    paragraphs.forEach((p) => {
      if (p.trim() === '') {
        allLines.push('');
        return;
      }
      const words = p.split(' ');
      let currentLine = '';
      for (let i = 0; i < words.length; i++) {
        const testLine = currentLine + (currentLine ? ' ' : '') + words[i];
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && currentLine) {
          allLines.push(currentLine);
          currentLine = words[i];
        } else {
          currentLine = testLine;
        }
      }
      allLines.push(currentLine);
    });
    return allLines;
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