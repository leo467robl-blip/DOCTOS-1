import fs from "fs";

export function backupData() {
  const fecha = new Date().toISOString().split("T")[0];

  fs.copyFileSync(
    "./src/data/patologias.json",
    `./backup/patologias_${fecha}.json`
  );

  console.log("✅ Backup realizado");
}