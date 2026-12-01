-- 0002 · Tablas del dominio (§4 del plan). Idempotente: CREATE TABLE IF NOT EXISTS.
-- Las restricciones van dentro del CREATE TABLE, así se crean una sola vez junto con la tabla.
-- Cambios futuros de columnas o restricciones van en una migración nueva (regla 13: nunca editar una aplicada).
-- RLS (0004), auditoría (0005) y la tabla de eventos (0006) se agregan en sus propias migraciones.

-- Usuario de la app ↔ rol. El id es el mismo de auth.users (Supabase Auth).
CREATE TABLE IF NOT EXISTS perfiles (
  id              uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  nombre_completo text NOT NULL CHECK (length(trim(nombre_completo)) > 0),
  rol             text NOT NULL CHECK (rol IN ('admin', 'editora')),
  activo          boolean NOT NULL DEFAULT true,
  creado_en       timestamptz NOT NULL DEFAULT now()
);

-- DNI hondureño guardado sin guiones: 13 dígitos, departamento 01–18 (mismo criterio que src/domain/dni.js).
CREATE TABLE IF NOT EXISTS alumnos (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dni              text UNIQUE CHECK (dni ~ '^(0[1-9]|1[0-8])[0-9]{11}$'),
  nombre_completo  text NOT NULL CHECK (length(trim(nombre_completo)) > 0),
  sexo             char(1) NOT NULL CHECK (sexo IN ('F', 'M')),
  fecha_nacimiento date,
  grado            text,
  activo           boolean NOT NULL DEFAULT true,
  creado_en        timestamptz NOT NULL DEFAULT now(),
  actualizado_en   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS encargados (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre_completo text NOT NULL CHECK (length(trim(nombre_completo)) > 0),
  dni             text UNIQUE CHECK (dni ~ '^(0[1-9]|1[0-8])[0-9]{11}$'),
  telefono        text,
  profesion       text,
  direccion       text,
  creado_en       timestamptz NOT NULL DEFAULT now()
);

-- Relación N:M: un alumno puede tener varios encargados y un encargado varios alumnos (hermanos).
CREATE TABLE IF NOT EXISTS alumno_encargado (
  alumno_id    uuid NOT NULL REFERENCES alumnos (id) ON DELETE CASCADE,
  encargado_id uuid NOT NULL REFERENCES encargados (id) ON DELETE CASCADE,
  parentesco   text NOT NULL CHECK (parentesco IN ('madre', 'padre', 'tutor', 'otro')),
  PRIMARY KEY (alumno_id, encargado_id)
);

-- El id lo genera el cliente: un reintento (o la cola offline) manda el mismo id y la PK evita el duplicado.
CREATE TABLE IF NOT EXISTS movimientos (
  id         uuid PRIMARY KEY,
  alumno_id  uuid NOT NULL REFERENCES alumnos (id),
  tipo       text NOT NULL CHECK (tipo IN ('ingreso', 'egreso', 'traslado')),
  fecha      date NOT NULL,
  motivo     text,
  creado_por uuid REFERENCES perfiles (id),
  creado_en  timestamptz NOT NULL DEFAULT now()
);

-- Foto del parte cerrado: se lee de aquí en vez de recalcular (§6.2, separar lectura de escritura).
CREATE TABLE IF NOT EXISTS partes_mensuales (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anio        integer NOT NULL CHECK (anio BETWEEN 2000 AND 2100),
  mes         integer NOT NULL CHECK (mes BETWEEN 1 AND 12),
  inicial_f   integer NOT NULL DEFAULT 0 CHECK (inicial_f >= 0),
  inicial_m   integer NOT NULL DEFAULT 0 CHECK (inicial_m >= 0),
  ingresos_f  integer NOT NULL DEFAULT 0 CHECK (ingresos_f >= 0),
  ingresos_m  integer NOT NULL DEFAULT 0 CHECK (ingresos_m >= 0),
  egresos_f   integer NOT NULL DEFAULT 0 CHECK (egresos_f >= 0),
  egresos_m   integer NOT NULL DEFAULT 0 CHECK (egresos_m >= 0),
  traslados_f integer NOT NULL DEFAULT 0 CHECK (traslados_f >= 0),
  traslados_m integer NOT NULL DEFAULT 0 CHECK (traslados_m >= 0),
  final_f     integer NOT NULL DEFAULT 0 CHECK (final_f >= 0),
  final_m     integer NOT NULL DEFAULT 0 CHECK (final_m >= 0),
  cerrado     boolean NOT NULL DEFAULT false,
  cerrado_en  timestamptz,
  creado_en   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (anio, mes)
);

-- Inventario: una fila por UNIDAD (sin rangos de códigos), para poder dar de baja una sola silla.
CREATE TABLE IF NOT EXISTS bienes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo      text NOT NULL UNIQUE CHECK (length(trim(codigo)) > 0),
  descripcion text NOT NULL,
  estado      text NOT NULL DEFAULT 'bueno' CHECK (estado IN ('bueno', 'regular', 'malo', 'baja')),
  creado_en   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bien_historial (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bien_id         uuid NOT NULL REFERENCES bienes (id) ON DELETE CASCADE,
  estado_anterior text NOT NULL CHECK (estado_anterior IN ('bueno', 'regular', 'malo', 'baja')),
  estado_nuevo    text NOT NULL CHECK (estado_nuevo IN ('bueno', 'regular', 'malo', 'baja')),
  motivo          text,
  registrado_por  uuid REFERENCES perfiles (id),
  creado_en       timestamptz NOT NULL DEFAULT now()
);

-- Una entrada por docente y día: el UNIQUE impide la asistencia duplicada.
CREATE TABLE IF NOT EXISTS asistencia_docente (
  id           uuid PRIMARY KEY,
  perfil_id    uuid NOT NULL REFERENCES perfiles (id),
  fecha        date NOT NULL,
  hora_entrada time NOT NULL,
  hora_salida  time,
  creado_en    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (perfil_id, fecha),
  CHECK (hora_salida IS NULL OR hora_salida > hora_entrada)
);

-- El id lo genera el cliente: las actas se pueden redactar sin señal y reenviar sin duplicarse.
CREATE TABLE IF NOT EXISTS actas (
  id         uuid PRIMARY KEY,
  tipo       text NOT NULL CHECK (tipo IN ('visita', 'acompanamiento', 'transicion')),
  fecha      date NOT NULL,
  contenido  text NOT NULL,
  creado_por uuid REFERENCES perfiles (id),
  creado_en  timestamptz NOT NULL DEFAULT now()
);

-- Gobierno Escolar: un alumno por cargo y año. Se guarda la FK, no se reescribe el nombre.
CREATE TABLE IF NOT EXISTS cargos_gobierno (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  anio      integer NOT NULL CHECK (anio BETWEEN 2000 AND 2100),
  cargo     text NOT NULL,
  alumno_id uuid NOT NULL REFERENCES alumnos (id),
  creado_en timestamptz NOT NULL DEFAULT now(),
  UNIQUE (anio, cargo)
);
