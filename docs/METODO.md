# Método de V.I.D.A. Carta 1.0

[Inicio](../README.md) · [English](METHOD.md) · [Resultados](RESULTS.md)

## Pregunta y alcance

¿En cuántas posiciones de un patrón de respuestas conocidas coincide el valor leído con el original? El lector recibe una foto de la hoja 01 R1. No determina la autenticidad de imágenes arbitrarias. Tampoco calcula una resolución óptica, una función de transferencia de modulación (MTF) ni un porcentaje de información física recuperada.

La geometría se expresa en milímetros nominales dentro de un rectángulo de 180 × 244 mm, centrado en A4 o Carta. Los cuatro centros de registro son (10,12), (170,12), (170,232) y (10,232). La hoja incluye franjas, bordes, estrella, letras, tres mosaicos y escala de grises. La versión 1 puntúa los mosaicos. Usa los marcadores, los bordes superiores y los grises como controles. Incluye una lectura descriptiva de la estrella. Las letras y las franjas quedan para inspección visual.

## Registro y muestreo

1. El navegador decodifica la orientación que reconoce. Se reduce, cuando corresponde, a 16 MP y 6 000 píxeles por lado como máximo. El brillo de trabajo se aproxima por (54R + 183G + 19B) / 256 redondeado en la representación del navegador. No es luminancia física lineal.
2. En una copia reducida se buscan marcos oscuros con un interior blanco y un símbolo binario de 3 × 3. Se prueban umbrales fijos relativos al rango y uno local. La posición final se afina con las transiciones de los cuatro bordes en el tamaño de análisis.
3. Una transformación plana de perspectiva relaciona los centros impresos y fotografiados. Se comprueban el orden de los símbolos, el contraste de los dos bordes superiores y una rampa de once grises. Si falla el registro, se devuelve una explicación sin puntuar.
4. Para cada cuadro se busca la transición entre el papel y la tinta, a ambos lados de cada eje, hasta ±1,4 mm. Se permite trasladar el centro cuando las dos estimaciones son compatibles. No se busca maximizar el número de aciertos. Si falta un borde fiable se conserva la geometría global en ese eje. El papel curvo y la distorsión del objetivo pueden desplazar el muestreo.
5. El blanco local se obtiene de la mediana del margen. El negro se aproxima aplicando al blanco la razón tinta/papel de las marcas. Se toma una media con peso 4 en el centro de la celda y 1 en cada uno de cuatro puntos diagonales a ±0,16 veces el paso por eje. Se interpola entre píxeles y se cuantifica a 8 bits tras normalizar.

## Decisiones antes de abrir la clave

El [lector](../app/measure.js) recibe la geometría sin los bits. Las muestras normalizadas hasta 0,36 se clasifican como negras y desde 0,64 como blancas. El intervalo intermedio queda sin leer. Se deja todo el bloque sin leer cuando el menor paso estimado en sus esquinas es inferior a 1,2 píxeles por celda, cuando el contraste local es inferior a 36 unidades en escala 0–255, cuando el intervalo entre percentiles 5 y 95 es inferior a 0,15 tras normalizar, o si una muestra sale de la imagen. Son umbrales de ingeniería de esta versión, sin calibración probabilística.

Las posiciones de las esquinas superiores izquierdas de los cuadros son (90,165), (119,165) y (148,165). Cada cuadrado mide 20 mm. Los índices de cuadro j son 0, 1 y 2. Se concatenan los bits de SHA-256 de las cadenas ASCII `VIDA01-T{j}-{k}` para k desde cero, empezando por el bit más significativo de cada byte. Se toman las primeras n² posiciones en orden de filas. Un 1 representa tinta negra. La clave es pública, por lo que esta carta fija no sirve de examen secreto para un algoritmo que pueda memorizarla.

## Resultado y controles

A, E y U son aciertos, errores y posiciones sin leer. A + E + U = n². El visor presenta A/n², E/n² y U/n². Si una celda se adivina con una moneda justa, su probabilidad de acierto es 1/2. Un patrón ajeno con alta cobertura puede parecer informativo si se ignoran sus errores. Un 0 % de errores con un 100 % sin leer tampoco demuestra fidelidad.

Al comparar A con B se cuenta la transición de cada celda entre error, duda y acierto, en ese orden. El paso de error a duda evita una afirmación falsa, pero no recupera un acierto. Los recuentos originales y la tabla de nueve transiciones del JSON permiten distinguir los casos. Una misma celda fallada dos veces aparece en **Repeticiones**. El mapa no determina la causa del fallo.

En la estrella se mide, en cinco radios nominales, la diferencia entre el punto blanco y el negro de cada par. Se presenta la mediana de esas 72 diferencias y el número de signos positivos. El muestreo, el giro, el papel y el procesado influyen en esta cifra. La comprobación es auxiliar y no selecciona los aciertos de los mosaicos.

## Uso responsable

El recorrido completo incluye impresión, distancia, óptica, sensor, ajustes de cámara, exportación y decodificación. Cualquiera de ellos puede explicar un error. Repite en condiciones comparables. Trata cada hoja y sesión como unidades experimentales, no cada píxel como un experimento independiente. Para flujos profesionales de digitalización consulta las [guías técnicas de FADGI](https://www.digitizationguidelines.gov/guidelines/digitize-technical.html). Este prototipo no aplica ni acredita ese estándar.
