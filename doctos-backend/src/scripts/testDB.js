import sqlite3 from "sqlite3";
import { open } from "sqlite";

const db = await open({
  filename: "./database.db",
  driver: sqlite3.Database
});

// 🔹 Ver patologías
const patologias = await db.all("SELECT * FROM patologias");
console.log("PATOLOGIAS:", patologias);

// 🔹 Ver síntomas
const sintomas = await db.all("SELECT * FROM sintomas");
console.log("SINTOMAS:", sintomas);

// 🔹 Ver relaciones
const rel = await db.all("SELECT * FROM patologia_sintomas");
console.log("RELACIONES:", rel);