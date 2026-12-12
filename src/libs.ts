import { LIBS } from './types.js';

const loadingPromises = new Map<string, Promise<void>>();

export function loadScript(src: string): Promise<void> {
  const existing = loadingPromises.get(src);
  if (existing) return existing;

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loadingPromises.delete(src);
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(script);
  });

  loadingPromises.set(src, promise);
  return promise;
}

export async function ensurePdfJs(): Promise<any> {
  if (!window.pdfjsLib) {
    await loadScript(LIBS.pdfjs);
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = LIBS.pdfworker;
  }
  return window.pdfjsLib;
}

export async function ensurePdfLib(): Promise<any> {
  if (!window.PDFLib) await loadScript(LIBS.pdflib);
  return window.PDFLib;
}

export async function ensureJsPdf(): Promise<any> {
  if (!window.jspdf) await loadScript(LIBS.jspdf);
  return window.jspdf!.jsPDF;
}

export async function ensureJsZip(): Promise<any> {
  if (!window.JSZip) await loadScript(LIBS.jszip);
  return window.JSZip;
}
