# AetherIDE v2.2 — Zero-Trust Cloud & Hardware Web IDE

## โครงสร้างโฟลเดอร์โปรเจกต์
- `index.html` — หน้า HTML หลัก โหลดฟอนต์ Inter + JetBrains Mono และลงทะเบียน PWA
- `package.json` — รายการแพ็กเกจ (React 18, Vite, Tailwind CSS, Lucide Icons)
- `vite.config.js` — ตั้งค่า Dev Server พร้อม Cross-Origin Isolation Headers
- `netlify.toml` — ตั้งค่า Security Headers (CSP, COOP, COEP, Permissions-Policy) สำหรับโฮสต์บน Netlify
- `public/manifest.json` & `public/sw.js` — ระบบติดตั้งเป็นแอป (PWA) และทำงานแบบออฟไลน์
- `src/services/cryptoVault.js` — ระบบเข้ารหัส API Key ด้วย AES-GCM 256-bit และระบบสำรองข้อมูลออฟไลน์ทุก 7 วินาที (IndexedDB)
- `src/services/cloudStorage.js` — ระบบเชื่อมต่อ GitHub REST API จริง (ดึงโค้ด/Push) และ Google Drive / Multi-Cloud
- `src/services/securityAuditor.js` — ระบบตรวจจับช่องโหว่เรียลไทม์ 5 โมดูล
- `src/data/languagesAndBoards.js` — รายชื่อ 24 ภาษาโปรแกรมและ 14 บอร์ดฮาร์ดแวร์ USB-OTG
- `src/App.jsx` — หน้าจอ IDE หลักทั้งหมด

## วิธีรันและนำขึ้นเว็บจริง
1. ติดตั้งแพ็กเกจ: `npm install`
2. ทดสอบรันบนเครื่อง: `npm run dev`
3. นำขึ้นเว็บจริงฟรี: อัปโหลดโฟลเดอร์นี้ขึ้น GitHub แล้วเชื่อมต่อกับ **Netlify** หรือ **Vercel** (ระบบจะอ่าน `netlify.toml` และสร้างเว็บ `https://` ให้อัตโนมัติ)
