# CLAUDE.md — Sunshine Garden (contexto obligatorio para cualquier sesión de Claude Code)

> Lee este archivo completo antes de tocar código. El plan detallado está en `docs/PLAN-PROYECTO.md`.
> El estado actual está en el último archivo de `docs/checkpoints/` — léelo en vez de releer todo el historial.

## Qué es
Plataforma web PWA (mobile-first) que reemplaza los libros administrativos del **CEPB Dr. Miguel Paz Barahona**
(San Pedro Sula). Clienta real: Prof. Elisa Nohemy Peña (directora y docente, 55 años, Android).
Proyecto final de **Ingeniería de Software II (CEUTEC)** — "Capstone · Tu producto, versión ingeniero" (18 entregables,
se califica en sustentación). Autor: Eduardo André Orellana Mejía.

**Feature insignia:** Parte Mensual automático. `final = inicial + ingresos − egresos − traslados`, separado por niñas y varones,
con 0 diferencias contra la matrícula y en el formato del libro, listo para imprimir.

**Capstone:** 18 entregables (ver §2 del plan). Del 2 al 11 se verifican automáticamente contra el repo y el sitio.
**Código de verificación `LEARN-CAP-A932044F`** (público): debe estar en el README, en el sitio (`/verificacion.txt` +
`<meta name="verificacion">`) y en la presentación. Repo: ≥25 commits en ≥5 días distintos, ≥3 PRs mergeados y ≥60 % de
commits convencionales. ADRs con las secciones exactas "Contexto", "Decisión" y "Consecuencias".

## Stack (decidido — ver ADR-001)
- Frontend: Vite (multi-página) + JavaScript ES modules, sin framework. CSS propio mobile-first.
- Backend: funciones serverless de Vercel en `/api/*` (Node 22 LTS) — solo adaptadores del borde.
- Datos/Auth/Storage: Supabase (PostgreSQL + Auth + RLS + Storage para fotos).
- Tests: Vitest (unit + cobertura lcov), Playwright (E2E). CI: GitHub Actions. Calidad: SonarCloud.
- Migraciones (ADR-002): se prueban en el PostgreSQL efímero del CI y en el proyecto Supabase demo.
- Docker básico (ADR-004, modifica en parte ADR-002): `Dockerfile` (nginx) y `docker-compose.yml`
  (PostgreSQL 16 → migrar ×2 → semillas demo → sitio) solo para reproducir el sistema; producción sigue en Vercel + Supabase.
- Offline e idempotencia (ADR-003): SW network-first `sunshine-garden-v1`, `/admin` y `/api/*` sin caché, uuid del cliente.

## Reglas no negociables
1. **Arquitectura en capas (cebolla).** `src/domain` no importa NADA de Supabase, fetch, DOM ni HTTP.
   `src/application` (casos de uso) depende solo del dominio y de puertos. `src/infrastructure` implementa los puertos.
   `src/ui` y `api/` son el borde. Las dependencias apuntan siempre hacia adentro.
2. **Repository en idioma del negocio:** `alumnosActivos()`, `porNombre(texto)`, `registrarMovimiento(mov)`.
   Prohibido exponer `select/rpc` genéricos o devolver `{data, error}` de Supabase al dominio.
   Cada repo tiene versión `...Supabase.js` y `...Memoria.js` con el MISMO contrato; los mismos tests pasan con ambos.
3. **Monolito modular** (ADR-001). Nada de microservicios. Patrones solo cuando el dolor lo pida (KISS/YAGNI).
4. **Migraciones idempotentes** en `migrations/`: ejecutarlas 2 veces deja el mismo resultado que 1.
   `CREATE ... IF NOT EXISTS`, `CREATE OR REPLACE`, `DROP POLICY IF EXISTS` + `CREATE POLICY`, bloques `DO $$` con chequeo,
   semillas con `ON CONFLICT DO NOTHING`. Se registran en `schema_migrations`. Deben correr en cualquier PostgreSQL
   (el PostgreSQL efímero del CI, Supabase u otro) con `npm run db:migrate` usando solo `DATABASE_URL`. El CI las aplica DOS veces.
5. **Operaciones idempotentes en la app:** todo registro creado desde el cliente lleva un UUID generado en el cliente
   (`id` o `idempotency_key` con UNIQUE). Reintentos y la cola offline nunca duplican movimientos ni actas.
