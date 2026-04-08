import { calcularDiagnostico } from "../src/modules/diagnostico/diagnostico.engine.js";
import { readFileSync } from "fs";

console.log("🧪 PRUEBA DE MEDICINA DE PRECISIÓN (TRIGGER > 85%)");

// Cargar patologías para la prueba
const patologias = JSON.parse(
    readFileSync(new URL("../src/data/patologias.json", import.meta.url))
);

// Simular síntomas de COVID-19 con alta probabilidad (> 85%)
const sintomasInput = ["hipertermia", "tos", "astenia", "anosmia"];

const resultado = calcularDiagnostico(patologias, sintomasInput);

const covid = resultado.diagnosticos.find(d => d.enfermedad === "COVID-19");

if (covid) {
    console.log(`\n✅ Diagnóstico: ${covid.enfermedad} (${covid.probabilidad}%)`);

    if (covid.precision_molecular) {
        console.log("🧬 Datos de Medicina de Precisión Encontrados:");
        console.log(`- Proteína Diana: ${covid.precision_molecular.proteina_afectada}`);
        console.log(`- Farmacos sugeridos: ${covid.precision_molecular.farmacos_sugeridos.map(f => f.nombre).join(", ")}`);
        console.log(`- Secuencia (Preview): ${covid.precision_molecular.secuencia.substring(0, 20)}...`);
    } else {
        console.log("❌ ERROR: No se activó la sugerencia molecular a pesar de la alta probabilidad.");
    }
} else {
    console.log("❌ ERROR: No se diagnosticó COVID-19 con los síntomas proporcionados.");
}

console.log("\n🧪 PRUEBA COMPLETADA");
