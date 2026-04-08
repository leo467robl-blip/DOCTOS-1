import React, { useState, useEffect } from 'react';

// --- 🎨 ICONOS SVG INTERNOS (Zero Dependencies) ---
const Icons = {
  User: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Activity: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  Database: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5V19A9 3 0 0 0 21 19V5" /><path d="M3 12A9 3 0 0 0 21 12" />
    </svg>
  ),
  Zap: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Dna: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m8 8 8 8" /><path d="m8 16 8-8" /><path d="m15 2-3 3" /><path d="m9 2h6" /><path d="m2 9v6" /><path d="m2 15 3-3" /><path d="m22 9v6" /><path d="m22 15-3-3" /><path d="m15 22-3-3" /><path d="m9 22h6" />
    </svg>
  )
};

// --- 🧪 COMPONENTES DE INTERFAZ ---

const Protein3DViewer = ({ pdbFile, label }) => {
  const viewerRef = React.useRef(null);

  useEffect(() => {
    if (viewerRef.current && pdbFile && window.$3Dmol) {
      const viewer = window.$3Dmol.createViewer(viewerRef.current, {
        backgroundColor: 'black'
      });

      fetch(`/structures/${pdbFile}`)
        .then(res => res.text())
        .then(data => {
          viewer.addModel(data, "pdb");
          viewer.setStyle({}, { cartoon: { color: 'green' } });
          viewer.zoomTo();
          viewer.render();
          viewer.animate({ loop: "backAndForth" });
        })
        .catch(e => console.error("Error loading PDB:", e));

      return () => viewer.clear();
    }
  }, [pdbFile]);

  return (
    <div className="bg-dark border-thin rounded mb-6 overflow-hidden" style={{ borderColor: 'var(--neon-green)', height: '250px' }}>
      <div className="flex justify-between items-center p-2 bg-[#0a0a0a] border-b border-gray-900 text-[10px] text-neon uppercase font-bold">
        <span><Icons.Zap /> {label || '3D_STRUCT_MAP'}</span>
        <span style={{ fontSize: '8px', opacity: 0.5 }}>AlphaFold v2.0 Engine</span>
      </div>
      <div ref={viewerRef} style={{ width: '100%', height: '100%', position: 'relative' }}></div>
    </div>
  );
};

const MatrixTerminalCard = ({ sequence, label }) => {
  const displaySeq = sequence || "Buscando secuencia en base de datos Uniprot...";
  return (
    <div className="bg-dark p-4 border-thin rounded mb-6 font-mono" style={{ borderColor: 'var(--neon-green)', position: 'relative' }}>
      <div className="flex items-center gap-2 mb-2 text-neon text-xs uppercase" style={{ fontWeight: 'bold' }}>
        <Icons.Zap /> {label || 'Visual Lab'}
      </div>
      <div style={{
        maxHeight: '120px',
        overflowY: 'auto',
        fontSize: '0.8rem',
        color: 'var(--neon-green)',
        wordBreak: 'break-all',
        background: '#050505',
        padding: '10px',
        border: '1px dashed var(--neon-green)',
        opacity: sequence ? 1 : 0.5
      }}>
        {displaySeq}
        <span style={{ animation: 'blink 1s step-end infinite', background: 'var(--neon-green)', width: '8px', height: '14px', display: 'inline-block', marginLeft: '4px' }}></span>
      </div>
    </div>
  );
};

const AgenteStatusIndicator = ({ agents }) => {
  const agentList = [
    { id: 'retriever', label: 'Retriever', status: agents?.retriever || 'idle' },
    { id: 'folder', label: 'Folder', status: agents?.folder || 'idle' },
    { id: 'matchmaker', label: 'Matchmaker', status: agents?.matchmaker || 'idle' }
  ];

  return (
    <div className="flex gap-4 items-center bg-black p-2 rounded-full border-thin" style={{ borderColor: '#222' }}>
      {agentList.map(a => (
        <div key={a.id} className="flex items-center gap-2">
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: a.status !== 'idle' ? 'var(--neon-green)' : '#333',
            boxShadow: a.status !== 'idle' ? '0 0 8px var(--neon-green)' : 'none',
            animation: a.status === 'working' ? 'blink 0.5s infinite' : 'none'
          }}></div>
          <span style={{ fontSize: '0.7rem', color: a.status !== 'idle' ? '#fff' : '#666', fontWeight: 'bold' }}>{a.label.toUpperCase()}</span>
        </div>
      ))}
    </div>
  );
};

// --- 🚀 APP PRINCIPAL ---

