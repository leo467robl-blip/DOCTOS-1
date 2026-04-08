import express from "express";
import {
    vincularPatologiaConProteina,
    BuscadorMatematico,
    listarProteinas
} from "./proteoma.service.js";

const router = express.Router();

/**
 * GET /proteoma/vincular/:pathology
 * Vincula una patología con una proteína.
 */
router.get("/vincular/:pathology", (req, res) => {
    const result = vincularPatologiaConProteina(req.params.pathology);
    res.json(result);
});

/**
 * POST /proteoma/buscar
 * Busca un patrón matemático de aminoácidos en una proteína específica.
 */
router.post("/buscar", (req, res) => {
    const { proteinSymbol, pattern } = req.body;
    const proteinas = listarProteinas();
    const target = proteinas.find(p => p.simbolo === proteinSymbol);

    if (!target) {
        return res.status(404).json({ error: "Proteína no encontrada." });
    }

    const matches = BuscadorMatematico.buscarPatronKMP(target.secuencia, pattern);
    const mw = BuscadorMatematico.calcularPesoDalton(target.secuencia);
    const bioHash = BuscadorMatematico.generarBioHash(target.secuencia);

    res.json({
        proteina: target.nombre,
        simbolo: target.simbolo,
        vincualcion: target.patologia_relacionada,
        matches_encontrados: matches.length,
        indices: matches,
        propiedades_calculadas: {
            peso_molecular_aproximado_da: Math.round(mw),
            bio_hash_unico: bioHash
        }
    });
});

/**
 * GET /proteoma/listar
 * Lista todas las proteínas disponibles.
 */
router.get("/listar", (req, res) => {
    res.json(listarProteinas());
});

export default router;
