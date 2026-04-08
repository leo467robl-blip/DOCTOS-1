import fs from "fs";
import sqlite3 from "sqlite3";
import { open } from "sqlite";

async function migrar() {
  const db = await open({
    filename: "./database.db",
    driver: sqlite3.Database
  });

  const data = JSON.parse(
    fs.readFileSync("./src/data/patologias.json", "utf-8")
  );

  console.log("📦 Migrando datos...");

  for (const p of data) {
    // Insertar patología
    await db.run(
      `INSERT OR IGNORE INTO patologias (id, nombre, categoria, prevalencia)
       VALUES (?, ?, ?, ?)`,
      [p.id, p.nombre, p.categoria, p.prevalencia]
    );

    // Insertar síntomas
    for (const s of p.sintomas) {
      const result = await db.run(
        `INSERT OR IGNORE INTO sintomas (nombre) VALUES (?)`,
        [s.nombre]
      );

      const sintoma = await db.get(
        `SELECT id FROM sintomas WHERE nombre = ?`,
        [s.nombre]
      );

      await db.run(
        `INSERT OR IGNORE INTO patologia_sintomas 
        (patologia_id, sintoma_id, peso, tipo)
        VALUES (?, ?, ?, ?)`,
        [p.id, sintoma.id, s.peso || 0.5, s.tipo || "comun"]
      );
    }
  }

  console.log("✅ Migración completa");
  await db.close();
}

migrar();