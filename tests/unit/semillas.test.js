import { describe, it, expect } from 'vitest';
import { esSemillaDemo, filtrarSemillas, aplicarSemillas } from '../../scripts/lib/semillas.js';

// Cliente falso de PostgreSQL: solo registra las consultas. Se mockea la frontera (la BD), regla 9.
function crearClienteFalso({ fallaEn = null } = {}) {
  const consultas = [];
  return {
    consultas,
    async query(sql, params) {
      consultas.push({ sql: sql.trim(), params });
      if (fallaEn && sql.includes(fallaEn)) throw new Error('violación simulada');
      return { rows: [] };
    },
  };
}

describe('esSemillaDemo', () => {
  it('esSemillaDemo_nombreConDemo_true', () => {
    expect(esSemillaDemo('0003_datos_demo.sql')).toBe(true);
  });

  it('esSemillaDemo_rolesYConfiguracion_false', () => {
    expect(esSemillaDemo('0001_roles_config.sql')).toBe(false);
  });

  it('esSemillaDemo_demoComoParteDeOtraPalabra_false', () => {
    expect(esSemillaDemo('0004_demografia.sql')).toBe(false);
  });
});

describe('filtrarSemillas', () => {
  const nombres = ['0003_datos_demo.sql', 'README.md', '0001_roles_config.sql', '0002_admin_demo.sql', '.gitkeep'];

  it('filtrarSemillas_sinDemo_soloLasBaseEnOrden', () => {
    expect(filtrarSemillas(nombres, { incluirDemo: false })).toEqual(['0001_roles_config.sql']);
  });

  it('filtrarSemillas_conDemo_todasLasSqlEnOrden', () => {
    expect(filtrarSemillas(nombres, { incluirDemo: true })).toEqual([
      '0001_roles_config.sql',
      '0002_admin_demo.sql',
      '0003_datos_demo.sql',
    ]);
  });

  it('filtrarSemillas_listaVacia_devuelveVacia', () => {
    expect(filtrarSemillas([], { incluirDemo: true })).toEqual([]);
  });
});

describe('aplicarSemillas', () => {
  const archivos = [
    { nombre: '0001_roles_config.sql', sql: 'INSERT INTO configuracion VALUES (1)' },
    { nombre: '0002_admin_demo.sql', sql: 'INSERT INTO perfiles VALUES (2)' },
  ];

  it('aplicarSemillas_dosArchivos_cadaUnoEnSuTransaccion', async () => {
    const cliente = crearClienteFalso();

    await aplicarSemillas({ cliente, archivos });

    const sentencias = cliente.consultas.map((c) => c.sql);
    expect(sentencias).toEqual([
      'BEGIN',
      'INSERT INTO configuracion VALUES (1)',
      'COMMIT',
      'BEGIN',
      'INSERT INTO perfiles VALUES (2)',
      'COMMIT',
    ]);
  });

  it('aplicarSemillas_conParametros_losFijaDentroDeLaTransaccion', async () => {
    const cliente = crearClienteFalso();

    await aplicarSemillas({ cliente, archivos: [archivos[1]], parametros: { 'sunshine.demo_password': 'x' } });

    expect(cliente.consultas[1]).toEqual({
      sql: 'SELECT set_config($1, $2, true)',
      params: ['sunshine.demo_password', 'x'],
    });
  });

  it('aplicarSemillas_unaFalla_haceRollbackYNombraElArchivo', async () => {
    const cliente = crearClienteFalso({ fallaEn: 'perfiles' });

    await expect(aplicarSemillas({ cliente, archivos })).rejects.toThrow('0002_admin_demo.sql');
    expect(cliente.consultas.at(-1).sql).toBe('ROLLBACK');
  });

  it('aplicarSemillas_devuelveLosNombresAplicados', async () => {
    const cliente = crearClienteFalso();

    const aplicadas = await aplicarSemillas({ cliente, archivos });

    expect(aplicadas).toEqual(['0001_roles_config.sql', '0002_admin_demo.sql']);
  });
});
