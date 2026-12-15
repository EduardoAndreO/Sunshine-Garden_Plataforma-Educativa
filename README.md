# 🌻 Sunshine Garden

> PWA mobile-first que reemplaza los libros administrativos del **CEPB Dr. Miguel Paz Barahona** (San Pedro Sula,
> Honduras) por **un solo registro**: cada dato se escribe una vez y los reportes oficiales se derivan de él.

**Código de verificación del capstone: `LEARN-CAP-A932044F`**

Proyecto final de **Ingeniería de Software II (CEUTEC)** · "Capstone · Tu producto, versión ingeniero" ·
Autor: Eduardo André Orellana Mejía.

---

## El problema

El jardín lleva siete libros rayados escritos a mano (matrícula, Parte Mensual, inventario, asistencia docente, actas,
Gobierno Escolar y Cuadro de Promoción). Los mismos datos se copian de un libro a otro y las cifras dejan de coincidir:
la matrícula dice 22 alumnos y el Parte Mensual de noviembre reporta 21. Cada corrección obliga a reescribir la página
y volver a firmarla y sellarla.

## La feature insignia: Parte Mensual automático

Al registrar un ingreso, egreso o traslado, el parte se recalcula solo:

```
final = inicial + ingresos − egresos − traslados      (por niñas y por varones)
```

con **0 diferencias** contra la matrícula y en el formato del libro, listo para imprimir.

## Usuarias

| Usuaria | Rol | Puede |
|---|---|---|
| Directora y docente | `admin` | Todo: registrar, corregir, generar reportes, gestionar usuarias |
| Asistente | `editora` | Registrar y consultar; no borra ni gestiona usuarias |

## Arquitectura

Monolito modular con capas limpias (cebolla). Las dependencias apuntan siempre hacia el dominio.

| Capa | Carpeta | Depende de |
|---|---|---|
| Dominio (reglas puras) | `src/domain` | nada |
| Casos de uso | `src/application` | dominio y puertos (repos inyectados) |
| Infraestructura | `src/infrastructure` | implementa los puertos (Supabase, IndexedDB) |
| Borde | `src/ui`, `api/` | casos de uso |

- Diagramas C4 (niveles 1 y 2): [`docs/arquitectura.md`](docs/arquitectura.md)
- Decisión de arquitectura: [`docs/adr/ADR-001-arquitectura.md`](docs/adr/ADR-001-arquitectura.md)
- Plan completo, fases y entregables: [`docs/PLAN-PROYECTO.md`](docs/PLAN-PROYECTO.md)

## Stack

Vite (multi-página) + JavaScript con ES modules, sin framework · funciones serverless de Vercel en `/api` ·
Supabase (PostgreSQL + Auth + RLS + Storage) · Vitest y Playwright · GitHub Actions (las migraciones se prueban
dos veces en un PostgreSQL 16 efímero del CI; sin Docker local, ver ADR-002).

## Cómo correrlo

Requisitos: Node.js 22.12 o superior y, para la base, la cadena de conexión de un PostgreSQL (Supabase u otro).

```bash
npm install
npm run dev          # servidor local de Vite
npm test             # tests con Vitest
npm run test:cov     # cobertura (lcov)
npm run lint         # ESLint
npm run test:e2e     # Playwright (levanta vite preview; con BASE_URL prueba un deploy)
```

Con Docker ([ADR-004](docs/adr/ADR-004-docker-basico.md)), sin instalar Node ni PostgreSQL:

```bash
docker compose up --build   # PostgreSQL 16 + migraciones ×2 + datos ficticios + sitio en http://localhost:8080
docker compose down -v      # apaga y borra la base de prueba
```

Base de datos (detalle en [`migrations/README.md`](migrations/README.md)):

```bash
cp .env.example .env   # completá DATABASE_URL; .env nunca se sube
npm run db:migrate     # migraciones 0000–0008 (idempotentes) + roles y configuración
npm run db:seed:demo   # SOLO en el proyecto demo: usuarias demo y datos ficticios
npm run db:export      # genera docs/db-export.json (esquema y conteos, sin datos)
```

Las usuarias demo son `admin@demo.sunshine.test` y `editora@demo.sunshine.test`. Su contraseña no está en el repo:
sale de `DEMO_PASSWORD` al sembrar y se entrega aparte para el recorrido guiado. Para cambiarla, poné la nueva en
`DEMO_PASSWORD` (`.env`) y corré `npm run db:seed:demo`: la semilla `0004_clave_demo.sql` la actualiza.

## Estructura

```
api/              adaptadores HTTP (Vercel Functions)
migrations/       SQL numerado e idempotente + seeds/
scripts/          migrate.mjs, db-export.mjs
src/domain/       reglas del negocio, sin dependencias externas
src/application/  casos de uso
src/infrastructure/ repos Supabase y en memoria, cola offline
src/ui/           páginas, componentes y estilos
public/           manifest, service worker, íconos
tests/            unit/, integration/, e2e/
docs/             plan, arquitectura, ADRs, bitácora de IA, checkpoints
```

## Datos de menores

El sistema maneja datos de niños y niñas. **Los datos reales nunca entran a este repositorio**, ni a los seeds, ni a
las capturas, ni al entorno demo, que usa datos ficticios. El archivo `.env` está en `.gitignore`; `.env.example` no
tiene valores.

## Flujo de trabajo

Trunk-based con ramas cortas `feature/*` y `fix/*`, un PR por objetivo y
[Conventional Commits](https://www.conventionalcommits.org/es/). El uso de IA se registra en
[`docs/bitacora-ia.md`](docs/bitacora-ia.md).

## Antecedente

La versión 1 fue un prototipo en un solo `index.html` con datos simulados. Se conserva en la etiqueta
[`v1-prototipo`](../../tree/v1-prototipo); sus capturas están en `docs/capturas/`.

## Licencia

[MIT](LICENSE)
