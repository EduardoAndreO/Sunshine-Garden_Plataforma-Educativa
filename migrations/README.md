# Migraciones

SQL idempotente y portable (§5 del plan, reglas 4 y 13 de `CLAUDE.md`). Corre igual en el PostgreSQL efímero
del CI, en Supabase o en cualquier PostgreSQL 14+.

| Archivo | Qué hace |
|---|---|
| `0000_compat_auth.sql` | Crea `auth.users` y `auth.uid()` solo si no existen (PostgreSQL puro). En Supabase no toca nada. |
| `0001_extensiones.sql` | `pgcrypto` y `pg_trgm`. |
| `0002_tablas.sql` | Las 11 tablas del dominio con PK, FK y CHECK. |
| `0003_indices.sql` | Índices de búsqueda por nombre (trigramas), fecha y FK. |
| `0004_rls_politicas.sql` | RLS en las 11 tablas: `admin` todo; `editora` lee, inserta y actualiza, no borra; sin sesión, nada. Funciones `rol_actual()`, `es_admin()`, `puede_registrar()`. |
| `0005_auditoria.sql` | Tabla `auditoria` (antes/después en jsonb) y un trigger en cada tabla. Solo `admin` la lee; nadie la edita. |
| `0006_eventos.sql` | Outbox `eventos` (`pendiente`/`procesado`/`fallido`) y el productor `registrar_movimiento()`, que guarda movimiento + evento en una transacción y no duplica. |
| `0007_configuracion.sql` | Tabla `configuracion` (clave → jsonb) para los catálogos del centro. |
| `0008_rls_control.sql` | RLS en `schema_migrations` para que la API de Supabase no la exponga. |

## Semillas (`seeds/`)

| Archivo | Dónde va | Qué siembra |
|---|---|---|
| `0001_roles_config.sql` | todos los entornos (lo aplica `db:migrate`) | roles descritos y catálogos del centro |
| `0002_admin_demo.sql` | solo demo (`db:seed:demo`) | `admin@demo.sunshine.test` y `editora@demo.sunshine.test`; contraseña desde `DEMO_PASSWORD` |
| `0003_datos_demo.sql` | solo demo (`db:seed:demo`) | 13 alumnos, 6 encargados, movimientos, inventario, acta y cargos, **todo ficticio** |
| `0004_clave_demo.sql` | solo demo (`db:seed:demo`) | vuelve a poner `DEMO_PASSWORD` como contraseña de las usuarias demo si cambió en `.env` |

Las semillas no se registran en `schema_migrations`: son idempotentes (ids fijos + `ON CONFLICT DO NOTHING`) y se
pueden correr las veces que haga falta. Los archivos que terminan en `_demo.sql` nunca corren contra producción.
Los datos demo usan el apellido "Demo", DNI con municipio `99` (no existe) y teléfonos `0000-…`.

## Cómo se aplican

```bash
npm run db:migrate        # usa DATABASE_URL (de .env o de la terminal)
```

`scripts/migrate.mjs` aplica los archivos `NNNN_nombre.sql` en orden, cada uno en su propia transacción, y guarda
nombre + sha256 en `schema_migrations`. En la siguiente corrida salta los ya aplicados. Se detiene sin ejecutar nada si:

- un archivo ya aplicado **cambió** (nunca se edita una migración aplicada: el arreglo va en la siguiente);
- aparece un archivo **numerado antes** del último aplicado.

### Sin Node

```bash
for f in migrations/[0-9][0-9][0-9][0-9]_*.sql; do psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$f"; done
```

Este camino no registra `schema_migrations`, pero los archivos son idempotentes: correrlo N veces deja lo mismo.

## Cómo se prueba la idempotencia (CI)

El job **Migraciones ×2** de `.github/workflows/ci.yml` levanta `postgres:16` y:

1. migra con `npm run db:migrate`;
2. vuelca el esquema con `pg_dump --schema-only`;
3. reejecuta cada `.sql` con `psql` (sin el control de `schema_migrations`);
4. migra otra vez y exige `0 aplicadas`;
5. vuelca el esquema de nuevo y exige que sea **idéntico** al del paso 2;
6. siembra los datos demo dos veces y exige los mismos conteos;
7. genera `docs/db-export.json` y falla si no cumple los mínimos del entregable 9;
8. corre `tests/integration` (tablas, FK, índices, CHECK del DNI, PK idempotente, RLS por rol, auditoría y eventos).

## Reglas al escribir una migración

- `CREATE TABLE/INDEX IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION/VIEW`, `DROP POLICY IF EXISTS` + `CREATE POLICY`,
  `DROP TRIGGER IF EXISTS` + `CREATE TRIGGER`, `ADD COLUMN IF NOT EXISTS`, `DO $$ … IF NOT EXISTS … $$`.
- Semillas con ids fijos e `INSERT … ON CONFLICT DO NOTHING`. Solo datos **ficticios**: nunca datos reales de menores.
- Los tests de integración usan `DATABASE_URL_TEST`, nunca la base de producción.
