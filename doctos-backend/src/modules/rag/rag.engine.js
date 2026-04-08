import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// 🔧 dirname fix
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 📄 cargar conocimiento
const filePath = path.join(__dirname, "../../data/rag_conocimiento.json");
const conocimiento = JSON.parse(fs.readFileSync(filePath, "utf-8"));

export function generarRespuestaRAG(sintomas, diagnostico) {

  const resultados = [];

  const top = (diagnostico || []).slice(0, 3);

  for (const d of top) {

    // 🔥 BUSCAR POR ENFERMEDAD EXACTA
    const match = conocimiento.find(
      k => k.id.toLowerCase() === d.enfermedad.toLowerCase()
    );

    resultados.push({
      enfermedad: d.enfermedad,
      recomendacion: match?.texto || "Simulación Exitosa: Protocolo estándar activado para " + d.enfermedad,
      fuente: match?.fuente || "Motor de Simulación Doctos v1.3.2"
    });
  }

  return resultados;
}