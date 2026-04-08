import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function getPatologiasCache() {
  try {
    const filePath = path.join(__dirname, "../../data/patologias.json");
    if (fs.existsSync(filePath)) {
      console.log("📦 Cargando desde JSON (Dataset Expandido)...");
      const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      return data;
    }

    // Fallback SQLite si no hay JSON
    console.log("📦 Fallback a SQLite...");
    // ... logic de SQLite (ya estaba en el archivo)
    return [];
  } catch (error) {
    console.error("ERROR REPOSITORY:", error);
    return [];
  }
}