-- Semilla 0001 · Roles y configuración por defecto (§5 del plan). Va en TODOS los entornos, también producción:
-- no trae datos de personas, solo catálogos del centro. Idempotente: clave fija + ON CONFLICT DO NOTHING,
-- así una configuración que la directora ya cambió no se pisa al volver a sembrar.
-- Los roles en sí son el CHECK de perfiles.rol (0002) y las políticas de 0004; aquí solo se describen para la UI.

INSERT INTO configuracion (clave, valor, descripcion) VALUES
  ('roles',
   '{"admin": "Directora: registra, borra, cierra el parte y gestiona usuarias", "editora": "Asistente: registra y consulta; no borra ni gestiona usuarias"}',
   'Roles de la aplicación y qué puede hacer cada uno (la regla real está en las políticas RLS).'),
  ('centro',
   '{"nombre": "CEPB Dr. Miguel Paz Barahona", "ciudad": "San Pedro Sula", "jornada": "matutina"}',
   'Datos del centro que encabezan el Parte Mensual y las actas.'),
  ('grados',
   '["Tercer grado de prebásica"]',
   'Grados que atiende el centro.'),
  ('tipos_movimiento',
   '["ingreso", "egreso", "traslado"]',
   'Tipos de movimiento de matrícula (mismo CHECK que movimientos.tipo).'),
  ('tipos_acta',
   '{"visita": "Visita", "acompanamiento": "Acompañamiento docente", "transicion": "Transición a primer grado"}',
   'Tipos de acta del libro de actas (mismo CHECK que actas.tipo).'),
  ('cargos_gobierno',
   '["Presidente", "Vicepresidente", "Secretario", "Tesorero", "Fiscal", "Vocal 1", "Vocal 2", "Comité de aseo", "Comité de disciplina"]',
   'Los 9 cargos del Gobierno Escolar. Lista provisional: confirmar los nombres exactos con la directora.'),
  ('estados_bien',
   '["bueno", "regular", "malo", "baja"]',
   'Estados posibles de un bien del inventario (mismo CHECK que bienes.estado).')
ON CONFLICT (clave) DO NOTHING;
