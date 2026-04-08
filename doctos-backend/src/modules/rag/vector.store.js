import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// 🔧 __dirname fix
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 📄 Cargar JSON manualmente (compatible con Node)
const filePath = path.join(__dirname, "../../data/rag_conocimiento.json");
const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));

// 🔥 Similaridad simple
function similitud(a, b) {
  const palabrasA = a.split(" ");
  const palabrasB = b.split(" ");

  const interseccion = palabrasA.filter(p => palabrasB.includes(p));

  return interseccion.length / (palabrasA.length || 1);
}

export function buscarContexto(query) {
  return data
    .map(d => ({
      ...d,
      score: similitud(query.toLowerCase(), d.texto.toLowerCase())
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
}