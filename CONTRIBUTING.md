# Reproducibilidad y aportaciones / Reproduction and contributions

## Uso local / Local use

Abre el HTML directamente o usa Node 22+ para ejecutar las pruebas sin paquetes adicionales. Open the HTML directly or run the following with Node 22+.

~~~sh
npm test
npm start
~~~

El servidor solo escucha en 127.0.0.1. No hace falta instalar dependencias de npm. The development server is loopback-only. It never receives photos.

## Pruebas / Checks

~~~sh
node scripts/verify.mjs
node scripts/benchmark.cjs > results-main.json
node scripts/benchmark.cjs --fine > results-fine.json
~~~

Para verificar los PDF hace falta el programa pdftoppm de Poppler en PATH. Cada batería genera sus propias matrices en memoria y produce un informe JSON. El objeto images contiene parámetros, fallos y recuentos por caso. Una región omitida tiene cero aciertos y cero errores. Consulta siempre unread y reason.

The PDF checks require Poppler's pdftoppm on PATH. The benchmark scripts print per-case JSON, including any failures. The main and fine series use different seeds. A skipped region has zero correct and zero wrong readings. Always examine unread and reason.

## Regeneración / Rebuilding

Los archivos de distribución se incluyen. Solo para reconstruirlos en una copia de trabajo necesitas Python 3.10+, ReportLab 4.4.9, Poppler y Node. The distributed files are already present. The commands below overwrite generated assets in a working copy. Use a virtual environment for ReportLab.

~~~sh
python -m pip install reportlab==4.4.9
python chart/generate.py
node scripts/example.mjs
node scripts/verify.mjs
npm test
python scripts/package_offline.py
~~~

El generador utiliza fuentes estándar de PDF. Usa la prueba de centros de celda para comprobar el patrón independientemente de cómo tu visor muestre las letras. El script de empaquetado usa solo la biblioteca estándar de Python. Escribe los dos paquetes de uso local y sus huellas SHA-256 en dist/.

The PDF generator refers to standard PDF fonts. Small glyph differences can depend on the renderer. Test cell centres independently. The packaging script needs only the Python standard library and writes two offline packages and their checksums under dist/.

## Publicar un fallo / Reporting issues

Describe el navegador, el tamaño analizado, la hoja, qué paso falló y las cifras agregadas. Nunca incluyas datos personales, fotos privadas, geolocalización ni credenciales. Las pruebas con casos reproducibles y las traducciones son bienvenidas. Conserva el aviso MIT. Si cambias un umbral o la lectura, deja una prueba que pueda fallar con la versión anterior y usa casos separados para la evaluación.

Include browser, analysed dimensions, paper size, steps and aggregate numbers. Do not post personal data, photos of people, location information or credentials. Reproducible cases and translations are welcome. Retain the MIT notice. When modifying thresholds, keep fresh evaluation cases separate from development examples.
