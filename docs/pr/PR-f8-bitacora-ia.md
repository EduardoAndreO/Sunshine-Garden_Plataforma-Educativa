## Qué
Pone al día `docs/bitacora-ia.md` con los merges de los PRs #8 a #17, agrega la fila de esta sesión y la sección
"Commits señalados en el entregable 16" (`0bbd922` y `0dd24a0`). Agrega CP-15.

## Por qué
Entregable 16 del capstone: la bitácora de IA tiene que señalar dos commits reales donde la IA propuso algo y Eduardo
lo corrigió o rechazó (principio 12).

## Cómo probar
- `git show 0bbd922` muestra el test con `parte.final.F`.
- `git show 0dd24a0` muestra ADR-002 con Docker local y Firebase Auth descartados.
- Solo cambia documentación; el CI debe quedar en verde.
