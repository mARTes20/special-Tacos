/**
 * mapData.js
 * Define el bosque: tamaño del mundo, obstáculos y posiciones clave.
 * Coordenadas en "unidades de mundo" (no de pantalla) — la cámara se encarga de
 * traducir esto a la pantalla según el tamaño del dispositivo.
 *
 * Mapa pequeño-mediano: 1000x1400 unidades, layout vertical (mejor para mobile).
 * Diseño: un camino sinuoso desde la entrada (arriba) hasta la meta (abajo),
 * con los 5 tacos distribuidos para forzar explorar ramales cortos sin perderse.
 */

export const WORLD_WIDTH = 1000;
export const WORLD_HEIGHT = 1500;

export const PLAYER_START = { x: 500, y: 110 };
export const GOAL = { x: 500, y: 1370, radius: 70 };

// Tipos: 'tree' (círculo grueso, bloquea), 'rock' (círculo, bloquea), 'bush' (círculo pequeño, bloquea suave)
// 'flower' (decorativo, NO bloquea)
export const OBSTACLES = [
  // --- Borde del bosque (marco que evita salir del mapa visualmente) ---
  ...borderTrees(),

  // --- Racimo superior, cerca del inicio ---
  { type: 'tree', x: 260, y: 230, r: 38 },
  { type: 'tree', x: 760, y: 250, r: 42 },
  { type: 'bush', x: 380, y: 300, r: 22 },
  { type: 'bush', x: 640, y: 300, r: 22 },

  // --- Primer embudo: obliga a pasar por el centro ---
  { type: 'rock', x: 180, y: 420, r: 34 },
  { type: 'rock', x: 250, y: 460, r: 28 },
  { type: 'tree', x: 820, y: 430, r: 40 },
  { type: 'tree', x: 760, y: 480, r: 36 },

  // --- Zona media izquierda: ramal hacia un taco ---
  { type: 'tree', x: 150, y: 620, r: 36 },
  { type: 'tree', x: 130, y: 740, r: 38 },
  { type: 'rock', x: 260, y: 700, r: 30 },
  { type: 'bush', x: 320, y: 640, r: 20 },

  // --- Zona media derecha: ramal hacia otro taco ---
  { type: 'tree', x: 870, y: 620, r: 38 },
  { type: 'tree', x: 890, y: 760, r: 36 },
  { type: 'rock', x: 740, y: 700, r: 28 },
  { type: 'bush', x: 680, y: 650, r: 20 },

  // --- Zona central, obstáculo en el camino principal (rodear) ---
  { type: 'rock', x: 460, y: 760, r: 46 },
  { type: 'rock', x: 560, y: 800, r: 34 },
  { type: 'bush', x: 400, y: 830, r: 22 },

  // --- Zona inferior-media: serpenteo final antes de la meta ---
  { type: 'tree', x: 220, y: 950, r: 40 },
  { type: 'tree', x: 300, y: 1040, r: 36 },
  { type: 'tree', x: 780, y: 960, r: 40 },
  { type: 'tree', x: 720, y: 1050, r: 38 },
  { type: 'rock', x: 500, y: 1020, r: 30 },

  // --- Pasillo final hacia la meta ---
  { type: 'tree', x: 320, y: 1180, r: 36 },
  { type: 'tree', x: 680, y: 1180, r: 36 },
  { type: 'bush', x: 420, y: 1250, r: 20 },
  { type: 'bush', x: 580, y: 1250, r: 20 },

  // --- Decoración pura (flores, no bloquean) ---
  { type: 'flower', x: 300, y: 180, r: 10 },
  { type: 'flower', x: 700, y: 190, r: 10 },
  { type: 'flower', x: 450, y: 380, r: 10 },
  { type: 'flower', x: 550, y: 420, r: 10 },
  { type: 'flower', x: 200, y: 550, r: 10 },
  { type: 'flower', x: 800, y: 560, r: 10 },
  { type: 'flower', x: 350, y: 900, r: 10 },
  { type: 'flower', x: 650, y: 910, r: 10 },
  { type: 'flower', x: 500, y: 1300, r: 10 },
  { type: 'flower', x: 420, y: 1340, r: 10 },
  { type: 'flower', x: 580, y: 1340, r: 10 },
];

function borderTrees() {
  const list = [];
  const margin = 40;
  const step = 90;
  for (let x = margin; x <= WORLD_WIDTH - margin; x += step) {
    list.push({ type: 'tree', x, y: margin - 10, r: 30 });
    list.push({ type: 'tree', x, y: WORLD_HEIGHT - margin + 10, r: 30 });
  }
  for (let y = margin + step; y <= WORLD_HEIGHT - margin - step; y += step) {
    list.push({ type: 'tree', x: margin - 10, y, r: 30 });
    list.push({ type: 'tree', x: WORLD_WIDTH - margin + 10, y, r: 30 });
  }
  return list;
}

// Posiciones de los 5 tacos: distribuidos en ramales y a lo largo de la ruta principal.
export const TACOS = [
  { x: 500, y: 220 },   // cerca del inicio, fácil, da confianza
  { x: 150, y: 700 },   // ramal izquierdo
  { x: 870, y: 700 },   // ramal derecho
  { x: 500, y: 870 },   // centro, requiere rodear las rocas
  { x: 500, y: 1150 },  // tramo final, justo antes del pasillo a la meta
];

// Sendero decorativo (franjas de "tierra" más clara) puramente visual, no afecta colisiones.
export const PATHS = [
  { x: 460, y: 130, w: 90, h: 700 },
  { x: 150, y: 600, w: 250, h: 90 },
  { x: 700, y: 600, w: 250, h: 90 },
  { x: 460, y: 850, w: 90, h: 550 },
];