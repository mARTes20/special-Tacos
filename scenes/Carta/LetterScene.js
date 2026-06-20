/**
 * LetterScene.js
 * Fase 2: Sobre y Carta Interactiva.
 * Transforma el tono del juego a una experiencia romántica y cinematográfica.
 */

export class LetterScene {
  constructor(sceneManager) {
    this.sceneManager = sceneManager;
    this.input = sceneManager.input;
    this.audio = sceneManager.audio;

    this.state = 'intro-text'; // intro-text | reveal | envelope-idle | opening | reading | closing | exit
    this.time = 0;
    this.viewW = 0;
    this.viewH = 0;

    // Animación de introducción de texto
    this.introTimer = 0;
    this.introAlpha = 0;

    // Animación de revelación del escenario
    this.revealTimer = 0;
    this.revealAlpha = 1; // comienza en negro completo

    // Parámetros del sobre
    this.envelopeX = 0;
    this.envelopeY = 0;
    this.envelopeScale = 1;
    this.flapProgress = 1; // 1 = cerrado, -1 = abierto

    // Parámetros de la carta
    this.letterProgress = 0; // 0 = dentro del sobre, 1 = abierta en pantalla completa
    this.scrollY = 0;
    this.textHeight = 0;
    this.clipHeight = 0;

    // Typewriter effect
    this.visibleCharsCount = 0;
    this.totalChars = 0;
    this.wrappedLines = [];
    this.dirtyLines = true;
    this.typewriterComplete = false;

    // Partículas brillantes flotantes
    this.particles = [];

    // Mensaje discreto de continuar
    this.promptTimer = 0;

    // Transición de salida
    this.exitFade = 0;
    this._exitTransitionTriggered = false;

    this.LETTER_TEXT = `Hola ❤️

Si estás leyendo esto, significa que lograste completar la misión.

Y aunque parecía solo un juego, en realidad era una pequeña forma de llegar hasta aquí.

Queria hacer algo con mas significado algo mas unico no tan cliche se que llevamos apenas un mes juntos 

y tampoco quiero escribir una biblia, solo quiero decirte que en tan poco tiempo me has hecho tan feliz se que ya nos conocemos de hace tiempo pero mira ahora somos mas que amigos
quien lo diria, solo quiero que sepas que te quiero demasiado que en vdd confio en ambos en 

que podremos afrontar este nuevo capitulo de nuestras vidas que no sera perfecto pero 

si te prometo que sera muy original 

Te quiero joaco ❤️`;
  }

  init(engine) {
    this.engine = engine;
    this.audio.stopMusic();
    this._tryStartMusic();

    // Registrar callback de toques/clics mediante el Input unificado
    this.input.onTap = (x, y) => this.handleTap(x, y);

    // Inicializar partículas
    this.viewW = engine.width;
    this.viewH = engine.height;
    this._initParticles();
  }

  _tryStartMusic() {
    this.audio.playGeneratedLoop({
      notes: [261.63, 329.63, 392.00, 493.88, 329.63, 392.00, 493.88, 0],
      tempo: 0.65,
      wave: 'sine',
      volume: 0.16,
    });
  }

