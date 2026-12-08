// Middleware del borde (regla 7): sin sesión válida responde 307 a /login SIN servir el portal.
// Se mockea la frontera de red (fetch a Supabase Auth) y las variables de entorno.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import middleware from '../../middleware.js';

const URL_SUPABASE = 'https://demo.supabase.test';

const peticion = (cookie) =>
  new Request('https://sitio.test/admin', { headers: cookie ? { cookie } : {} });

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_URL', URL_SUPABASE);
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('middleware de /admin', () => {
  it('middleware_sinCookie_redirigeALoginSinConsultarSupabase', async () => {
    const fetchFalso = vi.fn();
    vi.stubGlobal('fetch', fetchFalso);

    const respuesta = await middleware(peticion());

    expect(respuesta.status).toBe(307);
    expect(respuesta.headers.get('Location')).toBe('https://sitio.test/login?siguiente=%2Fadmin');
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('middleware_tokenRechazado_redirigeALogin', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 401 })));

    const respuesta = await middleware(peticion('sg_token=vencido'));

    expect(respuesta.status).toBe(307);
  });

  it('middleware_tokenValido_dejaPasarSinCache', async () => {
    const fetchFalso = vi.fn(async () => new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchFalso);

    const respuesta = await middleware(peticion('sg_token=bueno'));

    expect(respuesta.status).toBe(200);
    expect(respuesta.headers.get('x-middleware-next')).toBe('1');
    expect(fetchFalso).toHaveBeenCalledWith(`${URL_SUPABASE}/auth/v1/user`, {
      headers: { apikey: 'anon', Authorization: 'Bearer bueno' },
    });
  });

  it('middleware_supabaseCaido_redirigeALogin', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('fetch failed'); }));

    const respuesta = await middleware(peticion('sg_token=bueno'));

    expect(respuesta.status).toBe(307);
  });

  it('middleware_sinConfiguracion_cierraElPortal', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubGlobal('fetch', vi.fn());

    const respuesta = await middleware(peticion('sg_token=bueno'));

    expect(respuesta.status).toBe(307);
  });
});
