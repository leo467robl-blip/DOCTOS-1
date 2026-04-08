import fs from "fs";

// Cargar diccionario de sinónimos real
const sinonimosPath = new URL("../data/diccionario_sinonimos.json", import.meta.url);
const sinonimos = JSON.parse(fs.readFileSync(sinonimosPath, "utf-8"));

/**
 * Normalización Agresiva: Minúsculas, sin acentos, sin espacios extra.
 */
export function normalizar(texto) {
  if (!texto) return "";

  // 1. Minúsculas + Quitar acentos + Trim
  let limpio = texto
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  // 2. Mapeo por Sinónimos (Búsqueda inversa: común -> técnico)
  for (const [tecnico, comunes] of Object.entries(sinonimos)) {
    const tecnicoNorm = tecnico.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

    if (tecnicoNorm === limpio) return tecnico;

    if (comunes.some(c => c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() === limpio)) {
      return tecnico;
    }
  }

  return limpio;
}