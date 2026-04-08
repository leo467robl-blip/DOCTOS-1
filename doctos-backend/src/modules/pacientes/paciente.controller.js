import express from "express";
import {
  crearPerfilClinico,
  obtenerPerfil
} from "./paciente.service.js";

const router = express.Router();

// 🧬 CREAR PERFIL
router.post("/perfil", async (req, res) => {
  const result = await crearPerfilClinico(req.body);
  res.json(result);
});

// 📄 OBTENER PERFIL
router.get("/perfil/:id", async (req, res) => {
  const result = await obtenerPerfil(req.params.id);
  res.json(result);
});

export default router;