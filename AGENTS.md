# AGENTS.md

## Descripción general
CLI de clima interactiva en TypeScript sobre Bun.js, con las APIs de Open-Meteo (geocoding y forecast, sin clave de API). Los requisitos del producto (menú, opciones, aspecto) están en `README.md`. El objetivo final es un binario ejecutable.

## Comandos
- Ejecutar: `bun src/index.ts` (no hay script `dev`).
- Typecheck: `bun run typecheck` (usa `bun check`, no `tsc`).
- Build: `bun run build` → genera el ejecutable `weather` (~105 MB) en la raíz.
- Tests: `bun test` (o `bun run test`); viven en `tests/` espejando `src/`. Todo simulado y sin red, salvo `tests/api/openMeteo.live.test.ts` (prueba real que se omite sin conexión). Las acciones guardan en el `data.json` del cwd, así que sus pruebas usan rutas temporales: `readData`, `saveData` y las acciones que guardan aceptan una ruta opcional. No ejecutar `bun test --concurrent`: las pruebas usan espías globales (`fetch`, `prompt`, `console`).
- No hay lint ni formateador.

## Release
- Push a `main` dispara `.github/workflows/release.yml`: ejecuta typecheck y pruebas, compila los binarios para Linux x64, macOS (x64 y arm64) y Windows x64 (compilación cruzada con `--target`), y publica el release con el tag `vX.Y.Z`: parche automático sobre el último tag, empezando en `v0.1.0`. El tag solo se crea si la compilación funciona. Usa el `GITHUB_TOKEN` del repo con `contents: write`; no hay secretos propios.

## Notas
- Código en `src/` por capas: `actions/` (una acción por opción del menú), `presentation/` (menú, entrada y salida), `storage/` (persistencia de `data.json`), `api/` (Open-Meteo), `types/` y `utils/`; `index.ts` carga el estado, declara `menuOptions` y ejecuta el bucle. Añadir una opción de menú = crear un archivo en `actions/` y una entrada en `menuOptions`.
- Las acciones lanzan `Error` con mensajes en español; el bucle de `index.ts` los captura y los muestra en rojo. La presentación no importa acciones.
- Los datos se guardan en `data.json` del directorio desde el que se lanza la app (no junto al código). Solo el `data.json` de la raíz está ignorado (regla anclada `/data.json` en `.gitignore`); `tests/fixtures/data.json` es un fixture versionado y no debe ignorarse.
- El tsconfig es más estricto que lo habitual: `verbatimModuleSyntax` (los tipos se importan con `import type`) y `noUncheckedIndexedAccess` (el acceso por índice devuelve `T | undefined`).
- `"types": ["bun"]` en tsconfig: los tipos de Bun son globales, no hace falta `@types/node`.
- Colores con `styleText` de `node:util`, no con `Bun.color` (en Bun 1.4.5 solo convierte colores): cian menú, amarillo temperatura, verde éxito, rojo errores; se desactivan sin TTY o con `NO_COLOR` (probar con `FORCE_COLOR=1`).
- El menú de ejemplo del README está en español: los textos que ve el usuario van en español, sin emojis.
