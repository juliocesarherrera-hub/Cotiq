import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createCanvas, DOMMatrix, ImageData, Path2D } from '@napi-rs/canvas';

Object.assign(globalThis, { DOMMatrix, ImageData, Path2D });
const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
const pdf = await getDocument({ data: new Uint8Array(await readFile(process.argv[2] || 'test-results/roof-test.pdf')), useSystemFonts: false, standardFontDataUrl: resolve('node_modules/pdfjs-dist/standard_fonts')+'/' }).promise;
for (let index = 1; index <= pdf.numPages; index++) {
  const page = await pdf.getPage(index);
  const viewport = page.getViewport({ scale: 1.5 });
  const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
  await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
  await writeFile(`test-results/${process.argv[3] || 'roof'}-pdf-page-${index}.png`, canvas.toBuffer('image/png'));
}
console.log(JSON.stringify({ pages: pdf.numPages, rendered: true }));
