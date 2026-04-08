import sqlite3 from "sqlite3";
import { open } from "sqlite";

async function migrate() {
    const db = await open({
        filename: "./database.db",
        driver: sqlite3.Database
    });

    console.log("🛠️ Iniciando migración de 'historial'...");

    try {
        // 1. Renombrar tabla vieja por seguridad
        await db.exec("ALTER TABLE historial RENAME TO historial_old;");

        // 2. Crear tabla nueva con el esquema requerido
        await db.exec(`
      CREATE TABLE historial (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        paciente_id INTEGER,
        diagnostico TEXT,
        score INTEGER,
        proteina TEXT,
        fecha TEXT DEFAULT CURRENT_TIMESTAMP
      );
    `);

        // 3. Migrar datos básicos si existen
        await db.exec(`
      INSERT INTO historial (paciente_id, diagnostico, fecha)
      SELECT paciente_id, resultado, fecha FROM historial_old;
    `);

        // 4. Limpiar
        await db.exec("DROP TABLE historial_old;");

        console.log("✅ Tabla 'historial' restaurada y expandida correctamente.");
    } catch (error) {
        console.error("❌ Error en la migración:", error.message);
    } finally {
        await db.close();
    }
}

migrate();
nodes:
