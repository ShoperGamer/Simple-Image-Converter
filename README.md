

# Simple Image Converter 📸➡️📄

<p align="center">
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT"></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/HTML"><img src="https://img.shields.io/badge/Language-HTML5-orange.svg" alt="HTML5"></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/CSS"><img src="https://img.shields.io/badge/Language-CSS3-blue.svg" alt="CSS3"></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript"><img src="https://img.shields.io/badge/Language-JavaScript--ES6+-yellow.svg" alt="JavaScript"></a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps"><img src="https://img.shields.io/badge/PWA-Offline--Ready-success.svg" alt="PWA Ready"></a>
  <a href="https://getbootstrap.com/"><img src="https://img.shields.io/badge/CSS--Framework-Bootstrap%205-purple.svg" alt="Bootstrap CSS"></a>
</p>

> **Fast, Private, and 100% Client-Side Processing.**  
> Convert images, split multi-page documents, and merge PDFs with native vector text layers intact for AI readability — completely offline directly within your browser.


---

## 🇬🇧 English

Welcome to **Simple Image Converter**, a lightweight, privacy-centric web application designed for high-performance image conversion and PDF manipulation. Everything runs locally in your browser—no files are ever uploaded to a server.

### ✨ Key Features

* 🤖 **AI-Friendly Smart PDF Merging:** Powered by `pdf-lib`, merging PDFs preserves original vector text layers and crispness 100%. Merged documents remain directly readable and summarizable by AI tools (ChatGPT, Claude, Gemini) without quality degradation or requiring OCR. Offers two dedicated modes:
  * 📝 **Preserve Text:** Native text preservation for AI reading and maximum readability.
  * 🖨️ **Preserve Text + Grayscale:** Converts images to grayscale while leaving native text layers intact for eco-friendly printing.
* ⚡ **100% Offline & PWA Ready:** Integrated with a custom Service Worker (`sw.js`) utilizing a *Stale-While-Revalidate* and precaching strategy. Once loaded, the application works fully offline without any network connectivity.
* 📐 **Multi-Format Conversion & Aspect Ratio Preservation:** Convert images to `JPG`, `PNG`, `WEBP`, `AVIF`, `SVG`, or split multi-page PDFs into standalone image assets. Page dimensions strictly match original image aspect ratios instead of forcing generic paper templates (like forced A4).
* 🚀 **Ultra-Lightweight & Performance Optimized:**
  * **Zero Icon Font Overhead:** Replaced external font icons with optimized **Inline SVGs** (saving ~135KB+ and eliminating 2 HTTP requests).
  * **Zero Bootstrap JS Dependency:** Replaced heavy Bootstrap JavaScript bundles with a clean ~20-line Vanilla JS Custom Modal implementation (saving ~80KB–160KB).
* 👆 **Drag & Drop Reordering:** Easily rearrange file processing sequence on both Desktop (mouse drag) and Mobile/Tablet (touch events).
* ♿ **Accessibility & Agentic Browsing Compliant:** Built with strict WCAG standards, clean Accessibility Trees, dynamic `aria-hidden` modal handling, and explicit `aria-label` bindings for AI browsing agents and screen readers.
* 🏷️ **Custom Naming & Auto ZIP Bundling:** Flexible naming conventions with automatic `.zip` compression for multi-file batch downloads.
* 🌙 **Responsive UI & Dark Mode:** Native dark mode toggling with custom CSS variables and seamless mobile responsiveness.

---

### 📁 Project Structure

```text
├── 📂 bootstrap/
│   ├── 📄 bootstrap.min.css    # Minimalist Bootstrap styling
│   ├── 📄 Sarabun-Bold.ttf      # Local typography
│   └── 🖼️ logo.webp             # Application brand icon
├── 📂 library/
│   ├── 📄 pdf-lib.min.js       # Vector PDF merging & text preservation
│   ├── 📄 pdf.min.js            # PDF rendering engine
│   ├── 📄 pdf.worker.min.js     # Off-thread PDF web worker
│   ├── 📄 jspdf.umd.min.js      # Image-to-PDF compilation
│   └── 📄 jszip.min.js          # Client-side ZIP archiving
├── 📄 index.html                # Semantic, accessibility-compliant markup
├── 📄 index.js                  # Core state, conversion logic & Vanilla Modal
├── 📄 sw.js                     # Service Worker for offline PWA precaching
└── 📄 style.css                 # Custom themes, Dark Mode & typography rules
```

