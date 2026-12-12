import {
  LIBS,
  MAX_IMAGE_DIMENSION,
  PX_TO_MM,
  SelectedFileItem,
  supportsOffscreen
} from './types.js';
import { t } from './i18n.js';
import { ensurePdfJs, loadScript } from './libs.js';

// ==========================================
// 🧹 Memory Manager & Async Yield
// ==========================================
const activeResultUrls = new Set<string>();

export function trackResultUrl(blob: Blob): string {
  const url = URL.createObjectURL(blob);
  activeResultUrls.add(url);
  return url;
}

export function revokeAllResultUrls(): void {
  activeResultUrls.forEach(url => URL.revokeObjectURL(url));
  activeResultUrls.clear();
}

export function revokeItemThumbnail(item: SelectedFileItem): void {
  if (item.thumbnail && item.isObjectUrl) {
    URL.revokeObjectURL(item.thumbnail);
  }
}

export function releaseCanvas(canvas: HTMLCanvasElement | OffscreenCanvas): void {
  canvas.width = 0;
  canvas.height = 0;
}

export const yieldToMain = (): Promise<void> =>
  new Promise(resolve => {
    if (typeof requestAnimationFrame !== 'undefined') {
      requestAnimationFrame(() => setTimeout(resolve, 0));
    } else {
      setTimeout(resolve, 0);
    }
  });

export const getErrorMessage = (err: unknown): string =>
  err instanceof Error ? err.message : String(err);

// ==========================================
// 🔢 File Sorting & Formatting Helpers
// ==========================================
export function extractLeadingNumber(filename: string): number | null {
  const match = filename.trim().match(/^(\d+)\s*(?:[.\)\-_]|\s)/);
  return match ? parseInt(match[1], 10) : null;
}

export function sortSelectedFileItems(items: SelectedFileItem[]): void {
  if (items.length < 2) return;
  items.sort((a, b) => {
    const numA = extractLeadingNumber(a.file.name);
    const numB = extractLeadingNumber(b.file.name);
    if (numA !== null && numB !== null) {
      if (numA !== numB) return numA - numB;
    } else if (numA !== null) {
      return -1;
    } else if (numB !== null) {
      return 1;
    }
    return a.file.name.localeCompare(b.file.name, undefined, {
      numeric: true,
      sensitivity: 'base'
    });
  });
}

