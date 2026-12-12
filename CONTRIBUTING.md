# Contribuir · Contributing

## Español

Gracias por querer mejorar SnakeStim. El proyecto no tiene dependencias ni build: HTML, CSS y JavaScript vanilla.

1. Haz un fork y crea una rama descriptiva (`feat/reto-diario`, `fix/dpad-movil`).
2. Mantén el estilo existente: IIFEs por archivo, `var`/funciones compatibles con navegadores modernos, nombres en inglés en el código y textos en el diccionario de `js/i18n.js` (ES + EN).
3. No añadas frameworks ni dependencias pesadas.
4. Prueba en escritorio y en móvil (o viewport estrecho) y comprueba que no aparece scroll de página.
5. Ejecuta los tests del motor:

```bash
node --test tests/game.test.js
```

6. Abre un pull request explicando el cambio, con capturas si afecta a la UI.

Para bugs, indica navegador, dispositivo, pasos para reproducir y qué esperabas.

## English

Thanks for improving SnakeStim. The project has no dependencies or build step: vanilla HTML, CSS and JavaScript.

1. Fork the repo and create a descriptive branch (`feat/daily-challenge`, `fix/mobile-dpad`).
2. Keep the existing style: per-file IIFEs, modern-browser-friendly `var`/functions, English identifiers, and all UI copy in the `js/i18n.js` dictionary (ES + EN).
3. Do not add frameworks or heavy dependencies.
4. Test on desktop and mobile (or a narrow viewport) and make sure the page itself never scrolls.
5. Run the engine tests:

```bash
node --test tests/game.test.js
```

6. Open a pull request describing the change, with screenshots if it affects the UI.

For bugs, include browser, device, reproduction steps and expected behavior.
