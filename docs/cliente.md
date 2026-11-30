# Cliente real — Sunshine Garden

> Resumen público del documento "Paso 1 · Cliente real y feature" (19-nov-2026). No contiene datos de menores ni de
> sus encargados: esos datos solo existen en el entorno de producción (regla 6 de `CLAUDE.md`).

## La clienta

| Dato | Valor |
|---|---|
| Nombre | Prof. Elisa Nohemy **[apellido pendiente de confirmar: Mejía o Peña]** |
| Cargo | Directora y única docente del jardín |
| Centro educativo | Centro de Educación Prebásica (CEPB) Dr. Miguel Paz Barahona |
| Ubicación | Barrio Paz Barahona, San Pedro Sula, Cortés, Honduras |
| Dependencia | Dirección Distrital #23 de la Secretaría de Educación (sector público, área urbana) |
| Grupo atendido | 22 niños y niñas de tercer grado de prebásica, jornada matutina |
| Dispositivo principal | Celular Android |

> ⚠️ **Pendiente:** el documento Paso 1 dice "Mejía" y el entregable 1 cargado en la plataforma dice "Peña". Eduardo
> confirma el apellido correcto y se unifica aquí, en `CLAUDE.md` y en la plataforma.

**Relación con el autor.** La clienta es familiar de Eduardo. Se declara desde el inicio: permite validar cada versión
en persona, pero es un riesgo de sesgo; por eso los criterios de éxito son medibles y no dependen de su opinión.

## El problema

Toda la administración del jardín vive en libros rayados escritos a mano, cada página firmada y sellada:

| Libro | Qué registra | Frecuencia |
|---|---|---|
| Matrícula | Alumno y encargado | Anual, con altas y bajas |
| Parte Mensual | Matrícula inicial y final, ingresos, egresos y traslados, por niñas y varones | Mensual |
| Inventario de Bienes Nacionales | Artículos con cantidad, código y estado | Por confirmar |
| Control de asistencia docente | Entrada, salida, rúbrica y observación | Diario |
| Libro de actas | Visitas, acompañamiento docente, transición a primer grado | Por evento |
| Gobierno Escolar | Cargos con el alumno y su número de registro | Anual |
| Cuadro de Promoción | Foto y nombre de cada graduando | Anual |

Problemas observados en la visita del 13-nov-2026:
1. **Las cifras no cuadran:** la matrícula y un acta dicen 22 alumnos; el Parte Mensual de noviembre dice 21.
2. **Los datos cambian al copiarse:** números de registro distintos entre libros, uno con un departamento inválido.
3. **El inventario no permite seguir cada bien:** códigos anotados como rango y bienes dañados sin historial.
4. **Actualizar significa reescribir** la página y volver a firmarla y sellarla.
5. **Encontrar un dato urgente es lento:** el teléfono del encargado solo está en la matrícula.
6. **No hay respaldo:** cada libro es un único ejemplar físico.

## La solución y la feature insignia

Sunshine Garden es una PWA mobile-first que reemplaza los libros por **un solo registro**: cada dato se escribe una vez
y los reportes oficiales se generan a partir de él.

**Feature insignia: Parte Mensual automático.** Al registrar un ingreso, egreso o traslado, el parte se recalcula:
`final = inicial + ingresos − egresos − traslados`, separado por niñas y varones, con 0 diferencias contra la matrícula
y en el formato del libro, listo para imprimir.

**Límites.** El papel firmado y sellado sigue siendo el documento oficial: la plataforma lo genera, no lo sustituye.
Tampoco reemplaza la plataforma oficial de matrícula de la Secretaría de Educación.

## Usuarias y roles

| Usuaria | Rol | Puede |
|---|---|---|
| Directora y docente | `admin` | Todo: registrar, corregir, generar reportes, gestionar usuarias |
| Asistente (por confirmar) | `editora` | Registrar y consultar; no borra ni gestiona usuarias |

Requisitos de uso: letra ≥18 px y botones grandes, todo en español, tarea común en ≤3 toques, sin scroll horizontal en
360 / 768 / 1280 px, consulta sin señal y guardado hasta que vuelva la conexión.

## Criterios de éxito

| Criterio | Meta | Cómo se mide |
|---|---|---|
| Parte Mensual cuadra con la matrícula | 0 diferencias | Comparación automática en cada parte |
| Tiempo para elaborar el Parte Mensual | < 2 min | Cronómetro con la clienta |
| Encontrar el teléfono del encargado | < 15 s | Prueba en su celular |
| Bienes con código propio | 100 %, sin rangos | Conteo en el inventario |
| DNI inválidos rechazados | 100 % | Tests unitarios del validador |
| Uso autónomo | Parte de diciembre de 2026 sin ayuda | Observación directa |

## Datos, seguridad y consentimiento

El sistema guarda datos de menores (nombres, DNI, fechas de nacimiento, fotos) y de sus encargados. Por eso: acceso solo
con sesión y permisos por rol verificados en la base (RLS), HTTPS, respaldo automático, auditoría de cambios y el entorno
demo separado con datos ficticios. La clienta firmará una autorización para usar la plataforma con datos reales, ser
contactada por el profesor y usar las fotos de la visita como evidencia.
