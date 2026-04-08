export function generarAlertas(resultado) {
  const alertas = [];

  if (!resultado || !resultado.principal) return alertas;

  const { enfermedad, categoria, probabilidad } = resultado.principal;

  const cat = (categoria || "").toLowerCase();

  // 🔴 ALTO RIESGO
  if (probabilidad > 70) {
    alertas.push({
      tipo: "alto",
      mensaje: "Alta probabilidad de enfermedad, acudir a evaluación médica"
    });
  }

  // 🫁 RESPIRATORIO
  if (cat.includes("respiratorio")) {
    alertas.push({
      tipo: "moderado",
      mensaje: "Vigilar dificultad respiratoria o empeoramiento"
    });
  }

  // 🧠 NEUROLÓGICO
  if (cat.includes("neuro")) {
    alertas.push({
      tipo: "leve",
      mensaje: "Evitar luz intensa, ruido y estrés"
    });
  }

  // 🧫 INFECCIOSO GENERAL
  if (enfermedad.toLowerCase().includes("infección")) {
    alertas.push({
      tipo: "moderado",
      mensaje: "Controlar evolución y signos de fiebre persistente"
    });
  }

  return alertas;
}