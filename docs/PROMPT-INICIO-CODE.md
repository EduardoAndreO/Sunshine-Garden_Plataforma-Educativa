# Mensaje para iniciar la construcción en Claude Code

Abrí Claude Code en la carpeta `C:\Sunshine_Garden` y pegá esto:

---

Vamos a construir Sunshine Garden v2, mi proyecto final de Ingeniería de Software II.
Antes de escribir código, leé completos `CLAUDE.md`, `docs/PLAN-PROYECTO.md` y el último archivo de `docs/checkpoints/`.
Sus reglas son obligatorias: capas limpias, Repository, migraciones idempotentes y portables, TDD,
Conventional Commits, datos de menores fuera del repo y la bitácora de IA.

Empezá por la **Fase F0 · Fundación**:
1. Inicializá git y guardá el prototipo actual (`index.html`) en la etiqueta `v1-prototipo` antes de mover nada.
2. Creá la estructura de carpetas de la sección 3.4 del plan, con `package.json`, `vite.config.js`, `.gitignore`
   (que incluya `.env`), `.env.example` (sin valores), `docker-compose.yml` (PostgreSQL 16) y `README.md` con el
   código de verificación `LEARN-CAP-A932044F`.
3. Dejá un CI mínimo en `.github/workflows/ci.yml` que instale dependencias y corra `npm test`.
4. Escribí los borradores de `docs/arquitectura.md` (C4 N1 y N2 en Mermaid) y `docs/adr/ADR-001-arquitectura.md`.
5. Iniciá `docs/bitacora-ia.md` con esta sesión.
6. Hacé commits pequeños con Conventional Commits. Al final, creá el checkpoint siguiente en `docs/checkpoints/`.

Cuando la base esté lista, ayudame a crear el repo **público** `sunshine-garden` en GitHub y a hacer el primer push
(pedime confirmación justo antes). A partir de ahí trabajá con ramas `feature/*` y PRs: el capstone exige ≥3 PRs
mergeados y commits en ≥5 días distintos. Si algo del plan te parece incorrecto, decímelo
antes de cambiarlo.
