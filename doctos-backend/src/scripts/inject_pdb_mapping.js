import fs from 'fs';
import path from 'path';

const filePath = 'd:/Doctos/doctos-backend/src/data/patologias.json';
const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

const updatedData = data.map(p => ({
    ...p,
    archivo_pdb: p.precision_molecular ? `${p.nombre.toLowerCase().replace(/ /g, '_')}.pdb` : "protein_default.pdb"
}));

fs.writeFileSync(filePath, JSON.stringify(updatedData, null, 2));
console.log("Dataset updated with archivo_pdb fields.");
