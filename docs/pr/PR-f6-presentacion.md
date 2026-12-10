## Qué
- Entregable 14: `public/presentacion.html`, una presentación autocontenida (sin CSS/JS externos, imágenes como data: URI) con 8 secciones: Problema, Solución, Funcionalidades, Arquitectura, Tecnologías, Manual de uso (paso a paso), Cliente y Autor.
- 3 capturas reales con la cuenta demo ficticia y 3 SVG inline (Parte Mensual de ejemplo, C4 N1 y N2), enlaces al producto y al repo, código `LEARN-CAP-A932044F`.
- `vercel.json`: `cleanUrls` → rewrites de `/login`, `/admin` y `/offline`, y CSP propia para `/presentacion.html`. Lo mismo en nginx.

## Por qué
Con `cleanUrls`, Vercel responde 308 a cualquier `.html`, y el verificador pide `/presentacion.html` con 200. La CSP general bloquea estilos en línea; la de la presentación solo permite estilos en línea e imágenes `data:` y ningún script (principios 5 y 9).

## Cómo probar
1. `npm run build` y comprobar que `dist/presentacion.html` existe.
2. En la preview de Vercel: `/presentacion.html` responde 200 con su CSP; `/login`, `/admin` (redirige sin sesión) y `/offline` siguen respondiendo.
3. Abrir la presentación en 360, 768 y 1280 px: sin scroll horizontal y con las 6 imágenes visibles.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
