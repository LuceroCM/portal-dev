# Portal DET Veracruz (prototipo funcional)

Interfaz web desarrollada con **Python + Flask, HTML, CSS y JavaScript**. Incluye:
- Planteles: búsqueda por nombre/municipio y filtro por tipo.
- Oferta educativa: apartados de escuelas y carreras, relación por plantel entre los 308 programas y las 26 instituciones, con búsqueda y filtros. El Excel no especifica modalidades.
- Navegación principal fija al desplazarse y pie de página compartido con ubicación, redes, recomendaciones y mapa.
- Planteles: contorno y divisiones municipales de Veracruz basados en el mapa de [amCharts](https://amcharts.com/svg-maps/veracruz-municipalities/) (CC BY 4.0); los marcadores son aproximados por municipio.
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

Abre en el navegador: http://127.0.0.1:5001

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
    ├── maps/veracruz.svg
    ├── css/styles.css
    └── js/app.js
```

## Importante antes de publicar

El catálogo académico se importó desde el Excel proporcionado. La modalidad y los contactos no están especificados en la hoja, por lo que se muestran como pendientes de confirmación. Las escuelas se vinculan a sus carreras usando el nombre de plantel del mismo archivo.

Los PDF entregados son escaneos. El manual corresponde a 2023; verifica la vigencia de la estructura antes de presentarla como actual. El informe de Género se conserva como documento de referencia. Incorpora protocolos vigentes, rutas de atención y contactos oficiales cuando la Unidad los confirme.

El pie de página reproduce los datos de ubicación de la imagen de referencia. Confirma teléfono, domicilio y cifra de visitas con la DET antes de publicar el prototipo como portal oficial. Los marcadores del mapa señalan municipios aproximados, no coordenadas exactas de campus.
