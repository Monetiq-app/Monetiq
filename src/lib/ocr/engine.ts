import type { Worker } from 'tesseract.js';

export type OcrResult = { text: string; confidence: number };

/** Recognition runs locally. Only public worker, WASM and language assets are fetched. */
export async function extractReceiptText(
  file: File,
  onProgress?: (progress: number) => void,
  signal?: AbortSignal,
): Promise<OcrResult> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || !file.size) {
    throw new Error('Please select a non-empty JPG, PNG or WebP image.');
  }
  if (file.size > 10 * 1024 * 1024) throw new Error('Use a receipt image of 10 MB or less.');

  signal?.throwIfAborted();
  const { createWorker } = await import('tesseract.js');
  signal?.throwIfAborted();
  const root = new URL('/ocr/', window.location.origin).href;
  let worker: Worker | undefined;
  let finished = false;
  let fail!: (error: Error) => void;
  const interrupted = new Promise<never>((_, reject) => { fail = reject; });
  const abort = () => fail(new Error('Scan cancelled.'));
  const timeout = window.setTimeout(() => fail(new Error('Scanning timed out.')), 60000);
  signal?.addEventListener('abort', abort, { once: true });

  try {
    onProgress?.(5);
    const starting = createWorker('eng', 1, {
      workerPath: root + 'worker.min.js',
      workerBlobURL: false,
      corePath: root,
      langPath: root,
      cacheMethod: 'none',
      errorHandler: () => fail(new Error('Could not start or complete text recognition.')),
      logger: ({ status, progress }) => {
        if (!finished && status === 'recognizing text') {
          onProgress?.(Math.min(99, 20 + Math.round(progress * 79)));
        }
      },
    }).then((ready) => {
      if (finished) void ready.terminate();
      return ready;
    });
    worker = await Promise.race([starting, interrupted]);
    onProgress?.(20);
    const { data } = await Promise.race([worker.recognize(file), interrupted]);
    if (!data.text.trim()) throw new Error('No readable text was found.');
    onProgress?.(100);
    return { text: data.text.trim(), confidence: data.confidence / 100 };
  } finally {
    finished = true;
    window.clearTimeout(timeout);
    signal?.removeEventListener('abort', abort);
    await worker?.terminate();
  }
}
