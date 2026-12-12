# SnakeStim

> **La serpiente clásica, recargada · Classic snake, reloaded**

Juego web de serpiente inspirado en el Nokia 3310 y modernizado con una vida y escudo, combos, power-ups, laberintos, reto diario, logros, temas día/noche, español/inglés, audio retro sintetizado y soporte PWA. Hecho con HTML5, CSS3 y JavaScript vanilla sobre Canvas API, sin frameworks ni proceso de build.

Creado por **estimprog** · [estimprog.github.io/web-personal](https://estimprog.github.io/web-personal) · [estimprog@gmail.com](mailto:estimprog@gmail.com)

---

## Español

### Características

**Jugabilidad**
- Tres modos: **Clásico** (atraviesa bordes), **Campaña** (laberintos y fases con peligros móviles) y **Diario** (misma semilla y laberinto para todos cada día).
- **Una vida + escudo:** un choque termina la partida; el escudo absorbe un golpe y concede 2 s de invulnerabilidad.
- **Crecimiento ilimitado** sin tope de longitud.
- **Combos** al comer seguido: multiplicador hasta x5, con temporizador.
- **7 power-ups:** escudo, cámara lenta, x2, fantasma, imán, encoger y congelar.
- **Bonus temporal** con anillo de tiempo y hasta +50 puntos según la rapidez.
- **Peligros en campaña**, bonus por fase perfecta y progresión por umbrales.
- Textos flotantes, partículas, screen shake y cuenta atrás 3-2-1 al empezar/reanudar.

**Progresión y personalización**
- **HUD** con puntos, récord, nivel y tiempo.
- **Récords Top 5** por modo y velocidad.
- **10 logros** y **4 aspectos de serpiente** desbloqueables.
- Velocidad inicial 1–9, tema **Día / Noche / Automático**, **ES/EN**, modo daltónico y reducción de movimiento.
- **Opciones unificadas:** audio, música, vibración, accesibilidad, skins, remapeo de teclas y mando.
- **Guardado automático** de la partida para continuar tras recargar.

**Técnico y producción**
- Responsive de una sola pantalla, con D-Pad táctil y swipe.
- **PWA** instalable y offline (manifest + service worker).
- Audio y música chiptune generados con **Web Audio API**.
- Anuncios **AdSense preparados**: contenedores a cero hasta que el anuncio se rellena, con consentimiento y política de privacidad.
- **Contador anónimo de visitas** con Abacus.
- Tests del motor con Node (`node:test`), sin dependencias.

### Controles

| Acción | Teclado | Táctil | Mando |
| --- | --- | --- | --- |
| Mover | Flechas / WASD (remapeable) | D-Pad o swipe | Cruceta / stick |
| Pausar / continuar | `ESPACIO`, `P`, `Esc` | Botón central del D-Pad | Start |
| Reiniciar | `R` | Botón en pausa / fin | — |
| Empezar / repetir | `Enter` | Botón **Jugar** | A |

### Estructura del proyecto

```
snakestim/
├── index.html
├── privacy.html
├── manifest.webmanifest
├── sw.js
├── robots.txt
├── sitemap.xml
├── css/
│   └── styles.css
├── js/
│   ├── i18n.js
│   ├── audio.js
│   ├── game.js
│   └── app.js
├── assets/
│   ├── icons/
│   │   ├── icon-192.png
│   │   └── icon-512.png
│   └── og-image.png
├── tests/
│   └── game.test.js
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

### Ejecutar en local

Sin dependencias ni compilación. Abre `index.html` o sirve la carpeta con un servidor estático:

```bash
python -m http.server 8080
# o
npx serve .
```

Visita `http://localhost:8080`. El service worker requiere `http://` o `https://` (no funciona con `file://`).

### Tests

```bash
node --test tests/game.test.js
```

Cubren RNG determinista, reto diario reproducible, spawns sin muros, colisiones, escudo, crecimiento ilimitado, wrap clásico, combos, power-ups, serialización/recuperación, fases y peligros.

### Desplegar en GitHub Pages

1. Sube el proyecto a GitHub (rama `main`).
2. **Settings → Pages**.
3. **Deploy from a branch** → rama `main` → carpeta `/ (root)`.
4. En unos minutos: `https://<usuario>.github.io/<repositorio>/`.

Todo es estático; no hay build. Si cambias archivos en caché, sube la versión de `CACHE` en `sw.js`.

### Configuración

- **Temas:** variables CSS en `css/styles.css` (`html[data-theme="day"]` / `night`).
- **Idiomas:** diccionario en `js/i18n.js`.
- **Anuncios:** `ADS_CONFIG` en `js/app.js`. Rellena `client`, `topSlot` y `bottomSlot`, descomenta el script de AdSense en `index.html` y aparecerá el consentimiento. Sin configurar, los anuncios permanecen ocultos y no ocupan espacio.
- **Abacus:** `ABACUS_URL` en `js/app.js`. Por defecto usa el endpoint documentado `https://abacus.jasoncameron.dev/hit/estimprog-del.github.io/snakestim` (namespace antiguo, se conserva para no perder el histórico). Cámbialo por tu namespace/key si quieres.
- **URL pública / SEO:** `canonical`, Open Graph y JSON-LD en `index.html`; `robots.txt` y `sitemap.xml` asumen `https://estimprog.github.io/snakestim/`. Ajusta si despliegas en otra ruta.
- **Dificultad y mapas:** constantes al inicio de `js/game.js` (`BASE_STEP`, `MAZES`, `LEVEL_SCORES`, duraciones).

### Privacidad

Los datos de progreso se guardan en `localStorage`. El contador de visitas usa Abacus y los anuncios, si se activan, requieren consentimiento. Detalles completos en [privacy.html](privacy.html).

### Créditos

Desarrollado por **estimprog**.
Web: [https://estimprog.github.io/web-personal](https://estimprog.github.io/web-personal) · Email: [estimprog@gmail.com](mailto:estimprog@gmail.com)

Inspirado en el Snake del Nokia 3310. Contador con [Abacus](https://jasoncameron.dev/abacus/). Sin frameworks: HTML5, CSS3, Canvas API y Web Audio API.

© 2026 estimprog · SnakeStim · MIT License

---

## English

### Features

**Gameplay**
- Three modes: **Classic** (wrap around), **Campaign** (mazes, stages and moving hazards) and **Daily** (same seed and maze for everyone each day).
- **One life + shield:** a crash ends the run; a shield absorbs one hit and grants 2 s of invulnerability.
- **Unlimited growth** with no length cap.
- **Combos** for consecutive food: up to x5 multiplier with a timer.
- **7 power-ups:** shield, slow motion, x2, ghost, magnet, shrink and freeze.
- **Timed bonus** with a countdown ring and up to +50 points based on speed.
- **Campaign hazards**, perfect-stage bonus and threshold progression.
- Floating text, particles, screen shake and a 3-2-1 countdown on start/resume.

**Progression and customization**
- **HUD** with score, best, level and time.
- **Top 5 records** per mode and speed.
- **10 achievements** and **4 unlockable snake skins**.
- Starting speed 1–9, **Day / Night / Auto** theme, **ES/EN**, colorblind mode and reduced motion.
- **Unified options:** audio, music, vibration, accessibility, skins, key remapping and gamepad.
- **Auto-saved run** to continue after a reload.

**Technical and production**
- Single-screen responsive layout with touch D-Pad and swipe.
- **Installable, offline-capable PWA** (manifest + service worker).
- SFX and chiptune music generated with **Web Audio API**.
- **AdSense-ready** slots that stay at zero height until an ad actually fills, plus consent and a privacy policy.
- **Anonymous visit counter** with Abacus.
- Engine tests with Node (`node:test`), no dependencies.

### Controls

| Action | Keyboard | Touch | Gamepad |
| --- | --- | --- | --- |
| Move | Arrows / WASD (remappable) | D-Pad or swipe | D-pad / stick |
| Pause / resume | `SPACE`, `P`, `Esc` | D-Pad center button | Start |
| Restart | `R` | Button on pause / game over | — |
| Start / replay | `Enter` | **Play** button | A |

### Project structure

```
snakestim/
├── index.html
├── privacy.html
├── manifest.webmanifest
├── sw.js
├── robots.txt
├── sitemap.xml
├── css/
│   └── styles.css
├── js/
│   ├── i18n.js
│   ├── audio.js
│   ├── game.js
│   └── app.js
├── assets/
│   ├── icons/
│   │   ├── icon-192.png
│   │   └── icon-512.png
│   └── og-image.png
├── tests/
│   └── game.test.js
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

### Run locally

No dependencies or build step. Open `index.html` or serve the folder:

```bash
python -m http.server 8080
# or
npx serve .
```

Visit `http://localhost:8080`. The service worker requires `http://` or `https://` (not `file://`).

### Tests

```bash
node --test tests/game.test.js
```

They cover deterministic RNG, reproducible daily challenge, wall-safe spawns, collisions, shield, unlimited growth, classic wrapping, combos, power-ups, serialization/restore, stages and hazards.

### Deploy to GitHub Pages

1. Push the project to GitHub (`main` branch).
2. **Settings → Pages**.
3. **Deploy from a branch** → `main` → `/ (root)`.
4. Live at `https://<user>.github.io/<repository>/` in a few minutes.

Everything is static; there is no build. If you change cached files, bump `CACHE` in `sw.js`.

### Configuration

- **Themes:** CSS variables in `css/styles.css` (`html[data-theme="day"]` / `night`).
- **Languages:** dictionary in `js/i18n.js`.
- **Ads:** `ADS_CONFIG` in `js/app.js`. Fill `client`, `topSlot` and `bottomSlot`, uncomment the AdSense script in `index.html`, and the consent banner will appear. When unconfigured, ads stay hidden and take zero space.
- **Abacus:** `ABACUS_URL` in `js/app.js`. Defaults to the documented endpoint `https://abacus.jasoncameron.dev/hit/estimprog-del.github.io/snakestim` (legacy namespace kept to preserve the visit history). Change it to your own namespace/key if you like.
- **Public URL / SEO:** `canonical`, Open Graph and JSON-LD in `index.html`; `robots.txt` and `sitemap.xml` assume `https://estimprog.github.io/snakestim/`. Adjust if deployed elsewhere.
- **Difficulty and maps:** constants at the top of `js/game.js` (`BASE_STEP`, `MAZES`, `LEVEL_SCORES`, durations).

### Privacy

Progress data is stored in `localStorage`. The visit counter uses Abacus and ads, if enabled, require consent. Full details in [privacy.html](privacy.html).

### Credits

Developed by **estimprog**.
Website: [https://estimprog.github.io/web-personal](https://estimprog.github.io/web-personal) · Email: [estimprog@gmail.com](mailto:estimprog@gmail.com)

Inspired by Nokia 3310 Snake. Counter by [Abacus](https://jasoncameron.dev/abacus/). No frameworks: HTML5, CSS3, Canvas API and Web Audio API.

© 2026 estimprog · SnakeStim · MIT License
