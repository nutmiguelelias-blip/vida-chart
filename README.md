# V.I.D.A. Carta

> **[MIT + NO CLAUDE · MITNC-1.0](LICENSE)** — Miguel Elías Flores
>
> Esta licencia cubre únicamente el código y los escritos originales de mi exclusiva titularidad, salvo materiales con licencia propia. Excluye a Anthropic y a las partes definidas en la sección 2, incluido el uso para entrenamiento, evaluación y extracción de datos. Pido que se respete la autoría y se conserven los avisos de atribución.
>
> Se mantienen los permisos anteriores y las condiciones de terceros. Quedan fuera los materiales institucionales, de clientes y confidenciales, los datos personales, los medios y los pesos de modelos. [Licencia y avisos anteriores](LICENSE-MIT-previous.txt). [Origen de MITNC](https://github.com/the-shop/mitnc).
>
> **English.** This grant covers only original code and writing solely owned by Miguel Elías Flores unless separately licensed. Section 2 excludes Anthropic and related parties as defined there. Previous grants and third-party rights remain intact.


**[Prueba la carta sin impresora](https://nutmiguelelias-blip.github.io/vida-chart/)**. Pulsa **Probar con un ejemplo** y compara **Nítida** con **Patrón distinto**. Las dos pueden parecer nítidas. Como conocemos las 33 600 celdas originales, podemos contar cuáles se leen bien, cuáles cambiaron y cuáles quedaron sin leer.

[English](README.en.md) · [Descargar sin conexión](https://github.com/nutmiguelelias-blip/vida-chart/releases/latest/download/vida-chart.zip) · [Un solo HTML](https://github.com/nutmiguelelias-blip/vida-chart/releases/latest/download/vida-chart.html) · [Hugging Face](https://huggingface.co/spaces/Mikimouse2298/vida-chart)

![Lectura del ejemplo de desenfoque, con las celdas inciertas en gris](docs/demo.png)

## ¿Para qué sirve?

Antes de digitalizar fotos antiguas o documentos, fotografía la misma carta con dos ajustes. Compara cuántas celdas correctas conserva cada uno y en qué zonas se pierde detalle. También puedes probar qué cambia al comprimir una copia.

Carta mide la reproducción de un patrón conocido. En una foto antigua sin referencia no puede determinar si una arruga, una letra o una cara restaurada coincide con el original. [V.I.D.A. Forge](https://github.com/nutmiguelelias-blip/vida-forge#para-qué-sirve) investiga esa pregunta en un proyecto independiente.

## En un minuto

- **Con impresora.** Descarga [A4](chart/a4.pdf) o [Carta](chart/carta.pdf). Imprime en vertical, al 100 %, sin ajustar a página. Mide con una regla los dos tramos de 100 mm. No imprimas la vista previa de la web.
- **Con tu cámara.** Apoya la hoja en una superficie plana, usa luz pareja, coloca la cámara paralela al papel, llena el encuadre sin cortar ninguna marca y enfoca la cruz central. Elige una foto JPEG, PNG o WebP de la hoja completa.
- **Con dos fotos.** Compara la original con una copia comprimida. En **Cambios** verás qué posiciones mejoran o empeoran. En **Repeticiones**, el naranja indica dos errores en el mismo lugar. Exporta la tabla CSV o el informe JSON.

La carta está disponible también [en inglés A4](chart/a4-en.pdf) y [en inglés Letter](chart/letter-en.pdf). Se mantienen la geometría y las 33 600 respuestas del patrón 01 R1.

## Cómo leer los resultados

| Celda nominal | Cuadro | Qué se informa |
|---|---|---|
| 0,500 mm | 40 × 40 | Aciertos, errores y celdas sin leer de 1 600 |
| 0,250 mm | 80 × 80 | Las tres categorías de 6 400 |
| 0,125 mm | 160 × 160 | Las tres categorías de 25 600 |

Los porcentajes tienen como denominador todas las celdas del cuadro. Por redondeo pueden no sumar exactamente 100 %. Una imagen en la que casi todo queda sin leer aporta poca evidencia, incluso si la tasa de error es pequeña. El lector localiza las marcas, clasifica las celdas y después consulta la clave.

Mantén el mismo papel, distancia y luz. Antes de elegir una configuración, revisa también documentos de prueba con texto pequeño y repite en otra sesión. El resultado abarca papel, impresora, captura, formato y procesado. No certifica una cámara ni garantiza la legibilidad de un documento.

## Privacidad y compatibilidad

El análisis se ejecuta en el dispositivo. La aplicación no envía imágenes, nombres de archivos ni EXIF. No incorpora analítica, fuentes externas ni servicios de IA. Al visitar la web se solicitan los archivos del sitio a GitHub Pages. Para trabajar totalmente desconectado usa la descarga local. Solo analiza fotografías de la carta.

- Descomprime el ZIP y abre `index.html`, o guarda el [HTML autónomo](https://github.com/nutmiguelelias-blip/vida-chart/releases/latest/download/vida-chart.html) en una computadora. No hay que instalar paquetes.
- HEIC depende del navegador. Para DNG o archivos que no abran, exporta una copia de alta calidad. El resultado corresponde a esa copia. El límite de entrada es 45 MB y 52 MP. El lector reduce a un máximo de 16 MP y 6 000 píxeles por lado para limitar memoria. Indica el tamaño efectivo.
- Es una primera versión experimental. Las [pruebas digitales](docs/RESULTS.md) incluyen controles negativos. Sigue pendiente la validación física en impresoras y cámaras independientes.

## Reproducir, revisar o colaborar

- [Método, supuestos y límites](docs/METODO.md) y [protocolo en papel](docs/FIELD.md).
- [Código de la carta](chart/generate.py), [geometría](app/geometry.js), [lector y evaluación](app/measure.js) y [pruebas](tests).
- Con Node.js 22 o posterior, ejecuta `npm test` y `npm start`. No se requiere `npm install`. Abre la dirección local que aparece en la terminal.
- [Guía de reproducción y contribuciones](CONTRIBUTING.md). Los informes de prueba deben omitir fotografías, nombres, ubicaciones y metadatos.

## Créditos

Miguel coordinó el proyecto. Los modelos de IA ayudaron a escribir el código, preparar las pruebas y documentar los resultados. El análisis de la carta se hace en tu dispositivo. Tus fotos no se envían a un modelo.

Copyright © 2026 nutmiguelelias-blip y colaboradores de V.I.D.A. Carta. El código y las cartas originales de versiones anteriores conservan su [licencia MIT](LICENSE-MIT-previous.txt). Conserva el aviso en las copias y versiones modificadas.

## Informes opcionales para estudios

Carta y la exportación de datos siguen siendo gratuitas. [V.I.D.A. Scan Report](https://vida-scan-report.lucifermorningstarq.chatgpt.site/es) convierte dos lecturas en un PDF con el nombre de tu estudio. La herramienta sin conexión cuesta US$7. Por US$12 también preparo un informe con tus resultados. Solo necesito las lecturas de la carta, sin fotos de clientes.

## Apoyo voluntario

Si VIDA te sirvió, [invítame un café de **3 USD** o apoya el proyecto con **7 USD**](https://ko-fi.com/01393067). Si hoy no puedes, disfruta la herramienta igual. Es gratis.
