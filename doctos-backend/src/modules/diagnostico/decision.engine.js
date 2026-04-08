import { normalizar } from "../../utils/normalizador.js";

export function calcularDiagnostico(patologias, sintomasUsuario, sistemasSanos = []) {

  if (!Array.isArray(patologias) || patologias.length === 0) {
    console.log("⚠️ No hay patologías");
    return [];
  }

  const sintomasNorm = (sintomasUsuario || [])
    .map(s => normalizar(s));

  console.log("🧪 NORMALIZADOS:", sintomasNorm);

  const sistemasNorm = (sistemasSanos || [])
    .map(s => normalizar(s));

  const resultados = [];

  for (const p of patologias) {

    if (!Array.isArray(p.sintomas) || p.sintomas.length === 0) {
      continue;
    }

    let score = 0;
    let total = 0;

    const sintomasDetectados = [];
    const sintomasFaltantes = [];

    for (const s of p.sintomas) {

      const nombreDB = normalizar(s.nombre);

      total += Number(s.peso) || 0;

      const match = sintomasNorm.some(userSintoma =>
        userSintoma.includes(nombreDB) ||
        nombreDB.includes(userSintoma)
      );

      if (match) {
        score += Number(s.peso) || 0;

        sintomasDetectados.push({
          nombre: s.nombre,
          peso: s.peso
        });

      } else {
        sintomasFaltantes.push(s.nombre);
      }
    }

    if (total === 0) continue;

    let probabilidad = (score / total) * 100;

    const categoria = normalizar(p.categoria || "");

    if (sistemasNorm.includes(categoria)) {
      probabilidad = probabilidad * 0.1;
    }

    // 🔥 SOLO SI TIENE MATCH
    if (score > 0) {
      resultados.push({
        enfermedad: p.nombre,
        probabilidad: Math.round(probabilidad),
        explicacion: `Coinciden: ${sintomasDetectados.map(s => `${s.nombre} (${s.peso})`).join(", ")}`,
        faltantes: sintomasFaltantes,
        score_detalle: {
          detectados: score,
          total: total
        }
      });
    }
  }

  resultados.sort((a, b) => b.probabilidad - a.probabilidad);

  return resultados;
}