### 🛠️ Technology Stack

**Domain**

**Technology / Library**

**Description**

**Frontend Core**

`HTML5` / `CSS3` / `ES6+ JS`

Native browser implementation without heavy JS frameworks

**PWA & Offline**

`Service Worker API`

Precaching & Stale-While-Revalidate strategy for offline use

**PDF Operations**

[`pdf-lib`](https://github.com/Hopding/pdf-lib)

Native PDF merging with vector text layer preservation

**PDF Rendering**

[`PDF.js`](https://mozilla.github.io/pdf.js/)

High-fidelity PDF page rendering & thumbnail generation

**PDF Creation**

[`jsPDF`](https://github.com/parallax/jsPDF)

Client-side Image-to-PDF generation

**Archiving**

[`JSZip`](https://stuk.github.io/jszip/)

In-browser multi-file ZIP compression

## 🇹🇭 ภาษาไทย

ยินดีต้อนรับสู่ **Simple Image Converter** เว็บแอปพลิเคชันสำหรับแปลงไฟล์รูปภาพและจัดการ PDF ที่ประมวลผลบนเบราว์เซอร์ของผู้ใช้ 100% (Client-Side) เพื่อความปลอดภัยสูงสุด รวดเร็ว และรองรับการใช้งานแบบออฟไลน์เต็มรูปแบบ โดยไม่มีการอัปโหลดไฟล์ขึ้น Server ใดๆ ทั้งสิ้น

  

### ✨ ฟีเจอร์หลัก (Key Features)

-   🤖 **Smart PDF Merger (รวม PDF แบบ AI อ่านได้):** ใช้เทคโนโลยี `pdf-lib` รวมไฟล์ PDF โดยรักษาโครงสร้างข้อความเดิม (Text Layer) และ Vector คมชัด 100% ส่งไฟล์ให้ AI (ChatGPT, Claude, Gemini) อ่านสรุปเนื้อหาได้ทันทีโดยไม่ต้องผ่าน OCR พร้อม 2 โหมดการใช้งาน:
    
      
    -   📝 **รักษา Text:** เก็บข้อความเดิม คมชัด เหมาะสำหรับนำไปให้ AI อ่านสอบหรือใช้งานทั่วไป
        
          
        
    -   🖨️ **รักษา Text + ขาวดำ:** ปรับรูปภาพเป็นขาวดำ แต่คงข้อความเดิมไว้เพื่อประหยัดหมึกพิมพ์
        
          
        
-   ⚡ **ทำงาน Offline ได้ 100% (PWA Ready):** มีระบบ Service Worker (`sw.js`) ทำการ Precaching ไฟล์ไลบรารีทั้งหมดเก็บไว้ในเครื่อง ทำให้เปิดหน้าเว็บและใช้งานแปลงไฟล์/รวมไฟล์ได้แม้อยู่ในโหมดไม่มีอินเทอร์เน็ต
    
      
    
-   📐 **รองรับหลากหลายฟอร์แมต & ไม่เพี้ยนสัดส่วน:** แปลงเป็น `JPG`, `PNG`, `WEBP`, `AVIF`, `SVG` หรือแยกหน้า PDF ออกเป็นรูปภาพ โดยรักษาสัดส่วนและขนาดจริงของภาพต้นฉบับ ไม่บังคับตัดขอบเป็น A4
    
      
    
-   🚀 **ประสิทธิภาพสูง & ไฟล์เบากว่าเดิม:**
    
      
    -   **Inline SVG:** ใช้ SVG แทน Font Icons ลดขนาดไฟล์ได้กว่า ~135KB+ และตัด HTTP Request
        
          
        
    -   **Vanilla JS Modal:** เขียนระบบเปิด-ปิด Modal ด้วย JavaScript เพียวๆ แทนการโหลด `bootstrap.bundle.min.js` ลดขนาดลงได้อีก ~80KB–160KB
        
          
        
-   👆 **Drag & Drop Sorting:** ลากจัดเรียงลำดับไฟล์ก่อนประมวลผลได้อย่างอิสระ (รองรับทั้ง เมาส์ บน PC และ Touch Event บน มือถือ/แท็บเล็ต)
    
      
    
-   ♿ **รองรับ Accessibility & Agentic Browsing:** ปรับแต่งโครงสร้าง Accessibility Tree ให้ถูกต้องตามมาตรฐาน WCAG มี `aria-label` ชัดเจน และจัดการ state `aria-hidden` ของ Modal อย่างสมบูรณ์สำหรับ Screen Reader และ AI Agent
    
      
    
-   🏷️ **ตั้งชื่อไฟล์ & ดาวน์โหลดเป็น ZIP:** ตั้งชื่อไฟล์ใหม่หรือใช้ชื่อเดิม รวมถึงบีบอัดเป็นไฟล์ `.zip` ให้อัตโนมัติเมื่อดาวน์โหลดหลายไฟล์พร้อมกัน
    
      
    
-   🌙 **Responsive UI & Dark Mode:** สลับโหมดมืด/สว่างได้ราบรื่น รองรับทุกขนาดหน้าจอตั้งแต่สมาร์ตโฟนจนถึงจอคอมพิวเตอร์
    
      
    

### 📁 โครงสร้างโปรเจกต์ (Project Structure)

Plaintext

```
├── 📂 bootstrap/
│   ├── 📄 bootstrap.min.css    # ไฟล์สไตล์ Bootstrap แบบตัดส่วนเกิน
│   ├── 📄 Sarabun-Bold.ttf      # ฟอนต์ภาษาไทยท้องถิ่น
│   └── 🖼️ logo.webp             # โลโก้ประจำแอปพลิเคชัน
├── 📂 library/
│   ├── 📄 pdf-lib.min.js       # รวมไฟล์ PDF แบบรักษา Text Layer
│   ├── 📄 pdf.min.js            # ตัวเรนเดอร์ไฟล์ PDF
│   ├── 📄 pdf.worker.min.js     # Web Worker ประมวลผล PDF เบื้องหลัง
│   ├── 📄 jspdf.umd.min.js      # ตัวแปลงรูปภาพเป็น PDF
│   └── 📄 jszip.min.js          # ตัวบีบอัดไฟล์ ZIP บนเบราว์เซอร์
├── 📄 index.html                # โครงสร้าง HTML รองรับ Accessibility และ Inline SVG
├── 📄 index.js                  # ลอจิกประมวลผลไฟล์หลัก และ Vanilla Custom Modal
├── 📄 sw.js                     # Service Worker สำหรับจัดการ Cache และออฟไลน์
└── 📄 style.css                 # สไตล์ custom, Dark Mode และการประกาศฟอนต์
```

### 🛠️ เทคโนโลยีที่ใช้ (Technology Stack)

**หมวดหมู่**

**เทคโนโลยี / ไลบรารี**

**รายละเอียดการใช้งาน**

**Frontend Core**

`HTML5` / `CSS3` / `ES6+ JS`

พัฒนาด้วย Native Web Technologies ไม่พึ่งพา Framework ใหญ่

**PWA & Offline**

`Service Worker API`

ใช้กลยุทธ์ Precaching & Stale-While-Revalidate รองรับการทำงานออฟไลน์

**PDF Operations**

[`pdf-lib`](https://github.com/Hopding/pdf-lib)

รวมไฟล์ PDF โดยรักษา Vector & Text Layer ต้นฉบับ 100%

**PDF Rendering**

[`PDF.js`](https://mozilla.github.io/pdf.js/)

เรนเดอร์หน้า PDF และสร้างภาพตัวอย่าง (Thumbnail)

**PDF Creation**

[`jsPDF`](https://github.com/parallax/jsPDF)

แปลงไฟล์รูปภาพเดี่ยวให้เป็นเอกสาร PDF

**Archiving**

[`JSZip`](https://stuk.github.io/jszip/)

บีบอัดไฟล์ดาวน์โหลดหลายรายการเป็น `.zip` ภายในเบราว์เซอร์

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for more information.