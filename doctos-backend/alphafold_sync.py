import os
import json
import requests

# --- CONFIGURACIÓN DE RUTAS ---
JSON_PATH = "src/data/patologias.json"
OUTPUT_DIR = "../doctos-frontend/public/structures/"

def download_proteins():
    if not os.path.exists(OUTPUT_DIR):
        os.makedirs(OUTPUT_DIR)
        print(f"📁 Carpeta lista: {OUTPUT_DIR}")

    try:
        with open(JSON_PATH, 'r', encoding='utf-8') as f:
            datos = json.load(f)
            patologias = datos if isinstance(datos, list) else datos.get('patologias', [])
    except Exception as e:
        print(f"❌ Error: No encontré el archivo en {JSON_PATH}")
        return

    print(f"🚀 Analizando {len(patologias)} enfermedades...")

    for p in patologias:
        nombre_enf = p.get('nombre', 'Sin nombre')
        
        # --- EL AJUSTE MAESTRO ---
        # Buscamos el símbolo dentro de 'precision_molecular'
        molecular = p.get('precision_molecular', {})
        gen = molecular.get('simbolo') 
        
        if not gen:
            # Si no hay símbolo molecular (como en la Gripe), saltamos sin error
            continue

        print(f"🧬 Buscando AlphaFold para {nombre_enf} (Gen: {gen})...")
        
        url = f"https://alphafold.ebi.ac.uk/api/prediction/{gen}"
        try:
            r = requests.get(url, timeout=10)
            if r.status_code == 200 and len(r.json()) > 0:
                pdb_url = r.json()[0]['pdbUrl']
                pdb_content = requests.get(pdb_url).content
                with open(os.path.join(OUTPUT_DIR, f"{gen}.pdb"), 'wb') as f_pdb:
                    f_pdb.write(pdb_content)
                print(f"   ✅ ¡ÉXITO! Archivo {gen}.pdb guardado.")
            else:
                print(f"   ❌ No hay modelo 3D en AlphaFold para: {gen}")
        except:
            print(f"   📡 Error de conexión para {gen}")

if __name__ == "__main__":
    download_proteins()