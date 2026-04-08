import { config } from "../../config/env.js";

export async function generarEmbedding(texto) {
  if (config.MODO_OFFLINE) {
    throw new Error("Embeddings desactivados en modo offline");
  }

  // Aquí iría OpenAI (solo online)
}