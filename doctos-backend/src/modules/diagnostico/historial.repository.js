import sqlite3 from "sqlite3";
import { open } from "sqlite";

async function getDB() {
  return open({
    filename: "./database.db",
    driver: sqlite3.Database
  });
}

export async function guardarHistorial(sintomas, resultado) {
  const db = await getDB();

  await db.run(
    `INSERT INTO historial (sintomas, resultado, fecha)
     VALUES (?, ?, ?)`,
    JSON.stringify(sintomas),
    JSON.stringify(resultado),
    new Date().toISOString()
  );
}

export async function obtenerHistorial() {
  const db = await getDB();

  return db.all(`SELECT * FROM historial ORDER BY id DESC LIMIT 20`);
}