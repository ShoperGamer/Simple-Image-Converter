import {
  ConversionResultItem,
  JPEG_QUALITY,
  PDF_SCALE,
  PRINT_JPEG_QUALITY,
  PX_TO_MM,
  SelectedFileItem,
  WEBP_QUALITY
} from './types.js';
import { t } from './i18n.js';
import { ensureJsPdf, ensurePdfJs, ensurePdfLib } from './libs.js';
import {
  applyGrayscale,
  canvasToBlob,
  convertImageToSvg,
  createPdfFromImageDimensions,
  decodeHeicToBlob,
  encodeCanvasToHeicBlob,
  getCanvas,
  isHeicFile,
  processBlobToCanvas,
  releaseCanvas,
  yieldToMain
} from './utils.js';

export type ProgressCallback = (percent: number, message: string) => void;

// ==========================================
// 🗜️ ลดขนาด + รวม PDF (Streaming/Chunking)
// ==========================================
export async function compressAndMergePdf(
  selectedFiles: SelectedFileItem[],
  mode: string,
  onProgress: ProgressCallback
): Promise<ConversionResultItem> {
  const presets: Record<string, { scale: number; quality: number }> = {
    'compress-high':   { scale: 1.0, quality: 0.45 },
    'compress-medium': { scale: 1.4, quality: 0.68 },
    'compress-low':    { scale: 1.8, quality: 0.85 }
  };
  const preset = presets[mode] || presets['compress-medium'];

  const { PDFDocument } = await ensurePdfLib();
  const outPdf = await PDFDocument.create();
  const files = selectedFiles.map(item => item.file);
  const totalOriginalSize = files.reduce((sum, f) => sum + f.size, 0);
  const totalFiles = files.length;

  for (let i = 0; i < totalFiles; i++) {
    const file = files[i];
    if (file.type === 'application/pdf') {
      const pdfjs = await ensurePdfJs();
      const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      try {
        for (let p = 1; p <= pdf.numPages; p++) {
          await yieldToMain();
          const page = await pdf.getPage(p);
          const origViewport = page.getViewport({ scale: 1.0 });
          const renderViewport = page.getViewport({ scale: preset.scale });

          const canvas = getCanvas(
            Math.round(renderViewport.width),
            Math.round(renderViewport.height)
          );
          const ctx = canvas.getContext('2d', { alpha: false }) as
            | CanvasRenderingContext2D
            | OffscreenCanvasRenderingContext2D
            | null;
          if (!ctx) throw new Error('Cannot get 2D context');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          await page.render({ canvasContext: ctx, viewport: renderViewport }).promise;
          page.cleanup();

          const jpgBlob = await canvasToBlob(canvas, 'image/jpeg', preset.quality);
          releaseCanvas(canvas);

          const embeddedImg = await outPdf.embedJpg(await jpgBlob.arrayBuffer());
          const newPage = outPdf.addPage([origViewport.width, origViewport.height]);
          newPage.drawImage(embeddedImg, {
            x: 0,
            y: 0,
            width: origViewport.width,
            height: origViewport.height
          });

          const fileProgress = (i + p / pdf.numPages) / totalFiles;
          const percent = Math.floor(fileProgress * 100);
          onProgress(percent, `${t('compressing_pdf')} (${i + 1}/${totalFiles}) ${percent}%...`);
        }
      } finally {
        await pdf.destroy();
      }
    } else {
      await yieldToMain();
      let imgBlob: Blob = file;
      if (isHeicFile(file)) {
        imgBlob = await decodeHeicToBlob(file, 'image/jpeg', preset.quality);
      }
      const { canvas } = await processBlobToCanvas(imgBlob);
      const jpgBlob = await canvasToBlob(canvas, 'image/jpeg', preset.quality);
      releaseCanvas(canvas);

      const embeddedImg = await outPdf.embedJpg(await jpgBlob.arrayBuffer());
      const newPage = outPdf.addPage([embeddedImg.width, embeddedImg.height]);
      newPage.drawImage(embeddedImg, {
        x: 0,
        y: 0,
        width: embeddedImg.width,
        height: embeddedImg.height
      });

      const percent = Math.floor(((i + 1) / totalFiles) * 100);
      onProgress(percent, `${t('compressing_pdf')} (${i + 1}/${totalFiles}) ${percent}%...`);
    }
  }

  const compressedBytes = await outPdf.save({ useObjectStreams: true });
  const compressedBlob = new Blob([compressedBytes], { type: 'application/pdf' });
  return {
    blob: compressedBlob,
    originalName: files.length === 1 ? files[0].name : 'compressed_document',
    type: 'application/pdf',
    originalSize: totalOriginalSize,
    compressedSize: compressedBlob.size
  };
}

