from flask import Flask, jsonify, render_template, request, send_from_directory
from data import PLANTELES, PROGRAMAS
from pathlib import Path
import unicodedata

app = Flask(__name__)

def normalize(value):
    value = unicodedata.normalize("NFD", str(value or ""))
    return "".join(char for char in value if unicodedata.category(char) != "Mn").casefold().strip()

@app.get("/")
def index():
    return render_template("index.html")

@app.get("/api/planteles")
def planteles():
    q = request.args.get("q", "").strip().casefold()
    tipo = request.args.get("tipo", "").strip().casefold()
    results = [
        p for p in PLANTELES
        if (not q or q in p["nombre"].casefold() or q in p["municipio"].casefold())
        and (not tipo or tipo == p["tipo"].casefold())
    ]
    return jsonify(results)

@app.get("/api/oferta")
def oferta():
    q = normalize(request.args.get("q", ""))
    plantel = normalize(request.args.get("plantel", ""))
    plantel_id = request.args.get("plantel_id", "").strip()
    modalidad = request.args.get("modalidad", "").strip()
    selected_school = next((p for p in PLANTELES if str(p["id"]) == plantel_id), None)
    results = [
        x for x in PROGRAMAS
        if (not q or q in normalize(" ".join(str(x.get(key, "")) for key in ("carrera", "area", "plantel", "nivel", "modalidad"))))
        and (not plantel_id or (selected_school and normalize(x["plantel"]) == normalize(selected_school["nombre"])))
        and (plantel_id or not plantel or plantel in normalize(x["plantel"]))
        and (not modalidad or (not x.get("modalidad") if modalidad == "__unreported__" else normalize(x.get("modalidad")) == normalize(modalidad)))
    ]
    return jsonify(results)

@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "message": "Portal DET Veracruz en funcionamiento"})

@app.get("/documentos/<path:filename>")
def documentos(filename):
    return send_from_directory(Path(app.root_path) / "documentos", filename)

@app.get("/api/quienes-somos")
def quienes_somos():
    return jsonify({
        "mision": {
            "resumen": "Impulsar la educación tecnológica en el estado de Veracruz con calidad, pertinencia social e innovación.",
            "ejes": ["Calidad académica", "Pertinencia regional", "Inclusión"]
        },
        "vision": {
            "resumen": "Consolidar una red de educación tecnológica referente por su vinculación, investigación y formación integral.",
            "ejes": ["Liderazgo educativo", "Vinculación", "Desarrollo sustentable"]
        },
        "historia": [{
            "descripcion": "En 1999 la Coordinación General de Educación Tecnológica coordinó las actividades y los objetivos del Instituto de Capacitación para el Trabajo en el Estado de Veracruz, y alcanzó un total de 10 planteles bajo su coordinación, siendo los siguientes: Tecnológicos, Superiores de Cosamaloapan, Pánuco, Poza Rica, Xalapa, Coatzacoalcos, Tierra Blanca y Álamo Temapache, más los anteriores: San Andrés Tuxtla, Misantla y Tantoyuca.\n\nEn el año 2004 la Coordinación General de Educación Tecnológica cambió su estructura organizacional y su objetivo primordial se vuelve, el dirigir las actividades inherentes a la Educación Superior Tecnológica en el Estado de Veracruz, alcanzando la coordinación de 18 planteles, dentro de los cuales se incrementa con la apertura de los Institutos Tecnológicos Superiores de: Las Choapas, Acayucan, Huatusco, Alvarado, Panuco, Zongolica y por primera vez las Universidades Tecnológicas desde de Veracruz y del Centro de Veracruz, con una matrícula de 15,977 alumnos.\n\nAsí en el año 2006 pasa a ser una Dirección de Educación Tecnológica con las mismas funciones de dirigir y coordinar las actividades de los diferentes planteles de Educación Tecnológica, para lograr el éxito de los Institutos y Universidades Tecnológicas que vuelven a enlazar educativo con todos los sectores de la sociedad, permitiendo evaluar los contenidos de los programas con la finalidad de formar profesionales con los perfiles congruentes al mercado laboral. Y con la apertura de la Universidad de Gutiérrez Zamora se alcanza un total de 16 Institutos Tecnológicos Superiores y 3 Universidades Tecnológicas, incrementando para el ciclo escolar 2008-2009 la matrícula a 23,808 alumnos.\n\nActualmente la Dirección de Educación Tecnológica dirige y coordina las actividades de 21 Institutos Tecnológicos Descentralizados, 3 Universidades Tecnológicas y 1 Universidad Politécnica en el Estado de Veracruz, además de ostentar ser además de contar con diferentes acciones, programas, acciones y metas emanadas de la Secretaría de Educación de Veracruz."
        }],
        "manuales": [{
            "categoria": "ORGANIZACIÓN",
            "titulo": "Manual específico de organización",
            "descripcion": "Documento de referencia organizacional de la Dirección de Educación Tecnológica.",
            "url": "/documentos/manual-organizacion-det-2023.pdf"
        }]
    })

if __name__ == "__main__":
    app.run(debug=True, port=5001)
