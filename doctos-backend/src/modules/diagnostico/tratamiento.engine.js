import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, "../../data/tratamientos.json");
const tratamientosDB = JSON.parse(fs.readFileSync(filePath, "utf-8"));

export function obtenerTratamiento(principal) {

  if (!principal) return [];

  const match = tratamientosDB.find(
    t => t.enfermedad.toLowerCase() === principal.enfermedad.toLowerCase()
  );

  return match ? match.tratamiento : ["Sin tratamiento específico"];
}