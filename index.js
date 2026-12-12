"use strict";
document.addEventListener('DOMContentLoaded', () => {
    const LIBS = {
        pdfjs: 'library/pdf.min.js',
        pdfworker: 'library/pdf.worker.min.js',
        jspdf: 'library/jspdf.umd.min.js',
        jszip: 'library/jszip.min.js',
        pdflib: 'library/pdf-lib.min.js',
        heic2any: 'library/heic2any.min.js',
        libheif: 'library/libheif.min.js'
    };
    // ==========================================
    // 🌐 ระบบ 2 ภาษา (TH / EN)
    // ==========================================
    const I18N = {
        th: {
            drop_title: 'ลากไฟล์มาวางที่นี่',
            drop_hint: 'หรือ คลิกเพื่อเลือกไฟล์',
            sort_files: 'เรียง 1-9',
            clear_all: 'ลบทั้งหมด',
            label_format: 'นามสกุลที่ต้องการแปลง',
            opt_perpdf: 'PDF (แยกไฟล์)',
            label_pdf_type: 'ประเภท PDF',
            pdf_mode_text: '📝 รักษา Text (แนะนำสำหรับ AI อ่าน)',
            pdf_mode_bw: '🖨️ รักษา Text + ขาวดำ (สำหรับปริ้นต์)',
            pdf_mode_comp_high: '🗜️ ลดขนาด PDF (บีบอัดสูง · ไฟล์เล็กสุด)',
            pdf_mode_comp_med: '🗜️ ลดขนาด PDF (บีบอัดปานกลาง · แนะนำ)',
            pdf_mode_comp_low: '🗜️ ลดขนาด PDF (บีบอัดน้อย · คมชัดสูง)',
            btn_convert_opt: 'แปลงตามตัวเลือก',
            btn_merge_pdf: 'รวมเป็น PDF',
            modal_title: 'ตั้งชื่อไฟล์',
            modal_label: 'ชื่อไฟล์ (ไม่ต้องใส่นามสกุล)',
            modal_placeholder: 'เช่น: my_file',
            modal_hint: 'ระบบจะรันตัวเลขต่อท้ายให้อัตโนมัติหากมีหลายไฟล์',
            modal_keep_name: 'ใช้ชื่อไฟล์เดิม',
            btn_cancel: 'ยกเลิก',
            btn_confirm: 'ยืนยัน',
            files_unit: 'ไฟล์',
            loading_libs: 'กำลังโหลดส่วนเสริม...',
            done: 'เสร็จสิ้น!',
            preview: 'ตัวอย่าง',
            download: 'โหลด',
            download_zip: 'โหลดทั้งหมด (ZIP)',
            size_reduced: 'ลดขนาดได้',
            compressing_pdf: 'กำลังลดขนาด PDF',
            merging_pdf: 'รวมไฟล์ PDF',
            merging_img: 'รวมรูปภาพ',
            converting_pdf: 'แปลงไฟล์ PDF',
            converting_img: 'แปลงรูปภาพ',
            heic_decode_missing: 'ไม่พบไฟล์ library/heic2any.min.js กรุณาวางไฟล์ดังกล่าวในโฟลเดอร์ library เพื่อแปลงไฟล์ HEIC',
            heic_encode_missing: 'เบราว์เซอร์นี้ไม่รองรับการสร้างไฟล์ HEIC โดยตรง กรุณาวางไฟล์ library/libheif.min.js ในโฟลเดอร์ library',
            heic_preview_hint: 'เบราว์เซอร์ไม่รองรับการแสดงตัวอย่างไฟล์ .HEIC สามารถกดดาวน์โหลดเพื่อเปิดใช้งานได้ทันที'
        },
        en: {
            drop_title: 'Drag & drop files here',
            drop_hint: 'or click to browse files',
            sort_files: 'Sort 1-9',
            clear_all: 'Clear All',
            label_format: 'Output Format',
            opt_perpdf: 'PDF (Split Pages)',
            label_pdf_type: 'PDF Mode',
            pdf_mode_text: '📝 Preserve Text (Best for AI)',
            pdf_mode_bw: '🖨️ Preserve Text + B&W (For Print)',
            pdf_mode_comp_high: '🗜️ Compress PDF (High · Smallest)',
            pdf_mode_comp_med: '🗜️ Compress PDF (Medium · Recommended)',
            pdf_mode_comp_low: '🗜️ Compress PDF (Low · High Quality)',
            btn_convert_opt: 'Convert Selected',
            btn_merge_pdf: 'Merge to PDF',
            modal_title: 'Set Filename',
            modal_label: 'Filename (without extension)',
            modal_placeholder: 'e.g. my_file',
            modal_hint: 'Numbers will be appended automatically for multiple files',
            modal_keep_name: 'Keep original filename',
            btn_cancel: 'Cancel',
            btn_confirm: 'Confirm',
            files_unit: 'file(s)',
            loading_libs: 'Loading local libraries...',
            done: 'Done!',
            preview: 'Preview',
            download: 'Download',
            download_zip: 'Download All (ZIP)',
            size_reduced: 'Reduced',
            compressing_pdf: 'Compressing PDF',
            merging_pdf: 'Merging PDF',
            merging_img: 'Merging image',
            converting_pdf: 'Converting PDF',
            converting_img: 'Converting image',
            heic_decode_missing: 'Missing library/heic2any.min.js. Please place it inside library/ to decode HEIC files.',
            heic_encode_missing: 'Browser cannot encode HEIC natively. Please place library/libheif.min.js inside library/.',
            heic_preview_hint: 'Browser cannot preview .HEIC directly. Click Download below to save the file.'
        }
    };
    const savedLang = localStorage.getItem('appLang');
    let currentLang = savedLang === 'en' ? 'en' : 'th';
    const t = (key) => I18N[currentLang][key] || key;
    const getErrorMessage = (err) => err instanceof Error ? err.message : String(err);
    // ==========================================
    // 📦 Strict Lazy Script Loader (กันโหลดซ้ำ + ไม่ใช้ไม่โหลด)
    // ==========================================
    const loadingPromises = new Map();
    const loadScript = (src) => {
        const existing = loadingPromises.get(src);
        if (existing)
            return existing;
        const promise = new Promise((resolve, reject) => {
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
    };
    async function ensurePdfJs() {
        if (!window.pdfjsLib) {
            await loadScript(LIBS.pdfjs);
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = LIBS.pdfworker;
        }
        return window.pdfjsLib;
    }
    async function ensurePdfLib() {
        if (!window.PDFLib)
            await loadScript(LIBS.pdflib);
        return window.PDFLib;
    }
    async function ensureJsPdf() {
        if (!window.jspdf)
            await loadScript(LIBS.jspdf);
        return window.jspdf.jsPDF;
    }
    async function ensureJsZip() {
        if (!window.JSZip)
            await loadScript(LIBS.jszip);
        return window.JSZip;
    }
    // ==========================================
    // 🧹 Memory Manager & Chunking Helpers
    // ==========================================
    const activeResultUrls = new Set();
    function trackResultUrl(blob) {
        const url = URL.createObjectURL(blob);
        activeResultUrls.add(url);
        return url;
    }
    function revokeAllResultUrls() {
        activeResultUrls.forEach(url => URL.revokeObjectURL(url));
        activeResultUrls.clear();
    }
    function revokeItemThumbnail(item) {
        if (item.thumbnail && item.isObjectUrl) {
            URL.revokeObjectURL(item.thumbnail);
        }
    }
    function releaseCanvas(canvas) {
        canvas.width = 0;
        canvas.height = 0;
    }
    const yieldToMain = () => new Promise(resolve => {
        if (typeof requestAnimationFrame !== 'undefined') {
            requestAnimationFrame(() => setTimeout(resolve, 0));
        }
        else {
            setTimeout(resolve, 0);
        }
    });
    const elements = {
        dropZone: document.getElementById('drop-zone'),
        fileList: document.getElementById('file-list'),
        fileListHeader: document.getElementById('file-list-header'),
        fileCount: document.getElementById('file-count'),
        sortFilesBtn: document.getElementById('sort-files-btn'),
        convertBtn: document.getElementById('convert-btn'),
        convertImageBtn: document.getElementById('convert-image-btn'),
        formatSelect: document.getElementById('format-select'),
        pdfTypeSelect: document.getElementById('pdf-type-select'),
        resultArea: document.getElementById('result-area'),
        clearAllBtn: document.getElementById('clear-all-btn'),
        progressContainer: document.getElementById('progress-container'),
        progressBar: document.getElementById('progress-bar'),
        progressText: document.getElementById('progress-text'),
        progressPercent: document.getElementById('progress-percent'),
        filenameModal: document.getElementById('filenameModal'),
        filenameInput: document.getElementById('filename-input'),
        clearFilenameBtn: document.getElementById('clear-filename-btn'),
        useOriginalName: document.getElementById('use-original-name'),
        confirmFilename: document.getElementById('confirm-filename'),
        toggleLangBtn: document.getElementById('toggle-lang')
    };
    const state = {
        selectedFiles: [],
        isProcessing: false,
        conversionResults: null,
        conversionType: null,
        dragStartIndex: null
    };
    // ==========================================
    // 🔢 เรียงลำดับตามเลขหน้าชื่อไฟล์ (1. / 2. / 3.)
    // ==========================================
    function extractLeadingNumber(filename) {
        const match = filename.trim().match(/^(\d+)\s*(?:[.\)\-_]|\s)/);
        return match ? parseInt(match[1], 10) : null;
    }
    function sortFilesByLeadingNumber() {
        if (state.selectedFiles.length >= 2) {
            state.selectedFiles.sort((a, b) => {
                const numA = extractLeadingNumber(a.file.name);
                const numB = extractLeadingNumber(b.file.name);
                if (numA !== null && numB !== null) {
                    if (numA !== numB)
                        return numA - numB;
                }
                else if (numA !== null) {
                    return -1;
                }
                else if (numB !== null) {
                    return 1;
                }
                return a.file.name.localeCompare(b.file.name, undefined, {
                    numeric: true,
                    sensitivity: 'base'
                });
            });
        }
        updateFileList();
    }
    // ==========================================
    // 🌐 Language & Modal
    // ==========================================
    function applyLanguage() {
        document.documentElement.lang = currentLang;
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (key && key in I18N[currentLang]) {
                el.textContent = I18N[currentLang][key];
            }
        });
        if (elements.filenameInput)
            elements.filenameInput.placeholder = t('modal_placeholder');
        if (elements.toggleLangBtn)
            elements.toggleLangBtn.textContent = currentLang === 'th' ? 'EN' : 'TH';
        setupPdfModeSelect();
        updateFileList();
    }
    function toggleLanguage() {
        currentLang = currentLang === 'th' ? 'en' : 'th';
        localStorage.setItem('appLang', currentLang);
        applyLanguage();
    }
    function showFilenameModal() {
        if (elements.filenameInput)
            elements.filenameInput.value = generateDefaultFilename();
        if (elements.filenameModal) {
            elements.filenameModal.style.display = 'block';
            setTimeout(() => elements.filenameModal?.classList.add('show'), 10);
        }
        if (!document.getElementById('custom-backdrop')) {
            const backdrop = document.createElement('div');
            backdrop.id = 'custom-backdrop';
            backdrop.className = 'modal-backdrop fade show';
            backdrop.addEventListener('click', hideFilenameModal);
            document.body.appendChild(backdrop);
        }
        document.body.classList.add('modal-open');
    }
    function hideFilenameModal() {
        if (elements.filenameModal) {
            elements.filenameModal.classList.remove('show');
            setTimeout(() => {
                if (elements.filenameModal)
                    elements.filenameModal.style.display = 'none';
            }, 150);
        }
        document.getElementById('custom-backdrop')?.remove();
        document.body.classList.remove('modal-open');
    }
    // ==========================================
    // ⚙️ Constants & Init
    // ==========================================
    const MAX_IMAGE_DIMENSION = 4096;
    const JPEG_QUALITY = 0.92;
    const WEBP_QUALITY = 0.85;
    const PRINT_JPEG_QUALITY = 0.95;
    const THUMB_CHUNK_SIZE = 4;
    const isLowSpec = (navigator.hardwareConcurrency || 4) <= 4;
    const PDF_SCALE = isLowSpec ? 2.0 : 3.0;
    const supportsOffscreen = typeof OffscreenCanvas !== 'undefined';
    const PX_TO_MM = 25.4 / 72;
    function setupPdfModeSelect() {
        if (!elements.pdfTypeSelect)
            return;
        const prev = elements.pdfTypeSelect.value || 'preserve-text';
        elements.pdfTypeSelect.innerHTML = `
      <option value="preserve-text">${t('pdf_mode_text')}</option>
      <option value="preserve-text-bw">${t('pdf_mode_bw')}</option>
      <option value="compress-high">${t('pdf_mode_comp_high')}</option>
      <option value="compress-medium">${t('pdf_mode_comp_med')}</option>
      <option value="compress-low">${t('pdf_mode_comp_low')}</option>
    `;
        elements.pdfTypeSelect.value = prev;
    }
    function initEventDelegation() {
        loadUserPreference();
        applyLanguage();
        elements.toggleLangBtn?.addEventListener('click', toggleLanguage);
        elements.clearFilenameBtn?.addEventListener('click', () => {
            if (elements.filenameInput) {
                elements.filenameInput.value = '';
                elements.filenameInput.focus();
            }
        });
        elements.dropZone?.addEventListener('click', handleClick);
        elements.dropZone?.addEventListener('dragover', (e) => {
            e.preventDefault();
            elements.dropZone?.classList.add('dragover');
        });
        elements.dropZone?.addEventListener('dragleave', () => {
            elements.dropZone?.classList.remove('dragover');
        });
        elements.dropZone?.addEventListener('drop', handleDrop);
        elements.sortFilesBtn?.addEventListener('click', sortFilesByLeadingNumber);
        elements.convertBtn?.addEventListener('click', () => {
            state.conversionType = 'pdf';
            convertToPdf();
        });
        elements.convertImageBtn?.addEventListener('click', () => {
            state.conversionType = 'image';
            convertImages();
        });
        elements.clearAllBtn?.addEventListener('click', clearAllFiles);
        elements.confirmFilename?.addEventListener('click', handleFilenameConfirmation);
        document.querySelectorAll('[data-bs-dismiss="modal"]').forEach(btn => {
            btn.addEventListener('click', hideFilenameModal);
        });
        window.addEventListener('beforeunload', (e) => {
            if (state.isProcessing) {
                e.preventDefault();
                e.returnValue = '';
            }
        });
        window.addEventListener('pagehide', () => {
            revokeAllResultUrls();
            state.selectedFiles.forEach(revokeItemThumbnail);
        });
        document.getElementById('toggle-dark-mode')?.addEventListener('click', toggleDarkMode);
    }
    function loadUserPreference() {
        try {
            const stats = JSON.parse(localStorage.getItem('formatUsageStats') || '{}');
            if (Object.keys(stats).length === 0)
                return;
            const preferred = Object.keys(stats).reduce((a, b) => (stats[a] > stats[b] ? a : b));
            if (elements.formatSelect?.querySelector(`option[value="${preferred}"]`)) {
                elements.formatSelect.value = preferred;
            }
        }
        catch (e) {
            console.warn('Could not load preferences', e);
        }
    }
    function trackUserPreference(format) {
        try {
            const stats = JSON.parse(localStorage.getItem('formatUsageStats') || '{}');
            stats[format] = (stats[format] || 0) + 1;
            localStorage.setItem('formatUsageStats', JSON.stringify(stats));
        }
        catch (e) {
            console.warn('Could not save preferences', e);
        }
    }
    // ==========================================
    // 🛠️ Utility & 2-Way HEIC Functions
    // ==========================================
    function isHeicFile(file) {
        const name = file.name.toLowerCase();
        return (file.type === 'image/heic' ||
            file.type === 'image/heif' ||
            name.endsWith('.heic') ||
            name.endsWith('.heif'));
    }
    function formatBytes(bytes) {
        if (bytes === 0)
            return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
    }
    async function decodeHeicToBlob(file, toType = 'image/jpeg', quality = 0.92) {
        if (!window.heic2any) {
            try {
                await loadScript(LIBS.heic2any);
            }
            catch {
                throw new Error(t('heic_decode_missing'));
            }
        }
        if (!window.heic2any)
            throw new Error(t('heic_decode_missing'));
        const result = await window.heic2any({ blob: file, toType, quality });
        return Array.isArray(result) ? result[0] : result;
    }
    async function encodeCanvasToHeicBlob(canvas, quality = 0.85) {
        try {
            const nativeBlob = await canvasToBlob(canvas, 'image/heic', quality);
            if (nativeBlob && nativeBlob.type === 'image/heic')
                return nativeBlob;
        }
        catch {
            // Fallback to libheif
        }
        if (!window.libheif) {
            try {
                await loadScript(LIBS.libheif);
            }
            catch {
                throw new Error(t('heic_encode_missing'));
            }
        }
        if (window.libheif?.HeifEncoder) {
            const ctx = canvas.getContext('2d');
            if (!ctx)
                throw new Error('Cannot get 2D context');
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const encoder = new window.libheif.HeifEncoder();
            const heicData = encoder.encode(imgData.data, canvas.width, canvas.height, Math.round(quality * 100));
            return new Blob([heicData], { type: 'image/heic' });
        }
        throw new Error(t('heic_encode_missing'));
    }
    function getCanvas(width, height) {
        if (supportsOffscreen)
            return new OffscreenCanvas(width, height);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        return canvas;
    }
    async function canvasToBlob(canvas, type, quality) {
        if (supportsOffscreen && 'convertToBlob' in canvas) {
            return await canvas.convertToBlob({ type, quality });
        }
        return new Promise((resolve, reject) => {
            canvas.toBlob(blob => {
                if (blob)
                    resolve(blob);
                else
                    reject(new Error('Canvas toBlob failed'));
            }, type, quality);
        });
    }
    function getOptimalDimensions(width, height) {
        if (width <= MAX_IMAGE_DIMENSION && height <= MAX_IMAGE_DIMENSION) {
            return { width, height };
        }
        const ratio = Math.min(MAX_IMAGE_DIMENSION / width, MAX_IMAGE_DIMENSION / height);
        return { width: Math.round(width * ratio), height: Math.round(height * ratio) };
    }
    async function processBlobToCanvas(fileBlob) {
        if (typeof createImageBitmap !== 'undefined' && fileBlob.type !== 'image/svg+xml') {
            try {
                const bitmap = await createImageBitmap(fileBlob);
                try {
                    const { width, height } = getOptimalDimensions(bitmap.width, bitmap.height);
                    const canvas = getCanvas(width, height);
                    const ctx = canvas.getContext('2d', { alpha: false });
                    if (!ctx)
                        throw new Error('Cannot get 2D context');
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, width, height);
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(bitmap, 0, 0, width, height);
                    return { canvas, width, height };
                }
                finally {
                    bitmap.close();
                }
            }
            catch {
                // Fallback ด้านล่าง
            }
        }
        const tempUrl = URL.createObjectURL(fileBlob);
        try {
            const img = new Image();
            img.src = tempUrl;
            await img.decode();
            const { width, height } = getOptimalDimensions(img.width, img.height);
            const canvas = getCanvas(width, height);
            const ctx = canvas.getContext('2d', { alpha: false });
            if (!ctx)
                throw new Error('Cannot get 2D context');
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, width, height);
            return { canvas, width, height };
        }
        finally {
            URL.revokeObjectURL(tempUrl);
        }
    }
    async function generateThumbnail(file) {
        try {
            if (isHeicFile(file))
                return { url: null, isObjectUrl: false };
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
                    if (!context)
                        return { url: null, isObjectUrl: false };
                    canvas.height = viewport.height;
                    canvas.width = viewport.width;
                    await page.render({ canvasContext: context, viewport }).promise;
                    page.cleanup();
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                    releaseCanvas(canvas);
                    return { url: dataUrl, isObjectUrl: false };
                }
                finally {
                    await pdf.destroy();
                }
            }
        }
        catch (e) {
            console.warn('Thumbnail failed', e);
        }
        return { url: null, isObjectUrl: false };
    }
    function applyGrayscale(ctx, width, height) {
        if (!ctx)
            return;
        const imageData = ctx.getImageData(0, 0, width, height);
        const d = imageData.data;
        for (let i = 0; i < d.length; i += 4) {
            const v = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
            d[i] = d[i + 1] = d[i + 2] = v;
        }
        ctx.putImageData(imageData, 0, 0);
    }
    const readImageAsDataUrl = (f) => new Promise((resolve, reject) => {
        const rd = new FileReader();
        rd.onload = () => resolve(String(rd.result || ''));
        rd.onerror = () => reject(new Error('Failed to read file'));
        rd.readAsDataURL(f);
    });
    const convertImageToSvg = async (f) => {
        const data = await readImageAsDataUrl(f);
        const img = new Image();
        img.src = data;
        await img.decode();
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${img.width} ${img.height}" width="${img.width}" height="${img.height}"><image href="${data}" width="${img.width}" height="${img.height}"/></svg>`;
    };
    function createPdfFromImageDimensions(jsPDF, widthPx, heightPx) {
        const pageWidthMm = widthPx * PX_TO_MM;
        const pageHeightMm = heightPx * PX_TO_MM;
        const orientation = widthPx > heightPx ? 'l' : 'p';
        return new jsPDF({ orientation, unit: 'mm', format: [pageWidthMm, pageHeightMm], compress: true });
    }
    // ==========================================
    // 🎯 convertToPdf (รวม PDF + ลดขนาด PDF แบบ Streaming/Chunk)
    // ==========================================
    async function convertToPdf() {
        if (state.selectedFiles.length === 0 || state.isProcessing)
            return;
        const pdfMode = elements.pdfTypeSelect?.value || 'preserve-text';
        const isCompressMode = pdfMode.startsWith('compress-');
        const isPrintBW = pdfMode === 'preserve-text-bw';
        const hasPdfInput = state.selectedFiles.some(item => item.file.type === 'application/pdf');
        if (elements.convertBtn)
            elements.convertBtn.disabled = true;
        if (elements.resultArea) {
            elements.resultArea.innerHTML = `<div class="text-muted mb-3"><div class="spinner-border spinner-border-sm me-2"></div>${t('loading_libs')}</div>`;
        }
        try {
            const proms = [ensurePdfLib()];
            if (isCompressMode && hasPdfInput)
                proms.push(ensurePdfJs());
            await Promise.all(proms);
        }
        catch (e) {
            if (elements.resultArea) {
                elements.resultArea.innerHTML = `<div class="text-danger">Failed to load libraries: ${getErrorMessage(e)}</div>`;
            }
            if (elements.convertBtn)
                elements.convertBtn.disabled = false;
            return;
        }
        showProgress();
        if (elements.resultArea)
            elements.resultArea.innerHTML = '';
        try {
            const resultObj = isCompressMode
                ? await compressAndMergePdf(pdfMode)
                : {
                    blob: await mergePdfWithPdfLib(isPrintBW),
                    originalName: 'merged_document',
                    type: 'application/pdf'
                };
            updateProgress(100, t('done'));
            state.conversionResults = resultObj;
            showFilenameModal();
        }
        catch (error) {
            console.error(error);
            if (elements.resultArea) {
                elements.resultArea.innerHTML = `<div class="text-danger small">Error: ${getErrorMessage(error)}</div>`;
            }
        }
        finally {
            setTimeout(hideProgress, 1000);
        }
    }
    async function compressAndMergePdf(mode) {
        const presets = {
            'compress-high': { scale: 1.0, quality: 0.45 },
            'compress-medium': { scale: 1.4, quality: 0.68 },
            'compress-low': { scale: 1.8, quality: 0.85 }
        };
        const preset = presets[mode] || presets['compress-medium'];
        const { PDFDocument } = await ensurePdfLib();
        const outPdf = await PDFDocument.create();
        const files = state.selectedFiles.map(item => item.file);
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
                        const canvas = getCanvas(Math.round(renderViewport.width), Math.round(renderViewport.height));
                        const ctx = canvas.getContext('2d', { alpha: false });
                        if (!ctx)
                            throw new Error('Cannot get 2D context');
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
                        updateProgress(percent, `${t('compressing_pdf')} (${i + 1}/${totalFiles}) ${percent}%...`);
                    }
                }
                finally {
                    await pdf.destroy();
                }
            }
            else {
                await yieldToMain();
                let imgBlob = file;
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
                updateProgress(percent, `${t('compressing_pdf')} (${i + 1}/${totalFiles}) ${percent}%...`);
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
    async function mergePdfWithPdfLib(isPrintBW = false) {
        const { PDFDocument } = await ensurePdfLib();
        const mergedPdf = await PDFDocument.create();
        const files = state.selectedFiles.map(item => item.file);
        const totalFiles = files.length;
        for (let i = 0; i < totalFiles; i++) {
            await yieldToMain();
            const origFile = files[i];
            const percent = Math.floor(((i + 1) / totalFiles) * 100);
            if (origFile.type === 'application/pdf') {
                updateProgress(percent, `${t('merging_pdf')} ${i + 1}/${totalFiles}: ${origFile.name}...`);
                const srcDoc = await PDFDocument.load(await origFile.arrayBuffer());
                const pages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
                pages.forEach((page) => mergedPdf.addPage(page));
            }
            else {
                updateProgress(percent, `${t('merging_img')} ${i + 1}/${totalFiles}: ${origFile.name}...`);
                let fileBlob = origFile;
                if (isHeicFile(origFile)) {
                    fileBlob = await decodeHeicToBlob(origFile, 'image/jpeg', JPEG_QUALITY);
                }
                let img;
                if (isPrintBW) {
                    const { canvas, width, height } = await processBlobToCanvas(fileBlob);
                    applyGrayscale(canvas.getContext('2d'), width, height);
                    const blob = await canvasToBlob(canvas, 'image/jpeg', PRINT_JPEG_QUALITY);
                    releaseCanvas(canvas);
                    img = await mergedPdf.embedJpg(await blob.arrayBuffer());
                }
                else {
                    if (fileBlob.type === 'image/jpeg' || fileBlob.type === 'image/jpg') {
                        img = await mergedPdf.embedJpg(await fileBlob.arrayBuffer());
                    }
                    else if (fileBlob.type === 'image/png') {
                        img = await mergedPdf.embedPng(await fileBlob.arrayBuffer());
                    }
                    else {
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
        if (mergedPdf.getPageCount() === 0)
            throw new Error('No content to convert');
        return new Blob([await mergedPdf.save()], { type: 'application/pdf' });
    }
    // ==========================================
    // 🔄 convertImages (Streaming + Strict Lazy Load)
    // ==========================================
    async function convertImages() {
        if (state.selectedFiles.length === 0 || state.isProcessing)
            return;
        if (elements.convertImageBtn)
            elements.convertImageBtn.disabled = true;
        const hasPdf = state.selectedFiles.some(item => item.file.type === 'application/pdf');
        const hasImage = state.selectedFiles.some(item => item.file.type !== 'application/pdf');
        const format = elements.formatSelect?.value || 'jpg';
        const isPerPdf = format === 'perpdf';
        trackUserPreference(format);
        const needPdfJs = hasPdf && !isPerPdf;
        const needPdfLib = hasPdf && isPerPdf;
        const needJsPdf = hasImage && isPerPdf;
        if (needPdfJs || needPdfLib || needJsPdf) {
            if (elements.resultArea) {
                elements.resultArea.innerHTML = `<div class="text-muted mb-3"><div class="spinner-border spinner-border-sm me-2"></div>${t('loading_libs')}</div>`;
            }
            try {
                const proms = [];
                if (needPdfJs)
                    proms.push(ensurePdfJs());
                if (needPdfLib)
                    proms.push(ensurePdfLib());
                if (needJsPdf)
                    proms.push(ensureJsPdf());
                await Promise.all(proms);
            }
            catch (e) {
                if (elements.resultArea) {
                    elements.resultArea.innerHTML = `<div class="text-danger">Failed load libs: ${getErrorMessage(e)}</div>`;
                }
                if (elements.convertImageBtn)
                    elements.convertImageBtn.disabled = false;
                return;
            }
        }
        showProgress();
        if (elements.resultArea)
            elements.resultArea.innerHTML = '';
        try {
            const results = [];
            const totalFiles = state.selectedFiles.length;
            for (let i = 0; i < totalFiles; i++) {
                await yieldToMain();
                const file = state.selectedFiles[i].file;
                if (file.type === 'application/pdf') {
                    const pdfResults = await processPdfInputForConversion(file, format, isPerPdf, (pageIdx, totalPages) => {
                        const percent = Math.floor(((i + pageIdx / totalPages) / totalFiles) * 100);
                        updateProgress(percent, `${t('converting_pdf')} ${i + 1}/${totalFiles} (${percent}%)...`);
                    });
                    results.push(...pdfResults);
                }
                else {
                    let fileBlob = file;
                    const originalName = file.name;
                    const inputIsHeic = isHeicFile(file);
                    let blob;
                    let ext = format;
                    if (format === 'heic' && inputIsHeic) {
                        blob = file;
                    }
                    else {
                        if (inputIsHeic) {
                            fileBlob = await decodeHeicToBlob(file, 'image/jpeg', 0.95);
                        }
                        if (isPerPdf) {
                            blob = await convertImageToPdfBlob(fileBlob);
                            ext = 'pdf';
                        }
                        else if (format === 'svg' && fileBlob.type !== 'image/svg+xml') {
                            blob = new Blob([await convertImageToSvg(fileBlob)], { type: 'image/svg+xml' });
                        }
                        else if (format === 'svg') {
                            blob = fileBlob;
                        }
                        else if (format === 'heic') {
                            const { canvas } = await processBlobToCanvas(fileBlob);
                            blob = await encodeCanvasToHeicBlob(canvas, 0.85);
                            releaseCanvas(canvas);
                        }
                        else {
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
                    updateProgress(percent, `${t('converting_img')} ${i + 1}/${totalFiles} (${percent}%)...`);
                }
            }
            updateProgress(100, t('done'));
            state.conversionResults = results;
            showFilenameModal();
        }
        catch (e) {
            console.error(e);
            if (elements.resultArea) {
                elements.resultArea.innerHTML = `<div class="text-danger small">${getErrorMessage(e)}</div>`;
            }
        }
        finally {
            setTimeout(hideProgress, 1000);
        }
    }
    async function processPdfInputForConversion(file, format, isPerPdf, onProgress) {
        const results = [];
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
                onProgress(j + 1, pageCount);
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
                const ctx = canvas.getContext('2d');
                if (!ctx)
                    throw new Error('Cannot get 2D context');
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                await page.render({ canvasContext: ctx, viewport }).promise;
                page.cleanup();
                let blob;
                let ext;
                let mime;
                if (format === 'heic') {
                    ext = 'heic';
                    mime = 'image/heic';
                    blob = await encodeCanvasToHeicBlob(canvas, 0.85);
                }
                else {
                    ext = format;
                    mime = format === 'jpg' ? 'image/jpeg' : `image/${format}`;
                    blob = await canvasToBlob(canvas, mime, format === 'webp' ? WEBP_QUALITY : JPEG_QUALITY);
                }
                releaseCanvas(canvas);
                results.push({ blob, originalName: `${file.name}_page${j}`, extension: ext, type: mime });
                onProgress(j, pdf.numPages);
            }
        }
        finally {
            await pdf.destroy();
        }
        return results;
    }
    async function convertImageFormat(file, format) {
        const { canvas } = await processBlobToCanvas(file);
        const mime = format === 'jpg' ? 'image/jpeg' : `image/${format}`;
        const blob = await canvasToBlob(canvas, mime, format === 'webp' ? WEBP_QUALITY : JPEG_QUALITY);
        releaseCanvas(canvas);
        return blob;
    }
    async function convertImageToPdfBlob(file) {
        const { canvas, width, height } = await processBlobToCanvas(file);
        const blob = await canvasToBlob(canvas, 'image/jpeg', JPEG_QUALITY);
        releaseCanvas(canvas);
        const imgData = new Uint8Array(await blob.arrayBuffer());
        const jsPDF = await ensureJsPdf();
        const doc = createPdfFromImageDimensions(jsPDF, width, height);
        doc.addImage(imgData, 'JPEG', 0, 0, width * PX_TO_MM, height * PX_TO_MM, undefined, 'FAST');
        return doc.output('blob');
    }
    // ==========================================
    // 📂 File Handling (Chunked Thumbnail) + Drag & Drop
    // ==========================================
    function handleClick() {
        if (state.isProcessing)
            return;
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*,application/pdf,.heic,.heif';
        input.multiple = true;
        input.style.display = 'none';
        document.body.appendChild(input);
        input.onchange = (e) => {
            const target = e.target;
            if (target?.files)
                handleFiles(target.files);
            document.body.removeChild(input);
        };
        input.click();
    }
    async function handleFiles(files) {
        if (state.isProcessing)
            return;
        const validFiles = Array.from(files).filter((f) => !state.selectedFiles.some(s => s.file.name === f.name && s.file.size === f.size));
        if (!validFiles.length)
            return;
        for (let i = 0; i < validFiles.length; i += THUMB_CHUNK_SIZE) {
            const chunk = validFiles.slice(i, i + THUMB_CHUNK_SIZE);
            const newItems = await Promise.all(chunk.map(async (f) => {
                const thumb = await generateThumbnail(f);
                return {
                    file: f,
                    id: 'file-' + Math.random().toString(36).substring(2, 11),
                    thumbnail: thumb.url,
                    isObjectUrl: thumb.isObjectUrl
                };
            }));
            state.selectedFiles.push(...newItems);
            await yieldToMain();
        }
        if (state.selectedFiles.length > 1 &&
            state.selectedFiles.some(item => extractLeadingNumber(item.file.name) !== null)) {
            sortFilesByLeadingNumber();
        }
        else {
            updateFileList();
        }
        updateButtonStates();
    }
    function updateFileList() {
        const has = state.selectedFiles.length > 0;
        if (elements.fileListHeader)
            elements.fileListHeader.style.display = has ? 'flex' : 'none';
        if (elements.fileCount) {
            elements.fileCount.textContent = has ? `${state.selectedFiles.length} ${t('files_unit')}` : '';
        }
        if (!elements.fileList)
            return;
        if (!has) {
            elements.fileList.style.display = 'none';
            return;
        }
        elements.fileList.style.display = 'block';
        elements.fileList.innerHTML = '';
        const frag = document.createDocumentFragment();
        state.selectedFiles.forEach((item, i) => {
            const li = document.createElement('li');
            li.className = 'list-group-item d-flex justify-content-between align-items-center file-item';
            li.draggable = true;
            li.dataset.index = String(i);
            li.dataset.id = item.id;
            const extLabel = (item.file.name.split('.').pop() || '').toUpperCase().slice(0, 4);
            const thumbHtml = item.thumbnail
                ? `<img src="${item.thumbnail}" class="file-thumb me-3" loading="lazy">`
                : `<div class="file-thumb me-3 d-flex align-items-center justify-content-center text-muted border"><small>${extLabel}</small></div>`;
            li.innerHTML = `
        <div class="d-flex align-items-center overflow-hidden flex-grow-1" style="min-width: 0; margin-right: 0.75rem;">
          <span class="text-muted me-2 drag-handle" aria-label="ลากเพื่อเรียงลำดับ">☰</span>
          ${thumbHtml}
          <span class="text-truncate small flex-grow-1" style="min-width: 0;">${item.file.name}</span>
        </div>
        <button class="btn btn-sm btn-outline-danger py-0 delete-btn" style="flex-shrink: 0;">×</button>
      `;
            addDragEvents(li);
            li.querySelector('.delete-btn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                removeFile(i);
            });
            frag.appendChild(li);
        });
        elements.fileList.appendChild(frag);
    }
    function addDragEvents(li) {
        li.addEventListener('dragstart', handleDragStart);
        li.addEventListener('dragenter', (e) => e.preventDefault());
        li.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (e.dataTransfer)
                e.dataTransfer.dropEffect = 'move';
        });
        li.addEventListener('drop', handleDropSort);
        li.addEventListener('dragend', handleDragEnd);
        const handle = li.querySelector('.drag-handle');
        if (handle) {
            handle.addEventListener('touchstart', (e) => handleTouchStart(li, e), {
                passive: false
            });
            handle.addEventListener('touchmove', handleTouchMove, { passive: false });
            handle.addEventListener('touchend', handleTouchEnd);
            handle.addEventListener('touchcancel', handleTouchCancel);
        }
    }
    let dragSrcEl = null;
    function handleDragStart(e) {
        dragSrcEl = this;
        if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/html', this.outerHTML);
        }
        this.classList.add('dragging');
        state.dragStartIndex = Number(this.dataset.index);
    }
    function handleDropSort(e) {
        e.stopPropagation();
        e.preventDefault();
        const targetLi = e.target?.closest('li');
        if (dragSrcEl && dragSrcEl !== targetLi && targetLi) {
            const fromIndex = Number(dragSrcEl.dataset.index);
            const toIndex = Number(targetLi.dataset.index);
            const itemMoved = state.selectedFiles[fromIndex];
            state.selectedFiles.splice(fromIndex, 1);
            state.selectedFiles.splice(toIndex, 0, itemMoved);
            updateFileList();
        }
    }
    function handleDragEnd() {
        this.classList.remove('dragging');
        dragSrcEl = null;
    }
    let touchEl = null;
    function handleTouchStart(li, e) {
        e.preventDefault();
        touchEl = li;
        touchEl.classList.add('dragging');
    }
    function handleTouchMove(e) {
        if (!touchEl)
            return;
        e.preventDefault();
    }
    function handleTouchEnd(e) {
        if (!touchEl)
            return;
        touchEl.classList.remove('dragging');
        const changedTouch = e.changedTouches[0];
        if (!changedTouch) {
            touchEl = null;
            return;
        }
        const targetLi = document
            .elementFromPoint(changedTouch.clientX, changedTouch.clientY)
            ?.closest('li');
        if (targetLi && targetLi !== touchEl && elements.fileList?.contains(targetLi)) {
            const fromIndex = Number(touchEl.dataset.index);
            const toIndex = Number(targetLi.dataset.index);
            const itemMoved = state.selectedFiles[fromIndex];
            state.selectedFiles.splice(fromIndex, 1);
            state.selectedFiles.splice(toIndex, 0, itemMoved);
            updateFileList();
        }
        touchEl = null;
    }
    function handleTouchCancel() {
        if (touchEl)
            touchEl.classList.remove('dragging');
        touchEl = null;
    }
    function removeFile(i) {
        const removed = state.selectedFiles.splice(i, 1);
        if (removed[0])
            revokeItemThumbnail(removed[0]);
        updateFileList();
        updateButtonStates();
    }
    window.removeFile = removeFile;
    // ==========================================
    // 📤 Results & Download (Revoke URL + Direct Blob ZIP)
    // ==========================================
    function displayConversionResults(res, keepName, custom) {
        if (!elements.resultArea || !res)
            return;
        revokeAllResultUrls();
        elements.resultArea.innerHTML = '';
        const items = Array.isArray(res) ? res : [res];
        const previewContainer = document.createElement('div');
        previewContainer.className = 'preview-container mb-3';
        const links = items.map((item, i) => {
            const ext = item.extension || 'pdf';
            const name = keepName
                ? item.originalName.replace(/\.\w+$/, `.${ext}`)
                : items.length > 1
                    ? `${custom}_${i + 1}.${ext}`
                    : `${custom}.${ext}`;
            const url = trackResultUrl(item.blob);
            const wrapper = document.createElement('div');
            wrapper.className = 'mb-4 border-bottom pb-2';
            let sizeInfoHtml = '';
            if (item.originalSize && item.compressedSize) {
                const saved = Math.max(0, Math.round((1 - item.compressedSize / item.originalSize) * 100));
                sizeInfoHtml = `<div class="size-badge">${formatBytes(item.originalSize)} → ${formatBytes(item.compressedSize)} (${t('size_reduced')} ${saved}%)</div>`;
            }
            wrapper.innerHTML = `<h6 class="small text-muted mb-1">${t('preview')}: ${name}</h6>${sizeInfoHtml}`;
            if (ext === 'heic') {
                const note = document.createElement('div');
                note.className = 'small text-muted py-2';
                note.textContent = t('heic_preview_hint');
                wrapper.appendChild(note);
            }
            else if (item.blob.type.startsWith('image/')) {
                const img = document.createElement('img');
                img.src = url;
                img.loading = 'lazy';
                img.className = 'preview-image';
                wrapper.appendChild(img);
            }
            else if (item.blob.type === 'application/pdf') {
                const embed = document.createElement('embed');
                embed.src = url + '#toolbar=0&navpanes=0&scrollbar=0';
                embed.type = 'application/pdf';
                embed.className = 'preview-pdf';
                wrapper.appendChild(embed);
            }
            previewContainer.appendChild(wrapper);
            return { url, name, blob: item.blob };
        });
        elements.resultArea.appendChild(previewContainer);
        links.forEach(l => {
            const div = document.createElement('div');
            div.className = 'mb-2';
            div.innerHTML = `<a href="${l.url}" download="${l.name}" class="btn btn-success btn-sm w-100">${t('download')} ${l.name}</a>`;
            elements.resultArea?.appendChild(div);
        });
        if (links.length > 1) {
            const btn = document.createElement('button');
            btn.className = 'btn btn-primary btn-sm w-100 mb-2';
            btn.textContent = t('download_zip');
            btn.onclick = async () => {
                btn.disabled = true;
                try {
                    const JSZipCtor = await ensureJsZip();
                    const zip = new JSZipCtor();
                    links.forEach(l => zip.file(l.name, l.blob));
                    const zipBlob = await zip.generateAsync({ type: 'blob' });
                    const zipUrl = URL.createObjectURL(zipBlob);
                    const a = document.createElement('a');
                    a.href = zipUrl;
                    a.download = `${custom}.zip`;
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(zipUrl), 5000);
                }
                finally {
                    btn.disabled = false;
                }
            };
            elements.resultArea.prepend(btn);
        }
        setTimeout(() => elements.resultArea?.scrollIntoView({ behavior: 'smooth' }), 300);
        state.conversionResults = null;
    }
    // ==========================================
    // 🔧 Helpers & Service Worker
    // ==========================================
    function generateDefaultFilename() {
        return `converted_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`;
    }
    function handleFilenameConfirmation() {
        hideFilenameModal();
        displayConversionResults(state.conversionResults, elements.useOriginalName?.checked || false, elements.filenameInput?.value.trim() || generateDefaultFilename());
    }
    function clearAllFiles() {
        state.selectedFiles.forEach(revokeItemThumbnail);
        state.selectedFiles = [];
        revokeAllResultUrls();
        updateFileList();
        updateButtonStates();
        if (elements.resultArea)
            elements.resultArea.innerHTML = '';
    }
    function updateButtonStates() {
        const disabled = state.selectedFiles.length === 0 || state.isProcessing;
        if (elements.convertBtn)
            elements.convertBtn.disabled = disabled;
        if (elements.convertImageBtn)
            elements.convertImageBtn.disabled = disabled;
        if (elements.clearAllBtn)
            elements.clearAllBtn.disabled = disabled;
        if (elements.sortFilesBtn) {
            elements.sortFilesBtn.disabled = state.selectedFiles.length < 2 || state.isProcessing;
        }
    }
    function updateProgress(p, m) {
        if (elements.progressBar)
            elements.progressBar.style.width = `${p}%`;
        if (elements.progressText)
            elements.progressText.textContent = m;
        if (elements.progressPercent)
            elements.progressPercent.textContent = `${p}%`;
    }
    function showProgress() {
        if (elements.progressContainer)
            elements.progressContainer.style.display = 'block';
        state.isProcessing = true;
        updateButtonStates();
    }
    function hideProgress() {
        if (elements.progressContainer)
            elements.progressContainer.style.display = 'none';
        state.isProcessing = false;
        updateButtonStates();
    }
    function handleDrop(e) {
        e.preventDefault();
        elements.dropZone?.classList.remove('dragover');
        if (e.dataTransfer?.files)
            handleFiles(e.dataTransfer.files);
    }
    function toggleDarkMode() {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', document.body.classList.contains('dark-mode') ? 'enabled' : 'disabled');
    }
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker
            .register('./sw.js')
            .catch(err => console.warn('SW register failed:', err));
    }
    if (localStorage.getItem('darkMode') === 'enabled')
        toggleDarkMode();
    initEventDelegation();
});
