import app from "./app.js";
import { manageBackup } from "./scripts/backup_manager.js";

const PORT = 3000;

// 📂 Ejecutar Gestor de Respaldos al iniciar
manageBackup();

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});