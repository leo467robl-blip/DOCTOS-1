import { useEffect, useState } from "react";
import Chart from "chart.js/auto";

export default function DashboardPaciente() {
  const [pacientes, setPacientes] = useState([]);
  const [pacienteId, setPacienteId] = useState(null);
  const [historial, setHistorial] = useState([]);

  const [nombre, setNombre] = useState("");
  const [edad, setEdad] = useState("");
  const [sexo, setSexo] = useState("");

  let chartInstance = window.chartInstance || null;

  // 🔄 cargar pacientes
  const cargarPacientes = () => {
    fetch("http://localhost:3000/api/pacientes")
      .then(res => res.json())
      .then(data => setPacientes(data));
  };

  useEffect(() => {
    cargarPacientes();
  }, []);

  // ➕ crear paciente
  const crearPaciente = async () => {
    if (!nombre || !edad) return alert("Completa los datos");

    await fetch("http://localhost:3000/api/pacientes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ nombre, edad, sexo })
    });

    setNombre("");
    setEdad("");
    setSexo("");

    cargarPacientes();
  };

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

    window.chartInstance = chartInstance;
  };

  return (
    <div style={{ padding: 20, backgroundColor: "#0f172a", minHeight: "100vh", color: "#e2e8f0" }}>
      {/* 🚀 BARRA DE ESTADO DE AGENTES */}
      <div style={{
        display: "flex",
        alignItems: "center",
        background: "#1e293b",
        padding: "10px 20px",
        borderRadius: "30px",
        marginBottom: 20,
        border: "1px solid #334155"
      }}>
        <div style={{
          width: 10,
          height: 10,
          background: "#22c55e",
          borderRadius: "50%",
          marginRight: 10,
          boxShadow: "0 0 10px #22c55e"
        }}></div>
        <span style={{ fontSize: "0.9rem", fontWeight: "bold", color: "#22c55e" }}>
          Agentes en segundo plano: Activos
        </span>
      </div>

      <h2 style={{ color: "#f8fafc" }}>🧠 Dashboard Clínico</h2>

      {/* 👤 FORMULARIO */}
      <div style={{ background: "#1e293b", padding: 20, borderRadius: 10, marginBottom: 20 }}>
        <h3>➕ Nuevo Paciente</h3>
        <input
          placeholder="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          style={{ padding: 8, marginRight: 10, borderRadius: 5, border: "1px solid #334155", background: "#0f172a", color: "#fff" }}
        />
        <input
          placeholder="Edad"
          value={edad}
          onChange={(e) => setEdad(e.target.value)}
          style={{ padding: 8, marginRight: 10, borderRadius: 5, border: "1px solid #334155", background: "#0f172a", color: "#fff" }}
        />
        <input
          placeholder="Sexo"
          value={sexo}
          onChange={(e) => setSexo(e.target.value)}
          style={{ padding: 8, marginRight: 10, borderRadius: 5, border: "1px solid #334155", background: "#0f172a", color: "#fff" }}
        />
        <button onClick={crearPaciente} style={{ padding: "8px 20px", borderRadius: 5, background: "#22c55e", color: "#000", fontWeight: "bold", border: "none", cursor: "pointer" }}>
          Crear
        </button>
      </div>

      {/* 📋 SELECT */}
      <div style={{ marginBottom: 30 }}>
        <h3>Seleccionar paciente</h3>
        <select
          onChange={(e) => setPacienteId(e.target.value)}
          style={{ padding: 10, borderRadius: 5, background: "#1e293b", color: "#fff", border: "1px solid #334155", width: "100%", maxWidth: 400 }}
        >
          <option value="">-- Seleccionar --</option>
          {pacientes.map(p => (
            <option key={p.id} value={p.id}>
              {p.nombre} ({p.edad})
            </option>
          ))}
        </select>
      </div>

      {/* 📊 GRÁFICO */}
      <div style={{ background: "#1e293b", padding: 20, borderRadius: 10, marginBottom: 30 }}>
        <canvas id="chart" />
      </div>

      {/* 📜 HISTORIAL */}
      <h3>📜 Historial Diagnóstico</h3>

      {historial.length === 0 && <p style={{ opacity: 0.6 }}>No hay datos disponibles para este paciente.</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))", gap: 20 }}>
        {historial.map((h, i) => {
          const r = JSON.parse(h.resultado);

          return (
            <div key={i} style={{ background: "#1e293b", padding: 20, borderRadius: 10, border: "1px solid #334155", position: "relative" }}>
              <div style={{ fontSize: "0.8rem", opacity: 0.5, marginBottom: 10 }}>
                {new Date(h.fecha).toLocaleString()}
              </div>

              <h4 style={{ margin: "10px 0", color: "#f8fafc" }}>
                {r.principal?.enfermedad}
                <span style={{ color: "#22c55e", marginLeft: 10 }}>{r.principal?.probabilidad}%</span>
              </h4>

              <p style={{ fontSize: "0.9rem", color: "#94a3b8" }}>{r.principal?.explicacion}</p>

              <div style={{ marginTop: 10, padding: 10, background: "#0f172a", borderRadius: 5, fontSize: "0.85rem" }}>
                <b>Acción sugerida:</b> {r.accion}
              </div>

              {/* 🧪 LABORATORIO VISUAL: MEDICINA DE PRECISIÓN */}
              {r.principal?.precision_molecular && (
                <div style={{
                  marginTop: 20,
                  padding: 15,
                  background: "#000",
                  border: "2px solid #00ff00",
                  borderRadius: 8,
                  color: "#00ff00",
                  fontFamily: "'Courier New', Courier, monospace",
                  boxShadow: "0 0 15px rgba(0, 255, 0, 0.2)"
                }}>
                  <div style={{ borderBottom: "1px solid #00ff00", paddingBottom: 5, marginBottom: 10, display: "flex", justifyContent: "space-between" }}>
                    <span>[VISUAL_LAB_V4.0]</span>
                    <span style={{ animation: "pulse 1.5s infinite" }}>SCANNING...</span>
                  </div>

                  <p style={{ fontSize: "0.9rem", margin: "5px 0" }}>
                    <b>TARGET_PROTEIN:</b> {r.principal.precision_molecular.proteina_afectada.toUpperCase()}
                  </p>

                  <div style={{
                    marginTop: 10,
                    marginBottom: 10,
                    padding: 8,
                    background: "#0a0a0a",
                    fontSize: "0.75rem",
                    border: "1px dashed #00ff00",
                    wordBreak: "break-all",
                    maxHeight: 60,
                    overflowY: "auto"
                  }}>
                    <b>SEQ_DATA:</b><br />
                    {r.principal.precision_molecular.secuencia}
                  </div>

                  <p style={{ fontSize: "0.85rem", marginBottom: 5 }}><b>SUGGESTED_PHARMA:</b></p>
                  <div style={{ fontSize: "0.8rem", paddingLeft: 10 }}>
                    {r.principal.precision_molecular.farmacos_sugeridos.map((f, idx) => (
                      <div key={idx} style={{ marginBottom: 5 }}>
                        - {f.nombre.toUpperCase()}: <span style={{ opacity: 0.8 }}>{f.mecanismo}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: 10, fontSize: "0.7rem", textAlign: "right", opacity: 0.7 }}>
                    BIO_CORRECT_STATUS: OK_MATCH_FOUND
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style>
        {`
          @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.3; }
            100% { opacity: 1; }
          }
        `}
      </style>
    </div>
  );
}