6. **Datos de menores:** los datos reales JAMÁS entran al repo, a los seeds, a capturas públicas ni al entorno demo.
   El entorno demo usa un proyecto Supabase separado con datos ficticios. `.env` nunca se sube; `.env.example` sin valores.
7. **Seguridad en el servidor:** RLS activado en todas las tablas; permisos por rol (`admin`, `editora`) en políticas,
   no solo en la UI. Una ruta privada sin sesión redirige o responde 401/403 SIN haber pedido los datos.
8. **Git trunk-based:** ramas cortas `feature/...`, `fix/...`; un objetivo, un PR, merge ≤2 días; main protegida.
   **Conventional Commits** en imperativo (`feat(parte): calcular final por sexo`). PR ≤400 líneas con QUÉ / POR QUÉ / cómo probar.
9. **TDD en el dominio:** test primero (commit `test(x): red — ...` antes del `feat`). AAA, un concepto por test,
   nombres `qué_cuándo_resultado`, casos borde (0, negativos, nulos, fechas inválidas). Nunca ajustar un test al bug.
   Mockear solo fronteras (BD, red, correo). Cada bug corregido trae su test.
10. **Clean Code:** nombres del dominio en español (`calcularParteMensual`, `esDniValido`), constantes con nombre,
    funciones de una responsabilidad con 0-3 parámetros, early returns, comentarios solo del POR QUÉ, nada de código muerto.
11. **La IA propone, el ingeniero dispone (principio 12):** los tests los define Eduardo; nunca pedir código y tests
    en el mismo prompt. Cada uso relevante de IA se anota en `docs/bitacora-ia.md` con el hash del commit.
12. **DDD (eje de la defensa):** toda regla de negocio (cada if de validación o cálculo) vive en `src/domain`. Los
    controladores, páginas y `/api` solo llaman casos de uso. Eduardo tiene que poder explicar cada regla y cada
    patrón aplicado.
13. **Migraciones: nunca editar una ya aplicada.** Los errores se corrigen con la siguiente migración numerada.
    Los seeds incluyen roles, configuración, admin demo y datos demo ficticios, todo idempotente. Clonar + `db:migrate`
    tiene que levantar el sistema sin errores.
14. **Eventos (productor-consumidor):** el caso de uso guarda + inserta en `eventos` en la misma transacción y responde.
    Lo no crítico (recalcular el borrador del parte, avisos, PDF) lo hace un consumidor idempotente con reintentos y
    estado `fallido` (DLQ).
15. **HTTP estándar y resistencia a estrés:** códigos 200/201/400/401/403/404/409/429/500 correctos; rate limiting en
    `/api/*`; caché de catálogos; nunca polling para tiempo real.
16. **Commits y push diarios**, en pasos pequeños: el profesor evalúa el historial y penaliza lo de última hora.
17. **Accesibilidad para la usuaria:** letra ≥18px, botones grandes, todo en español, tarea común ≤3 toques,
    sin scroll horizontal en 360 / 768 / 1280 px.

## Los 12 principios del curso (citar por número en commits, ADRs y PRs)
1 Código para humanos · 2 Una función, una responsabilidad · 3 Comentá el porqué · 4 DRY · 5 KISS/YAGNI ·
6 Sin red de seguridad no hay cambio · 7 Integrá seguido en pasos pequeños · 8 Todo cambio entra por revisión ·
9 Diseñá para el cambio · 10 Automatizá lo repetitivo · 11 Medí en producción · 12 La IA propone, el ingeniero dispone

## Comandos
```
npm install
npm run dev            # Vite local
npm test               # Vitest
npm run test:cov       # cobertura (lcov para SonarCloud)
npm run test:e2e       # Playwright
npm run db:migrate     # aplica migrations/ (idempotente) contra DATABASE_URL
npm run db:seed:demo   # datos ficticios para demo
npm run db:export      # genera docs/db-export.json
```

## Cómo trabajar en cada sesión
1. Lee el último `docs/checkpoints/CP-XX.md` y la fase actual en `docs/PLAN-PROYECTO.md`.
2. Trabaja en una rama corta; escribe primero el test.
3. Al terminar, crea el checkpoint siguiente (`CP-XX+1.md`, máximo 20 líneas: hecho / pendiente / decisiones / riesgos).
   Anota ahí los datos que pide la plataforma: rutas de archivos, SHAs de commits, nombres exactos de funciones y tests,
   URLs de PRs y el nombre del caché del SW.
4. Nunca hagas push ni merge sin que Eduardo lo pida.