  _initParticles() {
    this.particles = [];
    const count = 35;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.viewW,
        y: Math.random() * this.viewH + this.viewH,
        size: 1 + Math.random() * 2.5,
        speedY: 12 + Math.random() * 18,
        swaySpeed: 0.4 + Math.random() * 1.2,
        swayRange: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.15 + Math.random() * 0.55
      });
    }
  }

  onResize(w, h) {
    this.viewW = w;
    this.viewH = h;
    this.dirtyLines = true;
    
    if (this.particles.length === 0) {
      this._initParticles();
    } else {
      this.particles.forEach(p => {
        p.x = Math.min(p.x, w);
      });
    }
  }

  update(dt) {
    this.time += dt;

    // Actualizar la transición global (crucial para que avance el fundido)
    this.sceneManager.updateTransition(dt);

    this.particles.forEach((p) => {
      p.y -= p.speedY * dt;
      p.phase += p.swaySpeed * dt;
      if (p.y < -15) {
        p.y = this.viewH + 15;
        p.x = Math.random() * this.viewW;
      }
    });

    switch (this.state) {
      case 'intro-text':
        this.introTimer += dt;
        if (this.introTimer < 2.6) {
          this.introAlpha = 0;
        } else if (this.introTimer < 3.6) {
          this.introAlpha = this.introTimer - 2.6;
        } else if (this.introTimer < 5.6) {
          this.introAlpha = 1.0;
        } else if (this.introTimer < 6.6) {
          this.introAlpha = 1.0 - (this.introTimer - 5.6);
        } else {
          this.introAlpha = 0;
          this.state = 'reveal';
          this.revealTimer = 0;
        }
        break;

      case 'reveal':
        this.revealTimer += dt;
        this.revealAlpha = Math.max(0, 1.0 - this.revealTimer / 1.2);
        if (this.revealAlpha === 0) {
          this.state = 'envelope-idle';
        }
        break;

      case 'envelope-idle':
        this.envelopeX = this.viewW / 2;
        this.envelopeY = this.viewH / 2 + Math.sin(this.time * 2.0) * 8;
        break;

      case 'opening':
        if (this.flapProgress > -1.0) {
          this.flapProgress -= dt * 4.0;
          if (this.flapProgress < -1.0) this.flapProgress = -1.0;
        } else if (this.letterProgress < 1.0) {
          this.letterProgress += dt * 1.5;
          if (this.letterProgress >= 1.0) {
            this.letterProgress = 1.0;
            this.state = 'reading';
            this.visibleCharsCount = 0;
          }
        }
        break;

      case 'reading':
        if (this.visibleCharsCount < this.totalChars) {
          this.visibleCharsCount += dt * 32.0;
          if (this.visibleCharsCount >= this.totalChars) {
            this.visibleCharsCount = this.totalChars;
            this.typewriterComplete = true;
          }
        } else {
          this.promptTimer += dt;
        }

        if (this.textHeight > this.clipHeight) {
          this.scrollY += this.input.direction.y * 380.0 * dt;
          this.scrollY = Math.max(-(this.textHeight - this.clipHeight), Math.min(0, this.scrollY));
        }
        break;

      case 'closing':
        if (this.letterProgress > 0) {
          this.letterProgress -= dt * 2.2;
          if (this.letterProgress < 0) this.letterProgress = 0;
        } else if (this.flapProgress < 1.0) {
          this.flapProgress += dt * 4.0;
          if (this.flapProgress >= 1.0) {
            this.flapProgress = 1.0;
          }
        } else {
          this.state = 'exit';
          this.exitFade = 0;
        }
        break;

      case 'exit':
        this.envelopeY -= dt * 400.0;
        this.envelopeScale = Math.max(0, this.envelopeScale - dt * 1.2);
        this.exitFade = Math.min(1.0, this.exitFade + dt * 1.0);

        // Cuando el sobre desaparece de la vista, disparamos la transición al árbol
        if (this.envelopeScale === 0 && !this._exitTransitionTriggered) {
          this._exitTransitionTriggered = true;
          this.sceneManager.startHeartTreePhase();
        }
        break;
    }
  }

  handleTap(x, y) {
    if (this.state === 'envelope-idle') {
      const cx = this.viewW / 2;
      const cy = this.viewH / 2;
      const w = 240;
      const h = 160;

      if (Math.abs(x - cx) < w / 2 && Math.abs(y - cy) < h / 2) {
        this.state = 'opening';
        this.audio.sfxUnlock();
      }
    } else if (this.state === 'reading' && this.typewriterComplete) {
      this.state = 'closing';
      this.audio.sfxCaught();
    }
  }

  render(ctx, width, height) {
    this.ctx = ctx;

    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#1c281a');
    bgGrad.addColorStop(1, '#0b100a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    this.particles.forEach((p) => {
      ctx.save();
      const currentX = p.x + Math.sin(p.phase) * p.swayRange;
      ctx.fillStyle = `rgba(255, 223, 140, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(currentX, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    if (this.dirtyLines) {
      const letterW = Math.min(width * 0.9, 440);
      const textW = letterW - 48;
      ctx.font = "16px 'Fredoka', 'Segoe UI', sans-serif";
      this.wrappedLines = this._wrapText(ctx, this.LETTER_TEXT, textW);
      this.totalChars = this.wrappedLines.reduce((acc, l) => acc + l.length + 1, 0);
      this.dirtyLines = false;
    }

    if (this.state !== 'intro-text') {
      if (this.letterProgress < 1.0) {
        const envelopeY = this.state === 'exit' ? this.envelopeY : (height / 2 + (this.state === 'opening' ? this.letterProgress * 120 : 0));
        this._drawEnvelope(ctx, width / 2, envelopeY, this.envelopeScale, this.flapProgress, this.letterProgress > 0);
      }

      if (this.letterProgress > 0) {
        this._drawLetter(ctx, width, height);
      }
    }

    if (this.state === 'intro-text' && this.introAlpha > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(10, 8, 12, 1.0)';
      ctx.fillRect(0, 0, width, height);

      ctx.globalAlpha = this.introAlpha;
      ctx.fillStyle = '#F4ECD8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fontSize = Math.max(17, Math.min(26, width * 0.05));
      ctx.font = `500 ${fontSize}px 'Fredoka', sans-serif`;
      ctx.fillText('Un mensaje te está esperando...', width / 2, height / 2);
      ctx.restore();
    }

    if (this.state === 'reveal' && this.revealAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(10, 8, 12, ${this.revealAlpha})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    if (this.state === 'exit' && this.exitFade > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(10, 8, 12, ${this.exitFade})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // Dibujar la transición cinematográfica global encima de todo
    this.sceneManager.renderTransition(ctx, width, height);
  }

  _drawEnvelope(ctx, cx, cy, scale, flapProgress, isOpen) {
    const w = 240 * scale;
    const h = 160 * scale;

    ctx.save();
    ctx.translate(cx, cy);

    ctx.beginPath();
    ctx.ellipse(0, h / 2 + 10, w * 0.44, 12 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(10, 8, 12, 0.28)';
    ctx.fill();

    ctx.fillStyle = '#9c3f52';
    this._roundRect(ctx, -w / 2, -h / 2, w, h, 8 * scale);
    ctx.fill();

    if (isOpen) {
      ctx.fillStyle = '#7a2d3c';
      ctx.fillRect(-w / 2 + 8 * scale, -h / 2 + 8 * scale, w - 16 * scale, h - 16 * scale);
    }

    ctx.fillStyle = '#cf6d7e';
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(0, 0);
    ctx.lineTo(-w / 2, h / 2);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w / 2, -h / 2);
    ctx.lineTo(0, 0);
    ctx.lineTo(w / 2, h / 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#c05c6e';
    ctx.beginPath();
    ctx.moveTo(-w / 2, h / 2);
    ctx.lineTo(0, 6 * scale);
    ctx.lineTo(w / 2, h / 2);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.translate(0, -h / 2);
    ctx.scale(1, flapProgress);
    ctx.fillStyle = flapProgress > 0 ? '#b84a60' : '#cf6d7e';
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    ctx.lineTo(0, h / 2 + 2 * scale);
    ctx.lineTo(w / 2, 0);
    ctx.closePath();
    ctx.fill();

    if (flapProgress > 0.1) {
      ctx.translate(0, (h / 2) * flapProgress);
      this._drawHeartSeal(ctx, 0, -8 * scale, 12 * scale, '#ffffff');
    }
    ctx.restore();

    ctx.restore();
  }

  _drawLetter(ctx, width, height) {
    const letterW = Math.min(width * 0.9, 440);
    const letterH = Math.min(height * 0.8, 550);

    const scale = 0.5 + this.letterProgress * 0.5;
    const currentW = letterW * scale;
    const currentH = letterH * scale;

    const startY = height / 2 + 120;
    const targetY = (height - letterH) / 2;
    const currentY = startY + (targetY - startY) * this.letterProgress;

    const letterX = (width - currentW) / 2;

    ctx.save();
    ctx.shadowColor = 'rgba(10, 8, 12, 0.35)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 8;

    ctx.fillStyle = '#FCF8F2';
    this._roundRect(ctx, letterX, currentY, currentW, currentH, 12);
    ctx.fill();
    ctx.restore();

    if (this.letterProgress > 0.85) {
      const margin = 24;
      const textW = letterW - margin * 2;
      this.clipHeight = letterH - margin * 2;

      const visibleLines = this._getVisibleLines(this.wrappedLines, Math.floor(this.visibleCharsCount));
      this.textHeight = this._calculateTextHeight(this.wrappedLines, 24);

      ctx.save();
      ctx.beginPath();
      ctx.rect(letterX + margin, currentY + margin, textW, this.clipHeight);
      ctx.clip();

      ctx.fillStyle = '#2B1B14';
      ctx.font = "400 16px 'Fredoka', 'Segoe UI', sans-serif";
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';

      let currentTextY = currentY + margin + this.scrollY;
      const lineHeight = 24;

      visibleLines.forEach((line) => {
        if (line === '') {
          currentTextY += lineHeight * 0.6;
        } else {
          ctx.fillText(line, letterX + margin, currentTextY);
          currentTextY += lineHeight;
        }
      });
      ctx.restore();

      if (this.textHeight > this.clipHeight) {
        const scrollbarW = 5;
        const scrollbarH = (this.clipHeight / this.textHeight) * this.clipHeight;
        const scrollRatio = -this.scrollY / (this.textHeight - this.clipHeight);
        const scrollbarY = currentY + margin + scrollRatio * (this.clipHeight - scrollbarH);

        ctx.fillStyle = 'rgba(184, 74, 96, 0.35)';
        this._roundRect(ctx, letterX + currentW - 12, scrollbarY, scrollbarW, scrollbarH, 2.5);
        ctx.fill();
      }

      if (this.typewriterComplete) {
        ctx.save();
        const pulse = 0.6 + Math.sin(this.promptTimer * 3.5) * 0.35;
        ctx.fillStyle = `rgba(184, 74, 96, ${pulse})`;
        ctx.font = "500 13px 'Fredoka', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText('Toca la carta para continuar', width / 2, currentY + currentH - 14);
        ctx.restore();
      }
    }
  }

  _wrapText(ctx, text, maxWidth) {
    const paragraphs = text.split('\n');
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

  _getVisibleLines(wrappedLines, visibleChars) {
    const visibleLines = [];
    let charsLeft = visibleChars;
    for (const line of wrappedLines) {
      if (charsLeft <= 0) break;
      if (line.length <= charsLeft) {
        visibleLines.push(line);
        charsLeft -= line.length + 1;
      } else {
        visibleLines.push(line.substring(0, charsLeft));
        charsLeft = 0;
        break;
      }
    }
    return visibleLines;
  }

  _calculateTextHeight(wrappedLines, lineHeight) {
    let h = 0;
    wrappedLines.forEach((l) => {
      h += l === '' ? lineHeight * 0.6 : lineHeight;
    });
    return h;
  }

  _drawHeartSeal(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(-size * 0.5, -size * 0.4, -size, -size * 0.1, -size, size * 0.3);
    ctx.bezierCurveTo(-size, size * 0.7, -size * 0.4, size, 0, size * 1.1);
    ctx.bezierCurveTo(size * 0.4, size, size, size * 0.7, size, size * 0.3);
    ctx.bezierCurveTo(size, -size * 0.1, size * 0.5, -size * 0.4, 0, size * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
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