# Recorrido guiado de la demo (entregable 15)

Sitio: **https://sunshine-garden-lyart.vercel.app** (el mismo dominio del entregable 8).
Entorno demo con datos 100 % ficticios (todos los apellidos llevan «Demo»; DNI con municipio 99, que no existe).

- **Usuario demo:** `admin@demo.sunshine.test`
- **Contraseña demo:** la de `DEMO_PASSWORD` del entorno demo. No se guarda en el repo; se pega solo en la plataforma.

## Los 4 pasos
| Paso | URL |
|---|---|
| 1 | https://sunshine-garden-lyart.vercel.app/login |
| 2 | https://sunshine-garden-lyart.vercel.app/admin |
| 3 | https://sunshine-garden-lyart.vercel.app/admin/matricula |
| 4 | https://sunshine-garden-lyart.vercel.app/admin/parte?mes=2026-11 |

## Guion
1. **Entrar (`/login`).** Escribí el correo y la contraseña demo y tocá «Entrar». Deberías llegar al portal. Si abrís
   `/admin` sin sesión, el sitio te devuelve al login sin mostrar datos.
2. **Panel (`/admin`).** Deberías ver 6 niñas activas, 6 varones activos y el final de noviembre de 2026 (12),
   el aviso verde «El parte cuadra: 0 diferencias» y los dos movimientos del mes: el ingreso de Lucas Demo Romero
   (3 nov) y el egreso de Valentina Demo López (20 nov). Tocá «Matrícula» en la barra de navegación.
3. **Matrícula (`/admin/matricula`).** La lista muestra los 12 alumnos activos en orden alfabético. Escribí «vale»
   en el buscador: aparece Valentina Demo López con la insignia «Egresó», porque la búsqueda incluye a los
   egresados. Tocá «Parte Mensual».
4. **Parte Mensual (`/admin/parte?mes=2026-11`).** La tabla con las columnas del libro, por niñas y varones:
   inicial 7 y 5 (el parte cerrado de octubre), ingresos 0 y 1, egresos 1 y 0, traslados 0 y 0, final 6 y 6. El
   aviso confirma «0 diferencias con la matrícula» y «Imprimir el parte» abre la vista de impresión. Si elegís
   diciembre, el sistema avisa que falta cerrar noviembre y no inventa un inicial.

El recorrido es de solo lectura, así que los datos demo quedan iguales para el siguiente evaluador.

## Texto para pegar en la plataforma (campo «El guion»)
```
1) /login: ingresá con el usuario y la contraseña demo y tocá «Entrar». Llegás al portal. Sin sesión, /admin te devuelve al login sin mostrar datos.
2) /admin: ves 6 niñas y 6 varones activos, el final de noviembre 2026 (12), el aviso verde «El parte cuadra: 0 diferencias» y los 2 movimientos del mes (ingreso de Lucas Demo Romero el 3-nov y egreso de Valentina Demo López el 20-nov). Tocá «Matrícula».
3) /admin/matricula: ves los 12 alumnos activos. Escribí «vale» en el buscador: aparece Valentina Demo López con la insignia «Egresó». Tocá «Parte Mensual».
4) /admin/parte?mes=2026-11: ves el Parte Mensual en el formato del libro por niñas y varones (inicial 7/5, ingresos 0/1, egresos 1/0, traslados 0/0, final 6/6), el aviso «0 diferencias con la matrícula» y el botón «Imprimir el parte». Si elegís diciembre, avisa que falta cerrar noviembre.
Todos los datos son ficticios y el recorrido no modifica nada.
```
