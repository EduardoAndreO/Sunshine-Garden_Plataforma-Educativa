# ADR-003: Frontera offline y operaciones idempotentes

- **Estado:** aceptado (la caché del service worker ya está publicada; la cola offline queda pendiente)
- **Fecha:** 2026-12-07
- **Autor:** Eduardo André Orellana Mejía
- **Relacionado:** [ADR-001](ADR-001-arquitectura.md), [ADR-002](ADR-002-supabase-sin-docker.md); §6 de `docs/PLAN-PROYECTO.md`

## Contexto

La directora usa la plataforma desde su celular Android, dentro del jardín, donde la señal se corta. Al mismo tiempo,
el Parte Mensual es un documento oficial que debe cuadrar con la matrícula con 0 diferencias. De ahí salen dos
problemas:

- **Sin señal la app no puede quedarse en blanco.** Tiene que mostrar lo ya visitado y una página offline clara.
- **Un reintento no puede duplicar nada.** Si la red falla después de que el servidor guardó un egreso y el celular lo
  reenvía, el parte quedaría con un egreso de más.

Restricciones:
- Los datos de menores (fotos, DNI, fichas) no deben quedar guardados en la caché del teléfono (regla 6).
- Mantenerlo simple (principio 5): son 2 usuarias y 22 alumnos.

Opciones evaluadas:
1. **Service worker network-first + ids generados en el cliente** (uuid en cada registro, PK que rechaza el
   duplicado) y, más adelante, una cola offline en IndexedDB que reenvía con el mismo id.
2. **Cache-first para todo**, incluidos los datos: la app es más rápida sin señal, pero muestra datos viejos y guarda
   datos de menores en el teléfono.
3. **Sin offline:** si no hay red, la app no funciona.
4. **Ids generados por la base** (`DEFAULT gen_random_uuid()`) con deduplicación por contenido (alumno + tipo + fecha):
   falla con dos movimientos legítimos iguales y no distingue un reintento de un registro nuevo.

## Decisión

Se elige la **opción 1**.

- **Service worker** (`public/sw.js`), caché `sunshine-garden-v1`:
  - Estrategia principal **network-first**: los datos del jardín cambian y se ven frescos; la caché solo responde
    cuando no hay red.
  - Precache al instalar de `/`, `/login`, `/offline`, el CSS, el manifest y los íconos.
  - **Cache-first** solo para `/assets/`, porque esos archivos llevan hash en el nombre.
  - **`/admin` y `/api/*` nunca se guardan** en la caché: sin red, una navegación privada cae en `/offline`.
  - Al cambiar el nombre de la caché (v1 → v2) se borran las cachés viejas.
- **Frontera offline:**
  - *Hoy, sin señal:* se ven las páginas públicas ya visitadas y la página offline. No se escribe nada.
  - *Con la cola (pendiente):* registrar asistencia, movimientos y actas en una cola marcada "sin sincronizar".
  - *Nunca sin señal:* cerrar o imprimir un Parte Mensual oficial, borrar datos o gestionar usuarios. Un documento
    oficial solo sale con datos confirmados por el servidor.
- **Idempotencia (regla 5):**
  - El cliente genera el `id` uuid de cada registro en el momento en que se crea; el dominio lo exige
    (`crearMovimiento` en `src/domain/movimiento.js`).
  - La tabla `movimientos` tiene `id uuid PRIMARY KEY` sin valor por defecto (`migrations/0002_tablas.sql`).
  - El productor `registrar_movimiento()` (`migrations/0006_eventos.sql`) inserta con `ON CONFLICT (id) DO NOTHING`
    y devuelve `false` si el movimiento ya existía. El evento se inserta en la misma transacción, así que un reintento
    tampoco duplica el evento.
  - Los repositorios repiten el contrato: `registrarMovimiento()` devuelve `{ creado: false }` en el segundo envío,
    tanto en `...Memoria` como en `...Supabase`.

## Consecuencias

**Positivas**
- Un reintento o un doble toque nunca crea un segundo egreso: el parte sigue cuadrando.
- El mismo id sirve para la red, la cola offline y los consumidores de eventos, sin una tabla aparte de claves.
- Los datos de menores no quedan en la caché del service worker.
- La regla se prueba sin red con los repos en memoria y en el CI contra PostgreSQL.

**Negativas (lo que se sacrifica)**
- **Sin escrituras offline todavía:** hasta que exista la cola, registrar algo exige señal.
- **Datos menos disponibles sin red:** como el portal privado no se cachea, sin señal la directora no ve las fichas.
  Se eligió privacidad por encima de disponibilidad.
- **El cliente es responsable del id:** si alguna pantalla olvida generarlo, el dominio rechaza el registro (es un
  error visible, no un duplicado silencioso).
- **Hay que cambiar el nombre de la caché en cada versión** que cambie archivos sin hash; si no, el teléfono puede
  servir una versión vieja.

**Pendientes**
- Cola offline en IndexedDB (`src/infrastructure/offline/`) que reenvía con el mismo id y se borra al cerrar sesión.
- Responder 409 o 200 (no 500) en `/api/*` cuando llega un id repetido.
