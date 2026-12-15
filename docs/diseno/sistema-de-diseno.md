# Sistema de diseño · Sunshine Garden

Un solo archivo, `public/css/app.css`, con secciones numeradas: tokens, base, diseño de página, componentes,
utilidades, medios e impresión. Sin framework y sin estilos en línea (la CSP es `style-src 'self'`).

## Para quién está pensado
La usuaria es la directora del jardín (55 años, celular Android). Por eso (regla 17): letra base de 18 px,
objetivos táctiles de 48 px o más, todo en español, cualquier tarea común a ≤3 toques y sin scroll horizontal
en 360, 768 y 1280 px.

## Origen del estilo
Desde el 15-dic-2026 el portal usa el lenguaje visual del prototipo v1 (etiqueta `v1-prototipo`, capturas en
`docs/capturas/`): fondo pastel en degradé, tarjetas blancas muy redondeadas con sombra lila, botones en píldora
con degradé rosa → naranja, navegación en píldoras y cifras con un borde de color abajo. Los tonos que llevan texto
se oscurecieron para cumplir contraste AA (≥ 4.5:1) y se dejaron afuera las ilustraciones del prototipo: el sol de
la marca las reemplaza.

## Tokens
| Grupo | Tokens | Uso |
|---|---|---|
| Paleta del prototipo | `--rosa`, `--azul`, `--amarillo`, `--verde`, `--naranja`, `--morado` | Bordes, barras y decoración (sin texto encima) |
| Tonos con texto | `--rosa-fuerte`, `--naranja-fuerte`, `--azul-fuerte`, `--morado-fuerte` | Rellenos con texto blanco (≥ 4.5:1) |
| Degradés | `--degrade-primario`, `--degrade-azul`, `--degrade-fondo` | Botones, navegación activa, título del libro, fondo |
| Superficies | `--color-superficie`, `--color-superficie-lila`, `--color-borde`, `--color-borde-campo` | Tarjetas, encabezados de tabla, campos (borde ≥ 3:1) |
| Texto | `--color-texto` (#4a3b5c, 10:1), `--color-texto-suave` (#6b5b80, 6:1) | Tinta del prototipo |
| Estados | `--color-exito`, `--color-alerta`, `--color-error` y sus `-fondo` | Avisos e insignias |
| Niñas / varones | `--color-ninas` (#b02a5b), `--color-varones` (#1c6e8c) y sus `-fondo` | Siempre junto a la palabra, nunca solo el color |
| Tipografía | `--fuente` (Trebuchet MS), `--texto-sm` … `--texto-cifra` (×1.25 sobre 18 px) | Títulos y cifras |
| Espacio | `--espacio-1` … `--espacio-7` (múltiplos de 4 px) | Márgenes y rellenos |
| Forma | `--radio-sm` (13), `--radio` (18), `--radio-lg` (26), `--radio-pildora`, `--sombra-1`, `--sombra-2`, `--sombra-suave` | Tarjetas, botones |
| Medidas | `--alto-toque` (48 px), `--ancho-contenido` (1120 px), `--alto-navegacion` | Accesibilidad y diseño |

## Componentes
| Componente | Clases | Dónde |
|---|---|---|
| Barra superior | `.cabecera`, `.cabecera-usuaria`, `.boton-barra` (Salir) | Todas las páginas |
| Login | `.login-pagina`, `.login-arte`, `.marca`, `.campo-clave` + `.boton-ver`, `.demo` + `.chip` | `/login` |
| Saludo | `.saludo` (sol flotando + título) | Panel |
| Navegación del portal | `.navegacion` + `aria-current="page"` | Abajo en el celular, arriba desde 768 px |
| Botón | `.boton`, `.boton-secundario`, `.boton-azul`, `.boton-bloque` | Acciones |
| Tarjeta | `.tarjetas`, `.tarjeta` | Accesos del panel, login |
| Cifra | `.cifras`, `.cifra`, `.cifra-ninas`, `.cifra-varones` | Panel y matrícula |
| Insignia | `.insignia` + `-ninas`, `-varones`, `-inactivo`, `-ingreso`, `-egreso`, `-traslado` | Listas |
| Aviso | `.aviso` + `-exito`, `-alerta`, `-error` | «0 diferencias», errores de red |
| Buscador | `.buscador` | Matrícula |
| Lista | `.lista`, `.fila`, `.fila-principal`, `.fila-fecha` | Alumnos y movimientos |
| Libro | `.libro`, `.libro-titulo`, `.fila-final` | Tabla del Parte Mensual |
| Impresión | `@media print`, `.no-imprimir` | El parte sale en blanco y negro, sin la interfaz |

Los componentes que se arman desde JavaScript están en `src/ui/components/vistas.js` (`cifra`, `insignia`,
`aviso`, `filaMovimiento`) y usan `el()` de `dom.js`, que crea nodos con `textContent`: ningún dato de la base
pasa por `innerHTML` (evita XSS).

## Pantallas
| Ruta | Archivo | Qué muestra |
|---|---|---|
| `/login` | `login.html` + `login.js` | Sol de la marca, tarjeta de acceso, ver/ocultar contraseña y acceso rápido demo (solo el correo) |
| `/admin` | `admin.html` + `src/ui/pages/admin.js` | Cifras por sexo, estado del parte, movimientos del mes, accesos |
| `/admin/matricula` | `admin/matricula.html` + `matricula.js` | Conteo por sexo y búsqueda por nombre |
| `/admin/parte?mes=AAAA-MM` | `admin/parte.html` + `parte.js` | Columnas del libro, comprobación, movimientos, Imprimir |
