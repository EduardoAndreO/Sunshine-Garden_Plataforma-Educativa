<!-- claude-projects-attribution: {"github_login":"EduardoAndreO"} -->
_Requested by **Eduarx** · [project thread](https://claude.ai/code/project/chan_01KEonEXRL6cSpaHPjsff2iA?thread=cmsg_01KEonEXRL6cSpaHPjsff2iA9KA26NNEWGMFHyarG8zmAa)_

> Apilado sobre `feature/f4-vercel-base`: mergear ese PR primero; después este PR muestra solo sus 5 commits.

## Qué
- Docker básico: `Dockerfile` multi-etapa (Node 22 compila, nginx sirve), `docker-compose.yml` con PostgreSQL 16 +
  migraciones ×2 + datos ficticios + sitio en `:8080`, y ADR-004.
- CI completo: ESLint → tests con cobertura lcov → SonarCloud → build; jobs que prueban la imagen, el compose y E2E
  con Playwright contra el contenedor.

## Por qué
El profesor pidió en el Módulo 8 intentar Docker y un pipeline con lint, tests, build y E2E (entregables 12 y 13).
Principio 10 (automatizá lo repetitivo) y 6 (sin red de seguridad no hay cambio).

## Cómo probar
```bash
npm ci && npm run lint && npm run test:cov && npm run test:e2e
docker compose up --build   # abrir http://localhost:8080 y http://localhost:8080/api/health
docker compose down -v
```
En el PR: los jobs "Imagen Docker", "Docker Compose" y "E2E con Playwright" deben quedar en verde.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
