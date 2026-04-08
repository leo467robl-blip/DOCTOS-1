export function validateInput(req, res, next) {
  const { sintomas } = req.body;

  if (!Array.isArray(sintomas)) {
    return res.status(400).json({
      error: "El campo 'sintomas' debe ser un array"
    });
  }

  if (sintomas.length === 0) {
    return res.status(400).json({
      error: "Debe ingresar al menos un síntoma"
    });
  }

  for (const s of sintomas) {
    if (typeof s !== "string") {
      return res.status(400).json({
        error: "Todos los síntomas deben ser texto"
      });
    }
  }

  next();
}