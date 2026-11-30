# Plan del proyecto — Sunshine Garden v2 ("versión ingeniero")

Ingeniería de Software II · CEUTEC · Eduardo André Orellana Mejía · Plan elaborado el 27-nov-2026

---

## 0. Fuentes y nivel de certeza
Las marcas indican de dónde sale cada requisito.

| Marca | Fuente |
|---|---|
| **[P]** | Texto leído en la plataforma del curso (módulos 1–7, secciones "Tu Proyecto final" y prácticas) |
| **[C]** | Captura del capstone (lista original de 14 entregables, reemplazada por la de 18 del 28-nov) y grabación de la clase del 3-nov |
| **[E]** | Lo que Eduardo indicó de memoria (idempotencia, carpeta de migraciones, demos) |
| **[D]** | Documento "Paso 1 · Cliente real y feature" (19-nov-2026) |
| **[T]** | Lo que dijo el profesor en clase (transcripción de las 12 grabaciones, 21-oct a 27-nov) |
| **[S]** | Decisión de diseño propuesta en este plan (se puede cambiar con un ADR) |

**Pendiente de confirmar:** los módulos 8, 9 y 10 están bloqueados por el docente.
✅ **Resuelto el 28-nov:** la lista actual tiene 18 entregables y está en §2. **El 18-nov el profesor cambió el capstone** ("el proyecto ha sufrido un par de cambios para orientarles mejor") [T].
La lista vieja de 14 entregables era la del 3-nov; la de §2 ya es la actual de 18, leída en la plataforma el 28-nov.
Los entregables 12 a 18 siguen bloqueados hasta los módulos 8 y 9: al liberarse, revisar sus detalles en §2 (ver §11).

### 0.1 Lo que el profesor dijo en clase que cambia el proyecto [T]
- **Formato:** el proyecto es **individual** y vale ~25–30 puntos. El capstone está abierto todo el trimestre y cierra en
  la semana 9–10. La plataforma da un certificado al completarlo. Se **presenta y defiende en clase** (además, InnovaCode
  el **12-dic** para 4 proyectos elegidos por el grupo; si gana uno, se exime a su grupo). El examen será presencial
  en la semana 10.
- **Avance semanal verificable:** el profesor revisa los commits y pushes. **Hacer todo a última hora se penaliza**, y la
  plataforma lo detecta por el historial de Git. El repo se registra en el capstone con un token.
- **Orden:** seguir los entregables en el orden de la plataforma. Por ejemplo, SonarCloud/SonarQube antes de la PWA.
- **Defensa (lo que más pesa):** "un porcentaje altísimo de su defensa va a girar alrededor" de **DDD**: toda la lógica
  de negocio (cada if, switch o validación) extraída a una capa de **dominio** desacoplada, más Repository. También
  pregunta: "¿dónde aplicó la O?", "¿por qué inyección de dependencias?", "¿por qué 100 % de cobertura en Sonar no cubre
  todos los escenarios?" (mutation testing). Las decisiones se defienden con "depende" seguido del análisis y el
  trade-off. Se puede usar IA y skills, pero hay que entender y defender cada decisión.
- **Migraciones (dictado literal en clase, 27-nov):**
  - una carpeta **Migrations/migraciones** con scripts numerados (1, 2, 3…) que crean todo lo que el sistema necesita;
  - **idempotentes**: ejecutarlas N veces no da error, y si se borra la base la reconstruyen igual;
  - **nunca se modifica una migración vieja**: si el script 2 estaba mal, se corrige con el siguiente número (el 157);
  - "con yo clonar su proyecto… podría correr su proyecto aunque no tenga la base de datos. Y sin errores";
  - **seeds idempotentes con data demo, el usuario administrador, roles y configuración por defecto**; nada de restaurar
    backups.
- **Event-driven (27-nov, "necesito que le apliquemos"):** identificar en cada transacción qué es crítico y qué no. Lo
  crítico se guarda y responde. Lo secundario (notificar, sincronizar, generar documentos) se publica como **evento** en
  una cola o tabla, y un **consumidor** lo procesa aparte (patrón productor-consumidor / Observer). La notificación nunca
  bloquea la transacción.
- **Prueba de estrés en la defensa:** el profesor pedirá la URL y la someterá a herramientas de estrés. El sistema debe:
  - no caerse;
  - devolver **códigos HTTP estándar**;
  - distinguir el tráfico válido de bots o ataques de denegación de servicio, y bloquearlo en vez de escalar;
  - usar websockets o suscripciones si hay tiempo real, nunca polling.
- **Escalabilidad:** el orden es caché → vertical → horizontal → réplicas de lectura. Separar la lectura (reportes) de la
  escritura transaccional. Los índices aceleran la lectura y frenan la escritura: es un trade-off que hay que justificar.
