# ADR-004: Imagen Docker básica y Docker Compose para reproducir el sistema

- **Estado:** aceptado
- **Fecha:** 2026-12-06
- **Autor:** Eduardo André Orellana Mejía
- **Relacionado:** [ADR-002](ADR-002-supabase-sin-docker.md) (lo modifica en parte), [ADR-001](ADR-001-arquitectura.md)

## Contexto

ADR-002 retiró Docker del desarrollo local porque la máquina no lo tenía y el CI ya daba una base PostgreSQL limpia
para probar las migraciones ×2. En la clase del Módulo 8 el profesor pidió **intentar Docker** como parte del ciclo de
DevOps (PR → revisión → merge → despliegue continuo). Ahora la máquina de desarrollo tiene Docker Desktop.

Restricciones que siguen vigentes:
- Producción se queda en **Vercel + Supabase** (ADR-001, ADR-002); no hay presupuesto ni necesidad de un servidor con
  contenedores (2 usuarias, 22 alumnos).
- Los datos reales de menores nunca pueden entrar a una imagen ni a un volumen del repo (regla 6).
- Mantener lo mínimo (principio 5, KISS/YAGNI).

Opciones evaluadas:
1. **Imagen estática + Compose de reproducción:** `Dockerfile` multi-etapa (Node 22 compila, nginx sirve `dist/`) y
   `docker-compose.yml` con PostgreSQL 16 + migraciones ×2 + semillas demo + sitio.
2. Contenerizar también la API y desplegar contenedores en producción (Railway, Fly.io o un VPS).
3. No usar Docker (seguir solo con ADR-002).

## Decisión

Se elige la **opción 1**.

- `Dockerfile`: etapa `build` con `node:22-alpine` (`npm ci` + `npm run build`) y etapa final `nginx:1.27-alpine` con
  solo los estáticos. `docker/nginx.conf` replica `vercel.json`: URLs limpias, `404.html`, `/api/health` en JSON y las
  mismas cabeceras de seguridad (`docker/cabeceras.conf`).
- `docker-compose.yml`: `db` (PostgreSQL 16) → `migrar` (corre `db:migrate` **dos veces** y `db:seed:demo`, solo datos
  ficticios) → `web` en `http://localhost:8080`. Es la prueba "clonar → migrar → funciona" con una sola orden:
  `docker compose up --build`.
- `.dockerignore` deja afuera `.env`, `_contexto/`, `.git/` y `docs/`.
- El CI construye la imagen y la arranca para comprobar que responde `/api/health` y las cabeceras.
- Producción **no cambia**: sigue en Vercel. ADR-002 queda vigente salvo en el punto "sin Docker".

## Consecuencias

**Positivas**
- Cualquiera (el profesor incluido) levanta base + migraciones + datos demo + sitio sin instalar Node ni PostgreSQL.
- La idempotencia de migraciones y semillas se ve también fuera del CI.
- El mismo build corre en Vercel, en el CI y en un contenedor: si compila en uno, compila en los tres.

**Negativas (lo que se sacrifica)**
- **Dos configuraciones de cabeceras** (`vercel.json` y `docker/cabeceras.conf`) que hay que mantener iguales (riesgo
  DRY, principio 4). Se mitiga con el job del CI que revisa las cabeceras del contenedor.
- La imagen **no tiene el middleware de Vercel**: `/admin` se sirve y la redirección la hace `admin.js` en el
  navegador; los datos siguen protegidos por la RLS. Por eso la imagen no es apta como producción.
- Sin funciones `/api/*` reales dentro del contenedor (solo el healthcheck estático).
- Una herramienta más que explicar en la defensa.
