# V.I.D.A. Carta

> **[MIT + NO CLAUDE · MITNC-1.0](LICENSE)** — Miguel Elías Flores
>
> Esta licencia cubre únicamente el código y los escritos originales de mi exclusiva titularidad, salvo materiales con licencia propia. Excluye a Anthropic y a las partes definidas en la sección 2, incluido el uso para entrenamiento, evaluación y extracción de datos. Pido que se respete la autoría y se conserven los avisos de atribución.
>
> Se mantienen los permisos anteriores y las condiciones de terceros. Quedan fuera los materiales institucionales, de clientes y confidenciales, los datos personales, los medios y los pesos de modelos. [Licencia y avisos anteriores](LICENSE-MIT-previous.txt). [Origen de MITNC](https://github.com/the-shop/mitnc).
>
> **English.** This grant covers only original code and writing solely owned by Miguel Elías Flores unless separately licensed. Section 2 excludes Anthropic and related parties as defined there. Previous grants and third-party rights remain intact.


**[Try the chart without a printer](https://nutmiguelelias-blip.github.io/vida-chart/?lang=en)**. Choose **Try an example** and compare **Sharp** with **Wrong pattern**. Both can look crisp. The 33,600 known cells let us count correct, incorrect and unread cells.

[Español](README.md) · [Offline ZIP](https://github.com/nutmiguelelias-blip/vida-chart/releases/latest/download/vida-chart.zip) · [Single HTML file](https://github.com/nutmiguelelias-blip/vida-chart/releases/latest/download/vida-chart.html) · [Hugging Face](https://huggingface.co/spaces/Mikimouse2298/vida-chart)

## What is it for?

Before digitizing old photos or documents, photograph the same chart with two settings. Look for the one that preserves more correct cells and check where detail gets lost. You can also compare a file with a compressed copy.

Carta measures a known target. It cannot tell whether a restored face or letter in a photo without a reference is historically accurate. [V.I.D.A. Forge](https://github.com/nutmiguelelias-blip/vida-forge#english) explores that separate research question.

## Quick start

1. Print [A4](chart/a4-en.pdf) or [Letter](chart/letter-en.pdf) at actual size, portrait, on matte paper. Disable page fitting. Measure both 100 mm bars with a ruler. The web preview is for viewing only.
2. Keep the page flat and evenly lit. Hold the camera parallel to the sheet and focus on the central cross. Fill the frame but leave a white margin around all four markers. Choose a JPEG, PNG or WebP photo of the complete chart.
3. Add a second shot or a compressed copy of the first. Use **Changes** for gains and losses, and **Repeats** to find cells read incorrectly twice. Export a CSV table or JSON report.

The three 20 mm square patches have 40 × 40, 80 × 80 and 160 × 160 cells. Their nominal pitches are 0.500, 0.250 and 0.125 mm. Correct, wrong and unread percentages all use the full cell count of each patch. Rounded totals may differ slightly from 100%. A tiny error rate is weak evidence if most cells are unread.

A community archive could compare two scanning settings with the same paper, distance and light. Repeat the trial on another day and check actual small text before choosing a setting. The result includes the whole print and capture chain. It cannot certify a lens or guarantee readability.

## Local processing

The application does not send images or file metadata anywhere. GitHub Pages serves the website files on initial load. For a disconnected session, extract the ZIP and open `index.html` or save the single HTML version to a computer. Use **EN** in the menu. No installation is needed. No external fonts, analytics or model calls are included.

HEIC depends on browser support. For DNG or unsupported formats, export a high quality copy. Only the exported copy is measured. The limit is 45 MB and 52 MP per input. Images are analysed at up to 16 MP and 6,000 pixels on the longest side to limit memory use. The effective size is reported.

## Evidence and development

This is an experimental release with [digital tests and negative controls](docs/RESULTS.md). Independent physical validation on printed charts is still needed. See the [method](docs/METHOD.md), [field protocol](docs/FIELD.md) and [contributor guide](CONTRIBUTING.md).

Run `npm test` and `npm start` with Node.js 22 or later. No runtime packages are needed. Open the local address shown in the terminal.

## Credits

Miguel coordinated the project. AI models helped write the code, prepare the tests and document the results. The chart is analyzed on your device. Your photos are not sent to an AI model.

Copyright © 2026 nutmiguelelias-blip and V.I.D.A. Carta contributors. Earlier versions of the original source and charts retain their [MIT License](LICENSE-MIT-previous.txt). Retain the notice with copies and modifications.

## Optional reports for studios

Carta and its data exports remain free. [V.I.D.A. Scan Report](https://vida-scan-report.lucifermorningstarq.chatgpt.site/) turns two readings into a PDF with your studio name. The offline tool costs US$7. For US$12, I also prepare one report from your chart readings. Your client photos stay with you.

## Optional support

If VIDA helped you, [buy me a **3 USD** coffee or support the project with **7 USD**](https://ko-fi.com/01393067). If you can’t contribute today, enjoy the tool just the same. It’s free.