// ==========================================
// 📝 รวม PDF ด้วย pdf-lib
// ==========================================
export async function mergePdfWithPdfLib(
  selectedFiles: SelectedFileItem[],
  isPrintBW: boolean,
  onProgress: ProgressCallback
): Promise<Blob> {
  const { PDFDocument } = await ensurePdfLib();
  const mergedPdf = await PDFDocument.create();
  const files = selectedFiles.map(item => item.file);
  const totalFiles = files.length;

  for (let i = 0; i < totalFiles; i++) {
    await yieldToMain();
    const origFile = files[i];
    const percent = Math.floor(((i + 1) / totalFiles) * 100);

    if (origFile.type === 'application/pdf') {
      onProgress(percent, `${t('merging_pdf')} ${i + 1}/${totalFiles}: ${origFile.name}...`);
      const srcDoc = await PDFDocument.load(await origFile.arrayBuffer());
      const pages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
      pages.forEach((page: any) => mergedPdf.addPage(page));
    } else {
      onProgress(percent, `${t('merging_img')} ${i + 1}/${totalFiles}: ${origFile.name}...`);
      let fileBlob: Blob = origFile;
      if (isHeicFile(origFile)) {
        fileBlob = await decodeHeicToBlob(origFile, 'image/jpeg', JPEG_QUALITY);
      }

      let img: any;
      if (isPrintBW) {
        const { canvas, width, height } = await processBlobToCanvas(fileBlob);
        applyGrayscale(
          canvas.getContext('2d') as
            | CanvasRenderingContext2D
            | OffscreenCanvasRenderingContext2D
            | null,
          width,
          height
        );
        const blob = await canvasToBlob(canvas, 'image/jpeg', PRINT_JPEG_QUALITY);
        releaseCanvas(canvas);
        img = await mergedPdf.embedJpg(await blob.arrayBuffer());
      } else {
        if (fileBlob.type === 'image/jpeg' || fileBlob.type === 'image/jpg') {
          img = await mergedPdf.embedJpg(await fileBlob.arrayBuffer());
        } else if (fileBlob.type === 'image/png') {
          img = await mergedPdf.embedPng(await fileBlob.arrayBuffer());
        } else {
          const { canvas } = await processBlobToCanvas(fileBlob);
          const blob = await canvasToBlob(canvas, 'image/jpeg', JPEG_QUALITY);
          releaseCanvas(canvas);
          img = await mergedPdf.embedJpg(await blob.arrayBuffer());
        }
      }
      const page = mergedPdf.addPage([img.width, img.height]);
      page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    }
  }

  if (mergedPdf.getPageCount() === 0) throw new Error('No content to convert');
  return new Blob([await mergedPdf.save()], { type: 'application/pdf' });
}

// ==========================================
// 🔄 แปลงรูปภาพ / แยกหน้า PDF
// ==========================================
export async function convertFilesBatch(
  selectedFiles: SelectedFileItem[],
  format: string,
  onProgress: ProgressCallback
): Promise<ConversionResultItem[]> {
  const results: ConversionResultItem[] = [];
  const totalFiles = selectedFiles.length;
  const isPerPdf = format === 'perpdf';

  for (let i = 0; i < totalFiles; i++) {
    await yieldToMain();
    const file = selectedFiles[i].file;

    if (file.type === 'application/pdf') {
      const pdfResults = await processPdfInputForConversion(
        file,
        format,
        isPerPdf,
        (pageIdx, totalPages) => {
          const percent = Math.floor(((i + pageIdx / totalPages) / totalFiles) * 100);
          onProgress(percent, `${t('converting_pdf')} ${i + 1}/${totalFiles} (${percent}%)...`);
        }
      );
      results.push(...pdfResults);
    } else {
      let fileBlob: Blob = file;
      const originalName = file.name;
      const inputIsHeic = isHeicFile(file);

      let blob: Blob;
      let ext = format;
      if (format === 'heic' && inputIsHeic) {
        blob = file;
      } else {
        if (inputIsHeic) {
          fileBlob = await decodeHeicToBlob(file, 'image/jpeg', 0.95);
        }

        if (isPerPdf) {
          blob = await convertImageToPdfBlob(fileBlob);
          ext = 'pdf';
        } else if (format === 'svg' && fileBlob.type !== 'image/svg+xml') {
          blob = new Blob([await convertImageToSvg(fileBlob)], { type: 'image/svg+xml' });
        } else if (format === 'svg') {
          blob = fileBlob;
        } else if (format === 'heic') {
          const { canvas } = await processBlobToCanvas(fileBlob);
          blob = await encodeCanvasToHeicBlob(canvas, 0.85);
          releaseCanvas(canvas);
        } else {
          blob = await convertImageFormat(fileBlob, format);
        }
      }

      results.push({
        blob,
        originalName,
        extension: ext,
        type: ext === 'pdf' ? 'application/pdf' : `image/${ext === 'jpg' ? 'jpeg' : ext}`
      });
      const percent = Math.floor(((i + 1) / totalFiles) * 100);
      onProgress(percent, `${t('converting_img')} ${i + 1}/${totalFiles} (${percent}%)...`);
    }
  }

  return results;
}

