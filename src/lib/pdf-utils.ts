/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PDFDocument } from 'pdf-lib';
import * as pdfjs from 'pdfjs-dist';

// Note: pdfjs worker will be configured in the components that need it
// as the URL approach is more reliable in various environments.

export async function mergeFiles(files: File[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();
  
  for (const file of files) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFDocument.load(arrayBuffer);
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }
  
  return await mergedPdf.save();
}

export async function splitFile(file: File, ranges: { start: number, end: number }[]): Promise<Uint8Array[]> {
  const arrayBuffer = await file.arrayBuffer();
  const sourcePdf = await PDFDocument.load(arrayBuffer);
  const results: Uint8Array[] = [];

  for (const range of ranges) {
    const newPdf = await PDFDocument.create();
    const indices = [];
    for (let i = range.start - 1; i <= range.end - 1; i++) {
      if (i >= 0 && i < sourcePdf.getPageCount()) {
        indices.push(i);
      }
    }
    const copiedPages = await newPdf.copyPages(sourcePdf, indices);
    copiedPages.forEach(page => newPdf.addPage(page));
    results.push(await newPdf.save());
  }

  return results;
}

/**
 * Compresses a PDF by rendering pages to images and re-encoding them.
 * This is a common client-side "compression" technique that effectively reduces size
 * especially for PDFs with high-res photos.
 */
export async function compressPdf(
  file: File, 
  quality: number, 
  onProgress: (progress: number) => void
): Promise<Uint8Array> {
  const arrayBuffer = await file.arrayBuffer();
  
  // Initialize PDF.js
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;
  
  const outputPdf = await PDFDocument.create();
  
  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const scale = 1.5; // Baseline scale
    const viewport = page.getViewport({ scale });
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    canvas.height = viewport.height;
    canvas.width = viewport.width;
    
    await page.render({ canvasContext: context, viewport }).promise;
    
    // Convert canvas to image with specified quality
    const imageDataUrl = canvas.toDataURL('image/jpeg', quality);
    const imageBytes = await fetch(imageDataUrl).then(res => res.arrayBuffer());
    
    // Embed the image in output PDF
    const image = await outputPdf.embedJpg(imageBytes);
    const dims = image.scale(0.5 / scale); // Adjusted for viewport scale
    const newPage = outputPdf.addPage([viewport.width / scale, viewport.height / scale]);
    newPage.drawImage(image, {
      x: 0,
      y: 0,
      width: viewport.width / scale,
      height: viewport.height / scale,
    });
    
    onProgress((i / numPages) * 100);
  }
  
  return await outputPdf.save();
}