- **Dominio propio pagado** (lo pidió desde la semana 1). El involucramiento con el cliente (ir al jardín, Elisa) "tiene
  muchísimo más peso que escribir un par de prompts".

---

## 1. Producto en una frase
PWA instalable con dominio propio que reemplaza 7 libros del jardín por **un solo registro**: cada dato se escribe una vez
y los reportes oficiales se derivan de él, así que no pueden contradecirse. [D]

**Feature insignia:** Parte Mensual automático. Al registrar un ingreso, egreso o traslado, el parte se recalcula
(`final = inicial + ingresos − egresos − traslados`, por niñas y por varones) y sale en el formato del libro. [D]

**Usuarias y roles:** Elisa → `admin` (todo). Asistente → `editora` (registra y consulta; no borra ni gestiona usuarios). [D]

---

## 2. Los 18 entregables del capstone (leídos en la plataforma el 28-nov) [P]

"Proyecto final · Tu producto, versión ingeniero": 18 entregables, calificado en **sustentación**. Del 2 al 11 se
**verifican automáticamente** contra el repo y el sitio en vivo; cada sección se aprueba con **≥70**. El envío final se
abre con el Módulo 9.

**Código de verificación: `LEARN-CAP-A932044F`.** Va en el **README**, en el **sitio** (meta tag o `/verificacion.txt`)
y en la **presentación**. Es público por diseño: prueba que el repo es tuyo.

