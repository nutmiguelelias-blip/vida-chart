// Una copia digital del PDF sirve como entrada conocida para la demostración.
// Se incluye en el paquete para abrir index.html sin servidor ni conexión.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const chart = fileURLToPath(new URL('../chart/a4.pdf', import.meta.url));
const png = execFileSync('pdftoppm', ['-singlefile', '-r', '254', '-gray', '-png', chart], {
  maxBuffer: 8 * 1024 * 1024
});
if (!png.subarray(1, 4).equals(Buffer.from('PNG'))) throw new Error('Se esperaba una imagen PNG');
const data = 'data:image/png;base64,' + png.toString('base64');
writeFileSync(new URL('../app/print-sample.js', import.meta.url),
  '// Generado por scripts/example.mjs a partir del PDF A4 · 254 ppp.\n' +
  'globalThis.VidaSample = "' + data + '";\n');
console.log('PNG ' + png.readUInt32BE(16) + ' × ' + png.readUInt32BE(20) + ' · ' + png.length + ' bytes');
