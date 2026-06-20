/**
 * Environment.js
 * Dibuja el terreno (pasto + senderos) y los obstáculos decorativos/bloqueantes.
 * Todo generado por código (gradientes, formas), sin imágenes externas.
 */

export function renderGround(ctx, worldW, worldH) {
  const grad = ctx.createLinearGradient(0, 0, 0, worldH);
  grad.addColorStop(0, '#5E9450');
  grad.addColorStop(1, '#4C7E40');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, worldW, worldH);

  // Textura sutil de pasto (puntos aleatorios pero deterministas via seed simple)
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 220; i++) {
    const x = (i * 137.5) % worldW;
    const y = (i * 91.3) % worldH;
    ctx.fillRect(x, y, 2, 2);
  }
}

export function renderPaths(ctx, paths) {
  ctx.fillStyle = 'rgba(232, 220, 192, 0.55)';
  paths.forEach((p) => {
    roundRect(ctx, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 26);
    ctx.fill();
  });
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

export function renderObstacle(ctx, ob) {
  switch (ob.type) {
    case 'tree': return renderTree(ctx, ob);
    case 'rock': return renderRock(ctx, ob);
    case 'bush': return renderBush(ctx, ob);
    case 'flower': return renderFlower(ctx, ob);
  }
}

function renderTree(ctx, ob) {
  ctx.save();
  ctx.translate(ob.x, ob.y);

  // Sombra
  ctx.beginPath();
  ctx.ellipse(0, ob.r * 0.7, ob.r * 0.9, ob.r * 0.32, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 30, 15, 0.22)';
  ctx.fill();

  // Tronco
  ctx.fillStyle = '#6B4A30';
  ctx.fillRect(-ob.r * 0.16, -ob.r * 0.1, ob.r * 0.32, ob.r * 0.8);

  // Copa (varios círculos superpuestos para look orgánico)
  const grad = ctx.createRadialGradient(-ob.r * 0.3, -ob.r * 0.5, ob.r * 0.2, 0, -ob.r * 0.3, ob.r * 1.2);
  grad.addColorStop(0, '#7FB86A');
  grad.addColorStop(1, '#3E7A39');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, -ob.r * 0.55, ob.r, 0, Math.PI * 2);
  ctx.arc(-ob.r * 0.55, -ob.r * 0.25, ob.r * 0.72, 0, Math.PI * 2);
  ctx.arc(ob.r * 0.55, -ob.r * 0.25, ob.r * 0.72, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function renderRock(ctx, ob) {
  ctx.save();
  ctx.translate(ob.x, ob.y);

  ctx.beginPath();
  ctx.ellipse(0, ob.r * 0.6, ob.r * 0.9, ob.r * 0.3, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 30, 15, 0.2)';
  ctx.fill();

  const grad = ctx.createLinearGradient(-ob.r, -ob.r, ob.r, ob.r);
  grad.addColorStop(0, '#A9A39A');
  grad.addColorStop(1, '#7A746C');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-ob.r, ob.r * 0.3);
  ctx.lineTo(-ob.r * 0.5, -ob.r * 0.7);
  ctx.lineTo(ob.r * 0.4, -ob.r * 0.8);
  ctx.lineTo(ob.r, ob.r * 0.2);
  ctx.lineTo(ob.r * 0.6, ob.r * 0.7);
  ctx.lineTo(-ob.r * 0.6, ob.r * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

function renderBush(ctx, ob) {
  ctx.save();
  ctx.translate(ob.x, ob.y);

  ctx.beginPath();
  ctx.ellipse(0, ob.r * 0.5, ob.r * 0.85, ob.r * 0.28, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 30, 15, 0.2)';
  ctx.fill();

  const grad = ctx.createRadialGradient(0, -ob.r * 0.2, ob.r * 0.1, 0, 0, ob.r * 1.1);
  grad.addColorStop(0, '#6FA85C');
  grad.addColorStop(1, '#487C3C');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(-ob.r * 0.4, 0, ob.r * 0.65, 0, Math.PI * 2);
  ctx.arc(ob.r * 0.4, 0, ob.r * 0.65, 0, Math.PI * 2);
  ctx.arc(0, -ob.r * 0.3, ob.r * 0.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function renderFlower(ctx, ob) {
  ctx.save();
  ctx.translate(ob.x, ob.y);

  const colors = ['#FFD1DC', '#FFE9A8', '#C9A8FF', '#FFFFFF'];
  const color = colors[Math.floor((ob.x * 7 + ob.y * 13) % colors.length)];

  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(Math.cos(angle) * 5, Math.sin(angle) * 5, 4, 5, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#FFC94D';
  ctx.beginPath();
  ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}