import { diagnosticoService } from "./diagnostico.service.js";

export async function diagnosticoController(req, res) {
  try {
    const resultado = await diagnosticoService(req.body);
    res.json(resultado);
  } catch (error) {
    console.error("❌ ERROR:", error);
    res.status(500).json({ error: error.message });
  }
}