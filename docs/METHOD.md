# V.I.D.A. Carta 1.0 method

[Home](../README.en.md) · [Español](METODO.md) · [Results](RESULTS.md)

## What the reader measures

The question is how often the reading at a known cell position agrees with the digital original. This test cannot establish the authenticity of an arbitrary photo, the optical resolution of a lens, its modulation transfer function or the fraction of physical information recovered.

A nominal 180 × 244 mm rectangle is centred on A4 or Letter paper. The registration centres are (10,12), (170,12), (170,232) and (10,232) in mm. Version 1 scores the three binary patches. Markers, the top two edge targets and the grey ramp support alignment checks. The star has a separate descriptive readout. Lettering and stripe groups are for visual inspection.

## Measurement before scoring

1. The browser decodes the photo and honours the orientation it recognises. Processing is limited to 16 MP and 6,000 pixels on the longest side. The working brightness is rounded (54R + 183G + 19B) / 256 on browser values. It is not calibrated linear luminance.
2. A reduced scan looks for dark square frames, a white gap and a 3 × 3 symbol. Thresholds include fixed fractions of the visible range and a local rule. Four boundary transitions refine each centre at analysis resolution.
3. A planar projective transform maps marker centres from the print to the capture. Symbol order, both upper edge contrasts and eleven nominal grey levels are checked. Rejected images return no scores.
4. Each patch can be recentred from paper-to-ink boundaries within ±1.4 mm of each side. Opposite edges must agree. An unreliable axis retains its original registration. Alignment never searches for a better score. Lens distortion and paper curvature can still displace samples.
5. White is the median of a surrounding margin. Black is estimated from local white and marker ink-to-paper ratios. The centre has weight four and each of four diagonal points at ±0.16 pitches on both axes has weight one. Bilinear interpolation precedes normalisation and 8-bit quantisation.

The [reader](../app/measure.js) receives geometry without answers. Values up to 0.36 are black and values from 0.64 are white. Other values are unread. The whole block is unread below 1.2 pixels per cell at the least sampled corner, below 36 grey levels of local contrast on a 0–255 scale, below a normalised 5th to 95th percentile span of 0.15, or if a sample is out of bounds. These are engineering choices, not calibrated probabilities.

## The key

The three 20 mm patches begin at (90,165), (119,165) and (148,165) in mm. For each index j = 0, 1, 2, concatenate the SHA-256 digests of ASCII strings `VIDA01-T{j}-{k}` for k starting at zero. Read the most significant bit of each byte first. The first n² bits, row-major, define the pattern. One is black. The key is public. An algorithm that memorises it can defeat the test.

## Counts and limits

Correct + wrong + unread = n². All percentages use n² as denominator. A fair coin would be right half the time on the positions it guesses. Low errors can also reflect excessive abstention. Read all three numbers.

The A/B view orders wrong below unread below correct. An error becoming an abstention is an improvement in this ordering, not a recovered answer. Inspect the individual measurements and the nine transition counts in JSON. Repeats highlights wrong answers at the same position in both photos. It cannot attribute a cause.

For five nominal radii the star readout gives the median white-minus-black difference over 72 pairs and the number with a positive sign. It is sensitive to sampling, rotation, processing and print quality. It does not select patch readings.

The result includes printing, setup, optics, sensor, processing, export and browser decoding. Repeat with the same setup and treat independent sheets and sessions as experimental units. See the [FADGI technical guidelines](https://www.digitizationguidelines.gov/guidelines/digitize-technical.html) for professional digitisation workflows. This tool does not implement or certify compliance with those guidelines.
