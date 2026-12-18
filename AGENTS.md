# AGENTS.md

## Descripción general
CLI de clima interactiva en TypeScript sobre Bun.js, con las APIs de Open-Meteo (geocoding y forecast, sin clave de API). Los requisitos del producto (menú, opciones, aspecto) están en `README.md`. El objetivo final es un binario ejecutable.

## Comandos
- Ejecutar: `bun index.ts` (no hay script `dev`).
- Typecheck: `bun run typecheck` (usa `bun check`, no `tsc`).
- No hay pruebas, lint, formateador ni script de build.

## Notas
- `index.ts` es el punto de entrada y el único archivo fuente (`"module"` en `package.json`).
- El tsconfig es más estricto que lo habitual: `verbatimModuleSyntax` (los tipos se importan con `import type`) y `noUncheckedIndexedAccess` (el acceso por índice devuelve `T | undefined`).
- `"types": ["bun"]` en tsconfig: los tipos de Bun son globales, no hace falta `@types/node`.
- El menú de ejemplo del README está en español: los textos que ve el usuario van en español.
