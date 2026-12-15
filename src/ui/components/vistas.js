// Piezas visuales del sistema de diseño que usan varias páginas (docs/diseno/sistema-de-diseno.md).
import { el } from './dom.js';
import { CLASE_SEXO, ETIQUETA_SEXO, ETIQUETA_TIPO, fechaCorta } from './formato.js';

export const insignia = (texto, variante = '') => el('span', { class: `insignia ${variante}`.trim() }, texto);

export const insigniaSexo = (sexo) => insignia(ETIQUETA_SEXO[sexo] ?? '—', CLASE_SEXO[sexo]);

export function cifra(valor, etiqueta, variante = '') {
  return el(
    'li',
    { class: `cifra ${variante}`.trim() },
    el('span', { class: 'cifra-valor' }, valor),
    el('span', { class: 'cifra-etiqueta' }, etiqueta),
  );
}

// variante: exito | alerta | error
export function aviso(variante, titulo, ...detalle) {
  return el(
    'div',
    { class: `aviso aviso-${variante}`, role: variante === 'error' ? 'alert' : 'status' },
    el('div', {}, el('strong', { class: 'aviso-titulo' }, titulo), ...detalle),
  );
}

export const filaVacia = (texto) => el('li', { class: 'vacio' }, texto);

export function filaMovimiento(movimiento) {
  return el(
    'li',
    { class: 'fila' },
    el('span', { class: 'fila-fecha' }, fechaCorta(movimiento.fecha)),
    el(
      'span',
      { class: 'fila-principal' },
      el('span', { class: 'fila-titulo' }, movimiento.nombreCompleto),
      movimiento.motivo ? el('span', { class: 'fila-detalle' }, movimiento.motivo) : null,
    ),
    insignia(ETIQUETA_TIPO[movimiento.tipo], `insignia-${movimiento.tipo}`),
    insigniaSexo(movimiento.sexo),
  );
}
