// Puerto de autenticación con un cliente de supabase-js falso (se mockea la frontera, regla 9). Verifica el
// contrato que ve la UI: { correo } | null, ErrorAutenticacion en vez de { data, error }, y la cookie del borde.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { crearAuthSupabase, ErrorAutenticacion } from '../../../src/infrastructure/auth/authSupabase.js';

function crearClienteFalso({ sesion = null, errorLogin = null } = {}) {
  const estado = { oyente: null, cerroSesion: false };
  const cliente = {
    estado,
    auth: {
      onAuthStateChange: (oyente) => {
        estado.oyente = oyente;
      },
      getSession: async () => ({ data: { session: sesion }, error: null }),
      signInWithPassword: async () =>
        errorLogin ? { data: { session: null }, error: errorLogin } : { data: { session: sesion }, error: null },
      signOut: async () => {
        estado.cerroSesion = true;
      },
    },
  };
  return cliente;
}

const SESION_DEMO = { user: { email: 'admin@demo.sunshine.test' }, access_token: 'tok', expires_in: 120 };

let documentoOriginal;
beforeEach(() => {
  documentoOriginal = globalThis.document;
  globalThis.document = { cookie: '', location: { protocol: 'https:' } };
});
afterEach(() => {
  globalThis.document = documentoOriginal;
});

describe('crearAuthSupabase sin cliente (sitio sin configurar)', () => {
  it('sesionActual_sinCliente_devuelveNull', async () => {
    const auth = crearAuthSupabase(null);

    expect(await auth.sesionActual()).toBeNull();
  });

  it('iniciarSesion_sinCliente_lanzaErrorAutenticacion', async () => {
    const auth = crearAuthSupabase(null);

    await expect(auth.iniciarSesion('a@b.c', 'x')).rejects.toBeInstanceOf(ErrorAutenticacion);
  });

  it('cerrarSesion_sinCliente_borraLaCookie', async () => {
    const auth = crearAuthSupabase(null);

    await auth.cerrarSesion();

    expect(globalThis.document.cookie).toContain('Max-Age=0');
  });
});

describe('crearAuthSupabase con cliente', () => {
  it('sesionActual_conSesion_devuelveSoloElCorreo', async () => {
    const auth = crearAuthSupabase(crearClienteFalso({ sesion: SESION_DEMO }));

    expect(await auth.sesionActual()).toEqual({ correo: 'admin@demo.sunshine.test' });
  });

  it('sesionActual_sinSesion_devuelveNull', async () => {
    const auth = crearAuthSupabase(crearClienteFalso());

    expect(await auth.sesionActual()).toBeNull();
  });

  it('iniciarSesion_credencialesValidas_devuelveElCorreo', async () => {
    const auth = crearAuthSupabase(crearClienteFalso({ sesion: SESION_DEMO }));

    expect(await auth.iniciarSesion('admin@demo.sunshine.test', 'x')).toEqual({ correo: 'admin@demo.sunshine.test' });
  });

  it('iniciarSesion_credencialesInvalidas_lanzaErrorConCausa', async () => {
    const errorSupabase = new Error('Invalid login credentials');
    const auth = crearAuthSupabase(crearClienteFalso({ errorLogin: errorSupabase }));

    const promesa = auth.iniciarSesion('a@b.c', 'mala');

    await expect(promesa).rejects.toMatchObject({ name: 'ErrorAutenticacion', cause: errorSupabase });
  });

  it('cerrarSesion_conCliente_llamaSignOut', async () => {
    const cliente = crearClienteFalso({ sesion: SESION_DEMO });
    const auth = crearAuthSupabase(cliente);

    await auth.cerrarSesion();

    expect(cliente.estado.cerroSesion).toBe(true);
  });

  it('cambioDeSesion_conSesionNueva_guardaLaCookieConElToken', () => {
    const cliente = crearClienteFalso();
    crearAuthSupabase(cliente);

    cliente.estado.oyente('SIGNED_IN', SESION_DEMO);

    expect(globalThis.document.cookie).toContain('sg_token=tok; Path=/; Max-Age=120');
  });

  it('cambioDeSesion_sinExpiracion_usaUnaHoraPorDefecto', () => {
    const cliente = crearClienteFalso();
    crearAuthSupabase(cliente);

    cliente.estado.oyente('TOKEN_REFRESHED', { ...SESION_DEMO, expires_in: undefined });

    expect(globalThis.document.cookie).toContain('Max-Age=3600');
  });

  it('cambioDeSesion_alCerrar_borraLaCookie', () => {
    const cliente = crearClienteFalso();
    crearAuthSupabase(cliente);

    cliente.estado.oyente('SIGNED_OUT', null);

    expect(globalThis.document.cookie).toContain('Max-Age=0');
  });
});
