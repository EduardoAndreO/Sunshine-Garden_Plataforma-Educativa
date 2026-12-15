# Sistema de diseño · Sunshine Garden

Un solo archivo, `public/css/app.css`, con secciones numeradas: tokens, base, diseño de página, componentes,
utilidades, medios e impresión. Sin framework y sin estilos en línea (la CSP es `style-src 'self'`).

## Para quién está pensado
La usuaria es la directora del jardín (55 años, celular Android). Por eso (regla 17): letra base de 18 px,
objetivos táctiles de 48 px o más, todo en español, cualquier tarea común a ≤3 toques y sin scroll horizontal
en 360, 768 y 1280 px.

## Tokens
| Grupo | Tokens | Uso |
|---|---|---|
| Marca | `--color-primario` (#2e7d32), `--color-primario-fuerte`, `--color-primario-suave`, `--color-sol` | Barra, botones, foco (amarillo sol) |
| Superficies | `--color-fondo` (crema), `--color-superficie` (blanco), `--color-borde` | Fondo de página y tarjetas |
| Texto | `--color-texto`, `--color-texto-suave` | Contraste ≥ 7:1 sobre el fondo |
| Estados | `--color-exito`, `--color-alerta`, `--color-error` y sus `-fondo` | Avisos e insignias |
| Niñas / varones | `--color-ninas` (#8e3b8a), `--color-varones` (#0b6477) y sus `-fondo` | Siempre junto a la palabra, nunca solo el color |
| Tipografía | `--texto-sm` … `--texto-cifra` (escala ×1.25 sobre 18 px) | Títulos y cifras |
| Espacio | `--espacio-1` … `--espacio-7` (múltiplos de 4 px) | Márgenes y rellenos |
| Forma | `--radio-sm`, `--radio`, `--radio-lg`, `--radio-pildora`, `--sombra-1`, `--sombra-2` | Tarjetas, insignias |
| Medidas | `--alto-toque` (48 px), `--ancho-contenido` (960 px), `--alto-navegacion` | Accesibilidad y diseño |

## Componentes
| Componente | Clases | Dónde |
|---|---|---|
| Barra superior | `.cabecera`, `.cabecera-usuaria`, `.boton-barra` | Todas las páginas |
| Navegación del portal | `.navegacion` + `aria-current="page"` | Abajo en el celular, arriba desde 768 px |
| Botón | `.boton`, `.boton-secundario`, `.boton-bloque` | Acciones |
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
| `/login` | `login.html` | Tarjeta de acceso |
| `/admin` | `admin.html` + `src/ui/pages/admin.js` | Cifras por sexo, estado del parte, movimientos del mes, accesos |
| `/admin/matricula` | `admin/matricula.html` + `matricula.js` | Conteo por sexo y búsqueda por nombre |
| `/admin/parte?mes=AAAA-MM` | `admin/parte.html` + `parte.js` | Columnas del libro, comprobación, movimientos, Imprimir |
