import { useEffect, useState } from "react";
import Chart from "chart.js/auto";

export default function DashboardPaciente() {
  const [pacientes, setPacientes] = useState([]);
  const [pacienteId, setPacienteId] = useState(null);
  const [historial, setHistorial] = useState([]);

  let chartInstance = null;

  // 🔄 cargar pacientes
  useEffect(() => {
    fetch("http://localhost:3000/api/pacientes")
      .then(res => res.json())
      .then(data => setPacientes(data));
  }, []);

  // 🔄 cargar historial
  useEffect(() => {
    if (!pacienteId) return;

    fetch(`http://localhost:3000/api/historial/${pacienteId}`)
      .then(res => res.json())
      .then(data => {
        setHistorial(data);
        renderChart(data);
      });
  }, [pacienteId]);

  // 📊 gráfico
  const renderChart = (data) => {
    const ctx = document.getElementById("chart");

    if (!ctx) return;

    // destruir gráfico anterior
    if (chartInstance) {
      chartInstance.destroy();
    }

    const labels = data.map(h =>
      new Date(h.fecha).toLocaleDateString()
    );

    const valores = data.map(h => {
      const r = JSON.parse(h.resultado);
      return r.principal?.probabilidad || 0;
    });

    chartInstance = new Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Probabilidad diagnóstico",
            data: valores
          }
        ]
      }
    });
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>🧠 Dashboard Clínico</h2>

      <select onChange={(e) => setPacienteId(e.target.value)}>
        <option>Seleccionar paciente</option>
        {pacientes.map(p => (
          <option key={p.id} value={p.id}>
            {p.nombre} ({p.edad})
          </option>
        ))}
      </select>

      <canvas id="chart" style={{ marginTop: 20 }} />

      <h3>📜 Historial</h3>

      {historial.map((h, i) => {
        const r = JSON.parse(h.resultado);

        return (
          <div key={i} style={{ border: "1px solid #ccc", margin: 10, padding: 10 }}>
            <strong>{new Date(h.fecha).toLocaleString()}</strong>

            <p><b>Diagnóstico:</b> {r.principal?.enfermedad}</p>
            <p><b>Probabilidad:</b> {r.principal?.probabilidad}%</p>
            <p><b>Acción:</b> {r.accion}</p>
          </div>
        );
      })}
    </div>
  );
}