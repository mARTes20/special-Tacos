/**
 * utils.js
 * Funciones puras reutilizables por cualquier escena.
 */

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function distance(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

/** Colisión círculo-círculo, usada para personaje/gato/tacos (formas redondeadas, sensación más suave que AABB) */
export function circleCollision(ax, ay, ar, bx, by, br) {
  return distance(ax, ay, bx, by) < ar + br;
}

/** Colisión círculo-rectángulo (para obstáculos como árboles/rocas) */
export function circleRectCollision(cx, cy, cr, rx, ry, rw, rh) {
  const closestX = clamp(cx, rx, rx + rw);
  const closestY = clamp(cy, ry, ry + rh);
  return distance(cx, cy, closestX, closestY) < cr;
}

export function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

export function choice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}