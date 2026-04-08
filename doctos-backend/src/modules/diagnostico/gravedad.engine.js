import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, "../../data/gravedad.json");
const gravedadDB = JSON.parse(fs.readFileSync(filePath, "utf-8"));

export function calcularGravedad(principal, alertas) {

  if (!principal) return "desconocido";

  const match = gravedadDB.find(
    g => g.enfermedad.toLowerCase() === principal.enfermedad.toLowerCase()
  );

  let nivel = match ? match.nivel : "leve";

  // 🚨 si hay alerta crítica → subir nivel
  const hayCritico = alertas.some(a => a.tipo === "critico");

  if (hayCritico) return "grave";

  return nivel;
}