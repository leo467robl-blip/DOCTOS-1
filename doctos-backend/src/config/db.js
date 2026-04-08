import sqlite3 from "sqlite3";
import { open } from "sqlite";

// Crear conexión SQLite
const dbPromise = open({
  filename: "./database.db",
  driver: sqlite3.Database,
});

// Exportamos funciones tipo db (no default directo)
export async function getDB() {
  return dbPromise;
}

// Helper directo (para usar como db)
const db = await dbPromise;

// 🛡️ ACTIVAR INTEGRIDAD REFERENCIAL
await db.run("PRAGMA foreign_keys = ON");
console.log("🛡️ SQLite: Foreign Keys activadas.");

// 🛠️ AUTO-MIGRACIÓN: Asegurar esquema de historial
try {
  const tableInfo = await db.all("PRAGMA table_info(historial)");
  const columnNames = tableInfo.map(c => c.name);

  if (!columnNames.includes('diagnostico_json')) {
    console.log("🛠️ Migrando tabla 'historial' a Esquema Industrial (v1.3.2-B)...");
    await db.exec(`
      DROP TABLE IF EXISTS historial_old;
      ALTER TABLE historial RENAME TO historial_old;
      CREATE TABLE historial (
        id TEXT PRIMARY KEY,
        paciente_id INTEGER,
        fecha TEXT DEFAULT CURRENT_TIMESTAMP,
        diagnostico_json TEXT,
        proteina_secuencia TEXT,
        vuelto_clinico TEXT
      );
      -- Migrar datos básicos
      INSERT INTO historial (id, paciente_id, fecha, diagnostico_json)
      SELECT 'legacy_' || id, paciente_id, fecha, '{"legacy":true}' FROM historial_old;
      DROP TABLE historial_old;
    `);
    console.log("✅ Tabla 'historial' industrializada.");
  }
} catch (e) {
  console.warn("⚠️ Error durante auto-migración:", e.message);
}

export default db;