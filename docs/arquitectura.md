# Arquitectura — Sunshine Garden (borrador F0)

> Estado: **borrador**. Se completa en la fase F6. La decisión de fondo está en
> [ADR-001](adr/ADR-001-arquitectura.md) y [ADR-002](adr/ADR-002-supabase-sin-docker.md). Modelo C4: nivel 1 (contexto) y nivel 2 (contenedores).

## C4 nivel 1 — Contexto

Quién usa el sistema y con qué sistemas externos se relaciona. Sin tecnologías.

```mermaid
flowchart TB
  elisa["👩‍🏫 Directora y docente<br/>[Persona]<br/>registra y genera reportes"]
  asistente["🧑‍🏫 Asistente<br/>[Persona]<br/>registra y consulta"]
  sg["🌻 Sunshine Garden<br/>[Sistema]<br/>registro único del jardín"]
  distrital["🏛️ Dirección Distrital #23<br/>[Organización externa]<br/>recibe reportes firmados y sellados"]
  sace["🗂️ Plataforma oficial de matrícula<br/>[Sistema externo]"]

  elisa -->|"registra alumnos, movimientos y bienes"| sg
  asistente -->|"registra y consulta"| sg
  sg -->|"Parte Mensual e informes impresos"| distrital
  elisa -.->|"consulta de referencia, sin integración"| sace
```

**Notas**
- La matrícula oficial sigue en la plataforma de la Secretaría de Educación; Sunshine Garden no se integra con ella.
- El papel firmado y sellado sigue siendo el documento oficial: el sistema lo genera, no lo sustituye.

## C4 nivel 2 — Contenedores

```mermaid
flowchart TB
  user["👩‍🏫 Usuarias<br/>[Persona]<br/>celular Android o PC"]
  dev["🧑‍💻 Desarrollador<br/>[Persona]<br/>abre PRs en GitHub"]

  subgraph sg["Sunshine Garden"]
    pwa["📱 PWA<br/>[Vite + JavaScript, Service Worker]<br/>páginas, dominio y casos de uso en el navegador"]
    api["⚙️ API /api/*<br/>[Vercel Functions, Node 22]<br/>adaptadores HTTP: health, Parte Mensual"]
    db[("🗄️ Base de datos<br/>[PostgreSQL administrado, Supabase Cloud + RLS]<br/>registro único, eventos, auditoría")]
    auth["🔐 Autenticación<br/>[Supabase Auth]<br/>sesión y roles admin / editora"]
    files["🖼️ Fotos<br/>[Supabase Storage, bucket privado]<br/>URLs firmadas de corta duración"]
  end

  user -->|"HTTPS"| pwa
  pwa -->|"HTTPS + JWT"| api
  pwa -->|"supabase-js, sujeto a RLS"| db
  pwa -->|"inicia sesión"| auth
  api -->|"SQL"| db
  pwa -->|"sube y lee fotos"| files

  subgraph ci["GitHub Actions (CI)"]
    tests["🧪 Tests<br/>[Vitest, Node 22]"]
    pgci[("🐘 PostgreSQL efímero<br/>[services: postgres]<br/>base limpia por ejecución")]
  end

  dev -->|"push y PR"| ci
  tests -->|"migraciones ×2 con DATABASE_URL"| pgci
  dev -.->|"npm run db:migrate contra el proyecto demo"| db
```

**Notas**
- No hay Docker en local (ADR-002): la base de datos y la autenticación son Supabase en la nube, con dos proyectos
  separados: producción (datos reales) y demo (datos ficticios).
- Las migraciones se prueban en el PostgreSQL efímero del CI, aplicándolas dos veces. La migración
  `0000_compat_auth.sql` crea `auth.uid()` allí, para que las políticas RLS sean las mismas que en Supabase.
- La seguridad no depende de la UI: RLS por rol en todas las tablas y `/api/*` verifica el JWT (401/403).
- La cola offline (IndexedDB) vive dentro de la PWA y reenvía con un UUID generado en el cliente, así que los
  reintentos no duplican registros ([ADR-003](adr/ADR-003-offline-idempotencia.md); la cola sigue pendiente).

## Capas dentro de la PWA y la API

```mermaid
flowchart LR
  ui["src/ui y api/<br/>borde"] --> app["src/application<br/>casos de uso"]
  app --> domain["src/domain<br/>reglas puras"]
  infra["src/infrastructure<br/>repos Supabase y Memoria"] -->|"implementa los puertos de"| app
```

Las dependencias apuntan hacia adentro: el dominio no importa Supabase, `fetch`, DOM ni HTTP.

## Pendiente para la versión final (F6)
- Confirmar los contenedores contra lo que quede publicado en F4 (dominio, consumidor de `eventos`).
- Explicar qué se sacrificó y por qué (entregable 7).
