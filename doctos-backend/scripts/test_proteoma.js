import {
    vincularPatologiaConProteina,
    BuscadorMatematico
} from "../src/modules/modulo_proteoma/proteoma.service.js";

console.log("🧪 PRUEBAS DE MÓDULO PROTEOMA (BIOINFORMÁTICA)");

// 1. Prueba de Vinculación (Agente Relacionador)
console.log("\n1. Probando Agente Relacionador:");
const covidProt = vincularPatologiaConProteina("COVID-19");
console.log(`- Vinculación COVID-19: ${covidProt.nombre} (${covidProt.simbolo})`);

const gripeProt = vincularPatologiaConProteina("Gripe");
console.log(`- Vinculación Gripe: ${gripeProt.nombre} (${gripeProt.simbolo})`);

// 2. Prueba de Búsqueda Matemática (KMP)
console.log("\n2. Probando Búsqueda Matemática (KMP):");
const secuencia = covidProt.secuencia;
const patron = "VLLPLV"; // Parte de la secuencia de Spike
const matches = BuscadorMatematico.buscarPatronKMP(secuencia, patron);
console.log(`- Patrón '${patron}' en Spike: ${matches.length > 0 ? "ENCONTRADO en índice " + matches[0] : "NO ENCONTRADO"}`);

// 3. Prueba de Bio-Hash
console.log("\n3. Probando Bio-Hash:");
const hash = BuscadorMatematico.generarBioHash(secuencia);
console.log(`- Bio-Hash de Spike: ${hash}`);

// 4. Prueba de Peso Molecular
console.log("\n4. Probando Cálculo de Peso Molecular:");
const mw = BuscadorMatematico.calcularPesoDalton(secuencia);
console.log(`- Peso Molecular calculado: ${Math.round(mw)} Da`);

console.log("\n✅ VERIFICACIÓN COMPLETADA");
