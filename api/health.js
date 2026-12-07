// GET /api/health → 200 {"ok":true,...}. Función serverless de Vercel (Node 22), solo un adaptador del borde.
// No consulta la base a propósito: responde si el sitio y las funciones están vivos, sin exponer datos.
const SERVICIO = 'sunshine-garden';

export function GET() {
  return Response.json(
    { ok: true, servicio: SERVICIO, hora: new Date().toISOString() },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
}
