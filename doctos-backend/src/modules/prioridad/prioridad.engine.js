export function calcularPrioridad(resultado, paciente = null) {
  if (!resultado || !resultado.principal) {
    return {
      nivel: "bajo",
      color: "verde",
      accion: "sin datos suficientes"
    };
  }

  let { probabilidad } = resultado.principal;
  const alertas = resultado.alertas || [];

  // 🔥 AJUSTE POR PACIENTE
  if (paciente) {
    if (paciente.edad > 60) probabilidad += 15;
    if (paciente.riesgo === "alto") probabilidad += 20;
  }

  // 🔴 ALTO
  if (probabilidad > 70 || alertas.some(a => a.tipo === "alto")) {
    return {
      nivel: "alto",
      color: "rojo",
      accion: "acudir a urgencias"
    };
  }

  // 🟡 MODERADO
  if (probabilidad > 40 || alertas.some(a => a.tipo === "moderado")) {
    return {
      nivel: "moderado",
      color: "amarillo",
      accion: "requiere seguimiento médico"
    };
  }

  // 🟢 LEVE
  return {
    nivel: "leve",
    color: "verde",
    accion: "reposo en casa"
  };
}