# Portal DET Veracruz (prototipo funcional)

Interfaz web desarrollada con **Python + Flask, HTML, CSS y JavaScript**. Incluye:
- Planteles: búsqueda por nombre/municipio y filtro por tipo.
- Oferta educativa: catálogo de 308 programas y 27 instituciones importados de `DET_Carreras.xlsx`, con búsqueda y filtro por plantel. El Excel no especifica modalidades.
- Unidad de Género: acciones institucionales y acceso al informe PDF proporcionado.
- Dirección: resumen de estructura según el Manual Específico de Organización 2023.
- Identidad gráfica: logotipo oficial extraído de la hoja membretada 2026.

## Ejecutar en Linux (Zorin OS / Ubuntu)

```bash
cd portal_det_veracruz
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Abre en el navegador: http://127.0.0.1:5000

## Estructura

```text
portal_det_veracruz/
├── app.py
├── data.py
├── requirements.txt
├── documentos/
│   ├── manual-organizacion-det-2023.pdf
│   └── actividades-unidad-genero-det.pdf
├── README.md
├── templates/
│   └── index.html
└── static/
    ├── css/styles.css
    └── js/app.js
```

## Importante antes de publicar

El catálogo académico se importó desde el Excel proporcionado. La modalidad no está especificada en la hoja y se indica como “Consultar plantel”. El directorio usa los nombres de sedes presentes en el Excel; agrega direcciones y sitios oficiales cuando estén disponibles.

Los PDF entregados son escaneos. El manual corresponde a 2023; verifica la vigencia de la estructura antes de presentarla como actual. El informe de Género se conserva como documento de referencia. Incorpora protocolos vigentes, rutas de atención y contactos oficiales cuando la Unidad los confirme.

El mapa de Veracruz es una ilustración esquemática y no debe utilizarse como cartografía oficial.
