import express from "express";
import { ejecutarDiagnostico } from "../modules/diagnostico/diagnostico.service.js";
import { crearPerfilClinico } from "../modules/pacientes/paciente.service.js";
import { getPatologiasDataset } from "../modules/diagnostico/diagnostico.engine.js";
import db from "../config/db.js";
const router = express.Router();

// 💡 ENDPOINT DE PRUEBA DE VIDA (INDUSTRIAL)
router.get("/test-data", (req, res) => {
  const data = getPatologiasDataset();
  res.json({
    total: data.length,
    sample: data.slice(0, 3)
  });
});

import pacienteRoutes from "../modules/pacientes/paciente.controller.js";
import proteomaRoutes from "../modules/modulo_proteoma/proteoma.controller.js";
router.use("/pacientes", pacienteRoutes);
router.use("/proteoma", proteomaRoutes);

// TEST
router.get("/", (req, res) => {
  res.json({ ok: true });
});


// 👤 CREAR PACIENTE (ATÓMICO)
router.post("/pacientes", async (req, res) => {
  try {
    const { nombre, edad, sexo, riesgo, enfermedades_previas, alergias } = req.body;

    const resultado = await crearPerfilClinico({
      nombre,
      edad,
      sexo,
      riesgo,
      enfermedades_previas,
      alergias
    });

    res.json(resultado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error creando paciente y perfil (vía transacción)" });
  }
});


// 📋 LISTAR PACIENTES
router.get("/pacientes", async (req, res) => {
  const data = await db.all("SELECT * FROM pacientes");
  res.json(data);
});


// 🔍 DIAGNÓSTICO CON PACIENTE
router.post("/diagnostico", async (req, res) => {
  try {
    const resultado = await ejecutarDiagnostico(req.body);
    res.json(resultado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error interno" });
  }
});


// 📜 HISTORIAL GENERAL
router.get("/historial", async (req, res) => {
  try {
    const data = await db.all(
      `SELECT * FROM historial ORDER BY fecha DESC LIMIT 50`
    );
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error historial general" });
  }
});


// 📜 HISTORIAL POR PACIENTE
router.get("/historial/:paciente_id", async (req, res) => {
  try {
    const { paciente_id } = req.params;

    const data = await db.all(
      `SELECT * FROM historial WHERE paciente_id = ? ORDER BY id DESC`,
      [paciente_id]
    );

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error historial" });
  }
});

export default router;