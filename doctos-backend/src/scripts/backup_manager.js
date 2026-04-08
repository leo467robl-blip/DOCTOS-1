import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuración
const BACKUP_DIR = path.join(__dirname, "../../backups");
const DB_FILE = path.join(__dirname, "../../database.db");
const MAX_BACKUPS = 5;

/**
 * Gestiona el respaldo de la base de datos con rotación.
 */
export function manageBackup() {
    try {
        console.log("📂 Iniciando Gestor de Respaldos...");

        // 1. Crear carpeta si no existe
        if (!fs.existsSync(BACKUP_DIR)) {
            fs.mkdirSync(BACKUP_DIR, { recursive: true });
            console.log("📁 Carpeta /backups creada.");
        }

        // 2. Generar nombre con fecha/hora
        const ahora = new Date();
        const timestamp = ahora.toISOString().replace(/[:T]/g, "-").split(".")[0];
        const backupName = `backup_${timestamp}.db`;
        const destPath = path.join(BACKUP_DIR, backupName);

        // 3. Copiar base de datos
        if (fs.existsSync(DB_FILE)) {
            fs.copyFileSync(DB_FILE, destPath);
            console.log(`✅ Respaldo creado: ${backupName}`);
        } else {
            console.warn("⚠️ No se encontró database.db para respaldar.");
            return;
        }

        // 4. Rotación (Mantener últimos 5)
        const backups = fs.readdirSync(BACKUP_DIR)
            .filter(f => f.startsWith("backup_") && f.endsWith(".db"))
            .map(f => ({
                name: f,
                time: fs.statSync(path.join(BACKUP_DIR, f)).mtime.getTime()
            }))
            .sort((a, b) => b.time - a.time); // Más recientes primero

        if (backups.length > MAX_BACKUPS) {
            const toDelete = backups.slice(MAX_BACKUPS);
            toDelete.forEach(file => {
                fs.unlinkSync(path.join(BACKUP_DIR, file.name));
                console.log(`🗑️ Backup antiguo eliminado: ${file.name}`);
            });
        }

        console.log(`📊 Total de respaldos almacenados: ${Math.min(backups.length, MAX_BACKUPS)}`);

    } catch (error) {
        console.error("❌ ERROR EN GESTOR DE RESPALDOS:", error);
    }
}
