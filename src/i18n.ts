import { Lang } from './types.js';

export const I18N = {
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
    heic_preview_hint: 'เบราว์เซอร์ไม่รองรับการแสดงตัวอย่างไฟล์ .HEIC สามารถกดดาวน์โหลดเพื่อเปิดใช้งานได้ทันที',
    btn_show_preview: '👁️ ดูตัวอย่าง',
    btn_hide_preview: 'ซ่อนตัวอย่าง',
    preview_limit_note: 'แสดงตัวอย่างอัตโนมัติ 12 รายการแรกเพื่อประหยัด RAM (สามารถดาวน์โหลดได้ครบทุกไฟล์)'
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
    heic_preview_hint: 'Browser cannot preview .HEIC directly. Click Download below to save the file.',
    btn_show_preview: '👁️ Preview',
    btn_hide_preview: 'Hide Preview',
    preview_limit_note: 'Auto-preview limited to first 12 items to save RAM (all files are ready to download)'
  }
} as const;

export type I18nKey = keyof typeof I18N.th;

const savedLang = localStorage.getItem('appLang');
let currentLang: Lang = savedLang === 'en' ? 'en' : 'th';

export function getLang(): Lang {
  return currentLang;
}

export function setLang(lang: Lang): void {
  currentLang = lang;
  localStorage.setItem('appLang', lang);
}

export function t(key: I18nKey): string {
  return I18N[currentLang][key] || key;
}
