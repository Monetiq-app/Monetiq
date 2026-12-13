// Ship just the browser worker, LSTM variants and the compact English model.
// npm's lockfile pins these files. No receipt bytes go to a model server.
import { copyFile, mkdir } from 'node:fs/promises';
import { basename } from 'node:path';

const assets = [
  'tesseract.js/dist/worker.min.js',
  ...['', 'simd-', 'relaxedsimd-'].map(
    (variant) => `tesseract.js-core/tesseract-core-${variant}lstm.wasm.js`,
  ),
  '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz',
];
await mkdir('public/ocr', { recursive: true });
await Promise.all(assets.map((file) => copyFile('node_modules/' + file, 'public/ocr/' + basename(file))));
