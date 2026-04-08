import { initDB } from "../../config/db.js";

export async function getPatologias() {
  const db = await initDB();

  return db.all(`
    SELECT * FROM patologias
  `);
}