| # | Entregable | Lo que la plataforma verifica | Cómo lo cumplimos | Fase |
|---|---|---|---|---|
| 1 | Cliente real y feature construida ✅ (ya cargado) | Narrativa; el profesor puede contactar al cliente | Texto del Paso 1. ⚠️ Revisar el apellido de la clienta (ver §11) | — |
| 2 | Repositorio del producto | Repo público; **≥25 commits en ≥5 días distintos**; README sustancial; **sin secretos** (.env, llaves, tokens); código de verificación en el README. Conviene pegar la URL desde el día 1 | Crear el repo y pegar la URL **hoy**; commits diarios; `.env` en `.gitignore`; README completo | F0 |
| 3 | Refactor con Clean Code | Ruta del archivo; **SHA del commit** que lo modifica; nombre de la función renombrada o extraída tal como quedó; smell + técnica + cómo verificaste que no rompiste nada | Refactor real y documentado en el dominio (por ejemplo, extraer `calcularFinalPorSexo` de `generarParteMensual`) en su propio commit `refactor(...)`, con tests verdes antes y después | F2 |
| 4 | Flujo Git profesional | **≥3 PRs mergeados** desde ramas de trabajo; **≥60 % de commits recientes con formato convencional** (API de GitHub); enlace al mejor PR; explicar el flujo y qué revisas antes de mergear | Trunk-based: `feature/*`, PR con QUÉ / POR QUÉ / cómo probar, merge. Un PR por fase como mínimo | F0 → F7 |
| 5 | SOLID aplicado | UN principio (SRP/OCP/LSP/ISP/**DIP**); ruta; nombre de la clase o función tal como está; antes / qué cambió / qué permite | **DIP**: `generarParteMensual({ movimientosRepo, alumnosRepo })` recibe repos inyectados, así que se testea con `...Memoria` y corre con `...Supabase` | F2 |
| 6 | Tests unitarios | Ruta del archivo de tests principal; **nombre EXACTO** de un caso (`it()`/`test()`); cantidad de casos del archivo; qué NO testeaste y por qué; tu mejor caso borde | `tests/unit/parteMensual.test.js` con nombres descriptivos en español | F2 |
| 7 | Arquitectura: C4 + 2 ADRs | Documento con un bloque ```mermaid (`C4Context`, `flowchart` o `graph`); **ADR-1 con secciones "Contexto", "Decisión" y "Consecuencias"** y título exacto; ADR-2; qué sacrificaste | `docs/arquitectura.md`; `docs/adr/ADR-001-…md` y `ADR-002-…md` con esos encabezados exactos | F0 (borrador) → F6 |
| 8 | **Producto publicado** (el de mayor peso) | 4 URLs (raíz, login, portal privado, healthcheck JSON 2xx); ~20 checks de PWA (manifest completo, SW, íconos); `@media`; SEO + Open Graph; headers de seguridad; 404; `robots.txt`; login real; portal privado **sin fuga**; código de verificación publicado. Vale un subdominio gratis; Supabase sirve; el healthcheck puede ser serverless. **El dominio definitivo se elige antes del entregable de la demo** (las URLs de la demo van en ese dominio) | Vercel + dominio propio (o `*.vercel.app`); `/api/health`; `/verificacion.txt` + `<meta>` | F4 |
| 9 | Modelo de datos (JSON) | `docs/db-export.json` con el **formato exacto** (`generado_at`, `motor`, `tablas[]` con `nombre`, `filas`, `columnas` con `pk`/`nulo`, `indices`, `relaciones`, `politicas_rls`); ≥5 tablas con PK, ≥2 FK, ≥1 índice, **≥3 tablas con datos reales**, RLS en ≥2, ≤45 días; las cifras declaradas coinciden con el archivo | `scripts/db-export.mjs` genera ese formato. Solo exporta **esquema y conteos**, nunca contenido personal. Se corre contra producción | F1 → re-export en F7 |
| 10 | PWA y offline | Ruta del SW; **nombre exacto** de `caches.open()`; `start_url` del manifest en vivo; estrategia principal (cache-first / network-first / stale-while-revalidate / precache); la frontera offline | `public/sw.js`, `CACHE = 'sunshine-garden-v1'`, `start_url: "/"`, estrategia principal **network-first** (datos) con precache de estáticos | F4 |
| 11 | Seguridad y control de acceso | Header + valor exacto + archivo de configuración (lo envía en vivo y está en el repo); ruta privada sin sesión **sin contenido** | `Strict-Transport-Security` en `vercel.json`; guard antes de pedir datos + RLS | F4 |
| 12 | Calidad: cobertura + SonarCloud | 🔒 Se abre con el M8 | Vitest con lcov + SonarCloud listo desde F2 | F6 |
| 13 | Pipeline de CI | 🔒 M8 | GitHub Actions (tests + migraciones ×2) | F0 → F6 |
| 14 | Presentación (HTML autocontenido) | 🔒 M9 | `docs/presentacion/index.html` con el código de verificación | F7 |
| 15 | Acceso demo y recorrido guiado | 🔒 M9. URLs en el mismo dominio del entregable 8 | Usuario demo + datos ficticios (seeds) | F7 |
| 16 | Bitácora de IA (commits verificados) | 🔒 M9 | `docs/bitacora-ia.md` con los hashes de commit | F0 → F7 |
| 17 | Evidencias (capturas) | 🔒 M9 | `docs/evidencias/` | F7 |
| 18 | Reflexión final | 🔒 M9 | `docs/reflexion.md` | F7 |

**Consecuencias inmediatas para el plan**
- El repo remoto en GitHub se crea **ya**: el entregable 2 cuenta días distintos con commits, y eso no se recupera al
  final. Hoy es 28-nov; para tener ≥5 días distintos hay que hacer commits casi a diario.
- Los PRs (entregable 4) exigen trabajar con ramas y PRs reales en GitHub desde la F0, no solo commits locales.
- Los entregables 3, 5 y 6 piden **rutas, nombres y SHAs exactos**. Cada fase anota en su checkpoint esos datos para
  copiarlos a la plataforma.

Requisitos transversales indicados por el profesor en clase [T] y por Eduardo [E]: todo idempotente, carpeta de
migraciones ejecutable desde cero, seeds con admin y demo, eventos productor-consumidor y resistencia a estrés (§0.1).

---

## 3. Arquitectura

### 3.1 Decisión (ADR-001, borrador) [S]
Monolito modular con capas limpias, Vite (multi-página) + JS sin framework, funciones `/api` en Vercel y Supabase.
- **Por qué:** 2 usuarias, 22 alumnos, un solo desarrollador. El atributo que más pesa es la **mantenibilidad**, porque
  hay más libros por digitalizar. Le siguen la **seguridad**, por los datos de menores, y la **disponibilidad en un celular
  con señal inestable**. No hay problema de escala ni de organización de equipos que justifique distribuir el sistema.
- **Opciones evaluadas:** (a) monolito modular + Supabase; (b) microservicios; (c) backend propio en Node + PostgreSQL
  en un VPS.
- **Lo que se acepta perder:** dependencia del proveedor Supabase. Se mitiga con el patrón Repository y con migraciones
  SQL estándar que corren en cualquier PostgreSQL.

**ADR-002 (aceptado el 29-nov):** Supabase en la nube como base de datos y Auth, sin Docker local. Ver `docs/adr/ADR-002-supabase-sin-docker.md`.

**ADR-003 (borrador):** frontera offline e idempotencia. Detalle en §6.

### 3.2 C4 nivel 1 — Contexto (sin tecnologías)
```mermaid
flowchart TB
  elisa["👩‍🏫 Directora y docente<br/>registra y genera reportes"]
  asistente["🧑‍🏫 Asistente<br/>registra y consulta"]
  sg["🌻 Sunshine Garden<br/>registro único del jardín"]
  distrital["🏛️ Dirección Distrital #23<br/>recibe reportes firmados y sellados"]
  sace["🗂️ Plataforma oficial de matrícula<br/>sistema externo"]
  elisa --> sg
  asistente --> sg
  sg -->|"Parte Mensual e informes impresos"| distrital
  elisa -.->|"consulta de referencia, sin integración"| sace
```

### 3.3 C4 nivel 2 — Contenedores
```mermaid
flowchart TB
  user["👩‍🏫 Usuarias"]
  subgraph sg["Sunshine Garden"]
    pwa["📱 PWA<br/>Vite + JS, Service Worker"]
    api["⚙️ API /api/*<br/>Vercel Functions, Node 22"]
    db[("🗄️ PostgreSQL<br/>Supabase + RLS")]
    auth["🔐 Auth<br/>Supabase Auth"]
    files["🖼️ Fotos<br/>Supabase Storage, bucket privado"]
  end
  user --> pwa
  pwa -->|"HTTPS + JWT"| api
  pwa -->|"supabase-js, sujeto a RLS"| db
  pwa --> auth
  api --> db
  pwa --> files
```

### 3.4 Capas y estructura de carpetas
```
sunshine-garden/
├── CLAUDE.md                      ← reglas para Claude Code
├── README.md                      ← qué es, cómo correr, demo, código de verificación
├── .env.example                   ← VITE_SUPABASE_URL=, VITE_SUPABASE_ANON_KEY=, DATABASE_URL= (sin valores)
├── package.json  vite.config.js  vercel.json  sonar-project.properties
├── .github/workflows/ci.yml
├── migrations/                    ← SQL idempotente, se ejecuta en cualquier PostgreSQL
│   ├── 0000_compat_auth.sql       ← crea auth.uid() solo si no existe (Postgres puro / CI)
│   ├── 0001_extensiones.sql
│   ├── 0002_tablas.sql
│   ├── 0003_indices.sql
│   ├── 0004_rls_politicas.sql
│   ├── 0005_auditoria.sql
│   ├── 0006_eventos.sql           ← tabla outbox de eventos (productor-consumidor)
│   ├── seeds/0001_roles_config.sql ← roles y configuración por defecto
│   ├── seeds/0002_admin_demo.sql  ← usuario administrador demo (solo entorno demo)
│   ├── seeds/0003_datos_demo.sql  ← datos FICTICIOS (ON CONFLICT DO NOTHING)
│   └── README.md                  ← cómo ejecutar en el CI, Supabase u otro servidor
├── scripts/
│   ├── migrate.mjs                ← aplica en orden, registra en schema_migrations, transacción por archivo
│   └── db-export.mjs              ← genera docs/db-export.json
├── api/                           ← BORDE (adaptadores HTTP)
│   ├── health.js                  ← {"ok":true}
│   └── parte-mensual.js
├── src/
│   ├── domain/                    ← reglas puras, sin imports externos
│   │   ├── dni.js  fechas.js  alumno.js  movimiento.js
│   │   ├── parteMensual.js        ← cálculo por sexo + verificación contra matrícula
│   │   ├── bien.js  asistenciaDocente.js  acta.js  gobiernoEscolar.js
│   ├── application/               ← casos de uso; reciben repos inyectados (D de SOLID)
│   │   ├── registrarMovimiento.js  generarParteMensual.js  buscarEncargadoPorAlumno.js
│   │   ├── cambiarEstadoBien.js  registrarAsistencia.js  asignarCargoGobierno.js
│   ├── infrastructure/
│   │   ├── supabaseClient.js
│   │   ├── repos/ alumnosSupabase.js  alumnosMemoria.js  movimientosSupabase.js  movimientosMemoria.js …
│   │   └── offline/ colaPendientes.js   ← IndexedDB + reintento idempotente
│   └── ui/
│       ├── pages/ login.js  inicio.js  alumnos.js  parte.js  inventario.js …
│       ├── components/  styles/
├── public/  manifest.json  sw.js  offline.html  404.html  robots.txt  icons/192.png  icons/512.png
├── tests/
│   ├── unit/                      ← dominio + casos de uso con repos de memoria
│   ├── integration/               ← repos contra PostgreSQL real (CI / Supabase demo)
│   └── e2e/                       ← Playwright: login, registrar egreso, ver parte
└── docs/
    ├── PLAN-PROYECTO.md  arquitectura.md  cliente.md  bitacora-ia.md  reflexion.md
    ├── adr/ ADR-001-arquitectura.md  ADR-002-supabase-sin-docker.md  ADR-003-offline-idempotencia.md
    ├── db-export.json
    ├── checkpoints/ CP-00.md …     ← puntos de control cortos para retomar sin releer todo
    ├── evidencias/
    └── presentacion/index.html    ← HTML autocontenido
```

---

## 4. Modelo de datos [S]

| Tabla | Propósito | Claves y restricciones |
|---|---|---|
| `perfiles` | usuario ↔ rol | PK `id` = `auth.users.id`; `rol` CHECK (`admin`,`editora`) |
| `alumnos` | ficha del alumno | PK uuid; `dni` UNIQUE + CHECK de formato; `sexo` CHECK (`F`,`M`); `activo` |
| `encargados` | padre, madre o tutor | PK uuid; `telefono`, `dni`, `profesion`, `direccion` |
| `alumno_encargado` | relación N:M | PK (`alumno_id`,`encargado_id`); FK ×2; `parentesco` |
| `movimientos` | ingresos, egresos, traslados | PK uuid **generado en el cliente (idempotencia)**; FK `alumno_id`; `tipo` CHECK; `fecha`; `motivo` |
| `partes_mensuales` | foto del parte cerrado | UNIQUE (`anio`,`mes`); conteos por sexo; `cerrado` |
| `bienes` | 1 fila por **unidad** | `codigo` UNIQUE (sin rangos); `estado` CHECK (`bueno`,`regular`,`malo`,`baja`) |
| `bien_historial` | cambios de estado, reparación, baja | FK `bien_id`; estado anterior y nuevo; motivo |
| `asistencia_docente` | entrada y salida diaria | UNIQUE (`perfil_id`,`fecha`) |
| `actas` | visita, acompañamiento, transición | `tipo` CHECK; contenido; uuid del cliente |
| `cargos_gobierno` | 9 cargos por año | UNIQUE (`anio`,`cargo`); FK `alumno_id` (no se reescribe el nombre) |
| `auditoria` | quién cambió qué y cuándo | trigger en todas las tablas; `antes`/`despues` jsonb |
| `eventos` | outbox del patrón productor-consumidor (§6.1) | PK uuid; `estado` CHECK (`pendiente`,`procesado`,`fallido`); `intentos`; índice (`estado`,`creado_en`) |

- **Índices:** `alumnos (lower(nombre_completo))`, más `pg_trgm` para buscar por nombre en menos de 15 s;
  `movimientos (fecha)`; `bien_historial (bien_id)`.
- **RLS:** activado en las 13 tablas. `admin` hace todo; `editora` lee, inserta y actualiza, pero no borra.
  Nadie lee sin sesión. `auditoria` solo la lee `admin` y nadie la edita.
- **Validación de DNI [D]:** 13 dígitos (`DDMM-AAAA-NNNNN`, guiones opcionales); los 2 primeros dígitos son el
  departamento, 01–18 (rechaza `00`). Se valida en el dominio (con tests) **y** con un CHECK en la base.
- **Parte Mensual:** el cálculo vive en `src/domain/parteMensual.js` (puro y testeado). La verificación
  "0 diferencias" compara el final calculado con los alumnos activos por sexo; si no cuadra, el parte no se cierra.

---

## 5. Migraciones idempotentes y portables [T][E][P][S]

**Reglas del profesor [T]:** scripts numerados en orden. Re-ejecutables sin error. Si se borra la base, la reconstruyen.
**Nunca se edita un script ya aplicado**: los errores se corrigen con una migración nueva. Clonar el repo y correr las
migraciones debe levantar el sistema completo, sin errores y con datos.

**Seeds [T]:** `migrations/seeds/` con roles, configuración por defecto, **usuario administrador demo** y datos demo
ficticios. Todo idempotente (`ON CONFLICT DO NOTHING` con ids fijos). Las credenciales demo se documentan en el README
y solo existen en el entorno demo, nunca en producción.

**Reglas técnicas**
1. Cada archivo se puede ejecutar N veces con el mismo resultado: `CREATE TABLE IF NOT EXISTS`,
   `CREATE INDEX IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION/VIEW`, `DROP POLICY IF EXISTS` + `CREATE POLICY`,
   `DROP TRIGGER IF EXISTS` + `CREATE TRIGGER`, `ALTER TABLE … ADD COLUMN IF NOT EXISTS`, y `DO $$ … IF NOT EXISTS … $$`
   para constraints y tipos.
2. Las semillas usan ids fijos y `INSERT … ON CONFLICT (id) DO NOTHING`.
3. `scripts/migrate.mjs` aplica los archivos en orden, cada uno dentro de una transacción, y registra nombre + checksum en
   `schema_migrations`. Si un archivo ya aplicado cambió, se detiene con error en vez de aplicarlo encima. Así se cumple
   automáticamente la regla del profesor de "no se edita, se crea la siguiente".
4. **Portabilidad:** `0000_compat_auth.sql` crea el esquema `auth` y la función `auth.uid()` solo si no existen. Así las
   políticas RLS se crean igual en un PostgreSQL puro (el del CI) que en Supabase, sin pisar las funciones de Supabase.
5. Solo hace falta `DATABASE_URL`: `npm run db:migrate` en Windows, Linux, Mac o en el CI. También hay un camino sin Node:
   `psql "$DATABASE_URL" -f` por archivo, documentado en `migrations/README.md`.
6. **Prueba automática de idempotencia en el CI:** levantar PostgreSQL → migrar → migrar otra vez → comparar
   `pg_dump --schema-only` de ambas corridas → deben ser idénticos.

**Ejemplo**
```sql
CREATE TABLE IF NOT EXISTS movimientos (
  id          uuid PRIMARY KEY,                -- generado en el cliente: reintento = mismo id
  alumno_id   uuid NOT NULL REFERENCES alumnos(id),
  tipo        text NOT NULL CHECK (tipo IN ('ingreso','egreso','traslado')),
  fecha       date NOT NULL,
  motivo      text,
  creado_por  uuid REFERENCES perfiles(id),
  creado_en   timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE movimientos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS movimientos_lectura ON movimientos;
CREATE POLICY movimientos_lectura ON movimientos FOR SELECT
  USING (EXISTS (SELECT 1 FROM perfiles p WHERE p.id = auth.uid()));
```

---

## 6. PWA, offline e idempotencia (ADR-003) [P][S]

- **Caché:** `CACHE = 'sunshine-garden-v1'` (nombre exacto; la plataforma lo pregunta). Estáticos cache-first con
  `offline.html` de respaldo; `/api/*` network-first con lo último guardado como respaldo.
- **Frontera offline:**
  - **Sí sin señal:** consultar fichas y el teléfono del encargado ya cargados; redactar actas y registrar asistencia
    o movimientos en una **cola pendiente**, marcada en pantalla como "sin sincronizar".
  - **No sin señal:** cerrar o imprimir un Parte Mensual oficial, borrar datos, gestionar usuarios. Un documento oficial
    solo sale con datos confirmados por el servidor.
- **Idempotencia:** cada registro de la cola lleva su uuid desde el momento en que se crea. Al volver la conexión se
  reenvía; si el servidor ya lo tenía, la PK lo rechaza y el cliente lo da por confirmado. Así nunca hay dobles egresos
  en el parte. Esto aplica el patrón del M7: diseñar cada consumidor como si fuera a recibir todo dos veces.
- **Datos sensibles en caché:** no se guardan fotos ni DNI en la caché del SW. IndexedDB se limpia al cerrar sesión.

### 6.1 Eventos: productor-consumidor (pedido en clase el 27-nov) [T][S]
- **Productor:** cada caso de uso crítico guarda su dato **y**, en la misma transacción, inserta una fila en la tabla
  `eventos` (patrón outbox). Ejemplos: `MovimientoRegistrado {id, alumno_id, tipo, fecha}`,
  `EstadoBienCambiado`, `ActaCreada`. Responde de inmediato; no sabe quién escucha.
- **Lo crítico (síncrono):** validar → guardar el movimiento → responder. **A la cola:**
  - recalcular y dejar listo el borrador del Parte Mensual;
  - registrar la auditoría extendida;
  - avisar a la directora (correo o WhatsApp en el futuro);
  - generar el PDF.
- **Consumidor:** una Supabase Edge Function o un cron de Vercel lee los eventos `pendiente`, los procesa y los marca
  `procesado`. Es idempotente por `evento.id` (tabla de procesados o UNIQUE). Tras N intentos pasa el evento a
  `fallido`, que hace de DLQ y se revisa a mano en un panel admin. Si el consumidor falla, el registro original no se
  pierde ni se bloquea.
- Tabla nueva `eventos (id uuid PK, tipo, payload jsonb, estado, intentos, creado_en, procesado_en)` con índice
  `(estado, creado_en)`. El modelo de datos pasa a **13 tablas**.

### 6.2 Escalabilidad y prueba de estrés [T][S]
- **Caché:** catálogos que casi no cambian (cargos del Gobierno Escolar, tipos de acta, artículos de inventario) se
  cachean en el SW y en memoria. El parte cerrado se sirve desde `partes_mensuales` (lectura), sin recalcular.
- **Separar la lectura de la escritura:** los reportes leen vistas o tablas resumen, no recalculan sobre las tablas
  transaccionales.
- **Índices justificados:** solo donde se busca (nombre, fecha). El sistema escribe poco y lee mucho; esto se deja escrito
  en el ADR.
- **Defensa ante estrés o bots:**
  - rate limiting en `/api/*` (por IP y por usuario) que responde **429**;
  - Vercel Firewall o reglas de bots;
  - los endpoints públicos se limitan a `/api/health`;
  - el resto exige JWT (401/403).
- **Códigos HTTP estándar:** 200, 201 (creado), 400 (validación), 401, 403, 404, 409 (duplicado o idempotencia),
  429 y 500.
- **Evidencia:** script de carga (k6 o autocannon) en `tests/carga/`, más un reporte con los resultados en
  `docs/evidencias/`.

---

## 7. Seguridad [P][D]
- Cabeceras en `vercel.json`: `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `X-Frame-Options: DENY`,
  una `Content-Security-Policy` básica y `Referrer-Policy`.
- Guard de sesión **antes** de pedir datos en cada página privada. `/api/*` verifica el JWT y responde 401/403.
- RLS por rol en la base (no solo en la UI). Bucket de fotos privado con URLs firmadas de corta duración.
- Datos mínimos (solo lo que usa algún reporte). Auditoría por trigger. Respaldo: exportación programada.
- Consentimiento por escrito de Elisa. Los datos reales solo existen en el proyecto Supabase de producción.

---

## 8. Calidad, tests y CI [P M4][S]
- **Pirámide:** muchos unit tests (dominio y casos de uso con repos de memoria), algunos de integración (repos contra
  PostgreSQL en el CI o en Supabase demo) y pocos E2E (login → registrar egreso → parte cuadra).
- **Casos borde obligatorios del dominio:** DNI con departamento 00 o 19, menos de 13 dígitos o letras; fecha de
  nacimiento futura o inválida; parte con 0 movimientos; egreso de un alumno ya inactivo; doble envío del mismo uuid;
  bien con código repetido; asistencia duplicada el mismo día.
- **CI (`.github/workflows/ci.yml`) en cada PR:** instalar → lint → unit + cobertura → PostgreSQL como servicio →
  migraciones ×2 + diff de esquema → tests de integración → SonarCloud → E2E (Playwright) contra el preview.
- **Protección de main:** PR obligatorio + CI verde.
- **Cobertura [T]:** el profesor pide apuntar al 100 %, pero acepta el equilibrio. Meta: **dominio ~100 %**, global
  ≥80 %. Hay que saber explicar por qué el 100 % no garantiza calidad (mutation testing; opcional: Stryker sobre el
  dominio como evidencia). Cada caso de uso tiene su camino feliz testeado y explícito.

---

## 9. Fases de trabajo (cada fase cierra con un checkpoint `docs/checkpoints/CP-XX.md`)

| Fase | Objetivo | Definición de terminado | Entregables |
|---|---|---|---|
| **F0 · Fundación** | Repo profesional desde cero | Repo **público en GitHub** `sunshine-garden` con la URL pegada en el entregable 2 y el código `LEARN-CAP-A932044F` en el README; estructura de §3.4; `CLAUDE.md`; README; `.env.example`; `.gitignore`; main protegida; CI mínimo verde; ADR-001 y C4 en borrador; `docs/cliente.md`; bitácora de IA iniciada; el prototipo v1 se conserva en la rama o etiqueta `v1-prototipo` | 2, 4, 7 (borrador), 13, 16 |
| **F1 · Base de datos** | Esquema real, seguro e idempotente | Migraciones 0000–0006 (incluye la tabla `eventos`) + seeds con roles, admin demo y datos demo; migrar ×2 sin cambios (test en CI); "clonar → migrar → funciona" probado desde cero; RLS en las 13 tablas; `db-export.json` cumple los mínimos | 9 |
| **F2 · Dominio con TDD (DDD)** | Reglas del negocio blindadas: el eje de la defensa | Toda la lógica de negocio en `src/domain` (`dni`, `fechas`, `parteMensual`, `movimiento`, `bien`, …) con historia red→green; casos de uso con repos inyectados; repos de memoria; cobertura del dominio ~100 % | 3, 5, 6 |
| **F3 · Feature insignia end-to-end** | Parte Mensual real | Login con roles; alumnos y encargados (búsqueda por nombre, teléfono en ≤3 toques); registrar ingreso, egreso y traslado; parte por sexo con verificación "0 diferencias"; vista imprimible con el formato del libro | 1 (la feature que se demuestra) |
| **F4 · Publicado, PWA y seguro** | URL viva con dominio propio | Vercel + dominio; `/api/health`; 404, `robots.txt`, Open Graph, favicon; manifest + SW + `offline.html`; cola offline idempotente; cabeceras; ruta privada sin fuga; rate limiting (429) y códigos HTTP estándar; consumidor de `eventos` funcionando; prueba de carga con reporte | 8, 10, 11 |
| **F5 · Resto de libros** | Inventario, asistencia docente, actas, Gobierno Escolar, Promoción | Cada módulo con su caso de uso + tests; el inventario con 1 fila por unidad e historial | — (criterios de éxito) |
| **F6 · Calidad y arquitectura** | Evidencia de ingeniería | SonarCloud sin bugs ni vulnerabilidades; E2E; C4 N1 y N2 finales; ADR-001, ADR-002 y ADR-003 finales | 7, 12, 13 |
| **F7 · Entrega y sustentación** | Paquete completo | Entorno demo con datos ficticios y recorrido guiado; presentación HTML autocontenida; evidencias en 3 tamaños; bitácora de IA con hashes; reflexión; re-export del modelo (<45 días); prueba con Elisa de los criterios de éxito | 14–18, re-export del 9 |

**Orden de prioridad si falta tiempo:** F0 → F1 → F2 → F3 → F4 → F6 → F7. F5 se recorta a inventario + asistencia.
Si la lista actualizada del capstone ordena distinto (por ejemplo, SonarCloud antes de la PWA), **manda el orden de la
plataforma** [T].

### 9.1 Calendario realista (hoy: sáb 28-nov; el curso va por la semana 7) [T]
El proyecto cierra en la semana 9–10, InnovaCode es el **12-dic** y el examen presencial cae en la semana 10.
Quedan unas 3 semanas.

| Semana | Fases | Hito |
|---|---|---|
| 28-nov → 4-dic | F0 + F1 + inicio de F2 | Repo vivo con commits diarios; migraciones y seeds; primeros entregables subidos |
| 5-dic → 11-dic | F2 + F3 + F4 | Feature insignia publicada en el dominio propio; PWA; seguridad; eventos |
| 12-dic → fin | F6 + F7 (+ F5 recortada) | Sonar, E2E, estrés; presentación; ensayo de la defensa; validación con Elisa |

**Regla de cadencia [T]:** commits y push **todos los días**, en pasos pequeños, y subir cada entregable a la plataforma
en cuanto esté listo. El profesor penaliza lo que se hace a última hora y lo detecta en el historial de Git.

---

## 10. Criterios de éxito (medibles, de [D])
Parte Mensual con 0 diferencias · parte en menos de 2 min · teléfono del encargado en menos de 15 s · 100 % de bienes con
código propio · 100 % de DNI inválidos rechazados (tests) · Elisa genera sola el parte de diciembre de 2026.

---

## 11. Riesgos y pendientes
| Pendiente | Acción |
|---|---|
| Módulos 8 (DevOps/CI/Cloud), 9 (IA) y 10 (capstone) bloqueados | Cuando se liberen, leerlos y ajustar §2, §8 y la F7 |
| Entregables 12–18 bloqueados (M8, M9) | Leerlos cuando se liberen y ajustar §2 |
| Apellido de la clienta: el entregable 1 en la plataforma dice "Elisa Nohemy **Peña**" y el documento Paso 1 dice "**Mejía**" | Confirmar el nombre correcto; el profesor puede contactarla |
| Nombre de la asistente y fecha de sustentación | Confirmar con Elisa y el profesor |
| Datos reales de menores | Solo en producción; demo y repo con datos ficticios |
| Dependencia de Supabase | Repository + SQL estándar portable (ADR-001) |
| El repo de prácticas `isw2-practicas` es distinto de este repo | Mantener separados |
| Prueba de estrés del profesor en la defensa | Rate limiting, caché y prueba de carga propia antes (§6.2) |

---

## 12. Preguntas probables de la defensa (preparar respuesta propia, sin IA) [T]
1. ¿Dónde está tu lógica de dominio y por qué no depende de Supabase ni de la UI? (DDD + capas)
2. ¿Dónde aplicaste la **O** de SOLID? ¿Y la **D**: por qué inyectas los repositorios?
3. ¿Por qué el 100 % de cobertura de Sonar no garantiza que todo esté probado? (mutation testing)
4. ¿Qué significa que tus migraciones sean idempotentes? Si el script 2 estaba mal y vas en el 7, ¿qué haces?
5. Si clono tu repo sin base de datos, ¿cómo levanto el sistema con datos y el usuario admin? (seeds)
6. ¿Qué es crítico en "registrar egreso" y qué mandas a la cola? ¿Qué pasa si el consumidor falla? (eventos, DLQ,
   idempotencia)
7. Si un registro offline se envía dos veces, ¿por qué no se duplica en el parte?
8. Te someto a estrés: ¿qué códigos HTTP devuelves? ¿Cómo distingues un bot de Elisa?
9. ¿Por qué monolito modular y no microservicios? ¿Qué atributo de calidad priorizaste y qué sacrificaste? (ADR)
10. ¿Por qué ese índice? ¿Qué pierdes al crearlo? (trade-off lectura/escritura)
11. ¿Qué funciona sin internet y qué no, y por qué ahí está la frontera?
12. ¿Qué te propuso la IA que rechazaste o corregiste? (bitácora)
