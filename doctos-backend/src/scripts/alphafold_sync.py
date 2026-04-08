import json
import os
import urllib.request
import urllib.parse
import time

# Configuración de Rutas Industriales
PATH_PATOLOGIAS = r'd:\Doctos\doctos-backend\src\data\patologias.json'
PATH_STRUCTURES = r'd:\Doctos\doctos-frontend\public\structures'
LOG_FILE = r'd:\Doctos\doctos-backend\src\scripts\alphafold_sync.log'

def log(message):
    timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
    formatted_msg = f"[{timestamp}] {message}"
    print(formatted_msg)
    try:
        with open(LOG_FILE, 'a', encoding='utf-8') as f:
            f.write(formatted_msg + "\n")
    except: pass

def get_uniprot_id(gene_symbol):
    """Mapea Símbolo de Gen -> UniProt ID (Homo Sapiens) usando urllib"""
    query = f"gene:{gene_symbol} AND taxonomy_id:9606"
    encoded_query = urllib.parse.quote(query)
    url = f"https://rest.uniprot.org/uniprotkb/search?query={encoded_query}&format=json"
    try:
        with urllib.request.urlopen(url, timeout=10) as response:
            if response.status == 200:
                data = json.loads(response.read().decode('utf-8'))
                if data.get('results'):
                    return data['results'][0]['primaryAccession']
    except Exception as e:
        log(f"Error buscando UniProt para {gene_symbol}: {str(e)}")
    return None

def download_pdb(uniprot_id, filename):
    """Descarga el PDB desde AlphaFold EBI usando urllib"""
    url = f"https://alphafold.ebi.ac.uk/api/prediction/{uniprot_id}"
    try:
        with urllib.request.urlopen(url, timeout=10) as response:
            if response.status == 200:
                data = json.loads(response.read().decode('utf-8'))
                if data:
                    pdb_url = data[0]['pdbUrl']
                    with urllib.request.urlopen(pdb_url, timeout=15) as pdb_response:
                        if pdb_response.status == 200:
                            dest_path = os.path.join(PATH_STRUCTURES, filename)
                            with open(dest_path, 'wb') as f:
                                f.write(pdb_response.read())
                            return True
    except Exception as e:
        log(f"Error descargando PDB para {uniprot_id}: {str(e)}")
    return False

def main():
    if not os.path.exists(PATH_STRUCTURES):
        os.makedirs(PATH_STRUCTURES)
        log(f"📁 Directorio creado: {PATH_STRUCTURES}")
    
    log("Iniciando Sincronización AlphaFold v1.4.2 (Uppercase-Enforce)...")
    
    try:
        with open(PATH_PATOLOGIAS, 'r', encoding='utf-8') as f:
            patologias = json.load(f)
    except Exception as e:
        log(f"CRITICAL: No se pudo leer patologias.json: {str(e)}")
        return

    stats = {"success": 0, "failed": 0, "skipped": 0}

    for p in patologias:
        gene = p.get('precision_molecular', {}).get('simbolo')
        if not gene:
            stats["skipped"] += 1
            continue
        
        # --- ENFORCE UPPERCASE SYMBOL FILENAME ---
        filename = f"{gene.upper()}.pdb"
        target_path = os.path.join(PATH_STRUCTURES, filename)
        
        if os.path.exists(target_path):
            log(f"Existente: {filename} ya está en el laboratorio.")
            stats["skipped"] += 1
            continue
            
        log(f"Procesando Gen: {gene}...")
        uniprot_id = get_uniprot_id(gene)
        
        if uniprot_id:
            if download_pdb(uniprot_id, filename):
                log(f"Éxito: {gene} -> {filename} guardado.")
                stats["success"] += 1
            else:
                log(f"ERROR: No se pudo descargar PDB para {gene} ({uniprot_id})")
                stats["failed"] += 1
        else:
            log(f"ERROR: No se encontró UniProt ID para el gen {gene}")
            stats["failed"] += 1
        
        # Cortesía con la API
        time.sleep(0.5)

    log(f"Sincronización Completada: {stats['success']} nuevos, {stats['failed']} fallidos, {stats['skipped']} omitidos.")

if __name__ == "__main__":
    main()
