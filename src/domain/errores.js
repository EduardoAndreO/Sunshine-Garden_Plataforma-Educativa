// Error de una regla del negocio. "campo" le dice a la UI qué casilla marcar y al borde HTTP
// que responda 400 (no 500): el dato vino mal, el sistema no falló.
export class ErrorValidacion extends Error {
  constructor(campo, mensaje) {
    super(mensaje);
    this.name = 'ErrorValidacion';
    this.campo = campo;
  }
}
