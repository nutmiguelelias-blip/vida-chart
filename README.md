# V.I.D.A. Carta

**¿Se puede leer el detalle o solo parece nítido?** Imprime una hoja con un patrón conocido, toma una foto y comprueba, celda por celda, qué información se conserva. La herramienta sirve para comparar dos ajustes de cámara, dos exportaciones o una imagen antes y después de comprimirla.

**[Abrir la herramienta](https://nutmiguelelias-blip.github.io/vida-chart/)** · [English](README.en.md) · [Descargar sin conexión](https://github.com/nutmiguelelias-blip/vida-chart/releases/latest/download/vida-chart.zip) · [Un solo HTML](https://github.com/nutmiguelelias-blip/vida-chart/releases/latest/download/vida-chart.html) · [Hugging Face](https://huggingface.co/spaces/Mikimouse2298/vida-chart)

![Lectura del ejemplo de desenfoque, con las celdas inciertas en gris](docs/demo.png)

## En un minuto

- **Sin impresora.** Pulsa **Probar con un ejemplo**. Cambia de **Nítida** a **Patrón distinto**. Las dos imágenes pueden tener bordes muy definidos. Solo una contiene las respuestas correctas.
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

**Caso de uso.** Antes de digitalizar un archivo comunitario, fotografía la carta con dos configuraciones. Conserva el mismo papel, distancia y luz. Antes de elegir una, revisa también documentos de prueba con texto pequeño y repite en otra sesión. El resultado abarca papel, impresora, captura, formato y procesado. No certifica una cámara ni garantiza la legibilidad de un documento.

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

Copyright © 2026 nutmiguelelias-blip y colaboradores de V.I.D.A. Carta. [Licencia MIT](LICENSE) para el código y las cartas originales. Conserva el aviso en las copias y versiones modificadas.

## ¿Me invitas un café? ☕

Si esta herramienta te sirvió, [invítame un café de **50 MXN** en Ko-fi](https://ko-fi.com/01393067). ¡Que si no, me muero de hambre! JAJAJAJ 😄

La aportación es voluntaria. La herramienta sigue siendo gratuita y de código abierto.
