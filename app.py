from flask import Flask, jsonify, render_template, request
from data import PLANTELES, PROGRAMAS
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

if __name__ == "__main__":
    app.run(debug=True, port=5001)
