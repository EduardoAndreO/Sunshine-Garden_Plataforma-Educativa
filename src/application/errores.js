// Error del puerto de persistencia. Los repos traducen a este error lo que falle en la base o en la red,
// así los casos de uso nunca ven el {data, error} de Supabase ni un código de PostgreSQL (regla 2).
// El borde HTTP lo convierte en 500 (o 409 si es conflicto), nunca en 400: no es culpa del dato.
export class ErrorPersistencia extends Error {
  constructor(mensaje, opciones) {
    super(mensaje, opciones);
    this.name = 'ErrorPersistencia';
  }
}