async function processPdfInputForConversion(
  file: File,
  format: string,
  isPerPdf: boolean,
  onPageProgress: (pageIdx: number, totalPages: number) => void
): Promise<ConversionResultItem[]> {
  const results: ConversionResultItem[] = [];

  if (isPerPdf) {
    const { PDFDocument } = await ensurePdfLib();
    const srcDoc = await PDFDocument.load(await file.arrayBuffer());
    const pageCount = srcDoc.getPageCount();
    for (let j = 0; j < pageCount; j++) {
      await yieldToMain();
      const newDoc = await PDFDocument.create();
      const [copiedPage] = await newDoc.copyPages(srcDoc, [j]);
      newDoc.addPage(copiedPage);
      const blob = new Blob([await newDoc.save()], { type: 'application/pdf' });
      results.push({
        blob,
        originalName: `${file.name}_page${j + 1}`,
        extension: 'pdf',
        type: 'application/pdf'
      });
      onPageProgress(j + 1, pageCount);
    }
    return results;
  }

  const pdfjs = await ensurePdfJs();
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  try {
    for (let j = 1; j <= pdf.numPages; j++) {
      await yieldToMain();
      const page = await pdf.getPage(j);
      const viewport = page.getViewport({ scale: PDF_SCALE });
      const canvas = getCanvas(viewport.width, viewport.height);
      const ctx = canvas.getContext('2d') as
        | CanvasRenderingContext2D
        | OffscreenCanvasRenderingContext2D
        | null;
      if (!ctx) throw new Error('Cannot get 2D context');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      await page.render({ canvasContext: ctx, viewport }).promise;
      page.cleanup();

      let blob: Blob;
      let ext: string;
      let mime: string;
      if (format === 'heic') {
        ext = 'heic';
        mime = 'image/heic';
        blob = await encodeCanvasToHeicBlob(canvas, 0.85);
      } else {
        ext = format;
        mime = format === 'jpg' ? 'image/jpeg' : `image/${format}`;
        blob = await canvasToBlob(canvas, mime, format === 'webp' ? WEBP_QUALITY : JPEG_QUALITY);
      }
      releaseCanvas(canvas);
      results.push({ blob, originalName: `${file.name}_page${j}`, extension: ext, type: mime });
      onPageProgress(j, pdf.numPages);
    }
  } finally {
    await pdf.destroy();
  }
  return results;
}

async function convertImageFormat(file: Blob, format: string): Promise<Blob> {
  const { canvas } = await processBlobToCanvas(file);
  const mime = format === 'jpg' ? 'image/jpeg' : `image/${format}`;
  const blob = await canvasToBlob(canvas, mime, format === 'webp' ? WEBP_QUALITY : JPEG_QUALITY);
  releaseCanvas(canvas);
  return blob;
}

async function convertImageToPdfBlob(file: Blob): Promise<Blob> {
  const { canvas, width, height } = await processBlobToCanvas(file);
  const blob = await canvasToBlob(canvas, 'image/jpeg', JPEG_QUALITY);
  releaseCanvas(canvas);
  const imgData = new Uint8Array(await blob.arrayBuffer());
  const jsPDF = await ensureJsPdf();
  const doc = createPdfFromImageDimensions(jsPDF, width, height);
  doc.addImage(imgData, 'JPEG', 0, 0, width * PX_TO_MM, height * PX_TO_MM, undefined, 'FAST');
  return doc.output('blob');
}
