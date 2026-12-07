// E2E con Playwright (pocos tests en la cima de la pirámide, §8 del plan).
// Por defecto prueba el build local con `vite preview`; con BASE_URL apunta a un deploy (preview o producción).
import { defineConfig, devices } from '@playwright/test';

const URL_LOCAL = 'http://localhost:4173';
const baseURL = process.env.BASE_URL ?? URL_LOCAL;

export default defineConfig({
  testDir: 'tests/e2e',
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL, locale: 'es-HN' },
  projects: [
    { name: 'celular', use: { ...devices['Pixel 7'] } },
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: 'npm run build && npm run preview -- --port 4173 --strictPort', url: URL_LOCAL, timeout: 120_000 },
});
