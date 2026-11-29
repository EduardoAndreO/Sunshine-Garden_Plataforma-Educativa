# Guía: subir este proyecto a GitHub desde Visual Studio Code

Esta guía asume que ya tienes la carpeta `registro-material-jardin` abierta en VS Code.

---

## Paso 0 · Requisitos (solo la primera vez)

1. Tener **Git** instalado: https://git-scm.com/downloads
   - Verifica en la terminal de VS Code (`Terminal → Nueva terminal`):
     ```bash
     git --version
     ```
2. Configurar tu identidad (solo la primera vez que usas Git):
   ```bash
   git config --global user.name "Tu Nombre"
   git config --global user.email "tu-correo@gmail.com"
   ```

---

## Paso 1 · Crear el repositorio vacío en GitHub

1. Entra a https://github.com e inicia sesión.
2. Pulsa el botón **➕ (New repository)**.
3. Nombre sugerido: `registro-material-jardin`.
4. Elige **Público** o **Privado**.
5. ⚠️ **NO** marques "Add a README", ni ".gitignore", ni "License" (ya los tenemos).
6. Pulsa **Create repository** y copia la URL que te muestra, por ejemplo:
   `https://github.com/TU_USUARIO/registro-material-jardin.git`

---

## Paso 2 · Opción A — Desde la terminal de VS Code

Abre `Terminal → Nueva terminal` y ejecuta, línea por línea:

```bash
git init
git add .
git commit -m "Primera versión: registro de material didáctico y asistencia del jardín"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/registro-material-jardin.git
git push -u origin main
```

> Reemplaza `TU_USUARIO` por tu usuario real de GitHub.

Si te pide iniciar sesión, Git abrirá el navegador para autorizar (o te pedirá un
**Personal Access Token** como contraseña — créalo en
GitHub → Settings → Developer settings → Personal access tokens).

---

## Paso 2 · Opción B — Con la interfaz gráfica de VS Code (sin comandos)

1. Ve a la pestaña **Source Control** (icono de rama en la barra lateral izquierda, `Ctrl+Shift+G`).
2. Pulsa **Initialize Repository** (Iniciar repositorio).
3. Escribe un mensaje, por ejemplo: `Primera versión del proyecto` y pulsa **✔ Commit**.
4. Pulsa **Publish Branch** (Publicar rama).
5. VS Code te preguntará a qué remoto publicar: elige **Publish to GitHub public/private repository**.
6. Escribe el nombre `registro-material-jardin`, confirma, y listo: VS Code crea el repo y sube todo automáticamente.

---

## Paso 3 · Verificar

Abre `https://github.com/TU_USUARIO/registro-material-jardin` y comprueba que aparecen
`index.html`, `README.md`, `docs/` y demás archivos. El README se mostrará formateado
con las capturas de la app.

---

## Actualizaciones posteriores

Cuando hagas cambios, repite el ciclo:

```bash
git add .
git commit -m "Descripción del cambio"
git push
```

…o usa la pestaña Source Control de VS Code: escribir mensaje → **Commit** → **Sync Changes**.

---

## Problemas frecuentes

| Mensaje | Solución |
|---|---|
| `remote origin already exists` | Ya hay un remoto: `git remote set-url origin https://github.com/TU_USUARIO/registro-material-jardin.git` |
| Pide usuario/contraseña y falla | GitHub ya no acepta contraseñas: usa un **Personal Access Token** o inicia sesión con el navegador. |
| `Please tell me who you are` | Ejecuta de nuevo los dos comandos `git config --global` del Paso 0. |
| `main` vs `master` | Con `git branch -M main` normalizas el nombre a `main`. |
