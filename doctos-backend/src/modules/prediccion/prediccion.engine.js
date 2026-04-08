export function analizarTendencia(historial) {
  try {
    if (!historial || historial.length < 2) {
      return {
        riesgo: "bajo",
        tendencia: "sin datos",
        mensaje: "No hay suficiente historial"
      };
    }

    const valores = historial.map(h => {
      try {
        const r = JSON.parse(h.resultado || "{}");
        return r?.principal?.probabilidad || 0;
      } catch {
        return 0;
      }
    });

    const ultimo = valores[0] || 0;
    const anterior = valores[1] || 0;

    let tendencia = "estable";

    if (ultimo > anterior) tendencia = "empeorando";
    else if (ultimo < anterior) tendencia = "mejorando";

    let riesgo = "bajo";

    if (ultimo > 70) riesgo = "alto";
    else if (ultimo > 40) riesgo = "medio";

    let mensaje = "Estado estable";

    if (riesgo === "alto") {
      mensaje = "Paciente en riesgo, considerar evaluación médica";
    } else if (tendencia === "empeorando") {
      mensaje = "El paciente muestra aumento progresivo de gravedad";
    }

    return { riesgo, tendencia, mensaje };

  } catch (error) {
    console.error("ERROR PREDICCION:", error);

    return {
      riesgo: "bajo",
      tendencia: "error",
      mensaje: "Error en análisis"
    };
  }
}