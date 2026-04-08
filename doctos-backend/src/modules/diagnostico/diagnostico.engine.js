import fs, { readFileSync } from "fs";
import path from "path";
import { normalizar } from "../../utils/normalizador.js";

// 🔩 HARD-LINK: Ruta Absoluta Industrial
const PATOLOGIAS_PATH = "d:/Doctos/doctos-backend/src/data/patologias.json";

let patologiasDataset = [];
try {
  if (!fs.existsSync(PATOLOGIAS_PATH)) throw new Error(`CRITICAL: Archivo ${PATOLOGIAS_PATH} no encontrado.`);
  const rawData = readFileSync(PATOLOGIAS_PATH, "utf-8");

  try {
    patologiasDataset = JSON.parse(rawData);
  } catch (parseError) {
    // 🔍 VALIDACIÓN INDUSTRIAL: Encontrar el error exacto
    console.error("❌ ERROR DE SINTAXIS EN DATASET MAESTRO:");
    console.error(`Mensaje: ${parseError.message}`);
    const positionMatch = parseError.message.match(/at position (\d+)/);
    if (positionMatch) {
      const pos = parseInt(positionMatch[1]);
      const context = rawData.substring(Math.max(0, pos - 50), Math.min(rawData.length, pos + 50));
      console.error(`Contexto del error: ...${context}...`);
    }
    throw parseError;
  }

  if (!Array.isArray(patologiasDataset) || patologiasDataset.length === 0) {
    throw new Error("CRITICAL: patologias.json está vacío o corrupto.");
  }

  // 🚀 REINICIO MAESTRO: Mensaje industrial solicitado
  console.log(`📡 Datos maestros cargados con éxito: ${patologiasDataset.length} patologías detectadas.`);

} catch (e) {
  console.error("⛔ [FATAL ERROR] Fallo en la carga de datos maestros:", e.message);
  process.exit(1);
}

// Cargar restricciones biológicas
const restricciones = JSON.parse(
  readFileSync(new URL("../../data/restricciones_biologicas.json", import.meta.url))
);

// Cargar diccionario de sinónimos
const sinonimos = JSON.parse(
  readFileSync(new URL("../../data/diccionario_sinonimos.json", import.meta.url))
);

// 💊 Cargar base de Medicina de Precisión
const proteinasBase = JSON.parse(
  readFileSync(new URL("../modulo_proteoma/proteinas_base.json", import.meta.url))
);
const farmacologiaBase = JSON.parse(
  readFileSync(new URL("../../data/farmacologia_base.json", import.meta.url))
);

// Expoertar dataset para el endpoint de test
export const getPatologiasDataset = () => patologiasDataset;


/**
 * Traduce términos comunes a terminología técnica médica.
 */
export function normalizarSintomas(sintomasEntrada) {
  const mapeo = (sintomasEntrada || []).map(s => {
    const sNorm = normalizar(s);

    // Buscar en el diccionario de sinónimos
    for (const [tecnico, comunes] of Object.entries(sinonimos)) {
      if (normalizar(tecnico) === sNorm) return tecnico;
      if (comunes.some(c => normalizar(c) === sNorm)) {
        console.log(`🔍 NORMALIZACIÓN: '${s}' -> '${tecnico}'`);
        return tecnico;
      }
    }
    return s; // Mantener original si no hay sinónimo
  });

  return [...new Set(mapeo)]; // Eliminar duplicados tras normalización
}

/**
 * Valida y filtra los síntomas de entrada (Ya técnicos).
 * Retorna { sintomasValidos: Array, alertas_coherencia: Array }
 */
export function validarCoherenciaClinica(sintomasTecnicos, perfilPaciente) {
  const alertas = [];
  const { edad, sexo } = perfilPaciente || {};
  const { sexo: reglasSexo, edad: reglasEdad } = restricciones.sintomas_excluyentes || {};

  const sintomasValidos = (sintomasTecnicos || []).filter(s => {
    const sNorm = normalizar(s);

    // 1. Filtrar por Sexo
    for (const [nombre, sexoRequerido] of Object.entries(reglasSexo)) {
      if (normalizar(nombre) === sNorm && sexo && sexo !== sexoRequerido) {
        console.warn(`🛑 FILTRO BIO: Síntoma '${s}' descartado. Incompatible con sexo '${sexo}'.`);
        alertas.push(`Síntoma '${s}' descartado por perfil biológico.`);
        return false;
      }
    }

    // 2. Filtrar por Edad
    for (const [nombre, rango] of Object.entries(reglasEdad)) {
      if (normalizar(nombre) === sNorm && edad !== undefined) {
        const { min, max } = rango;
        if ((min !== undefined && edad < min) || (max !== undefined && edad > max)) {
          console.warn(`🛑 FILTRO BIO: Síntoma '${s}' descartado. Incompatible con edad '${edad}'.`);
          alertas.push(`Síntoma '${s}' descartado por rango etario.`);
          return false;
        }
      }
    }

    return true;
  });

  const sintomasSet = new Set(sintomasValidos.map(s => normalizar(s)));

  // 3. Validar síntomas antagónicos
  for (const par of restricciones.sintomas_antagonicos) {
    const s1 = normalizar(par[0]);
    const s2 = normalizar(par[1]);

    if (sintomasSet.has(s1) && sintomasSet.has(s2)) {
      alertas.push(`Incoherencia detectada: ${par[0]} y ${par[1]} no pueden coexistir.`);
    }
  }

  return {
    sintomasValidos,
    alertas_coherencia: alertas
  };
}

