import db from "../../config/db.js";

// 🧬 CREAR PACIENTE COMPLETO (CON TRANSACCIÓN)
export async function crearPerfilClinico(data) {
  const { nombre, edad, sexo, riesgo, enfermedades_previas, alergias } = data;

  try {
    // 🧱 INICIAR TRANSACCIÓN
    await db.run("BEGIN TRANSACTION");

    // 1. Crear registro en pacientes
    const resultPaciente = await db.run(
      `INSERT INTO pacientes (nombre) VALUES (?)`,
      [nombre]
    );
    const paciente_id = resultPaciente.lastID;

    // 2. Crear perfil clínico vinculado
    const resultPerfil = await db.run(
      `INSERT INTO perfil_clinico 
      (paciente_id, edad, sexo, riesgo, enfermedades_previas, alergias)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        paciente_id,
        edad || null,
        sexo || null,
        riesgo || "bajo",
        enfermedades_previas || "",
        alergias || ""
      ]
    );

    // ✅ TODO OK: COMMIT
    await db.run("COMMIT");

    return {
      ok: true,
      paciente_id,
      perfil_id: resultPerfil.lastID,
      mensaje: "Paciente y perfil creados con éxito (Atómico)"
    };

  } catch (error) {
    // ❌ ERROR: ROLLBACK
    await db.run("ROLLBACK");
    console.error("ERROR EN TRANSACCIÓN PACIENTE:", error);
    throw error;
  }
}

// 📄 OBTENER PERFIL
export async function obtenerPerfil(paciente_id) {
  return await db.get(
    `SELECT * FROM perfil_clinico WHERE paciente_id = ?`,
    [paciente_id]
  );
}