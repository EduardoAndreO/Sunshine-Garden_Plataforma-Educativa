# ADR-001: Monolito modular con capas limpias sobre Vite, Vercel y Supabase

- **Estado:** Propuesto (borrador de la fase F0). Node 22 LTS confirmado por Eduardo el 2026-11-28.
- **Fecha:** 2026-11-28
- **Autor:** Eduardo André Orellana Mejía

## Contexto

El jardín CEPB Dr. Miguel Paz Barahona lleva siete libros administrativos a mano y los datos se contradicen entre
ellos (la matrícula dice 22 alumnos y el Parte Mensual de noviembre dice 21). Hay que reemplazarlos por un registro
único del que se deriven los reportes.

Restricciones y fuerzas:
- **Escala pequeña:** 2 usuarias (directora y asistente), 22 alumnos, un solo desarrollador.
- **Mantenibilidad** es el atributo que más pesa: quedan más libros por digitalizar después de la feature insignia.
- **Seguridad:** se guardan datos de menores (nombres, DNI, fechas de nacimiento, fotos).
- **Disponibilidad en un celular Android con señal inestable:** la PWA tiene que consultar sin conexión y guardar lo
  nuevo hasta que vuelva la señal.
- **Defensa del curso:** toda regla de negocio debe vivir en una capa de dominio desacoplada (DDD) y los datos deben
  pasar por repositorios (patrón Repository).
- Presupuesto cero y aproximadamente tres semanas de desarrollo.

Opciones evaluadas:
1. **Monolito modular** con capas limpias + Vite + funciones `/api` en Vercel + Supabase.
2. **Microservicios** (un servicio por libro).
3. **Backend propio** en Node + PostgreSQL en un VPS.

## Decisión

Se elige la **opción 1: monolito modular con arquitectura en capas (cebolla)**.

- **Frontend:** Vite multi-página con JavaScript y ES modules, sin framework.
- **Borde HTTP:** funciones serverless de Vercel en `/api/*` (Node.js 22 LTS), solo como adaptadores.
- **Datos, autenticación y archivos:** Supabase (PostgreSQL + Auth + RLS + Storage).
- **Capas:** `src/domain` (reglas puras) ← `src/application` (casos de uso con repositorios inyectados) ←
  `src/infrastructure` (implementa los puertos) y `src/ui` / `api/` (borde). Las dependencias apuntan hacia adentro.
- **Repository en el idioma del negocio**, con una versión Supabase y otra en memoria con el mismo contrato.
- **Migraciones SQL estándar e idempotentes** que corren en cualquier PostgreSQL, no solo en Supabase.

Se descartan los microservicios porque no hay problema de escala ni equipos separados que los justifiquen: sumarían
red, despliegues y fallas parciales sin beneficio (principio 5, KISS/YAGNI). Se descarta el VPS porque obliga a operar
servidor, parches, respaldos y HTTPS, tiempo que no existe en un proyecto de un solo desarrollador.

## Consecuencias

**Positivas**
- El dominio se prueba con TDD sin base de datos, usando los repos en memoria.
- Un solo despliegue y un solo repositorio: fácil de entender, de demostrar y de mantener.
- RLS y Auth de Supabase dan seguridad en el servidor sin escribir un backend completo.
- Cambiar de proveedor de base de datos solo toca `src/infrastructure` y la cadena de conexión.

**Negativas (lo que se sacrifica)**
- **Dependencia del proveedor Supabase** (Auth, Storage, RLS con `auth.uid()`). Se mitiga con el patrón Repository,
  con SQL estándar y con una migración de compatibilidad que crea `auth.uid()` en PostgreSQL puro.
- El monolito escala como una sola unidad. Es aceptable para 2 usuarias; si creciera, el orden sería caché →
  vertical → horizontal → réplicas de lectura.
- Parte de la lógica corre en el navegador, así que las reglas críticas se repiten como restricciones en la base
  (RLS, `UNIQUE`, `CHECK`).

**Pendientes**
- ADR-002: Supabase en la nube como base de datos y autenticación, sin Docker local ([ver](ADR-002-supabase-sin-docker.md)).
- ADR-003: frontera offline e idempotencia.
