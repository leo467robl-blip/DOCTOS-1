import fs from "fs";

let cache = null;

export function getPatologias() {
  if (!cache) {
    console.log("📦 Cargando patologías en memoria...");
    cache = JSON.parse(
      fs.readFileSync("./src/data/patologias.json")
    );
  }
  return cache;
}