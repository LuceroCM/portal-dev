#from flask import Flask, jsonify, render_template, request
#from data import PLANTELES, PROGRAMAS

from flask import Flask, jsonify, render_template, request, send_from_directory
from data import PLANTELES, PROGRAMAS, QUIENES_SOMOS
app = Flask(__name__)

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
    q = request.args.get("q", "").strip().casefold()
    plantel = request.args.get("plantel", "").strip().casefold()
    results = [
        x for x in PROGRAMAS
        if (not q or q in x["carrera"].casefold() or q in x["area"].casefold())
        and (not plantel or plantel in x["plantel"].casefold())
    ]
    return jsonify(results)

@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "message": "Portal DET Veracruz en funcionamiento"})

@app.get("/api/quienes-somos")
def quienes_somos():
    return jsonify(QUIENES_SOMOS)

@app.get("/documentos/<path:filename>")
def servir_documento(filename):
    return send_from_directory("documentos", filename, as_attachment=False)

if __name__ == "__main__":
    app.run(debug=True, port=5001)
