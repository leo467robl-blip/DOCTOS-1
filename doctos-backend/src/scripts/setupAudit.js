import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setupAudit() {
    const db = await open({
        filename: path.join(__dirname, "../../database.db"),
        driver: sqlite3.Database
    });

    console.log("🛡️ Configurando Capa de Auditoría...");

    await db.exec(`
    -- 1. Crear tabla de auditoría
    CREATE TABLE IF NOT EXISTS auditoria_datos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fecha TEXT DEFAULT CURRENT_TIMESTAMP,
      tabla_afectada TEXT,
      operacion TEXT,
      id_registro INTEGER
    );

    -- 2. Triggers para PACIENTES
    DROP TRIGGER IF EXISTS audit_pacientes_insert;
    CREATE TRIGGER audit_pacientes_insert AFTER INSERT ON pacientes
    BEGIN
      INSERT INTO auditoria_datos (tabla_afectada, operacion, id_registro)
      VALUES ('pacientes', 'INSERT', NEW.id);
    END;

    DROP TRIGGER IF EXISTS audit_pacientes_update;
    CREATE TRIGGER audit_pacientes_update AFTER UPDATE ON pacientes
    BEGIN
      INSERT INTO auditoria_datos (tabla_afectada, operacion, id_registro)
      VALUES ('pacientes', 'UPDATE', NEW.id);
    END;

    -- 3. Triggers para PERFIL_CLINICO
    DROP TRIGGER IF EXISTS audit_perfil_insert;
    CREATE TRIGGER audit_perfil_insert AFTER INSERT ON perfil_clinico
    BEGIN
      INSERT INTO auditoria_datos (tabla_afectada, operacion, id_registro)
      VALUES ('perfil_clinico', 'INSERT', NEW.id);
    END;

    DROP TRIGGER IF EXISTS audit_perfil_update;
    CREATE TRIGGER audit_perfil_update AFTER UPDATE ON perfil_clinico
    BEGIN
      INSERT INTO auditoria_datos (tabla_afectada, operacion, id_registro)
      VALUES ('perfil_clinico', 'UPDATE', NEW.id);
    END;

    -- 4. Triggers para HISTORIAL
    DROP TRIGGER IF EXISTS audit_historial_insert;
    CREATE TRIGGER audit_historial_insert AFTER INSERT ON historial
    BEGIN
      INSERT INTO auditoria_datos (tabla_afectada, operacion, id_registro)
      VALUES ('historial', 'INSERT', NEW.id);
    END;
  `);

    console.log("✅ Auditoría configurada con éxito (Triggers activos).");
    process.exit();
}

setupAudit();
