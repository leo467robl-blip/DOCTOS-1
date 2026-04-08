import { create } from "zustand";

export const useStore = create((set, get) => ({
  sintomas: [],
  sistemasSanos: [],
  resultado: null,
  loading: false,
  requestId: 0,

  setSintomas: (s) => set({ sintomas: s }),
  setSistemas: (s) => set({ sistemasSanos: s }),

  diagnosticar: async () => {
    const id = get().requestId + 1;
    set({ loading: true, requestId: id });

    const res = await fetch("http://localhost:3000/api/diagnostico", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        sintomas: get().sintomas,
        sistemasSanos: get().sistemasSanos
      })
    });

    const data = await res.json();

    // 🔥 PROTECCIÓN RACE CONDITION
    if (id !== get().requestId) return;

    set({
      resultado: data,
      loading: false
    });
  }
}));

import { useStore } from "./store";

function InputSintomas() {
  const sintomas = useStore((s) => s.sintomas);
  const setSintomas = useStore((s) => s.setSintomas);

  const agregar = (valor) => {
    if (!sintomas.includes(valor)) {
      setSintomas([...sintomas, valor]);
    }
  };

  return (
    <input
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          agregar(e.target.value);
          e.target.value = "";
        }
      }}
    />
  );
}
function BotonDiagnostico() {
  const diagnosticar = useStore((s) => s.diagnosticar);
  const loading = useStore((s) => s.loading);

  return (
    <button onClick={diagnosticar} disabled={loading}>
      {loading ? "Analizando..." : "Diagnosticar"}
    </button>
  );
}
import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";
import { useStore } from "./store";

function GraficoProbabilidad() {
  const resultado = useStore((s) => s.resultado);
  const canvasRef = useRef();
  const chartRef = useRef(null);

  useEffect(() => {
    if (!resultado) return;

    // 🔥 destruir gráfico anterior
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext("2d");

    chartRef.current = new Chart(ctx, {
      type: "bar",
      data: {
        labels: resultado.diagnostico.map((d) => d.enfermedad),
        datasets: [
          {
            label: "Probabilidad",
            data: resultado.diagnostico.map((d) => d.probabilidad)
          }
        ]
      }
    });
  }, [resultado]);

  return <canvas ref={canvasRef}></canvas>;
}

function Resultados() {
  const resultado = useStore((s) => s.resultado);

  if (!resultado) return null;

  return (
    <div>
      <h2>Diagnóstico</h2>

      {resultado.diagnostico.slice(0, 3).map((d) => (
        <div key={d.enfermedad}>
          {d.enfermedad} - {d.probabilidad}%
        </div>
      ))}

      <h3>Contexto RAG</h3>
      {resultado.contexto.map((c) => (
        <div key={c.id}>
          {c.id} (score: {c.score.toFixed(2)})
        </div>
      ))}
    </div>
  );
}