/**
 * Aplica reglas de exclusión biográfica y clínica.
 * Retorna { valida: boolean, motivo: string | null, alerta: string | null }
 */
export function aplicarReglasBiologicas(perfil, patologia, sistemasSet) {
  const { edad, sexo } = perfil || {};
  const nombreEnf = patologia.nombre;
  const categoriaEnf = patologia.categoria;

  // 1. Exclusión por Sexo
  if (restricciones.exclusiones_sexo[nombreEnf] && sexo && restricciones.exclusiones_sexo[nombreEnf] !== sexo) {
    return { valida: false, motivo: `Incompatibilidad de sexo: ${nombreEnf} es exclusivo de ${restricciones.exclusiones_sexo[nombreEnf]}.` };
  }

  // 2. Exclusión por Edad
  if (restricciones.rangos_edad[nombreEnf]) {
    const { min, max, alerta_critica } = restricciones.rangos_edad[nombreEnf];
    if (edad !== undefined) {
      if ((min !== undefined && edad < min) || (max !== undefined && edad > max)) {
        return {
          valida: false,
          motivo: `Incompatibilidad de edad: ${nombreEnf} fuera de rango.`,
          alerta: alerta_critica
        };
      }
    }
  }

  // 3. Exclusión por Sistemas Sanos (Bloqueo Total)
  for (const [sistema, enfermedades] of Object.entries(restricciones.incompatibilidad_sistemas)) {
    if (sistemasSet.has(normalizar(sistema))) {
      if (enfermedades.includes(nombreEnf) || normalizar(categoriaEnf) === normalizar(sistema)) {
        return { valida: false, motivo: `Sistema ${sistema} marcado como SANO.` };
      }
    }
  }

  return { valida: true, motivo: null };
}

/**
 * 💊 MEDICINA DE PRECISIÓN: Sugiere tratamiento basado en dianas proteicas.
 */
export function sugerirTratamientoMolecular(nombreEnfermedad) {
  const proteina = proteinasBase.find(p =>
    p.patologia_relacionada.toLowerCase() === nombreEnfermedad.toLowerCase()
  );

  // Buscar patología en el dataset para obtener metadatos adicionales
  const pato = patologiasDataset.find(p => p.nombre.toLowerCase() === nombreEnfermedad.toLowerCase());

  if (!proteina) return null;

  const farmacos = farmacologiaBase.filter(f => f.target_proteico === proteina.nombre);

  // 🧬 Mapeo Bioinformático v1.4.1: Prioridad Gen -> PDB
  const pdb_file = pato?.archivo_pdb || (proteina.simbolo ? `${proteina.simbolo.toLowerCase()}.pdb` : "protein_default.pdb");

  return {
    proteina_afectada: proteina.nombre,
    simbolo: proteina.simbolo,
    secuencia: proteina.secuencia,
    archivo_pdb: pdb_file,
    peso_molecular: proteina.peso_molecular_da,
    farmacos_sugeridos: farmacos.map(f => ({
      nombre: f.nombre,
      mecanismo: f.mecanismo
    }))
  };
}

/**
 * Calcula la similitud de Dice Coefficient entre dos cadenas.
 */
function calcularSimilitudFuzzy(s1, s2) {
  if (s1 === s2) return 1.0;
  if (s1.length < 2 || s2.length < 2) return s1 === s2 ? 1.0 : 0;
  const bigramas1 = new Set();
  for (let i = 0; i < s1.length - 1; i++) bigramas1.add(s1.substring(i, i + 2));
  const bigramas2 = new Set();
  for (let i = 0; i < s2.length - 1; i++) bigramas2.add(s2.substring(i, i + 2));
  let interseccion = 0;
  for (const b of bigramas1) if (bigramas2.has(b)) interseccion++;
  return (2.0 * interseccion) / (bigramas1.size + bigramas2.size);
}

