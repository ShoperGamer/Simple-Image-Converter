declare global {
  interface Window {
    pdfjsLib?: any;
    PDFLib?: any;
    JSZip?: any;
    jspdf?: { jsPDF: any };
    heic2any?: (options: { blob: Blob; toType?: string; quality?: number }) => Promise<Blob | Blob[]>;
    libheif?: any;
    removeFile?: (index: number) => void;
  }
}

export interface SelectedFileItem {
  file: File;
  id: string;
  thumbnail: string | null;
  isObjectUrl?: boolean;
}

export interface ConversionResultItem {
  blob: Blob;
  originalName: string;
  extension?: string;
  type: string;
  originalSize?: number;
  compressedSize?: number;
}

export type Lang = 'th' | 'en';
export type ConversionType = 'pdf' | 'image' | null;

export const LIBS = {
  pdfjs:     'library/pdf.min.js',
  pdfworker: 'library/pdf.worker.min.js',
  jspdf:     'library/jspdf.umd.min.js',
  jszip:     'library/jszip.min.js',
  pdflib:    'library/pdf-lib.min.js',
  heic2any:  'library/heic2any.min.js',
  libheif:   'library/libheif.min.js'
} as const;

export const MAX_IMAGE_DIMENSION = 4096;
export const JPEG_QUALITY = 0.92;
export const WEBP_QUALITY = 0.85;
export const PRINT_JPEG_QUALITY = 0.95;
export const THUMB_CHUNK_SIZE = 4;
export const MAX_AUTO_IMG_PREVIEW = 12;
export const isLowSpec = (navigator.hardwareConcurrency || 4) <= 4;
export const PDF_SCALE = isLowSpec ? 2.0 : 3.0;
export const supportsOffscreen = typeof OffscreenCanvas !== 'undefined';
export const PX_TO_MM = 25.4 / 72;