export default function App() {
  const [nombre, setNombre] = useState('');
  const [edad, setEdad] = useState('');
  const [sexo, setSexo] = useState('');
  const [sintomas, setSintomas] = useState('');
  const [pacientes, setPacientes] = useState([]);
  const [pacienteId, setPacienteId] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [agentes, setAgentes] = useState({ retriever: 'idle', folder: 'idle', matchmaker: 'idle' });
  const [historial, setHistorial] = useState([]);

  const API_BASE = "http://localhost:3000/api";

  // 🛡️ Helper para parseo seguro industrial
  const safeJsonParse = (str) => {
    try { return JSON.parse(str); }
    catch (e) { return { principal: { enfermedad: "ERROR_PARSING" } }; }
  };

  const fetchPacientes = async () => {
    try {
      const res = await fetch(`${API_BASE}/pacientes`);
      const data = await res.json();
      setPacientes(data);
    } catch (e) { /* Error silenciado */ }
  };

  const fetchHistorial = async () => {
    try {
      const res = await fetch(`${API_BASE}/historial`);
      const data = await res.json();
      setHistorial(data);
    } catch (e) { /* Error silenciado */ }
  };

  useEffect(() => {
    fetchPacientes();
    fetchHistorial();
  }, []);

  const ejecutarDiagnostico = async () => {
    if (!sintomas) return;

    // 🧹 Limpieza Atómica
    setIsAnalyzing(true);
    setResultado(null);
    setAgentes({ retriever: 'working', folder: 'idle', matchmaker: 'idle' });

    try {
      const res = await fetch(`${API_BASE}/diagnostico`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paciente_id: pacienteId,
          sintomas: sintomas.split(',').map(s => s.trim()),
          edad: parseInt(edad),
          sexo
        })
      });
      const data = await res.json();

      // 📡 Sincronización de Agentes Reactivos
      setAgentes({ retriever: 'done', folder: 'working', matchmaker: 'working' });

      const hasProtein = data?.principal?.precision_molecular;
      setTimeout(() => setAgentes({
        retriever: 'done',
        folder: 'done',
        matchmaker: hasProtein ? 'done' : 'idle'
      }), 600);

      setResultado(data);
      fetchHistorial();
    } catch (e) {
      setResultado({ error: { tipo: "CRITICO", mensaje: "CONEXION_FAILED" } });
      setAgentes({ retriever: 'idle', folder: 'idle', matchmaker: 'idle' });
    } finally {
      setTimeout(() => setIsAnalyzing(false), 800);
    }
  };

  return (
    <div className="app-container font-sans">
      {/* 🟢 COLUMNA 1: ENTRADA (INPUT PANEL) */}
      <div className="column bg-dark">
        <h1 style={{ color: 'var(--neon-green)', fontSize: '1rem', marginBottom: '1rem', borderBottom: '1px solid #222', paddingBottom: '0.5rem' }}>
          SYSTEM_STATUS: DOCTOS_ONLINE
        </h1>
        <div className="flex items-center gap-2 mb-6 text-neon uppercase font-bold text-xs tracking-widest">
          <Icons.User /> Control de Ingreso
        </div>

        <div className="mb-8">
          <label className="text-xs uppercase opacity-40 mb-2 block">Selección de Perfil</label>
          <select value={pacienteId} onChange={(e) => setPacienteId(e.target.value)}>
            <option value="">-- PACIENTE NUEVO / GENERAL --</option>
            {pacientes?.map(p => (
              <option key={p.id} value={p.id}>{p.nombre} ({p.edad} AÑOS)</option>
            ))}
          </select>

          {!pacienteId && (
            <div className="grid gap-2 mb-6">
              <input placeholder="NOMBRE" value={nombre} onChange={e => setNombre(e.target.value)} />
              <div className="flex gap-2">
                <input placeholder="EDAD" value={edad} onChange={e => setEdad(e.target.value)} />
                <input placeholder="SEXO" value={sexo} onChange={e => setSexo(e.target.value)} />
              </div>
            </div>
          )}
        </div>

        <div className="mb-4">
          <label className="text-xs uppercase opacity-40 mb-2 block">Sintomatología (Detección Bruta)</label>
          <textarea
            value={sintomas}
            onChange={e => setSintomas(e.target.value)}
            placeholder="EJ: DEBILIDAD MUSCULAR, PALIDEZ, ASTENIA..."
            style={{
              width: '100%', height: '120px', background: '#000', border: '1px solid #333',
              color: 'var(--neon-green)', padding: '1rem', borderRadius: '4px',
              fontFamily: 'monospace', fontSize: '0.9rem'
            }}
          />
        </div>

        <button
          onClick={ejecutarDiagnostico}
          disabled={isAnalyzing}
          className="w-full mb-8"
          style={{ background: isAnalyzing ? '#222' : '#fff', color: '#000' }}
        >
          {isAnalyzing ? 'PROCESANDO...' : 'INICIAR DIAGNÓSTICO'}
        </button>

        {/* 📚 HISTORIAL CLÍNICO INDUSTRIAL */}
        <div className="mt-4 border-t border-gray-900 pt-6">
          <div className="flex items-center gap-2 mb-4 text-white opacity-40 uppercase font-bold text-[10px]">
            <Icons.Database /> Historial de Encuentros
          </div>
          <div className="flex flex-col gap-2 overflow-y-auto" style={{ maxHeight: '200px' }}>
            {historial?.length > 0 ? historial.map((h, i) => {
              const histData = safeJsonParse(h.diagnostico_json);
              return (
                <div key={h.id || i} className="p-2 border-thin bg-black rounded text-[10px] flex justify-between">
                  <span className="text-neon">{histData.principal?.enfermedad?.toUpperCase() || 'ERROR_DATA'}</span>
                  <span className="opacity-40">{new Date(h.fecha).toLocaleDateString()}</span>
                </div>
              );
            }) : <span className="text-[10px] opacity-20">Sin registros previos</span>}
          </div>
        </div>

        <div className="mt-auto pt-6 flex justify-between items-center opacity-30 text-xs">
          <span>DOCTOS v1.4.1-AF</span>
          <span>ESTADO: BLOQUEADO</span>
        </div>
      </div>

      {/* ⚪ COLUMNA 2: RESULTADOS CLÍNICOS */}
      <div className="column" style={{ background: '#050505' }}>
        <div className="flex items-center gap-2 mb-6 text-white uppercase font-bold text-xs tracking-widest">
          <Icons.Activity /> Análisis Diferencial
        </div>

        {isAnalyzing ? (
          <div className="flex flex-col gap-4">
            <div className="skeleton" style={{ height: '100px', width: '100%' }}></div>
            <div className="skeleton" style={{ height: '60px', width: '80%' }}></div>
            <div className="skeleton" style={{ height: '200px', width: '100%' }}></div>
          </div>
        ) : (resultado?.principal) ? (
          <div>
            <div className="mb-8">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', lineHeight: '1', color: '#fff' }}>
                    {resultado?.principal?.enfermedad?.toUpperCase()}
                  </h1>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="text-neon" style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                    {resultado?.principal?.probabilidad ?? 0}%
                  </div>
                  <div className="text-xs uppercase opacity-40">Probabilidad</div>
                </div>
              </div>
              <div style={{ height: '6px', background: '#111', width: '100%', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', background: 'var(--neon-green)',
                  width: `${resultado?.principal?.probabilidad ?? 0}%`,
                  transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)'
                }}></div>
              </div>
            </div>

            <div className="bg-dark p-6 border-thin rounded mb-6" style={{ borderColor: '#222' }}>
              <span className="text-xs uppercase opacity-40 block mb-3">Hallazgos Clínicos</span>
              <p style={{ lineHeight: '1.6', fontSize: '1.1rem', color: '#eee' }}>
                {resultado?.principal?.explicacion || "Análisis de sintomatología completado sin observaciones adicionales."}
              </p>
            </div>

            <div className="mb-6">
              <span className="text-xs uppercase opacity-40 block mb-2">Protocolo de Prioridad</span>
              <div className="flex items-center gap-4 p-4 border-thin rounded" style={{ borderColor: resultado.prioridad?.nivel === 'Emergencia' ? '#ff3333' : '#333' }}>
                <div style={{ color: resultado.prioridad?.nivel === 'Emergencia' ? '#ff3333' : 'var(--neon-green)' }}>
                  <Icons.Zap />
                </div>
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: resultado.prioridad?.nivel === 'Emergencia' ? '#ff3333' : '#fff' }}>
                    {resultado.prioridad?.nivel?.toUpperCase() || 'NORMAL'}
                  </div>
                  <div className="text-xs opacity-60">{resultado.accion || 'Seguimiento estándar'}</div>
                </div>
              </div>
            </div>

            {resultado.error && (
              <div className="p-4 mb-6 bg-red-900 bg-opacity-10 border border-red-500 rounded text-red-500 text-sm">
                <div className="flex items-center gap-2 mb-2 font-bold uppercase">
                  <Icons.Zap /> [SYSTEM_ERROR]: {resultado.error.tipo}
                </div>
                {resultado.error.mensaje}
              </div>
            )}

            {resultado.alertas?.length > 0 && (
              <div className="p-3 bg-red-900 bg-opacity-20 border border-red-900 rounded text-red-400 text-xs font-mono">
                <b>[ALERT_SYS]:</b> {resultado.alertas[0].mensaje || resultado.alertas[0]}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full opacity-20 text-center">
            <div className="mb-4" style={{ transform: 'scale(2)' }}><Icons.Database /></div>
            <p className="text-xs uppercase tracking-widest">Esperando datos del laboratorio...</p>
            <p className="text-[10px] mt-2 opacity-50">Ingreso de Sintomatología Requerido</p>
          </div>
        )}

        <div className="mt-auto absolute bottom-6" style={{ width: 'calc(100% / 3 - 4rem)' }}>
          <AgenteStatusIndicator agents={agentes} />
        </div>
      </div>

      {/* 🔵 COLUMNA 3: VISUAL LAB (PRECISIÓN) */}
      <div className="column bg-dark" style={{ borderLeft: '1px solid #1a1a1a' }}>
        <div className="flex items-center gap-2 mb-6 text-blue uppercase font-bold text-xs tracking-widest">
          <Icons.Dna /> Molecular Intelligence
        </div>

        {isAnalyzing ? (
          <div className="flex flex-col gap-4">
            <div className="skeleton" style={{ height: '140px', width: '100%' }}></div>
            <div className="skeleton" style={{ height: '200px', width: '100%' }}></div>
          </div>
        ) : (resultado?.principal?.precision_molecular) ? (
          (!resultado?.principal?.precision_molecular?.secuencia) ? (
            <div className="flex flex-col items-center justify-center h-64 opacity-30 text-center p-6">
              <Icons.Zap />
              <p className="text-xs uppercase mt-4">No hay datos moleculares para esta patología.</p>
            </div>
          ) : (
            <div className="fade-in">
              {/* 🧊 ALPHAFOLD 3D VISUALIZER (v1.4.0) */}
              {resultado?.principal?.precision_molecular?.simbolo ? (
                <Protein3DViewer
                  pdbFile={`${resultado.principal.precision_molecular.simbolo.toUpperCase()}.pdb`}
                  label={`Protein Structure: ${resultado.principal.precision_molecular.proteina_afectada}`}
                />
              ) : (
                <MatrixTerminalCard
                  label="Visual Lab Prot_Map"
                  sequence={resultado?.principal?.precision_molecular?.secuencia}
                />
              )}

              <div className="mb-8">
                <span className="text-xs uppercase opacity-40 block mb-3">Dianas Proteicas</span>
                <div className="grid grid-cols-1 gap-3">
                  <div className="p-3 bg-black border-thin rounded flex justify-between items-center">
                    <span className="opacity-40 text-[10px] uppercase">Proteína</span>
                    <span className="text-blue font-bold tracking-wider">{resultado?.principal?.precision_molecular?.proteina_afectada?.toUpperCase()}</span>
                  </div>
                  <div className="p-3 bg-black border-thin rounded flex justify-between items-center">
                    <span className="opacity-40 text-[10px] uppercase">Símbolo Gen</span>
                    <span className="text-neon font-mono">{resultado?.principal?.precision_molecular?.simbolo}</span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <span className="text-xs uppercase opacity-40 block mb-3">Arsenal Farmacológico</span>
                <div className="border-thin rounded overflow-hidden bg-black">
                  <table className="w-full text-[11px] text-left">
                    <thead className="bg-[#0a0a0a] border-b border-gray-900">
                      <tr>
                        <th className="p-3 uppercase opacity-40 font-bold">Molécula</th>
                        <th className="p-3 uppercase opacity-40 font-bold">Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resultado?.principal?.precision_molecular?.farmacos_sugeridos?.map((f, i) => (
                        <tr key={i} className="border-b border-gray-900 last:border-0 hover:bg-[#080808] transition-colors">
                          <td className="p-3 text-blue font-bold tracking-tight">{f?.nombre?.toUpperCase()}</td>
                          <td className="p-3 opacity-70 italic">{f?.mecanismo}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-8 p-4 bg-blue-900 bg-opacity-5 border border-blue-900 border-opacity-30 text-blue text-[10px] rounded leading-relaxed">
                <b className="block mb-1 text-blue-400">[PROTOCOL NOTICE]</b>
                Terapias sugeridas mediante vinculación algorítmica con target {resultado?.principal?.precision_molecular?.simbolo}. Confirmación clínica mandatoria.
              </div>
            </div>
          )
        ) : (
          <div className="flex flex-col items-center justify-center h-full opacity-10 text-center">
            <div style={{ color: 'var(--electric-blue)', transform: 'scale(1.5)' }} className="mb-4"><Icons.Zap /></div>
            <p className="text-xs uppercase tracking-widest">Perfil molecular no requerido</p>
            <p className="text-[10px] mt-2 opacity-50">{(resultado && !isAnalyzing) ? 'Coincidencia Molecular < 85%' : 'Esperando datos del laboratorio...'}</p>
          </div>
        )}
      </div>
    </div>
  );
}