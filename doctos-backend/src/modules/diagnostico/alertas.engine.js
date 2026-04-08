import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, "../../data/alertas.json");
const alertasDB = JSON.parse(fs.readFileSync(filePath, "utf-8"));

export function generarAlertas(diagnostico) {

  const alertas = [];

  for (const d of diagnostico.slice(0, 3)) {

    const match = alertasDB.find(
      a => a.enfermedad.toLowerCase() === d.enfermedad.toLowerCase()
    );

    if (match && d.probabilidad > 30) {
      alertas.push({
        enfermedad: d.enfermedad,
        tipo: match.tipo,
        mensaje: match.mensaje
      });
    }
  }

  return alertas;
}