/**
 * Motor de diagnóstico con pre-procesado técnico y biológico.
 */
export function calcularDiagnostico(patologias, sintomasEntrada, sistemasSanos = [], perfil = {}) {
  // 🔩 Fallback al Dataset Maestro (Hard-Link)
  const patologiasSource = (patologias && patologias.length > 0) ? patologias : patologiasDataset;

  // 🔬 PASO 1: Normalización Agresiva (Sinónimos + Acentos)
  const sintomasNormalizados = (sintomasEntrada || []).map(s => normalizar(s));

  // 🛡️ PASO 2: Coherencia Clínica (Filtro biológico y antagónicos)
  const { sintomasValidos, alertas_coherencia } = validarCoherenciaClinica(sintomasNormalizados, perfil);

  const sistemasSet = new Set((sistemasSanos || []).map(s => normalizar(s)));
  const resultados = [];
  const detalles_validacion = [];
  const sintomasSinMatch = new Set(sintomasValidos);

  for (const p of patologiasSource) {
    // 🛡️ APLICAR REGLAS BIOLÓGICAS (PATHOLOGY FILTER)
    const validacion = aplicarReglasBiologicas(perfil, p, sistemasSet);

    if (!validacion.valida) {
      if (validacion.alerta) alertas_coherencia.push(validacion.alerta);
      detalles_validacion.push({ enfermedad: p.nombre, motivo_descarte: validacion.motivo });
      continue;
    }

    let score = 0;
    let total = 0;
    const sintomasDetectados = [];
    const sintomasFaltantes = [];

    // Cache de síntomas normalizados para la patología
    if (!p._sintomasCache) {
      p._sintomasCache = (p.sintomas || []).map(s => ({
        ...s,
        nombreNorm: (s.nombre || "").toLowerCase().trim()
      }));
    }

    for (const s of p._sintomasCache) {
      total += s.peso || 0;

      let matchRatio = 0;
      let mejorSintomaUsuario = "";

      // 🔥 Búsqueda FUZZY (Threshold 0.7 - Alta Grado de Precisión)
      for (const sUsuario of sintomasValidos) {
        const sUsNorm = normalizar(sUsuario);

        // Prioridad 1: Coincidencia Exacta
        if (sUsNorm === s.nombreNorm) {
          matchRatio = 1.0;
          mejorSintomaUsuario = sUsuario;
          break; // Stop search on exact match
        }

        // Prioridad 2: Similitud Fuzzy
        const sim = calcularSimilitudFuzzy(sUsNorm, s.nombreNorm);
        if (sim > matchRatio) {
          matchRatio = sim;
          mejorSintomaUsuario = sUsuario;
        }
      }

      if (matchRatio >= 0.7) {
        score += s.peso || 0;
        sintomasDetectados.push({ nombre: s.nombre, peso: s.peso, fuzzy: matchRatio < 1.0 });
        sintomasSinMatch.delete(mejorSintomaUsuario);
        if (matchRatio > 0.7 && matchRatio < 1.0) {
          console.log(`🌀 [FUZZY BRIDGE] '${mejorSintomaUsuario}' -> '${s.nombreNorm}' (Sim: ${matchRatio.toFixed(2)})`);
        }
      } else {
        sintomasFaltantes.push(s.nombre);
      }
    }

    if (total === 0) continue;

    let probabilidad = (score / total) * 100;

    if (probabilidad > 0) {
      console.log(`[MATCH] Patología identificada: ${p.nombre.toUpperCase()} (${Math.round(probabilidad)}%)`);
      const molecular = probabilidad > 85 ? sugerirTratamientoMolecular(p.nombre) : null;
      resultados.push({
        enfermedad: p.nombre,
        categoria: p.categoria,
        probabilidad: Math.round(probabilidad),
        explicacion: "Hallazgos compatibles: " + sintomasDetectados.map(s => s.nombre).join(", "),
        faltantes: sintomasFaltantes.slice(0, 3),
        precision_molecular: molecular
      });
    }
  }

  resultados.sort((a, b) => b.probabilidad - a.probabilidad);

  // 🚩 DEBUG LOG si no hay resultados
  if (resultados.length === 0) {
    console.warn(`[DEBUG] No hubo coincidencia para los términos: ${Array.from(sintomasSinMatch).join(", ")}`);
    return {
      diagnosticos: [],
      error_tecnico: `Error: No se encontraron los síntomas [${Array.from(sintomasSinMatch).join(', ')}] en la base de datos de patologías.`,
      sintomas_procesados: sintomasValidos
    };
  }

  return {
    diagnosticos: resultados,
    alertas_coherencia,
    detalles_validacion,
    sintomas_procesados: sintomasValidos
  };
}