export function isHeicFile(file: File): boolean {
  const name = file.name.toLowerCase();
  return (
    file.type === 'image/heic' ||
    file.type === 'image/heif' ||
    name.endsWith('.heic') ||
    name.endsWith('.heif')
  );
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

export function generateDefaultFilename(): string {
  return `converted_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`;
}

// ==========================================
// 🖼️ Canvas, Image & HEIC Helpers
// ==========================================
export function getCanvas(width: number, height: number): HTMLCanvasElement | OffscreenCanvas {
  if (supportsOffscreen) return new OffscreenCanvas(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export async function canvasToBlob(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  type: string,
  quality?: number
): Promise<Blob> {
  if (supportsOffscreen && 'convertToBlob' in canvas) {
    return await canvas.convertToBlob({ type, quality });
  }
  return new Promise<Blob>((resolve, reject) => {
    (canvas as HTMLCanvasElement).toBlob(
      blob => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas toBlob failed'));
      },
      type,
      quality
    );
  });
}

export function getOptimalDimensions(width: number, height: number) {
  if (width <= MAX_IMAGE_DIMENSION && height <= MAX_IMAGE_DIMENSION) {
    return { width, height };
  }
  const ratio = Math.min(MAX_IMAGE_DIMENSION / width, MAX_IMAGE_DIMENSION / height);
  return { width: Math.round(width * ratio), height: Math.round(height * ratio) };
}

export async function processBlobToCanvas(fileBlob: Blob) {
  if (typeof createImageBitmap !== 'undefined' && fileBlob.type !== 'image/svg+xml') {
    try {
      const bitmap = await createImageBitmap(fileBlob);
      try {
        const { width, height } = getOptimalDimensions(bitmap.width, bitmap.height);
        const canvas = getCanvas(width, height);
        const ctx = canvas.getContext('2d', { alpha: false }) as
          | CanvasRenderingContext2D
          | OffscreenCanvasRenderingContext2D
          | null;
        if (!ctx) throw new Error('Cannot get 2D context');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bitmap, 0, 0, width, height);
        return { canvas, width, height };
      } finally {
        bitmap.close();
      }
    } catch {
      // Fallback below
    }
  }

  const tempUrl = URL.createObjectURL(fileBlob);
  try {
    const img = new Image();
    img.src = tempUrl;
    await img.decode();
    const { width, height } = getOptimalDimensions(img.width, img.height);
    const canvas = getCanvas(width, height);
    const ctx = canvas.getContext('2d', { alpha: false }) as
      | CanvasRenderingContext2D
      | OffscreenCanvasRenderingContext2D
      | null;
    if (!ctx) throw new Error('Cannot get 2D context');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);
    return { canvas, width, height };
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}

export async function decodeHeicToBlob(
  file: Blob,
  toType = 'image/jpeg',
  quality = 0.92
): Promise<Blob> {
  if (!window.heic2any) {
    try {
      await loadScript(LIBS.heic2any);
    } catch {
      throw new Error(t('heic_decode_missing'));
    }
  }
  if (!window.heic2any) throw new Error(t('heic_decode_missing'));
  const result = await window.heic2any({ blob: file, toType, quality });
  return Array.isArray(result) ? result[0] : result;
}

export async function encodeCanvasToHeicBlob(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  quality = 0.85
): Promise<Blob> {
  try {
    const nativeBlob = await canvasToBlob(canvas, 'image/heic', quality);
    if (nativeBlob && nativeBlob.type === 'image/heic') return nativeBlob;
  } catch {
    // Fallback to libheif
  }

  if (!window.libheif) {
    try {
      await loadScript(LIBS.libheif);
    } catch {
      throw new Error(t('heic_encode_missing'));
    }
  }
  if (window.libheif?.HeifEncoder) {
    const ctx = canvas.getContext('2d') as
      | CanvasRenderingContext2D
      | OffscreenCanvasRenderingContext2D
      | null;
    if (!ctx) throw new Error('Cannot get 2D context');
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const encoder = new window.libheif.HeifEncoder();
    const heicData = encoder.encode(
      imgData.data,
      canvas.width,
      canvas.height,
      Math.round(quality * 100)
    );
    return new Blob([heicData], { type: 'image/heic' });
  }
  throw new Error(t('heic_encode_missing'));
}

export async function generateThumbnail(
  file: File
): Promise<{ url: string | null; isObjectUrl: boolean }> {
  try {
    if (isHeicFile(file)) return { url: null, isObjectUrl: false };
    if (file.type.startsWith('image/')) {
      return { url: URL.createObjectURL(file), isObjectUrl: true };
    }
    if (file.type === 'application/pdf') {
      const pdfjs = await ensurePdfJs();
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: buffer }).promise;
      try {
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 0.4 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context) return { url: null, isObjectUrl: false };
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        await page.render({ canvasContext: context, viewport }).promise;
        page.cleanup();
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        releaseCanvas(canvas);
        return { url: dataUrl, isObjectUrl: false };
      } finally {
        await pdf.destroy();
      }
    }
  } catch (e) {
    console.warn('Thumbnail failed', e);
  }
  return { url: null, isObjectUrl: false };
}

export function applyGrayscale(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null,
  width: number,
  height: number
): void {
  if (!ctx) return;
  const imageData = ctx.getImageData(0, 0, width, height);
  const d = imageData.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(imageData, 0, 0);
}

export const readImageAsDataUrl = (f: Blob): Promise<string> =>
  new Promise<string>((resolve, reject) => {
    const rd = new FileReader();
    rd.onload = () => resolve(String(rd.result || ''));
    rd.onerror = () => reject(new Error('Failed to read file'));
    rd.readAsDataURL(f);
  });

export const convertImageToSvg = async (f: Blob): Promise<string> => {
  const data = await readImageAsDataUrl(f);
  const img = new Image();
  img.src = data;
  await img.decode();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${img.width} ${img.height}" width="${img.width}" height="${img.height}"><image href="${data}" width="${img.width}" height="${img.height}"/></svg>`;
};

export function createPdfFromImageDimensions(jsPDF: any, widthPx: number, heightPx: number) {
  const pageWidthMm = widthPx * PX_TO_MM;
  const pageHeightMm = heightPx * PX_TO_MM;
  const orientation = widthPx > heightPx ? 'l' : 'p';
  return new jsPDF({ orientation, unit: 'mm', format: [pageWidthMm, pageHeightMm], compress: true });
}
