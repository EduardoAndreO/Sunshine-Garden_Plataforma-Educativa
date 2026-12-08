## Qué
- Entregable 12: `coverage/coverage-summary.json` versionado (83,77 % de líneas) y análisis de SonarCloud en el CI (`EduardoAndreO_Sunshine-Garden_Plataforma-Educativa`, público).
- Tests nuevos de la cookie `sg_token`, del puerto de autenticación y del middleware de `/admin`.
- Corrige lo que marcó el primer análisis: open redirect del login (S6105), promesas del service worker (S9383), instalación sin scripts (S6505), acción de Sonar fijada por SHA (S7637), contraseñas de Postgres desechable (S2068) y nginx sin root (S6471).
- Code smell S2187: los archivos de contrato de los repos ahora muestran sus `it()` (commit `ffdd5f6`).

## Por qué
El entregable pide ≥60 % de líneas, quality gate OK, 0 bugs, 0 vulnerabilidades, ≤50 smells y ≤5 % de duplicación. Corregir en vez de marcar "falso positivo" baja la deuda técnica real (principios 1, 6 y 10).

## Cómo probar
1. `npm ci --ignore-scripts && npm run test:cov`: 146 tests verdes y 83,77 % de líneas.
2. En el PR, el job "Lint, tests, cobertura y build" corre el análisis de SonarCloud.
3. Los jobs de Docker y E2E prueban la imagen nginx sin root y la base sin contraseña.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
