import { recuperarContexto } from "./rag.engine.js";

export async function enriquecerDiagnostico(input) {
  const texto = input.sintomas.join(" ");
  return await recuperarContexto(texto);
}