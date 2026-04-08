import fs from "fs";
import { generarEmbedding } from "../src/modules/rag/embedding.service.js";

const patologias = JSON.parse(
  fs.readFileSync("./src/data/patologias.json")
);

async function main() {
  const resultado = [];

  for (const p of patologias) {
    const texto = `
      ${p.nombre}
      ${p.sintomas.map(s => s.nombre).join(" ")}
      ${p.categoria}
    `;

    const vector = await generarEmbedding(texto);

    resultado.push({
      id: p.id,
      texto,
      vector
    });
  }

  fs.writeFileSync(
    "./src/data/embeddings.json",
    JSON.stringify(resultado, null, 2)
  );
}

main();