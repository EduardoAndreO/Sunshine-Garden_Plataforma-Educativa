# ADR-002: Supabase en la nube como base de datos y autenticación, sin Docker local

- **Estado:** aceptado, **modificado en parte por [ADR-004](ADR-004-docker-basico.md)** (2026-12-06): el punto
  "sin Docker" ya no rige; hay una imagen Docker básica y un Docker Compose para reproducir el sistema. Supabase en la
  nube para datos y Auth sigue vigente.
- **Fecha:** 2026-11-29
- **Autor:** Eduardo André Orellana Mejía
- **Relacionado:** [ADR-001](ADR-001-arquitectura.md) (monolito modular con Supabase)

## Contexto

ADR-001 eligió Supabase para datos, autenticación y archivos, y el plan proponía además un PostgreSQL 16 en Docker
Compose para probar las migraciones en local. Al cerrar la F0 aparecieron estas restricciones:

- La máquina de desarrollo no tiene Docker y no vale la pena instalarlo y mantenerlo para un solo desarrollador con
  unas tres semanas de plazo (principio 5, KISS/YAGNI).
- Las migraciones tienen que ser idempotentes y correr en **cualquier** PostgreSQL usando solo `DATABASE_URL`, y el CI
  las aplica dos veces (reglas 4 y 13 de `CLAUDE.md`). Eso no exige Docker en la máquina local: exige *un* PostgreSQL
  limpio donde probarlas.
- La autenticación tiene que ser real (entregable 8: login real y portal privado sin fuga) y las políticas RLS tienen
  que poder leer quién es el usuario (`auth.uid()`).
- Se evaluó Firebase Auth como alternativa de autenticación.

Opciones evaluadas:
1. **Supabase en la nube** para la base de datos **y** para Auth; sin Docker local; el CI usa el servicio PostgreSQL de
   GitHub Actions como base limpia para probar las migraciones.
2. Supabase para la base de datos + **Firebase Auth** para la sesión.
3. Mantener **Docker Compose** con PostgreSQL 16 en local + Supabase en producción.

## Decisión

Se elige la **opción 1**.

- **Base de datos:** PostgreSQL administrado por Supabase en la nube. Habrá dos proyectos separados: producción (datos
  reales, nunca en el repo) y demo (solo datos ficticios), como exige la regla 6.
- **Autenticación:** Supabase Auth (correo y contraseña). Los roles `admin` y `editora` se guardan en la base y se
  aplican en las políticas RLS con `auth.uid()`, no solo en la UI.
- **Sin Docker:** se retiran `docker-compose.yml` y los scripts `db:up` / `db:down`.
- **Dónde se prueban las migraciones:** `npm run db:migrate` (F1) corre contra la `DATABASE_URL` que se le dé:
  - en el **CI**, contra un contenedor `postgres` efímero declarado como `services:` del workflow de GitHub Actions,
    aplicando las migraciones **dos veces** y verificando que el esquema no cambie;
  - en **desarrollo**, contra el proyecto Supabase demo;
  - en **producción**, contra el proyecto Supabase de producción.
- La migración `0000_compat_auth.sql` crea el esquema `auth` y una función `auth.uid()` **solo si no existen**, para que
  las políticas RLS se creen igual en el PostgreSQL limpio del CI que en Supabase, sin pisar las de Supabase.
- **Variables:** el navegador recibe `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (públicas por diseño; protege RLS).
  `DATABASE_URL` no lleva prefijo `VITE_` para que nunca llegue al bundle.

Se descarta Firebase Auth porque partiría la identidad en dos proveedores: RLS de Supabase no entiende los tokens de
Firebase sin configurar JWT de terceros, y cada política tendría que traducir un `uid` ajeno. Se descarta Docker local
porque el mismo control (base limpia, migrar ×2) lo da el CI sin costo de instalación ni mantenimiento.

## Consecuencias

**Positivas**
- Un solo proveedor para datos, sesión, RLS y fotos: menos piezas que configurar, explicar y defender.
- `auth.uid()` funciona nativo en las políticas RLS; la seguridad vive en el servidor (regla 7).
- La prueba "clonar → migrar → funciona" y la de idempotencia (migrar ×2) se ejecutan en cada PR, en una base limpia,
  sin depender de la máquina de nadie.
- Nada que instalar en local además de Node 22: `npm install` y una `.env`.

**Negativas (lo que se sacrifica)**
- **Más dependencia de Supabase** (se suma Auth a lo que ya dependía en ADR-001). Se mitiga con el patrón Repository,
  con SQL estándar y con la migración de compatibilidad de `auth.uid()`.
- **Sin base local:** desarrollar requiere conexión a internet y el proyecto demo. Probar una migración nueva antes del
  PR significa aplicarla al proyecto demo o esperar al CI.
- Las pruebas de integración de los repos (`tests/integration/`) corren en el CI o contra el proyecto demo, no en una
  base local desechable.
- El plan gratuito de Supabase pausa los proyectos inactivos; hay que tenerlo en cuenta antes de la demo y la defensa.

**Pendientes**
- ~~ADR-003: frontera offline e idempotencia~~: escrito en [ADR-003](ADR-003-offline-idempotencia.md).
- ~~Docker~~: se retomó como herramienta de reproducción en [ADR-004](ADR-004-docker-basico.md); producción no cambia.
