-- Semilla 0003 · Datos demo 100 % FICTICIOS. SOLO entorno demo: npm run db:seed:demo (regla 6 de CLAUDE.md).
-- Ningún dato sale de los libros reales del jardín:
--   · todos los apellidos llevan "Demo" para que nadie los confunda con personas reales;
--   · los DNI usan el municipio 99, que no existe en ningún departamento de Honduras, así que no pueden
--     coincidir con un DNI real aunque pasen el CHECK de formato (departamento 01–18 + 11 dígitos);
--   · los teléfonos usan el prefijo 0000, que no se asigna.
-- Cuadra con el Parte Mensual: octubre cerró con 7 niñas y 5 varones; en noviembre entra un varón (3-nov)
-- y egresa una niña (20-nov), así que el final de noviembre es 6 y 6 = los alumnos activos.
-- Idempotente: ids fijos + ON CONFLICT DO NOTHING.

INSERT INTO alumnos (id, dni, nombre_completo, sexo, fecha_nacimiento, grado, activo) VALUES
  ('d0000000-0000-4000-8000-000000000001', '0599202000001', 'Ana Lucía Demo Reyes',      'F', '2020-03-14', 'Tercer grado de prebásica', true),
  ('d0000000-0000-4000-8000-000000000002', '0599202000002', 'Camila Demo Torres',        'F', '2020-05-02', 'Tercer grado de prebásica', true),
  ('d0000000-0000-4000-8000-000000000003', '0599202000003', 'Daniela Demo Fuentes',      'F', '2020-07-21', 'Tercer grado de prebásica', true),
  ('d0000000-0000-4000-8000-000000000004', '0599202000004', 'Fernanda Demo Castillo',    'F', '2020-01-09', 'Tercer grado de prebásica', true),
  ('d0000000-0000-4000-8000-000000000005', '0599202000005', 'Isabella Demo Mejía',       'F', '2020-10-30', 'Tercer grado de prebásica', true),
  ('d0000000-0000-4000-8000-000000000006', '0599202000006', 'Sofía Demo Hernández',      'F', '2020-08-17', 'Tercer grado de prebásica', true),
  ('d0000000-0000-4000-8000-000000000007', '0599202000007', 'Valentina Demo López',      'F', '2020-04-05', 'Tercer grado de prebásica', false),
  ('d0000000-0000-4000-8000-000000000008', '0599202000008', 'Carlos Andrés Demo Pineda', 'M', '2020-02-11', 'Tercer grado de prebásica', true),
  ('d0000000-0000-4000-8000-000000000009', '0599202000009', 'Diego Demo Martínez',       'M', '2020-06-23', 'Tercer grado de prebásica', true),
  ('d0000000-0000-4000-8000-000000000010', '0599202000010', 'Gabriel Demo Rodríguez',    'M', '2020-09-03', 'Tercer grado de prebásica', true),
  ('d0000000-0000-4000-8000-000000000011', '0599202000011', 'Mateo Demo Flores',         'M', '2020-12-01', 'Tercer grado de prebásica', true),
  ('d0000000-0000-4000-8000-000000000012', '0599202000012', 'Santiago Demo Aguilar',     'M', '2020-11-19', 'Tercer grado de prebásica', true),
  ('d0000000-0000-4000-8000-000000000013', '0599202000013', 'Lucas Demo Romero',         'M', '2020-05-27', 'Tercer grado de prebásica', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO encargados (id, nombre_completo, dni, telefono, profesion, direccion) VALUES
  ('e0000000-0000-4000-8000-000000000001', 'María Elena Demo Reyes',  '0599199000001', '0000-0001', 'Comerciante',   'Colonia Demo, calle 1'),
  ('e0000000-0000-4000-8000-000000000002', 'José Luis Demo Torres',   '0599198800002', '0000-0002', 'Mecánico',      'Colonia Demo, calle 2'),
  ('e0000000-0000-4000-8000-000000000003', 'Karla Demo Fuentes',      '0599199300003', '0000-0003', 'Ama de casa',   'Colonia Demo, calle 3'),
  ('e0000000-0000-4000-8000-000000000004', 'Roberto Demo Pineda',     '0599198500004', '0000-0004', 'Docente',       'Colonia Demo, calle 4'),
  ('e0000000-0000-4000-8000-000000000005', 'Gloria Demo Martínez',    '0599199100005', '0000-0005', 'Enfermera',     'Colonia Demo, calle 5'),
  ('e0000000-0000-4000-8000-000000000006', 'Ana Demo Romero',         '0599199500006', '0000-0006', 'Costurera',     'Colonia Demo, calle 6')
ON CONFLICT (id) DO NOTHING;

-- Incluye hermanos (un encargado con dos alumnos) para mostrar la relación N:M.
INSERT INTO alumno_encargado (alumno_id, encargado_id, parentesco) VALUES
  ('d0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000001', 'madre'),
  ('d0000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-000000000002', 'padre'),
  ('d0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000003', 'madre'),
  ('d0000000-0000-4000-8000-000000000008', 'e0000000-0000-4000-8000-000000000004', 'padre'),
  ('d0000000-0000-4000-8000-000000000004', 'e0000000-0000-4000-8000-000000000004', 'tutor'),
  ('d0000000-0000-4000-8000-000000000009', 'e0000000-0000-4000-8000-000000000005', 'madre'),
  ('d0000000-0000-4000-8000-000000000013', 'e0000000-0000-4000-8000-000000000006', 'madre')
ON CONFLICT (alumno_id, encargado_id) DO NOTHING;

INSERT INTO movimientos (id, alumno_id, tipo, fecha, motivo) VALUES
  ('f0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000013', 'ingreso', '2026-11-03', 'Matrícula tardía (dato ficticio)'),
  ('f0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000007', 'egreso',  '2026-11-20', 'Cambio de domicilio (dato ficticio)')
ON CONFLICT (id) DO NOTHING;

INSERT INTO partes_mensuales (id, anio, mes, inicial_f, inicial_m, final_f, final_m, cerrado, cerrado_en) VALUES
  ('b0000000-0000-4000-8000-000000000010', 2026, 10, 7, 5, 7, 5, true, '2026-10-31 17:00:00-06')
ON CONFLICT (id) DO NOTHING;

INSERT INTO bienes (id, codigo, descripcion, estado) VALUES
  ('c0000000-0000-4000-8000-000000000001', 'DEMO-SIL-001', 'Silla plástica infantil', 'bueno'),
  ('c0000000-0000-4000-8000-000000000002', 'DEMO-SIL-002', 'Silla plástica infantil', 'bueno'),
  ('c0000000-0000-4000-8000-000000000003', 'DEMO-SIL-003', 'Silla plástica infantil', 'malo'),
  ('c0000000-0000-4000-8000-000000000004', 'DEMO-MES-001', 'Mesa de trabajo hexagonal', 'regular'),
  ('c0000000-0000-4000-8000-000000000005', 'DEMO-PIZ-001', 'Pizarra de fórmica', 'bueno'),
  ('c0000000-0000-4000-8000-000000000006', 'DEMO-VEN-001', 'Ventilador de pedestal', 'baja')
ON CONFLICT (id) DO NOTHING;

INSERT INTO bien_historial (id, bien_id, estado_anterior, estado_nuevo, motivo) VALUES
  ('c1000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000003', 'bueno',   'malo', 'Pata quebrada (dato ficticio)'),
  ('c1000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000006', 'regular', 'baja', 'Motor quemado (dato ficticio)')
ON CONFLICT (id) DO NOTHING;

INSERT INTO actas (id, tipo, fecha, contenido) VALUES
  ('ac000000-0000-4000-8000-000000000001', 'visita', '2026-11-12',
   'Acta ficticia de demostración: visita de la supervisión distrital; se revisaron los libros de matrícula.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO cargos_gobierno (id, anio, cargo, alumno_id) VALUES
  ('9a000000-0000-4000-8000-000000000001', 2026, 'Presidente',     'd0000000-0000-4000-8000-000000000001'),
  ('9a000000-0000-4000-8000-000000000002', 2026, 'Vicepresidente', 'd0000000-0000-4000-8000-000000000008'),
  ('9a000000-0000-4000-8000-000000000003', 2026, 'Secretario',     'd0000000-0000-4000-8000-000000000002')
ON CONFLICT (id) DO NOTHING;

-- La asistencia necesita a la usuaria demo (FK a perfiles). Si 0002 no la creó (Supabase sin DEMO_PASSWORD),
-- el SELECT no devuelve filas y no se inserta nada, en vez de fallar.
INSERT INTO asistencia_docente (id, perfil_id, fecha, hora_entrada, hora_salida)
SELECT v.id, p.id, v.fecha, v.entrada, v.salida
FROM (VALUES
  ('5a000000-0000-4000-8000-000000000001'::uuid, '2026-11-30'::date, '07:00'::time, '12:00'::time),
  ('5a000000-0000-4000-8000-000000000002'::uuid, '2026-12-01'::date, '07:05'::time, '12:00'::time)
) AS v (id, fecha, entrada, salida)
JOIN perfiles p ON p.id = 'a0000000-0000-4000-8000-000000000001'
ON CONFLICT (id) DO NOTHING;
