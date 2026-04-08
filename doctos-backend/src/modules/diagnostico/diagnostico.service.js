import db from "../../config/db.js";
import crypto from "crypto";
import { calcularDiagnostico } from "./diagnostico.engine.js";
import { getPatologiasCache } from "./diagnostico.repository.js";
import { analizarTendencia } from "../prediccion/prediccion.engine.js";
import { generarAlertas } from "../alertas/alertas.engine.js";
import { calcularPrioridad } from "../prioridad/prioridad.engine.js";

export async function ejecutarDiagnostico(body) {
  try {
    const sintomas = Array.isArray(body?.sintomas) ? body.sintomas : [];
    const sistemasSanos = Array.isArray(body?.sistemasSanos) ? body.sistemasSanos : [];
    const paciente_id = body?.paciente_id || null;

    const patologias = await getPatologiasCache();

    // 🧬 OBTENER PERFIL CLÍNICO PARA COHERENCIA
    let perfil = { edad: body?.edad, sexo: body?.sexo };
    if (paciente_id) {
      const perfilDB = await db.get(
        "SELECT edad, sexo FROM perfil_clinico WHERE paciente_id = ?",
        [paciente_id]
      );
      if (perfilDB) {
        perfil = { ...perfil, ...perfilDB };
      }
    }

    const { diagnosticos, alertas_coherencia } = calcularDiagnostico(
      patologias,
      sintomas,
      sistemasSanos,
      perfil
    );

    const principal = diagnosticos.length > 0 ? diagnosticos[0] : null;

    const base = {
      principal,
      gravedad: principal?.probabilidad > 70 ? "alta" : "leve",
      tratamiento: ["reposo", "hidratación", "paracetamol"],
      alertas_coherencia
    };

    // 🚨 ALERTAS
    const alertas = generarAlertas(base);

    // 🧠 PRIORIDAD
    const paciente = paciente_id
      ? await db.get("SELECT * FROM pacientes WHERE id = ?", [paciente_id])
      : null;

    const prioridad = calcularPrioridad(
      {
        principal,
        alertas
      },
      paciente
    );

    let response = {
      ...base,
      accion: prioridad.accion,
      prioridad,
      alertas
    };

    // 💾 AUTO-GUARDADO INDUSTRIAL (v1.3.2-B)
    try {
      const id_seguimiento = crypto.randomUUID();
      const p_id = paciente_id || 0; // 0 para anónimos si se requiere

      await db.run(
        `INSERT INTO historial (id, paciente_id, diagnostico_json, proteina_secuencia, vuelto_clinico)
         VALUES (?, ?, ?, ?, ?)`,
        [
          id_seguimiento,
          p_id,
          JSON.stringify(response),
          principal?.precision_molecular?.secuencia || "N/A",
          "Automático v1.3.2-B"
        ]
      );

      console.log(`💾 [AUTO-SAVE] Registro industrial guardado: ${id_seguimiento} para paciente ${p_id}`);

      if (p_id > 0) {
        const historial = await db.all(
          `SELECT * FROM historial WHERE paciente_id = ? ORDER BY fecha DESC LIMIT 5`,
          [p_id]
        );
        // Mapear historial al formato esperado por el motor de tendencia
        const historialMapeado = historial.map(h => {
          let r = { principal: { enfermedad: "Desconocida", probabilidad: 0 } };
          try { r = JSON.parse(h.diagnostico_json); } catch (e) { }
          return { ...h, resultado: h.diagnostico_json, sintomas: "[]" };
        });
        response.prediccion = analizarTendencia(historialMapeado);
      }

    } catch (saveError) {
      console.error("❌ [DB ERROR] Fallo en auto-guardado industrial:", saveError.message);
      response.error_persistencia = saveError.message;
    }

    return response;

  } catch (error) {
    console.error("ERROR DIAGNOSTICO:", error);
    return { error: "Error interno" };
  }
}