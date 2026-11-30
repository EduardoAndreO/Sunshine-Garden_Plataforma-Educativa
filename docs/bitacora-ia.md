# Bitácora de uso de IA

Principio 12 del curso: **la IA propone, el ingeniero dispone**. Cada uso relevante de IA se anota aquí con el commit
que lo contiene, qué se aceptó y qué se corrigió o rechazó. Los tests los define Eduardo; nunca se piden código y
tests en el mismo prompt.

| Fecha | Herramienta | Qué se pidió | Qué propuso la IA | Qué decidió Eduardo | Commits |
|---|---|---|---|---|---|
| 2026-11-28 | Claude Code (sesión F0) | Ejecutar la Fase F0: git, etiqueta `v1-prototipo`, estructura §3.4, configuración base, CI mínimo, borradores de C4 y ADR-001 | Historia en commits pequeños; retirar el v1 de `main` (queda en la etiqueta); Vite 8 + Vitest 5; `npm test` con `--passWithNoTests` porque Vitest falla si no hay tests; credenciales de Docker obligatorias desde `.env`; Node 22 en vez de 20 | _Pendiente: revisar y aceptar o corregir_ | `c199b9d`, `7064b61`, `dd7fc8e`, `113941c`, `7eac9a9`, `508f660`, `bdaf20b`, `f376438`, `dab3993`, `dd7fb02`, `96987a4`, `cfbdd47` |
| 2026-11-29 | Claude Code (sesión cierre F0) | Rama `feature/f0-cierre`: quitar Docker, ajustar `.env.example`, ADR-002, C4 N2, corregir 14 → 18 entregables, `docs/cliente.md`, CP-04 y PR #1 | Probar las migraciones ×2 en el `services: postgres` del CI en lugar de Docker local; renumerar la frontera offline como ADR-003; dejar `DATABASE_URL` sin prefijo `VITE_`; marcar el apellido de la clienta como pendiente en vez de elegir uno | _Pendiente: revisar en el PR #1_ | `8c651db`, `0c8f175`, `0dd24a0`, `783cfa9`, `63155b5`, `663123b`, `11f1d87` |

## Correcciones y rechazos

Registrar aquí cada propuesta de la IA que se rechazó o se corrigió, y por qué. Es la evidencia para la pregunta 12
de la defensa ("¿qué te propuso la IA que rechazaste o corregiste?").

- 2026-11-28 · La IA señaló que el plan fija Node 20 (fin de vida; Vercel ya no lo acepta y Vitest 5 exige >=22.12) y propuso Node 22. Eduardo eligió Node 22 LTS entre 22, 24 y mantener 20.
- 2026-11-29 · Eduardo descartó Docker local (no está instalado) y Firebase Auth; la IA propuso mantener la prueba de idempotencia ×2 en el PostgreSQL efímero del CI para no perder la regla 4 de `CLAUDE.md` (ADR-002).
