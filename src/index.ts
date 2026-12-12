import {
  ConversionResultItem,
  ConversionType,
  MAX_AUTO_IMG_PREVIEW,
  SelectedFileItem,
  THUMB_CHUNK_SIZE
} from './types.js';
import { getLang, I18N, I18nKey, setLang, t } from './i18n.js';
import { ensureJsPdf, ensureJsZip, ensurePdfJs, ensurePdfLib } from './libs.js';
import {
  extractLeadingNumber,
  formatBytes,
  generateDefaultFilename,
  generateThumbnail,
  getErrorMessage,
  revokeAllResultUrls,
  revokeItemThumbnail,
  sortSelectedFileItems,
  trackResultUrl,
  yieldToMain
} from './utils.js';
import {
  compressAndMergePdf,
  convertFilesBatch,
  mergePdfWithPdfLib
} from './converters.js';

document.addEventListener('DOMContentLoaded', () => {
  const elements = {
    dropZone:          document.getElementById('drop-zone') as HTMLElement | null,
    fileList:          document.getElementById('file-list') as HTMLUListElement | null,
    fileListHeader:    document.getElementById('file-list-header') as HTMLElement | null,
    fileCount:         document.getElementById('file-count') as HTMLElement | null,
    sortFilesBtn:      document.getElementById('sort-files-btn') as HTMLButtonElement | null,
    convertBtn:        document.getElementById('convert-btn') as HTMLButtonElement | null,
    convertImageBtn:   document.getElementById('convert-image-btn') as HTMLButtonElement | null,
    formatSelect:      document.getElementById('format-select') as HTMLSelectElement | null,
    pdfTypeSelect:     document.getElementById('pdf-type-select') as HTMLSelectElement | null,
    resultArea:        document.getElementById('result-area') as HTMLElement | null,
    clearAllBtn:       document.getElementById('clear-all-btn') as HTMLButtonElement | null,
    progressContainer: document.getElementById('progress-container') as HTMLElement | null,
    progressBar:       document.getElementById('progress-bar') as HTMLElement | null,
    progressText:      document.getElementById('progress-text') as HTMLElement | null,
    progressPercent:   document.getElementById('progress-percent') as HTMLElement | null,
    filenameModal:     document.getElementById('filenameModal') as HTMLElement | null,
    filenameInput:     document.getElementById('filename-input') as HTMLInputElement | null,
    clearFilenameBtn:  document.getElementById('clear-filename-btn') as HTMLButtonElement | null,
    useOriginalName:   document.getElementById('use-original-name') as HTMLInputElement | null,
    confirmFilename:   document.getElementById('confirm-filename') as HTMLButtonElement | null,
    toggleLangBtn:     document.getElementById('toggle-lang') as HTMLButtonElement | null
  };

  const state: {
    selectedFiles: SelectedFileItem[];
    isProcessing: boolean;
    conversionResults: ConversionResultItem | ConversionResultItem[] | null;
    conversionType: ConversionType;
    dragStartIndex: number | null;
  } = {
    selectedFiles: [],
    isProcessing: false,
    conversionResults: null,
    conversionType: null,
    dragStartIndex: null
  };

  // ==========================================
  // 🌐 Language & Modal
  // ==========================================
  function setupPdfModeSelect() {
    if (!elements.pdfTypeSelect) return;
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

  function applyLanguage() {
    const lang = getLang();
    document.documentElement.lang = lang;
    document.querySelectorAll<HTMLElement>('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n') as I18nKey | null;
      if (key && key in I18N[lang]) {
        el.textContent = I18N[lang][key];
      }
    });
    if (elements.filenameInput) elements.filenameInput.placeholder = t('modal_placeholder');
    if (elements.toggleLangBtn) elements.toggleLangBtn.textContent = lang === 'th' ? 'EN' : 'TH';
    setupPdfModeSelect();
    updateFileList();
  }

  function toggleLanguage() {
    setLang(getLang() === 'th' ? 'en' : 'th');
    applyLanguage();
  }

  function showFilenameModal() {
    if (elements.filenameInput) elements.filenameInput.value = generateDefaultFilename();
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
        if (elements.filenameModal) elements.filenameModal.style.display = 'none';
      }, 150);
    }
    document.getElementById('custom-backdrop')?.remove();
    document.body.classList.remove('modal-open');
  }

  // ==========================================
  // ⚙️ Preferences & Actions
  // ==========================================
  function loadUserPreference() {
    try {
      const stats: Record<string, number> = JSON.parse(
        localStorage.getItem('formatUsageStats') || '{}'
      );
      if (Object.keys(stats).length === 0) return;
      const preferred = Object.keys(stats).reduce((a, b) => (stats[a] > stats[b] ? a : b));
      if (elements.formatSelect?.querySelector(`option[value="${preferred}"]`)) {
        elements.formatSelect.value = preferred;
      }
    } catch (e) {
      console.warn('Could not load preferences', e);
    }
  }

  function trackUserPreference(format: string) {
    try {
      const stats: Record<string, number> = JSON.parse(
        localStorage.getItem('formatUsageStats') || '{}'
      );
      stats[format] = (stats[format] || 0) + 1;
      localStorage.setItem('formatUsageStats', JSON.stringify(stats));
    } catch (e) {
      console.warn('Could not save preferences', e);
    }
  }

  async function convertToPdf() {
    if (state.selectedFiles.length === 0 || state.isProcessing) return;

    const pdfMode = elements.pdfTypeSelect?.value || 'preserve-text';
    const isCompressMode = pdfMode.startsWith('compress-');
    const isPrintBW = pdfMode === 'preserve-text-bw';
    const hasPdfInput = state.selectedFiles.some(item => item.file.type === 'application/pdf');

    if (elements.convertBtn) elements.convertBtn.disabled = true;
    if (elements.resultArea) {
      elements.resultArea.innerHTML = `<div class="text-muted mb-3"><div class="spinner-border spinner-border-sm me-2"></div>${t('loading_libs')}</div>`;
    }

    try {
      const proms: Promise<any>[] = [ensurePdfLib()];
      if (isCompressMode && hasPdfInput) proms.push(ensurePdfJs());
      await Promise.all(proms);
    } catch (e: unknown) {
      if (elements.resultArea) {
        elements.resultArea.innerHTML = `<div class="text-danger">Failed to load libraries: ${getErrorMessage(e)}</div>`;
      }
      if (elements.convertBtn) elements.convertBtn.disabled = false;
      return;
    }

    showProgress();
    if (elements.resultArea) elements.resultArea.innerHTML = '';

    try {
      const resultObj: ConversionResultItem = isCompressMode
        ? await compressAndMergePdf(state.selectedFiles, pdfMode, updateProgress)
        : {
            blob: await mergePdfWithPdfLib(state.selectedFiles, isPrintBW, updateProgress),
            originalName: 'merged_document',
            type: 'application/pdf'
          };

      updateProgress(100, t('done'));
      state.conversionResults = resultObj;
      showFilenameModal();
    } catch (error: unknown) {
      console.error(error);
      if (elements.resultArea) {
        elements.resultArea.innerHTML = `<div class="text-danger small">Error: ${getErrorMessage(error)}</div>`;
      }
    } finally {
      setTimeout(hideProgress, 1000);
    }
  }

  async function convertImages() {
    if (state.selectedFiles.length === 0 || state.isProcessing) return;

    if (elements.convertImageBtn) elements.convertImageBtn.disabled = true;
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
        const proms: Promise<any>[] = [];
        if (needPdfJs) proms.push(ensurePdfJs());
        if (needPdfLib) proms.push(ensurePdfLib());
        if (needJsPdf) proms.push(ensureJsPdf());
        await Promise.all(proms);
      } catch (e: unknown) {
        if (elements.resultArea) {
          elements.resultArea.innerHTML = `<div class="text-danger">Failed load libs: ${getErrorMessage(e)}</div>`;
        }
        if (elements.convertImageBtn) elements.convertImageBtn.disabled = false;
        return;
      }
    }

    showProgress();
    if (elements.resultArea) elements.resultArea.innerHTML = '';

    try {
      const results = await convertFilesBatch(state.selectedFiles, format, updateProgress);
      updateProgress(100, t('done'));
      state.conversionResults = results;
      showFilenameModal();
    } catch (e: unknown) {
      console.error(e);
      if (elements.resultArea) {
        elements.resultArea.innerHTML = `<div class="text-danger small">${getErrorMessage(e)}</div>`;
      }
    } finally {
      setTimeout(hideProgress, 1000);
    }
  }

  // ==========================================
  // 📂 File List, Sort & Drag-and-Drop
  // ==========================================
  function sortFilesByLeadingNumber() {
    sortSelectedFileItems(state.selectedFiles);
    updateFileList();
  }

  function handleClick() {
    if (state.isProcessing) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,application/pdf,.heic,.heif';
    input.multiple = true;
    input.style.display = 'none';
    document.body.appendChild(input);
    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement | null;
      if (target?.files) handleFiles(target.files);
      document.body.removeChild(input);
    };
    input.click();
  }

  async function handleFiles(files: FileList | File[]) {
    if (state.isProcessing) return;
    const validFiles = Array.from(files).filter(
      (f: File) => !state.selectedFiles.some(s => s.file.name === f.name && s.file.size === f.size)
    );
    if (!validFiles.length) return;

    for (let i = 0; i < validFiles.length; i += THUMB_CHUNK_SIZE) {
      const chunk = validFiles.slice(i, i + THUMB_CHUNK_SIZE);
      const newItems: SelectedFileItem[] = await Promise.all(
        chunk.map(async (f: File) => {
          const thumb = await generateThumbnail(f);
          return {
            file: f,
            id: 'file-' + Math.random().toString(36).substring(2, 11),
            thumbnail: thumb.url,
            isObjectUrl: thumb.isObjectUrl
          };
        })
      );
      state.selectedFiles.push(...newItems);
      await yieldToMain();
    }

    if (
      state.selectedFiles.length > 1 &&
      state.selectedFiles.some(item => extractLeadingNumber(item.file.name) !== null)
    ) {
      sortFilesByLeadingNumber();
    } else {
      updateFileList();
    }
    updateButtonStates();
  }

  function updateFileList() {
    const has = state.selectedFiles.length > 0;
    if (elements.fileListHeader) elements.fileListHeader.style.display = has ? 'flex' : 'none';
    if (elements.fileCount) {
      elements.fileCount.textContent = has ? `${state.selectedFiles.length} ${t('files_unit')}` : '';
    }
    if (!elements.fileList) return;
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
      li.querySelector('.delete-btn')?.addEventListener('click', (e: Event) => {
        e.stopPropagation();
        removeFile(i);
      });
      frag.appendChild(li);
    });
    elements.fileList.appendChild(frag);
  }

  let dragSrcEl: HTMLLIElement | null = null;
  let touchEl: HTMLLIElement | null = null;

  function addDragEvents(li: HTMLLIElement) {
    li.addEventListener('dragstart', handleDragStart);
    li.addEventListener('dragenter', (e: DragEvent) => e.preventDefault());
    li.addEventListener('dragover', (e: DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    });
    li.addEventListener('drop', handleDropSort);
    li.addEventListener('dragend', handleDragEnd);

    const handle = li.querySelector('.drag-handle') as HTMLElement | null;
    if (handle) {
      handle.addEventListener('touchstart', (e: TouchEvent) => handleTouchStart(li, e), {
        passive: false
      });
      handle.addEventListener('touchmove', handleTouchMove, { passive: false });
      handle.addEventListener('touchend', handleTouchEnd);
      handle.addEventListener('touchcancel', handleTouchCancel);
    }
  }

  function handleDragStart(this: HTMLLIElement, e: DragEvent) {
    dragSrcEl = this;
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/html', this.outerHTML);
    }
    this.classList.add('dragging');
    state.dragStartIndex = Number(this.dataset.index);
  }

  function handleDropSort(e: DragEvent) {
    e.stopPropagation();
    e.preventDefault();
    const targetLi = (e.target as HTMLElement | null)?.closest('li') as HTMLLIElement | null;
    if (dragSrcEl && dragSrcEl !== targetLi && targetLi) {
      const fromIndex = Number(dragSrcEl.dataset.index);
      const toIndex = Number(targetLi.dataset.index);
      const itemMoved = state.selectedFiles[fromIndex];
      state.selectedFiles.splice(fromIndex, 1);
      state.selectedFiles.splice(toIndex, 0, itemMoved);
      updateFileList();
    }
  }

  function handleDragEnd(this: HTMLLIElement) {
    this.classList.remove('dragging');
    dragSrcEl = null;
  }

  function handleTouchStart(li: HTMLLIElement, e: TouchEvent) {
    e.preventDefault();
    touchEl = li;
    touchEl.classList.add('dragging');
  }

  function handleTouchMove(e: TouchEvent) {
    if (!touchEl) return;
    e.preventDefault();
  }

  function handleTouchEnd(e: TouchEvent) {
    if (!touchEl) return;
    touchEl.classList.remove('dragging');
    const changedTouch = e.changedTouches[0];
    if (!changedTouch) {
      touchEl = null;
      return;
    }
    const targetLi = document
      .elementFromPoint(changedTouch.clientX, changedTouch.clientY)
      ?.closest('li') as HTMLLIElement | null;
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
    if (touchEl) touchEl.classList.remove('dragging');
    touchEl = null;
  }

  function removeFile(i: number) {
    const removed = state.selectedFiles.splice(i, 1);
    if (removed[0]) revokeItemThumbnail(removed[0]);
    updateFileList();
    updateButtonStates();
  }
  window.removeFile = removeFile;

  // ==========================================
  // 📤 Results & Download (RAM-Safe Preview)
  // ==========================================
  function displayConversionResults(
    res: ConversionResultItem | ConversionResultItem[] | null,
    keepName: boolean,
    custom: string
  ) {
    if (!elements.resultArea || !res) return;
    revokeAllResultUrls();
    elements.resultArea.innerHTML = '';

    const items: ConversionResultItem[] = Array.isArray(res) ? res : [res];
    let activePdfEmbedWrapper: HTMLElement | null = null;
    let activePdfBtn: HTMLButtonElement | null = null;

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
      wrapper.className = 'mb-3 border-bottom pb-2';

      let sizeInfoHtml = '';
      if (item.originalSize && item.compressedSize) {
        const saved = Math.max(
          0,
          Math.round((1 - item.compressedSize / item.originalSize) * 100)
        );
        sizeInfoHtml = `<div class="size-badge">${formatBytes(item.originalSize)} → ${formatBytes(item.compressedSize)} (${t('size_reduced')} ${saved}%)</div>`;
      }

      wrapper.innerHTML = `<h6 class="small text-muted mb-1">${t('preview')}: ${name}</h6>${sizeInfoHtml}`;

      if (ext === 'heic') {
        const note = document.createElement('div');
        note.className = 'small text-muted py-1';
        note.textContent = t('heic_preview_hint');
        wrapper.appendChild(note);
      } else if (item.blob.type.startsWith('image/')) {
        if (i < MAX_AUTO_IMG_PREVIEW) {
          const img = document.createElement('img');
          img.src = url;
          img.loading = 'lazy';
          img.className = 'preview-image';
          wrapper.appendChild(img);
        }
      } else if (item.blob.type === 'application/pdf') {
        if (items.length === 1) {
          const embed = document.createElement('embed');
          embed.src = url + '#toolbar=0&navpanes=0&scrollbar=0';
          embed.type = 'application/pdf';
          embed.className = 'preview-pdf';
          wrapper.appendChild(embed);
        } else {
          const previewSlot = document.createElement('div');
          const toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.className = 'btn btn-outline-secondary btn-sm mt-1';
          toggleBtn.textContent = t('btn_show_preview');

          toggleBtn.addEventListener('click', () => {
            const isAlreadyOpen = previewSlot.childElementCount > 0;

            if (activePdfEmbedWrapper && activePdfEmbedWrapper !== previewSlot) {
              activePdfEmbedWrapper.innerHTML = '';
              if (activePdfBtn) activePdfBtn.textContent = t('btn_show_preview');
            }

            if (isAlreadyOpen) {
              previewSlot.innerHTML = '';
              toggleBtn.textContent = t('btn_show_preview');
              activePdfEmbedWrapper = null;
              activePdfBtn = null;
            } else {
              const embed = document.createElement('embed');
              embed.src = url + '#toolbar=0&navpanes=0&scrollbar=0';
              embed.type = 'application/pdf';
              embed.className = 'preview-pdf mt-2';
              previewSlot.appendChild(embed);
              toggleBtn.textContent = t('btn_hide_preview');
              activePdfEmbedWrapper = previewSlot;
              activePdfBtn = toggleBtn;
            }
          });

          wrapper.appendChild(toggleBtn);
          wrapper.appendChild(previewSlot);
        }
      }

      previewContainer.appendChild(wrapper);
      return { url, name, blob: item.blob };
    });

    if (items.length > MAX_AUTO_IMG_PREVIEW && items[0].blob.type.startsWith('image/')) {
      const limitNote = document.createElement('div');
      limitNote.className = 'small text-muted text-center py-2';
      limitNote.textContent = t('preview_limit_note');
      previewContainer.appendChild(limitNote);
    }

    elements.resultArea.appendChild(previewContainer);

    const linksFrag = document.createDocumentFragment();
    links.forEach(l => {
      const div = document.createElement('div');
      div.className = 'mb-2';
      div.innerHTML = `<a href="${l.url}" download="${l.name}" class="btn btn-success btn-sm w-100">${t('download')} ${l.name}</a>`;
      linksFrag.appendChild(div);
    });
    elements.resultArea.appendChild(linksFrag);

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
        } finally {
          btn.disabled = false;
        }
      };
      elements.resultArea.prepend(btn);
    }

    setTimeout(() => elements.resultArea?.scrollIntoView({ behavior: 'smooth' }), 300);
    state.conversionResults = null;
  }

  // ==========================================
  // 🔧 UI State & Event Initialization
  // ==========================================
  function handleFilenameConfirmation() {
    hideFilenameModal();
    displayConversionResults(
      state.conversionResults,
      elements.useOriginalName?.checked || false,
      elements.filenameInput?.value.trim() || generateDefaultFilename()
    );
  }

  function clearAllFiles() {
    state.selectedFiles.forEach(revokeItemThumbnail);
    state.selectedFiles = [];
    revokeAllResultUrls();
    updateFileList();
    updateButtonStates();
    if (elements.resultArea) elements.resultArea.innerHTML = '';
  }

  function updateButtonStates() {
    const disabled = state.selectedFiles.length === 0 || state.isProcessing;
    if (elements.convertBtn) elements.convertBtn.disabled = disabled;
    if (elements.convertImageBtn) elements.convertImageBtn.disabled = disabled;
    if (elements.clearAllBtn) elements.clearAllBtn.disabled = disabled;
    if (elements.sortFilesBtn) {
      elements.sortFilesBtn.disabled = state.selectedFiles.length < 2 || state.isProcessing;
    }
  }

  function updateProgress(p: number, m: string) {
    if (elements.progressBar) elements.progressBar.style.width = `${p}%`;
    if (elements.progressText) elements.progressText.textContent = m;
    if (elements.progressPercent) elements.progressPercent.textContent = `${p}%`;
  }

  function showProgress() {
    if (elements.progressContainer) elements.progressContainer.style.display = 'block';
    state.isProcessing = true;
    updateButtonStates();
  }

  function hideProgress() {
    if (elements.progressContainer) elements.progressContainer.style.display = 'none';
    state.isProcessing = false;
    updateButtonStates();
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    elements.dropZone?.classList.remove('dragover');
    if (e.dataTransfer?.files) handleFiles(e.dataTransfer.files);
  }

  function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem(
      'darkMode',
      document.body.classList.contains('dark-mode') ? 'enabled' : 'disabled'
    );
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
    elements.dropZone?.addEventListener('dragover', (e: DragEvent) => {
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

    window.addEventListener('beforeunload', (e: BeforeUnloadEvent) => {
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

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .register('./sw.js')
      .catch(err => console.warn('SW register failed:', err));
  }
  if (localStorage.getItem('darkMode') === 'enabled') toggleDarkMode();
  initEventDelegation();
});
