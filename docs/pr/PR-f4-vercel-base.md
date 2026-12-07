## QUÉ
Primer despliegue en Vercel (entregables 8, 10 y 11): portada `/`, `/login`, portal privado `/admin`, `/api/health`,
PWA (manifest, service worker, íconos, `offline.html`), SEO + Open Graph, `404.html`, `robots.txt` y cabeceras de
seguridad en `vercel.json`. Código `LEARN-CAP-A932044F` en `<meta name="verificacion">` y en `/verificacion.txt`.

## POR QUÉ
El verificador revisa estos puntos contra el sitio en vivo; sin URL pública el entregable 8 queda en 0. Dominio:
`*.vercel.app` (el curso acepta subdominio gratuito). Principios 7 (pasos pequeños) y 10 (automatizá: los íconos
salen de `scripts/generar-iconos.mjs`).

## Decisiones
- `/admin` se protege dos veces: `middleware.js` (Vercel) redirige a `/login` con 307 **antes** de servir el HTML si no
  hay cookie `sg_token` válida (la valida contra Supabase Auth), y `exigirSesion()` repite el chequeo en el navegador
  antes de pedir datos. Sin variables de Supabase, el portal queda cerrado (falla segura). Los datos además los cuida la RLS.
- Service worker `public/sw.js`, caché `sunshine-garden-v1`, **network-first**; `/admin` y `/api/*` nunca se cachean
  (datos de menores fuera del teléfono).
- CSP sin `unsafe-inline`: Vite genera solo scripts externos y el CSS vive en `/css/app.css`.
- Node `22.x` en `engines` para que Vercel no elija otra versión.

## Cómo probar
1. `npm ci && npm test && npm run build` (el CI ahora también compila).
2. En el preview de Vercel: `/api/health` → `200 {"ok":true,...}`; `/admin` sin sesión → 307 a `/login?siguiente=/admin`;
   `curl -I` muestra `Strict-Transport-Security` y `Content-Security-Policy`; `/no-existe` → 404 propio.
3. DevTools → Application: manifest sin errores y service worker activo con la caché `sunshine-garden-v1`.

## Pendiente (tests 🧪 de Eduardo)
- `api/health.js`: `GET_sinParametros_responde200ConOkTrue`.
- `exigirSesion`: `sinSesion_redirigeALogin_yNoDevuelveSesion`; `destinoSeguro`: `rutaExterna_devuelveAdmin`.
