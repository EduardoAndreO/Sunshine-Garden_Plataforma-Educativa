// Recorrido público y frontera del portal privado (entregables 8 y 11). Sin datos reales: no inicia sesión.
import { test, expect } from '@playwright/test';

const CODIGO_VERIFICACION = 'LEARN-CAP-A932044F';

test('portada_cargaConCodigoDeVerificacion_muestraTituloYMeta', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('meta[name="verificacion"]')).toHaveAttribute('content', CODIGO_VERIFICACION);
});

test('login_seAbre_muestraFormularioDeInicio', async ({ page }) => {
  await page.goto('/login');

  await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
});

test('portal_sinSesion_redirigeALoginSinMostrarContenido', async ({ page }) => {
  await page.goto('/admin');

  await expect(page).toHaveURL(/\/login/);
  await expect(page.locator('#portal')).toHaveCount(0);
});

for (const ruta of ['/admin/matricula', '/admin/parte']) {
  test(`portal_${ruta.split('/').pop()}SinSesion_redirigeALoginSinMostrarContenido`, async ({ page }) => {
    await page.goto(ruta);

    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator('#portal')).toHaveCount(0);
  });
}

test('paginaInexistente_responde404', async ({ request }) => {
  // `vite preview` devuelve index.html para cualquier ruta; el 404 real solo existe en Vercel o en Docker.
  test.skip(!process.env.BASE_URL, 'requiere BASE_URL (Vercel o el contenedor Docker)');
  const respuesta = await request.get('/esta-pagina-no-existe');

  expect(respuesta.status()).toBe(404);
});

test('sitio_enCelular_noTieneScrollHorizontal', async ({ page }) => {
  await page.goto('/');

  const anchoExtra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(anchoExtra).toBeLessThanOrEqual(0);
});
