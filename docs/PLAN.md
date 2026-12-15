# Carta 01 · Pruebas previstas para la primera versión

Queremos medir cuánto de un dibujo conocido se conserva al fotografiar la hoja completa. La unidad de evaluación es una celda binaria impresa en uno de tres cuadros de 20 mm de lado. Un acierto cuenta una celda, no representa una línea resuelta en una lente.

## Separación de lectura y respuesta

1. Reconocer las cuatro marcas mediante su geometría y sus símbolos, sin conocer las respuestas de los tres cuadros. Comprobar además referencias de blanco, negro y posición de la carta. Si no hay información suficiente, no asignar porcentajes.
2. Estimar una transformación de perspectiva usando las marcas. Se permite refinar los bordes de las tres zonas usando la transición entre papel y dibujo. Nunca desplazar una zona buscando el mayor parecido con la clave.
3. Decidir blanco, negro o indeterminado sin consultar los bits. Conservar la opción de no leer una zona completa si está demasiado pequeña o sin contraste.
4. Abrir la clave después de la lectura. Informar por separado celdas correctas, incorrectas y sin leer, siempre sobre el total. Un patrón aleatorio ajeno y nítido puede acertar cerca de la mitad por casualidad. Contar también los errores y comparar con ese control.

## Verificaciones

- Comprobar todos los bits, la escala y las cuatro marcas en los cuatro PDF. Usar una segunda lectura de los documentos, aparte de la demostración del navegador.
- Probar giros, perspectiva, escala, desenfoque, sombras y ruido en modelos digitales. Exigir que los cuatro símbolos sean compatibles con una sola colocación, incluso al rotar la hoja. No aceptar una hoja lisa, ruido o una carta sin una marca.
- Cambiar únicamente la clave y verificar que la geometría y las decisiones se mantienen. Probar una región de contraste reducido y otra con patrón ajeno de igual tamaño. Una inversión exacta de polaridad en el recuadro debe producir errores.
- Reservar una batería de transformaciones con semillas distintas para una evaluación posterior a la puesta a punto. Mantener separadas las pruebas de desarrollo y las de evaluación. Conservar los casos fallidos.
- Verificar en navegador local el análisis sin conexiones de red, los dos idiomas, la exportación sin fotos ni nombres, el flujo por teclado, las descargas y el sitio público. No usar el material personal de ninguna persona.

Los criterios son de ingeniería. Una hoja generada digitalmente no permite inferir el rendimiento clínico, forense ni metrológico de un dispositivo. Una validación con papel requiere repetir la impresión y la captura en varias condiciones y anotar el número de hojas y sesiones, además de las celdas.
