# El Bosque de los Tacos 🌲🌮 — Regalo de 1 Mes

Experiencia web interactiva modular. Fase 1 (minijuego del bosque) está completa y jugable.
Las fases 2, 3 y 4 están preparadas en la arquitectura pero no implementadas, tal como se pidió.

## Cómo probarlo

Como el proyecto usa módulos ES6 (import/export), no puedes abrir index.html directamente
haciendo doble clic (los navegadores bloquean módulos sobre file://). Necesitas un servidor local.

Opción más simple, con Python (ya viene instalado en Mac/Linux):

cd regalo-1-mes
python3 -m http.server 8000

Luego abre http://localhost:8000 en el navegador.

Alternativa con Node.js:
npx serve .

Para publicarlo de forma permanente y mandarle el link a tu pareja, puedes subir la carpeta tal cual a:
- Netlify Drop (arrastrar y soltar, sin cuenta): https://app.netlify.com/drop
- GitHub Pages
- Vercel

## Estructura del proyecto

core/           -> Motor reutilizable por TODAS las fases (no tocar al agregar fases nuevas)
scenes/bosque/  -> Fase 1, completamente autocontenida
assets/, audio/, ui/ -> Carpetas reservadas para futuras fases
main.js         -> Punto de entrada
index.html / style.css -> Capa visual base, mobile-first, sin botones visibles

## Cómo se conectará la Fase 2 (carta)

Al llegar a la meta, BosqueScene llama a sceneManager.startLetterPhase(), que hoy
solo imprime un mensaje en consola. Cuando construyas la Fase 2:

1. Crea /scenes/carta/CartaScene.js con el mismo patrón que BosqueScene.js
   (debe exponer init, update(dt), render(ctx), destroy).
2. En core/SceneManager.js, dentro de startLetterPhase(), descomenta y adapta
   el bloque de ejemplo con transitionTo(...).

## Controles (Fase 1)

- PC: flechas o WASD, o clic y arrastrar.
- Móvil: toca y arrastra en cualquier parte de la pantalla (joystick invisible).
- Recolecta los 5 tacos evitando al gatito. Si te atrapa, vuelves al inicio
  pero conservas los tacos ya recolectados.
- Al juntar los 5, la salida se ilumina; entra para ver la transición final.