// PartesMensualesRepo en memoria: mismo contrato que partesMensualesSupabase.js
// (tests/contratos/partesMensualesRepo.contrato.js). Recibe los partes ya guardados: { anio, mes, final, cerrado }.
export function crearPartesMensualesMemoria(partesIniciales = []) {
  const partes = partesIniciales.map((p) => ({ ...p, final: { ...p.final } }));

  return {
    // Solo un parte cerrado da el inicial del mes siguiente: uno abierto todavía puede cambiar.
    async finalCerrado(anio, mes) {
      const parte = partes.find((p) => p.anio === anio && p.mes === mes && p.cerrado);
      return parte ? { ...parte.final } : null;
    },
  };
}
