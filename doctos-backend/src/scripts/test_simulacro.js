import { calcularDiagnostico } from "../modules/diagnostico/diagnostico.engine.js";
import { readFileSync } from "fs";

// 1. Cargar Patologías
const patologias = JSON.parse(
    readFileSync(new URL("../data/patologias.json", import.meta.url))
);

// 2. Definir Caso de Prueba (Simulacro QA)
const paciente = {
    nombre: "Paciente QA",
    edad: 65,
    sexo: "M"
};

const sintomasUsuario = ["disnea", "angina", "tos"];
const sistemasSanos = ["Respiratorio"]; // 🛡️ Bloqueo crítico solicitado

console.log("--- 🧠 INICIANDO SIMULACRO DE DIAGNÓSTICO OFFLINE ---");
console.log(`Paciente: ${paciente.nombre}, ${paciente.edad} años, Sexo: ${paciente.sexo}`);
console.log(`Síntomas reportados: ${sintomasUsuario.join(", ")}`);
console.log(`Sistemas Sanos declarados: ${sistemasSanos.join(", ")}`);
console.log("----------------------------------------------------\n");

// 3. Ejecutar Motor
const resultado = calcularDiagnostico(patologias, sintomasUsuario, sistemasSanos, paciente);

// 4. Verificación de Resultados
console.log("🔍 AUDITORÍA DE RESULTADOS:");

const cardiovascular = resultado.diagnosticos.find(d => d.categoria === "Cardiovascular");
const respiratorio = resultado.diagnosticos.find(d => d.categoria === "Respiratorio");

console.log(`✅ Patologías Cardiovasculares: ${cardiovascular ? cardiovascular.probabilidad + "%" : "0%"}`);
console.log(`❌ Patologías Respiratorias: ${respiratorio ? respiratorio.probabilidad + "%" : "0% (BLOQUEADAS)"}`);

console.log("\n🛡️ DETALLES DE VALIDACIÓN (Motivos de descarte):");
resultado.detalles_validacion.forEach(d => {
    console.log(`- ${d.enfermedad}: ${d.motivo_descarte}`);
});

console.log("\n🔬 SÍNTOMAS PROCESADOS:");
console.log(resultado.sintomas_procesados);

if (!respiratorio && cardiovascular) {
    console.log("\n🏆 CONCLUSIÓN QA: PASA. El sistema ignoró la 'Tos' para diagnósticos bloqueados y priorizó el cuadro cardiovascular.");
} else {
    console.log("\n⚠️ CONCLUSIÓN QA: FALLA. El motor no aplicó correctamente las restricciones.");
}
