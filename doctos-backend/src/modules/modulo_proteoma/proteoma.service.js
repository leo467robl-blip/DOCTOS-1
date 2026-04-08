import { readFileSync } from "fs";
import { join } from "path";

// Cargar la base de datos de proteínas (Offline)
const proteinasPath = new URL("./proteinas_base.json", import.meta.url);
const proteinas = JSON.parse(readFileSync(proteinasPath, "utf-8"));

/**
 * AGENTE RELACIONADOR: Vincula patologías con su proteína responsable.
 */
export function vincularPatologiaConProteina(nombrePatologia) {
    const pNorm = nombrePatologia.toLowerCase().trim();
    const match = proteinas.find(p =>
        p.patologia_relacionada.toLowerCase().includes(pNorm) ||
        p.nombre.toLowerCase().includes(pNorm)
    );

    return match || { error: "No se encontró vinculación proteica para esta patología." };
}

/**
 * LÓGICA DE BÚSQUEDA MATEMÁTICA Y BIOINFORMÁTICA OFFLINE
 */
export const BuscadorMatematico = {

    /**
     * Búsqueda de patrón mediante algoritmo Knuth-Morris-Pratt (KMP) - Pura Matemática
     */
    buscarPatronKMP(secuencia, patron) {
        if (patron.length === 0) return 0;

        // Tabla de fallos (Preprocessing)
        const lps = new Array(patron.length).fill(0);
        let len = 0;
        let i = 1;
        while (i < patron.length) {
            if (patron[i] === patron[len]) {
                len++;
                lps[i] = len;
                i++;
            } else {
                if (len !== 0) len = lps[len - 1];
                else {
                    lps[i] = 0;
                    i++;
                }
            }
        }

        // Búsqueda
        let j = 0; // index for patron
        i = 0; // index for secuencia
        const indices = [];
        while (i < secuencia.length) {
            if (patron[j] === secuencia[i]) {
                i++;
                j++;
            }
            if (j === patron.length) {
                indices.push(i - j);
                j = lps[j - 1];
            } else if (i < secuencia.length && patron[j] !== secuencia[i]) {
                if (j !== 0) j = lps[j - 1];
                else i++;
            }
        }
        return indices;
    },

    /**
     * Cálculo de Peso Molecular Aproximado (Matemático)
     */
    calcularPesoDalton(secuencia) {
        const pesos = {
            'A': 89.1, 'R': 174.2, 'N': 132.1, 'D': 133.1, 'C': 121.2,
            'E': 147.1, 'Q': 146.1, 'G': 75.1, 'H': 155.2, 'I': 131.2,
            'L': 131.2, 'K': 146.2, 'M': 149.2, 'F': 165.2, 'P': 115.1,
            'S': 105.1, 'T': 119.1, 'W': 204.2, 'Y': 181.2, 'V': 117.1
        };

        return secuencia.split('').reduce((acc, amino) => {
            return acc + (pesos[amino] || 110); // 110 es el promedio si es desconocido
        }, 0) - (18 * (secuencia.length - 1)); // Restar agua por cada enlace peptídico
    },

    /**
     * Bio-Hash: Representación numérica única de la secuencia (Matemática)
     */
    generarBioHash(secuencia) {
        let hash = 0;
        for (let i = 0; i < secuencia.length; i++) {
            const char = secuencia.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return Math.abs(hash).toString(16).toUpperCase();
    }
};

/**
 * Obtener todas las proteínas de la base
 */
export function listarProteinas() {
    return proteinas;
}
