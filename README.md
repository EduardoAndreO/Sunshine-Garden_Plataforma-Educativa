# 🎒 Registro y Control de Material Didáctico — Jardín "Sunshine Garden"

> Aplicación web **standalone en un solo archivo** para llevar la cuenta del material didáctico que dejan las familias y controlar la asistencia de los niños del grupo Estrellitas (5 años).

**Sin librerías. Sin frameworks. Sin `npm install`. Sin internet.** Solo HTML + CSS + JavaScript nativo, con las ilustraciones embebidas en el propio archivo.

![Login](docs/capturas/p01-login.png)

## ✨ Características

- 👑 **Modo maestra (admin)**: alta/baja/edición de materiales, registro de entregas, inscripción de niños y pase de lista.
- 👨‍👩‍👧 **Modo familia (solo consulta)**: los padres ven el material aportado y la asistencia de su hijo, sin poder modificar nada.
- 📦 **Catálogo de 7 materiales**: cuadernos, lápices, plastilina, block doble raya, crayones, temperas y libros académicos para niños de 5 años.
- 🚚 **Entregas de las familias**: cada entrega suma piezas al stock; el total siempre se recalcula (`stock = piezas iniciales + entregas`), nunca se almacena, así no se desincroniza.
- ✅ **Asistencia con pase de lista**: Presente = 1, Tardanza = 0.5, Ausente = 0, con porcentaje automático por niño.
- 🧪 **31 pruebas integradas**: unitarias + MOCK de base de datos + STUBS de reloj/almacenamiento/avisos, ejecutables desde la pestaña "Pruebas".
- 💾 **Persistencia**: los datos viven en un Mock dentro del HTML y se guardan en `localStorage` del navegador.
- 🎨 **Interfaz amigable y animada**: mascotas animalitas, emojis y animaciones CSS (aparecer, flotar, mecer, saltito).
- 📱 **Responsive**: escritorio, tablet y móvil sin scroll horizontal.

| Panel maestra | Material (CRUD) |
|---|---|
| ![Panel](docs/capturas/p02-panel.png) | ![Material](docs/capturas/p03-material.png) |

| Asistencia | Vista familia (solo lectura) |
|---|---|
| ![Asistencia](docs/capturas/p04-asistencia.png) | ![Mi hijo](docs/capturas/p06-mihijo.png) |

## 🚀 Cómo ejecutarla

### Opción 1 · Doble clic
Abre `index.html` con cualquier navegador (Chrome, Edge, Firefox). No necesita servidor ni instalación.

### Opción 2 · VS Code + Live Server (recomendada)
1. Abre esta carpeta en VS Code: **Archivo → Abrir carpeta…**
2. VS Code te ofrecerá instalar la extensión recomendada **Live Server** (carpeta `.vscode/`). Acepta e instala.
3. Clic derecho sobre `index.html` → **Open with Live Server**.
4. Se abre en `http://localhost:5500` con recarga automática.

### Opción 3 · Terminal
```bash
cd registro-material-jardin
python3 -m http.server 5500     # ó: npx serve .
```
Abre `http://localhost:5500` en el navegador.

## 🔑 Cuentas de demostración

| Rol | Correo | Contraseña |
|---|---|---|
| 👑 Maestra (admin) | `maestra.ana@gmail.com` | `escuela2025` |
| 🐰 Familia de Lucía | `papa.lucia@gmail.com` | `jardin123` |
| 🐼 Familia de Diego | `mama.diego@gmail.com` | `jardin123` |

> 💡 En la pantalla de login hay **accesos rápidos** que rellenan estos datos por ti; después pulsa "Iniciar sesión".
>
> ✉️ El validador exige un correo con formato válido (debe llevar `@` y punto en el dominio) y contraseña de mínimo 6 caracteres.

## 🧪 Pruebas del sistema

Entra como maestra → pestaña **🧪 Pruebas** → botón **▶️ Ejecutar las 31 pruebas**.

![Pruebas](docs/capturas/p07-pruebas-ok.png)

La suite cubre 5 grupos, todo con el runner propio (0 dependencias):

1. **Validador** — correos gmail válidos, con subdominio, sin `@`, sin punto, vacíos; cantidades enteras positivas.
2. **Sesión** — credenciales correctas, contraseña inválida, correo desconocido, roles.
3. **CRUD y cálculos** — crear/editar/eliminar material, entregas que suman stock, límite 100 % en avance, integridad al eliminar.
4. **Asistencia** — valores P/T/A, porcentaje (8 presentes + 2 tardanzas = 90 %), días sin marcar.
5. **Stubs y sincronización** — reloj fijo, almacenamiento en memoria, avisos capturados, persistencia del Mock.

## 💾 Datos y persistencia

- Al primer arranque se siembran datos de ejemplo: 7 materiales, 8 niños con avatares, 16 entregas y 15 días de asistencia.
- Todo se guarda en `localStorage` (clave `sunshineGarden_v1`), así que al cerrar y reabrir la app los datos siguen ahí.
- Para restablecer los datos de ejemplo, abre la consola del navegador (F12) y ejecuta:

```js
localStorage.removeItem('sunshineGarden_v1'); location.reload();
```

## 🗂️ Estructura del proyecto

```
registro-material-jardin/
├── index.html                  ← la aplicación completa (HTML + CSS + JS + imágenes)
├── README.md
├── LICENSE
├── .gitignore
├── .vscode/                    ← recomendaciones para VS Code (Live Server)
└── docs/
    ├── INSTRUCCIONES-GITHUB.md ← guía paso a paso para subir el repositorio
    └── capturas/               ← pantallazos de la app
```

## 🛠️ Detalles técnicos

- **Un solo archivo**: CSS, JavaScript y las 5 ilustraciones van embebidos (base64 / data URI) → **cero referencias externas**, funciona sin internet.
- **POO nativa (ES6)**: `Validador`, `MockDB`, `Sesion`, `RepoMateriales`, `GestorAsistencia` y `Calculadora`; cada clase con una sola responsabilidad, sin redundancia.
- **Delegación de eventos**: un único listener global con `data-accion`, en lugar de listeners repetidos por botón.
- **Cálculos derivados**: stock y porcentajes se recalculan en cada render; nunca se guardan duplicados (imposible que se desincronicen).
- **Pruebas con mocks y stubs**: `crearAlmacenStub()` (Map en memoria), `crearRelojStub()` (fecha fija) y `crearNotificadorStub()` aíslan la lógica del navegador.

## 📤 Subirlo a GitHub desde VS Code

Guía paso a paso (terminal e interfaz gráfica) en **[docs/INSTRUCCIONES-GITHUB.md](docs/INSTRUCCIONES-GITHUB.md)**.

## 📄 Licencia

MIT — libre para uso educativo. Ver [LICENSE](LICENSE).
