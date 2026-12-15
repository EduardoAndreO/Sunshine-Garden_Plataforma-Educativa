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
        matricula: resolve(import.meta.dirname, 'admin/matricula.html'),
        parte: resolve(import.meta.dirname, 'admin/parte.html'),
      },
    },
  },
  test: {
    environment: 'node',
    // Los E2E (tests/e2e) los corre Playwright, no Vitest.
    include: ['tests/unit/**/*.test.js', 'tests/integration/**/*.test.js'],
    coverage: {
      provider: 'v8',
      // lcov para SonarCloud; json-summary es el archivo que se versiona como evidencia (entregable 12).
      reporter: ['text', 'lcov', 'json-summary'],
      // Las mismas carpetas que sonar.sources, para que el % local y el de SonarCloud midan lo mismo.
      include: ['src/**/*.js', 'api/**/*.js', 'scripts/**/*.js', 'middleware.js'],
      // Igual que sonar.coverage.exclusions: lo que solo corre en el navegador lo cubre el E2E.
      exclude: [
        'src/ui/pages/**',
        'src/ui/components/dom.js',
        'src/ui/components/vistas.js',
        'src/ui/components/portal.js',
        'src/ui/components/repos.js',
        'src/ui/components/registrarServiceWorker.js',
        'src/infrastructure/auth/clienteNavegador.js',
      ],
      // scripts/*.mjs son bordes delgados de CLI (leen entorno y archivos); los prueba el CI migrando ×2.
      // Su lógica vive en scripts/lib/, que sí entra en la cobertura.
    },
  },
});
