import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// URL pública del sitio para canonical y Open Graph (deben ser absolutas). En Vercel se toma la URL de
// producción del proyecto; SITIO_URL permite fijarla a mano (por ejemplo, si se agrega un dominio propio).
const sitioUrl =
  process.env.SITIO_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:5173');

const urlDelSitio = () => ({
  name: 'url-del-sitio',
  transformIndexHtml: (html) => html.replaceAll('__SITIO_URL__', sitioUrl),
});

// Vite multi-página: cada página nueva se agrega como entrada en build.rollupOptions.input.
export default defineConfig({
  plugins: [urlDelSitio()],
  build: {
    rollupOptions: {
      input: {
        inicio: resolve(import.meta.dirname, 'index.html'),
        login: resolve(import.meta.dirname, 'login.html'),
        admin: resolve(import.meta.dirname, 'admin.html'),
      },
    },
  },
  test: {
    environment: 'node',
    // Los E2E (tests/e2e) los corre Playwright, no Vitest.
    include: ['tests/unit/**/*.test.js', 'tests/integration/**/*.test.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.js'],
    },
  },
});
