# V.I.D.A. Carta 1.0 · Resultados digitales / Digital results

15 dic 2026 · Node.js 24.20.0 · Windows x64 · [Método](METODO.md) · [Method](METHOD.md)

Son simulaciones con contenido conocido. Cada captura virtual usa una transformación diferente de la misma carta. No hay mediciones de una cámara real ni inferencias poblacionales. Los casos de desarrollo se separaron de esta batería, aunque el simulador y el patrón son públicos.

These are synthetic captures of the same public target, not measurements of a physical camera. Different transformations are not independent scenes. The development cases were separate from this battery.

## Registro / Registration

| Serie / Set | Entradas / Inputs | Hojas reconocidas / Located | Cuadros evaluables por tamaño / Scorable by size (40, 80, 160) |
|---|---:|---:|---|
| Normal | 36 | 36 | 36, 20, 1 |
| Mayor variación / Stress | 12 | 12 | 12, 7, 0 |
| Falta una marca / Missing marker | 12 | 0 | - |
| Más píxeles, adicional / Extra fine-scale set | 12 | 12 | 12, 12, 12 |

Los 60 casos de la serie principal se generan con la semilla 15122026. La prueba adicional con semilla 24012027 se diseñó al observar que la serie normal casi nunca alcanzaba 1,2 píxeles por celda en la matriz más fina. Esa serie nueva tiene más píxeles y menor inclinación. No se modificó el lector entre ambas.

The main seed is 15122026. The extra series, seed 24012027, was added after observing that only one normal case reached the finest sampling threshold. It has more pixels and less tilt. The reader did not change between runs.

## Desenfoque añadido / Added blur

Se compara cada cuadro con una segunda versión suavizada mediante un promedio cuadrado. El radio en píxeles es el entero más cercano a 0,34 veces la escala en píxeles/mm. Las medianas incluyen las abstenciones. La última columna es la mediana de las diferencias por captura y puede diferir de la resta de las dos medianas.

Each input was paired with a box-filtered version. The radius in pixels was the rounded product of 0.34 and the simulated pixels per mm. Medians include abstentions. The final column is a median of paired changes.

| Serie / Set | Celdas por lado / Side | Mediana de aciertos / Median correct | Con desenfoque / Blurred | Caída pareada / Paired loss, pp |
|---|---:|---:|---:|---:|
| Normal | 40 | 100.00% | 63.59% | 36.41 |
| Normal | 80 | 93.25% | 19.08% | 70.24 |
| Normal | 160 | 0.00% | 0.00% | 0.00 |
| Adicional / Extra | 40 | 100.00% | 71.13% | 28.88 |
| Adicional / Extra | 80 | 100.00% | 26.83% | 73.17 |
| Adicional / Extra | 160 | 96.40% | 7.97% | 88.31 |

La ausencia de cambio en la mediana del cuadro de 160 en la primera serie se debe a que el lector se abstuvo en 35 de 36 fotos. Una mediana de cero en este caso expresa falta de cobertura. El estiramiento del papel, los defectos de tinta y el procesado de un teléfono pueden producir resultados distintos.

The first series has zero median change at 160 because 35 of 36 captures were below the sampling threshold. This is a lack of coverage. Paper deformation, ink and phone processing are not fully modelled.

## Controles / Controls

- [Pruebas de unidad](../tests/chart.test.cjs) con clave invertida, lectura sin acceso a la respuesta, patrones ajenos, bloques casi planos, ruido sin marcas, giro, perspectiva, sombra y recorte. [Transiciones A/B](../tests/compare.test.cjs).
- [PDF checks](../scripts/verify.mjs) on all four files. Each reproduced 33,600 binary cell centres, 196 marker samples, 144 radial sectors and 11 grey samples.
- El control **Patrón distinto** genera bits nuevos con una semilla fija. No se exige que el lector adivine su posición. Una coincidencia aislada no prueba que el original sobreviva.
- [Reproducción / Reproduction](../CONTRIBUTING.md) · [Ensayo físico pendiente / Physical test still needed](FIELD.md).
