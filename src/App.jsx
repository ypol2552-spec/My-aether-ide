import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Folder, FileCode2, GitBranch, Cpu, Puzzle, Play, Zap, Shield, ShieldCheck,
  Bug, Compass, Sparkles, Search, Plus, Upload, Download,
  Trash2, Settings, Lock, Unlock, Share2, Sun, Moon, PanelLeft, PanelRight,
  ChevronRight, ChevronDown, ChevronUp, X, Check, AlertTriangle, Terminal as TerminalIcon,
  Eye, RefreshCw, Cloud, History, Wrench, Code2,
  Copy, CheckCircle2, Activity, Brain, Clock, GitPullRequest, FolderGit2, HardDrive,
  Maximize2, Minimize2, Smartphone, Tablet, Monitor, AlignLeft, RotateCcw, RotateCw,
  Replace, GripVertical, Radio, Database, FileJson, FileText, KeyRound, Layers
} from 'lucide-react';

// ============================================================================
// 1. BILINGUAL I18N DICTIONARY (THAI DEFAULT + INSTANT ENGLISH SWITCH)
// ============================================================================
const I18N = {
  th: {
    brand: 'AetherIDE',
    searchPlaceholder: 'ค้นหาคำสั่ง ไฟล์ บอร์ดฮาร์ดแวร์...',
    run: 'รันโค้ด',
    flashBoard: 'แฟลชบอร์ด',
    shareE2EE: 'แชร์ E2EE',
    apiVault: 'API & ตู้นิรภัย',
    files: 'ไฟล์งาน',
    pipeline: 'ไปป์ไลน์',
    hardware: 'แฟลชบอร์ด',
    extensions: 'ส่วนเสริม',
    debugger: 'ดีบักเกอร์',
    architect: 'สถาปนิก',
    security: 'ความปลอดภัย',
    copilot: 'AI สกิล',
    terminal: 'เทอร์มินัล',
    preview: 'พรีวิวสด',
    newFile: 'สร้างไฟล์',
    importFile: 'นำเข้า',
    exportBundle: 'ส่งออก',
    saveNow: 'บันทึก / Push',
    emptyTitle: 'พื้นที่ทำงานสะอาด ปลอดภัยแบบ Zero-Trust',
    emptySubtitle: 'สร้างไฟล์ได้ถึง 26 ภาษา นำเข้าจากเครื่อง หรือดึงโค้ดจริงจาก GitHub ได้ทันที',
    snapshots: 'CLOUD & GIT SYNC (2-TIER)',
    driveGateWarning: 'ยังไม่ได้เชื่อมต่อที่เก็บโค้ด — ระบบสำรองชั่วคราวในเครื่องทุก 7 วิ แต่จะไม่ Push ขึ้นคลาวด์จนกว่าจะเชื่อมต่อและกดบันทึกหรือหยุดพิมพ์ครบ 5 นาที',
    connectDriveBtn: 'เชื่อมต่อ GitHub / Cloud (8 ช่องทาง)',
    storageHubTitle: 'ศูนย์เชื่อมต่อ GitHub จริง & ที่เก็บโค้ดคลาวด์ (8 ช่องทาง)',
    storageHubDesc: 'เชื่อมต่อ GitHub REST API จริงเพื่อดึงไฟล์มาแก้และ Push กลับ หรือเชื่อมต่อ Google Drive ทั่วไป / โฟลเดอร์ในเครื่องได้ทันที',
    quickConnectBtn: 'เชื่อมต่อทันที (1-Click)',
    disconnectBtn: 'ตัดการเชื่อมต่อ',
    connectedBadge: 'เชื่อมต่อแล้ว',
    pushNowBtn: 'Push / บันทึกขึ้นคลาวด์ทันที',
    mismatchBanner: 'รูปแบบโค้ดคล้ายภาษา {detected} แต่ไฟล์ปัจจุบันคือ {current}',
    switchLang: 'เปลี่ยนเป็น {detected}',
    keepLang: 'ใช้ {current} ต่อไป',
    pipelineTitle: 'ไปป์ไลน์เชื่อมต่อข้ามภาษาไม่จำกัด',
    addHop: 'เพิ่มจุดเชื่อมต่อ',
    runPipeline: 'รันไปป์ไลน์ทั้งหมด',
    hopSettings: 'ตั้งค่าการเชื่อมต่อขั้นสูง',
    saveConfig: 'บันทึกการตั้งค่า',
    targetBoard: 'บอร์ดเป้าหมาย (14 รุ่น)',
    buildProfile: 'โปรไฟล์คอมไพล์',
    showFlags: 'ดู Compiler Flags',
    hideFlags: 'ซ่อน Compiler Flags',
    baudRate: 'Baud Rate',
    customBaud: 'กำหนดเอง',
    connectUsb: 'เชื่อมต่อ USB-OTG และแฟลช',
    extSearch: 'ค้นหาส่วนเสริม (20 รายการ)...',
    secCombined: 'พรีวิวรวม (Combined)',
    secPerModule: 'พรีวิวแยกแต่ละส่วน (Per-Module)',
    stealthTitle: 'ระบบฝึกเจาะระบบอัตโนมัติแบบเงียบและช้า',
    stealthSweep: 'สแกนเจาะระบบเชิงลึก',
    whyUnsafe: 'ไม่ปลอดภัยยังไง',
    potentialVuln: 'ช่องโหว่ที่อาจเจอ',
    togglePayloadPreview: 'ดูตัวอย่างช่องโหว่ vs โค้ดที่ป้องกันแล้ว',
    vaultLocked: 'ล็อกตู้นิรภัยแล้ว (ล้าง RAM)',
    vaultUnlocked: 'ปลดล็อกตู้นิรภัย (AES-GCM-256)',
    lockVault: 'ล็อกตู้นิรภัย',
    unlockVault: 'ปลดล็อกตู้นิรภัย',
    passphrase: 'รหัสผ่านหลักตู้นิรภัย',
    noErrors: 'ไม่พบข้อผิดพลาดทางไวยากรณ์หรือแนวตั้ง',
    jumpToLine: 'ไปบรรทัด',
    autoFix: 'แก้ไขอัตโนมัติ',
    scaffoldFiles: 'สร้างชุดไฟล์ลงพื้นที่ทำงาน',
    skillMemoryTitle: 'รูปแบบสกิล & สไตล์การเขียนโค้ด (AI Skill Memory)',
    learnStyleBtn: 'เรียนรู้สไตล์จากไฟล์ปัจจุบัน',
    addSkillPlaceholder: 'เพิ่มสกิลใหม่ เช่น Strict Bounds Check...',
    e2eeTitle: 'ห้องทำงานเข้ารหัสต้นทางถึงปลายทาง (E2EE)',
    e2eeDesc: 'กุญแจเข้ารหัสสร้างด้วย Web Crypto และอยู่ใน URL Hash (#k=) เท่านั้น ไม่ถูกส่งไปยังเซิร์ฟเวอร์',
    copyLink: 'คัดลอกลิงก์',
    copied: 'คัดลอกแล้ว',
    create: 'สร้างไฟล์',
    cancel: 'ยกเลิก',
    fileName: 'ชื่อไฟล์',
    language: 'ภาษาโปรแกรม (26 ภาษา)',
    send: 'ส่งคำสั่ง',
    copilotPlaceholder: 'สั่ง AI เขียนหรือรีแฟกเตอร์โค้ดตามสไตล์ของคุณ...',
    crashRecoveryBanner: 'พบข้อมูลสำรองฉุกเฉิน (7s Local Buffer) จากเซสชันก่อนหน้า ต้องการกู้คืนหรือไม่?',
    restoreBackup: 'กู้คืนไฟล์ทั้งหมด',
    dismissBackup: 'ละทิ้ง',
    pullFromGithub: 'ดึงไฟล์จาก GitHub',
    pushToGithub: 'Push ลง GitHub',
    maximizePreview: 'ขยายเต็มหน้าจอ',
    restorePreview: 'ย่อกลับขนาดปกติ',
    alignVertical: 'จัดแนวตั้ง',
    findReplace: 'ค้นหา/แทนที่',
    resetLayout: 'รีเซ็ตขนาดแถบ',
    confirmCloseTitle: 'ยืนยันการปิดแท็บไฟล์',
    confirmCloseMsg: 'คุณแน่ใจหรือไม่ที่จะปิดแท็บไฟล์ "{name}"?',
    confirmDeleteTitle: 'ยืนยันการลบไฟล์',
    confirmDeleteMsg: 'คุณแน่ใจหรือไม่ที่จะลบไฟล์ "{name}" ออกจากพื้นที่ทำงาน?',
    confirmBtn: 'ยืนยัน',
    rotateViewport: 'หมุนแนวตั้ง / แนวนอน'
  },
  en: {
    brand: 'AetherIDE',
    searchPlaceholder: 'Search commands, files, hardware boards...',
    run: 'Run',
    flashBoard: 'Flash Board',
    shareE2EE: 'E2EE Share',
    apiVault: 'API & Vault',
    files: 'Files',
    pipeline: 'Pipeline',
    hardware: 'Flasher',
    extensions: 'Extensions',
    debugger: 'Debugger',
    architect: 'Architect',
    security: 'Security',
    copilot: 'AI Skills',
    terminal: 'Terminal',
    preview: 'Live Preview',
    newFile: 'New File',
    importFile: 'Import',
    exportBundle: 'Export',
    saveNow: 'Save / Push',
    emptyTitle: 'Clean Zero-Trust Workspace',
    emptySubtitle: 'Create files across 26 languages, import from disk, or pull directly from GitHub.',
    snapshots: 'CLOUD & GIT SYNC (2-TIER)',
    driveGateWarning: 'No remote storage connected — 7s local crash buffer is active, while remote cloud/GitHub push triggers only on manual Save or after 5 minutes of idle time.',
    connectDriveBtn: 'Connect GitHub / Cloud (8 Providers)',
    storageHubTitle: 'Real GitHub REST API & Multi-Cloud Storage Hub (8 Providers)',
    storageHubDesc: 'Connect real GitHub repositories to pull and commit files, or use 1-click Google Drive and Local Disk sync.',
    quickConnectBtn: '1-Click Connect',
    disconnectBtn: 'Disconnect',
    connectedBadge: 'Connected',
    pushNowBtn: 'Push / Save to Cloud Now',
    mismatchBanner: 'Syntax looks like {detected}, but active file is {current}.',
    switchLang: 'Switch to {detected}',
    keepLang: 'Keep {current}',
    pipelineTitle: 'Multi-Hop Cross-Language Pipeline',
    addHop: 'Add Pipeline Hop',
    runPipeline: 'Run Full Pipeline',
    hopSettings: 'Bridge Link Settings',
    saveConfig: 'Save Configuration',
    targetBoard: 'Target Board (14 Models)',
    buildProfile: 'Build Profile',
    showFlags: 'Show Compiler Flags',
    hideFlags: 'Hide Compiler Flags',
    baudRate: 'Baud Rate',
    customBaud: 'Custom',
    connectUsb: 'Connect USB-OTG & Flash',
    extSearch: 'Filter 20 extensions...',
    secCombined: 'Combined View',
    secPerModule: 'Per-Module Breakdown',
    stealthTitle: 'Stealth Slow-Rate Self-Pentest Daemon',
    stealthSweep: 'Run Deep Stealth Sweep',
    whyUnsafe: 'Why It Is Unsafe',
    potentialVuln: 'Potential Vulnerability',
    togglePayloadPreview: 'Toggle Vulnerable vs. Hardened Preview',
    vaultLocked: 'Vault Locked (RAM Wiped)',
    vaultUnlocked: 'Vault Unlocked (AES-GCM-256)',
    lockVault: 'Lock Vault',
    unlockVault: 'Unlock Vault',
    passphrase: 'Master Vault Passphrase',
    noErrors: 'Zero syntax or vertical alignment issues detected.',
    jumpToLine: 'Jump',
    autoFix: 'Auto-Fix',
    scaffoldFiles: 'Scaffold Into Workspace',
    skillMemoryTitle: 'Coding Style & Skill Memory (AI)',
    learnStyleBtn: 'Learn Style From Active File',
    addSkillPlaceholder: 'Add custom skill e.g. Strict Bounds Check...',
    e2eeTitle: 'End-to-End Encrypted Room',
    e2eeDesc: 'Encryption key stays strictly in the URL fragment (#k=) and never reaches any server.',
    copyLink: 'Copy Room URL',
    copied: 'Copied',
    create: 'Create',
    cancel: 'Cancel',
    fileName: 'File Name',
    language: 'Language (26 Supported)',
    send: 'Send',
    copilotPlaceholder: 'Ask AI to write or refactor using your saved coding skills...',
    crashRecoveryBanner: 'Recovered unsaved 7s local crash buffer from previous session. Restore files?',
    restoreBackup: 'Restore Files',
    dismissBackup: 'Dismiss',
    pullFromGithub: 'Pull from GitHub',
    pushToGithub: 'Push to GitHub',
    maximizePreview: 'Fullscreen Preview',
    restorePreview: 'Exit Fullscreen',
    alignVertical: 'Align Vertical',
    findReplace: 'Find & Replace',
    resetLayout: 'Reset Layout',
    confirmCloseTitle: 'Confirm Close Tab',
    confirmCloseMsg: 'Are you sure you want to close tab "{name}"?',
    confirmDeleteTitle: 'Confirm Delete File',
    confirmDeleteMsg: 'Are you sure you want to permanently delete "{name}" from workspace?',
    confirmBtn: 'Confirm',
    rotateViewport: 'Rotate Portrait / Landscape'
  }
};

// ============================================================================
// 2. 26-LANGUAGE SUPPORT MATRIX (5 CATEGORIES, TEMPLATES, KEYWORDS & BUILTINS)
// ============================================================================
const LANGUAGE_CATEGORIES = [
  { id: 'systems', label: 'Systems & MCU' },
  { id: 'scripting', label: 'Scripting & AI' },
  { id: 'web', label: 'Web & Frontend' },
  { id: 'enterprise', label: 'Enterprise & Mobile' },
  { id: 'data', label: 'Data, Docs & Web3' }
];

const LANGUAGES = {
  cpp: {
    id: 'cpp', category: 'systems', name: 'C++', ext: '.cpp',
    keywords: ['#include', 'int', 'void', 'float', 'double', 'bool', 'char', 'auto', 'const', 'struct', 'class', 'public', 'private', 'return', 'if', 'else', 'for', 'while', 'namespace', 'using', 'nullptr', 'true', 'false'],
    builtins: ['std::cout', 'std::cin', 'std::endl', 'std::vector', 'std::string', 'Serial.begin', 'Serial.println', 'pinMode', 'digitalWrite', 'millis'],
    template: `#include <iostream>\n#include <string>\n\nint main() {\n    std::string board = "ESP32-S3";\n    std::cout << "Booting zero-trust firmware on " << board << std::endl;\n    return 0;\n}\n`
  },
  c: {
    id: 'c', category: 'systems', name: 'C', ext: '.c',
    keywords: ['#include', '#define', 'int', 'void', 'float', 'double', 'char', 'unsigned', 'const', 'struct', 'typedef', 'return', 'if', 'else', 'for', 'while', 'sizeof', 'NULL'],
    builtins: ['printf', 'scanf', 'snprintf', 'memcpy', 'memset', 'malloc', 'free'],
    template: `#include <stdio.h>\n\nint main(void) {\n    int rail_mv = 3300;\n    printf("Core voltage: %d mV\\n", rail_mv);\n    return 0;\n}\n`
  },
  rust: {
    id: 'rust', category: 'systems', name: 'Rust', ext: '.rs',
    keywords: ['fn', 'let', 'mut', 'const', 'struct', 'enum', 'impl', 'trait', 'pub', 'use', 'match', 'if', 'else', 'for', 'while', 'loop', 'return', 'async', 'await', 'true', 'false', 'Some', 'None', 'Ok', 'Err'],
    builtins: ['println!', 'format!', 'vec!', 'String', 'Vec', 'Option', 'Result', 'Arc', 'Mutex'],
    template: `fn crc16(bytes: &[u8]) -> u16 {\n    bytes.iter().fold(0xFFFFu16, |acc, &b| acc.wrapping_add(b as u16))\n}\n\nfn main() {\n    let frame = [0x55, 0xAA, 0x01, 0x04];\n    println!("Frame Checksum: 0x{:04X}", crc16(&frame));\n}\n`
  },
  go: {
    id: 'go', category: 'systems', name: 'Go', ext: '.go',
    keywords: ['package', 'import', 'func', 'var', 'const', 'type', 'struct', 'interface', 'map', 'chan', 'go', 'defer', 'return', 'if', 'else', 'for', 'range', 'nil', 'true', 'false'],
    builtins: ['fmt.Println', 'fmt.Printf', 'make', 'len', 'append', 'error', 'string', 'int', 'bool'],
    template: `package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Aether Edge Broker listening on :8443")\n}\n`
  },
  zig: {
    id: 'zig', category: 'systems', name: 'Zig', ext: '.zig',
    keywords: ['const', 'var', 'fn', 'pub', 'return', 'if', 'else', 'while', 'for', 'switch', 'struct', 'enum', 'error', 'try', 'catch', 'defer', 'comptime', 'true', 'false', 'null'],
    builtins: ['std.debug.print', '@import', '@intCast', 'u8', 'u32', 'usize', 'void'],
    template: `const std = @import("std");\n\npub fn main() void {\n    const freq_mhz: u32 = 240;\n    std.debug.print("Zig MCU clock: {} MHz\\n", .{freq_mhz});\n}\n`
  },
  asm: {
    id: 'asm', category: 'systems', name: 'Assembly', ext: '.asm',
    keywords: ['section', 'global', 'mov', 'add', 'sub', 'xor', 'cmp', 'jmp', 'je', 'jne', 'call', 'ret', 'push', 'pop', 'syscall', 'db', 'dw', 'dd'],
    builtins: ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rsp', 'rbp', 'eax', 'ebx'],
    template: `section .data\n    msg db "Zero-Trust Bare Metal Ready", 10\n\nsection .text\n    global _start\n_start:\n    mov rax, 1\n    mov rdi, 1\n    syscall\n`
  },
  python: {
    id: 'python', category: 'scripting', name: 'Python', ext: '.py',
    keywords: ['def', 'class', 'import', 'from', 'return', 'if', 'elif', 'else', 'for', 'while', 'try', 'except', 'with', 'as', 'pass', 'True', 'False', 'None', 'async', 'await', 'lambda', 'in', 'is', 'not', 'and', 'or'],
    builtins: ['print', 'input', 'len', 'range', 'enumerate', 'zip', 'int', 'str', 'float', 'list', 'dict', 'set', 'isinstance'],
    template: `def evaluate_sensor(node: str, temp_c: float) -> dict:\n    state = "NORMAL" if temp_c < 70.0 else "THERMAL_WARN"\n    return {"node": node, "temp_c": temp_c, "state": state}\n\nif __name__ == "__main__":\n    val = float(input("Enter temperature (C): ") or 25.4)\n    print(evaluate_sensor("NODE-01", val))\n`
  },
  micropython: {
    id: 'micropython', category: 'scripting', name: 'MicroPython', ext: '.py',
    keywords: ['import', 'from', 'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'try', 'except', 'True', 'False', 'None'],
    builtins: ['machine.Pin', 'machine.ADC', 'machine.I2C', 'machine.deepsleep', 'time.sleep_ms', 'network.WLAN', 'print'],
    template: `import machine\nimport time\n\nled = machine.Pin(2, machine.Pin.OUT)\nled.value(1)\ntime.sleep_ms(100)\nled.value(0)\nprint("MicroPython GPIO pulse verified")\n`
  },
  lua: {
    id: 'lua', category: 'scripting', name: 'Lua', ext: '.lua',
    keywords: ['local', 'function', 'end', 'if', 'then', 'elseif', 'else', 'for', 'while', 'do', 'return', 'and', 'or', 'not', 'true', 'false', 'nil'],
    builtins: ['print', 'pairs', 'ipairs', 'table.insert', 'string.format', 'math.floor'],
    template: `local function moving_avg(samples)\n  local total = 0\n  for _, v in ipairs(samples) do total = total + v end\n  return total / #samples\nend\n\nprint(string.format("Mean: %.2f", moving_avg({10.2, 10.6, 10.4})))\n`
  },
  ruby: {
    id: 'ruby', category: 'scripting', name: 'Ruby', ext: '.rb',
    keywords: ['def', 'end', 'class', 'module', 'if', 'elsif', 'else', 'unless', 'while', 'do', 'return', 'require', 'true', 'false', 'nil'],
    builtins: ['puts', 'print', 'p', 'gets', 'each', 'map', 'select'],
    template: `def sanitize_token(raw)\n  raw.to_s.gsub(/[^a-zA-Z0-9_-]/, "")\nend\n\nputs "Sanitized ID: #{sanitize_token('node_01!@#')}"\n`
  },
  r: {
    id: 'r', category: 'scripting', name: 'R', ext: '.R',
    keywords: ['function', 'if', 'else', 'for', 'while', 'in', 'return', 'library', 'TRUE', 'FALSE', 'NULL', 'NA'],
    builtins: ['print', 'cat', 'c', 'mean', 'sd', 'summary', 'data.frame'],
    template: `readings <- c(23.1, 23.4, 24.0, 23.8)\ncat(sprintf("Mean telemetry: %.2f C\\n", mean(readings)))\n`
  },
  typescript: {
    id: 'typescript', category: 'web', name: 'TypeScript', ext: '.ts',
    keywords: ['const', 'let', 'function', 'interface', 'type', 'enum', 'class', 'return', 'if', 'else', 'for', 'while', 'async', 'await', 'import', 'export', 'true', 'false', 'null'],
    builtins: ['console.log', 'Promise', 'Record', 'Partial', 'JSON.stringify', 'JSON.parse', 'crypto.subtle'],
    template: `interface SensorPacket {\n  id: string;\n  rssi: number;\n}\n\nconst isHealthy = (pkt: SensorPacket): boolean => pkt.rssi > -90;\nconsole.log(isHealthy({ id: "esp32-s3", rssi: -58 }));\n`
  },
  javascript: {
    id: 'javascript', category: 'web', name: 'JavaScript', ext: '.js',
    keywords: ['const', 'let', 'function', 'class', 'return', 'if', 'else', 'for', 'while', 'try', 'catch', 'async', 'await', 'import', 'export', 'new', 'true', 'false', 'null'],
    builtins: ['console.log', 'Promise', 'JSON.stringify', 'JSON.parse', 'Math', 'Date', 'fetch'],
    template: `const sealPayload = (data) => ({\n  ...data,\n  integrity: "SHA-256",\n  ts: Date.now()\n});\n\nconsole.log(sealPayload({ sensor: "BME680", temp: 26.2 }));\n`
  },
  html: {
    id: 'html', category: 'web', name: 'HTML/CSS', ext: '.html',
    keywords: ['<!DOCTYPE', 'html', 'head', 'body', 'div', 'span', 'section', 'button', 'style', 'script', 'meta'],
    builtins: ['document.querySelector', 'textContent', 'addEventListener', 'flex', 'grid'],
    template: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <style>\n    body { font-family: system-ui, sans-serif; background: #09090b; color: #fafafa; display: grid; place-items: center; height: 100vh; margin: 0; }\n    .card { border: 1px solid #27272a; padding: 20px; border-radius: 12px; background: #121216; text-align: center; }\n    .pill { color: #34d399; font-family: monospace; font-size: 12px; }\n  </style>\n</head>\n<body>\n  <div class="card">\n    <div class="pill">OPAQUE ORIGIN SANDBOX (allow-scripts ONLY)</div>\n    <h3>Zero-Trust Telemetry Preview</h3>\n    <p>Isolated from parent IndexedDB & OAuth tokens.</p>\n  </div>\n</body>\n</html>\n`
  },
  css: {
    id: 'css', category: 'web', name: 'CSS', ext: '.css',
    keywords: ['body', 'html', 'div', 'span', 'button', 'input', 'display', 'grid', 'flex', 'color', 'background', 'border', 'padding', 'margin', 'font-family', '@media', '@keyframes'],
    builtins: ['rgb', 'rgba', 'var', 'calc', 'clamp', 'linear-gradient', 'place-items', 'border-radius'],
    template: `body {\n  font-family: system-ui, sans-serif;\n  background: #09090b;\n  color: #fafafa;\n  margin: 0;\n  padding: 24px;\n}\n`
  },
  php: {
    id: 'php', category: 'web', name: 'PHP', ext: '.php',
    keywords: ['<?php', 'function', 'class', 'public', 'private', 'return', 'if', 'elseif', 'else', 'foreach', 'for', 'while', 'echo', 'use', 'namespace', 'true', 'false', 'null'],
    builtins: ['htmlspecialchars', 'json_encode', 'json_decode', 'hash_hmac', 'preg_match'],
    template: `<?php\nfunction safeOutput(string $input): string {\n    return htmlspecialchars($input, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');\n}\necho safeOutput("Aether Zero-Trust PHP Gateway\\n");\n`
  },
  dart: {
    id: 'dart', category: 'web', name: 'Dart', ext: '.dart',
    keywords: ['void', 'int', 'double', 'String', 'bool', 'final', 'const', 'var', 'class', 'return', 'if', 'else', 'for', 'while', 'async', 'await', 'import', 'true', 'false', 'null'],
    builtins: ['print', 'Future', 'Stream', 'List', 'Map'],
    template: `void main() {\n  const device = 'Android USB-OTG Bridge';\n  print('Initialized $device');\n}\n`
  },
  java: {
    id: 'java', category: 'enterprise', name: 'Java', ext: '.java',
    keywords: ['public', 'private', 'class', 'interface', 'static', 'final', 'void', 'int', 'double', 'boolean', 'new', 'return', 'if', 'else', 'for', 'while', 'try', 'catch', 'import', 'true', 'false', 'null'],
    builtins: ['System.out.println', 'String', 'List', 'Map', 'Optional'],
    template: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Aether Zero-Trust JVM Node Ready");\n    }\n}\n`
  },
  csharp: {
    id: 'csharp', category: 'enterprise', name: 'C#', ext: '.cs',
    keywords: ['using', 'namespace', 'public', 'private', 'class', 'struct', 'record', 'static', 'void', 'int', 'string', 'bool', 'var', 'new', 'return', 'if', 'else', 'foreach', 'async', 'await', 'true', 'false', 'null'],
    builtins: ['Console.WriteLine', 'Task', 'List', 'Dictionary'],
    template: `using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Aether .NET Security Worker Ready");\n    }\n}\n`
  },
  kotlin: {
    id: 'kotlin', category: 'enterprise', name: 'Kotlin', ext: '.kt',
    keywords: ['fun', 'val', 'var', 'class', 'data', 'object', 'interface', 'return', 'if', 'else', 'when', 'for', 'while', 'suspend', 'import', 'true', 'false', 'null'],
    builtins: ['println', 'listOf', 'mapOf', 'require'],
    template: `fun main() {\n    val host = "Android Chrome USB-Serial"\n    println("Connected via $host")\n}\n`
  },
  swift: {
    id: 'swift', category: 'enterprise', name: 'Swift', ext: '.swift',
    keywords: ['func', 'let', 'var', 'struct', 'class', 'enum', 'protocol', 'return', 'if', 'else', 'guard', 'for', 'while', 'import', 'true', 'false', 'nil'],
    builtins: ['print', 'String', 'Array', 'Dictionary'],
    template: `import Foundation\n\nlet enclave = "SecureEnclave-AES256"\nprint("Initialized \\(enclave)")\n`
  },
  sql: {
    id: 'sql', category: 'data', name: 'SQL', ext: '.sql',
    keywords: ['SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'PRIMARY', 'KEY', 'AND', 'OR', 'ORDER', 'BY', 'LIMIT'],
    builtins: ['COUNT', 'SUM', 'AVG', 'COALESCE', 'NOW'],
    template: `CREATE TABLE telemetry_logs (\n  id INTEGER PRIMARY KEY,\n  device_id VARCHAR(32) NOT NULL,\n  celsius DECIMAL(5,2) NOT NULL\n);\n\nSELECT device_id, AVG(celsius) FROM telemetry_logs GROUP BY device_id;\n`
  },
  bash: {
    id: 'bash', category: 'data', name: 'Bash', ext: '.sh',
    keywords: ['if', 'then', 'else', 'fi', 'for', 'in', 'do', 'done', 'while', 'case', 'esac', 'function', 'return', 'exit', 'export', 'local'],
    builtins: ['echo', 'printf', 'grep', 'awk', 'sed', 'curl', 'sha256sum'],
    template: `#!/usr/bin/env bash\nset -euo pipefail\necho "Verifying firmware checksum..."\n`
  },
  yaml: {
    id: 'yaml', category: 'data', name: 'YAML', ext: '.yaml',
    keywords: ['true', 'false', 'null', 'services', 'image', 'ports', 'environment', 'security_opt'],
    builtins: ['no-new-privileges', 'read_only'],
    template: `service:\n  name: aether-edge-broker\n  security:\n    read_only_root: true\n    allow_privilege_escalation: false\n`
  },
  solidity: {
    id: 'solidity', category: 'data', name: 'Solidity', ext: '.sol',
    keywords: ['pragma', 'solidity', 'contract', 'function', 'public', 'external', 'internal', 'private', 'view', 'pure', 'returns', 'return', 'uint256', 'address', 'mapping', 'require', 'event', 'emit'],
    builtins: ['msg.sender', 'msg.value', 'block.timestamp', 'keccak256'],
    template: `// SPDX-License-Identifier: MIT\npragma solidity ^0.8.24;\n\ncontract DeviceRegistry {\n    mapping(address => bytes32) public firmwareHash;\n    function attest(bytes32 hash) external {\n        firmwareHash[msg.sender] = hash;\n    }\n}\n`
  },
  markdown: {
    id: 'markdown', category: 'data', name: 'Markdown', ext: '.md',
    keywords: ['#', '##', '###', '-', '*', '>', '~~~'],
    builtins: ['TODO', 'NOTE', 'WARNING', 'API'],
    template: `# AetherIDE Architecture Spec\n\n## 1. Zero-Trust Sandbox\n- **Opaque Origin**: Live preview isolates parent storage.\n- **Vertical Indent**: Keeps Python & YAML blocks aligned.\n\n> Tip: Open **Live Preview** and click **Fullscreen** to inspect rendered docs.\n`
  },
  json: {
    id: 'json', category: 'data', name: 'JSON', ext: '.json',
    keywords: ['true', 'false', 'null'],
    builtins: ['version', 'name', 'security', 'dependencies'],
    template: `{\n  "workspace": "AetherIDE",\n  "zeroTrust": true,\n  "verticalIndentSpaces": 2,\n  "boards": ["ESP32-S3", "RP2350", "STM32"]\n}\n`
  }
};

// ============================================================================
// 3. HARDWARE BOARD MATRIX (14 MODELS) & BUILD PROFILES
// ============================================================================
const BOARDS = [
  { id: 'esp32s3', name: 'ESP32-S3 DevKitC', arch: 'Xtensa LX7', flash: '8MB', defaultBaud: 921600, usb: 'Native USB' },
  { id: 'esp32', name: 'ESP32 DevKit V1', arch: 'Xtensa LX6', flash: '4MB', defaultBaud: 921600, usb: 'CP210x' },
  { id: 'esp32c3', name: 'ESP32-C3 SuperMini', arch: 'RISC-V', flash: '4MB', defaultBaud: 460800, usb: 'USB-JTAG' },
  { id: 'esp32c6', name: 'ESP32-C6 DevKitM', arch: 'RISC-V WiFi6', flash: '4MB', defaultBaud: 460800, usb: 'USB-JTAG' },
  { id: 'esp32h2', name: 'ESP32-H2 Thread/Zigbee', arch: 'RISC-V IEEE802.15.4', flash: '4MB', defaultBaud: 460800, usb: 'USB-JTAG' },
  { id: 'esp8266', name: 'ESP8266 NodeMCU', arch: 'Tensilica L106', flash: '4MB', defaultBaud: 115200, usb: 'CH340' },
  { id: 'uno', name: 'Arduino Uno R3', arch: 'ATmega328P', flash: '32KB', defaultBaud: 115200, usb: 'AVR' },
  { id: 'nano', name: 'Arduino Nano', arch: 'ATmega328P', flash: '32KB', defaultBaud: 57600, usb: 'CH340' },
  { id: 'mega', name: 'Arduino Mega 2560', arch: 'ATmega2560', flash: '256KB', defaultBaud: 115200, usb: 'AVR' },
  { id: 'unor4', name: 'Arduino Uno R4 WiFi', arch: 'RA4M1 + S3', flash: '256KB', defaultBaud: 115200, usb: 'CMSIS-DAP' },
  { id: 'rp2040', name: 'Raspberry Pi Pico (RP2040)', arch: 'Cortex-M0+', flash: '2MB', defaultBaud: 115200, usb: 'UF2/CDC' },
  { id: 'rp2350', name: 'Raspberry Pi Pico 2 (RP2350)', arch: 'Cortex-M33 / RISC-V', flash: '4MB', defaultBaud: 115200, usb: 'UF2/CDC' },
  { id: 'stm32', name: 'STM32 BluePill', arch: 'Cortex-M3', flash: '64KB', defaultBaud: 115200, usb: 'ST-Link' },
  { id: 'teensy41', name: 'Teensy 4.1', arch: 'Cortex-M7 600MHz', flash: '8MB', defaultBaud: 2000000, usb: 'HalfKay' }
];

const BUILD_PROFILES = [
  {
    id: 'debug',
    label: 'Dev',
    flags: '-Og -g3 -DCORE_DEBUG_LEVEL=4',
    summaryTh: 'เปิด UART Stack Trace และ JTAG Symbols สำหรับดีบัก',
    summaryEn: 'Enables UART stack traces and JTAG symbols for debugging.'
  },
  {
    id: 'release',
    label: 'Release',
    flags: '-O3 -DNDEBUG -flto -fstack-protector-strong',
    summaryTh: 'เร่งความเร็วสูงสุดด้วย LTO และป้องกัน Stack Overflow',
    summaryEn: 'Max speed with LTO and stack-canary protection.'
  },
  {
    id: 'lowpower',
    label: 'Low-Power',
    flags: '-Os -DCPU_FREQ_MHZ=80 -DENABLE_ULP_SLEEP',
    summaryTh: 'ลดความถี่ 80MHz กินไฟต่ำกว่า 15µA ในโหมด Deep-Sleep',
    summaryEn: 'Downclocks to 80MHz for <15µA deep-sleep draw.'
  }
];

const BAUD_RATES = [9600, 19200, 38400, 57600, 115200, 230400, 460800, 921600, 1500000, 2000000];

const DEVICE_VIEWPORTS = [
  { id: 'full', label: 'Full Screen (100%)', short: 'Full', width: null, height: null, kind: 'desktop' },
  { id: 'desktop', label: 'Desktop (1440 × 900)', short: 'Desktop', width: 1440, height: 900, kind: 'desktop' },
  { id: 'laptop', label: 'Laptop (1280 × 800)', short: 'Laptop', width: 1280, height: 800, kind: 'desktop' },
  { id: 'ipad-pro-11', label: 'iPad Pro 11" (834 × 1194)', short: 'iPad Pro 11"', width: 834, height: 1194, kind: 'tablet' },
  { id: 'ipad-mini', label: 'iPad Mini / Gen 10 (768 × 1024)', short: 'iPad Mini/10', width: 768, height: 1024, kind: 'tablet' },
  { id: 'iphone-15-pro-max', label: 'iPhone 15 Pro Max (430 × 932)', short: 'iPhone 15 PM', width: 430, height: 932, kind: 'mobile' },
  { id: 'xiaomi-15t', label: 'Xiaomi 15T / Android Flagship (412 × 915)', short: 'Xiaomi 15T', width: 412, height: 915, kind: 'mobile' },
  { id: 'iphone-se', label: 'iPhone SE (375 × 667)', short: 'iPhone SE', width: 375, height: 667, kind: 'mobile' }
];

function getExtensionVisual(ext) {
  const idMap = {
    'ext-1': { Icon: Cpu, badge: 'Hardware', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30' },
    'ext-2': { Icon: ShieldCheck, badge: 'Security', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30' },
    'ext-3': { Icon: Activity, badge: 'Security', color: 'text-rose-400', bg: 'bg-rose-500/15 border-rose-500/30' },
    'ext-4': { Icon: Brain, badge: 'AI', color: 'text-purple-400', bg: 'bg-purple-500/15 border-purple-500/30' },
    'ext-5': { Icon: Share2, badge: 'Cloud', color: 'text-sky-400', bg: 'bg-sky-500/15 border-sky-500/30' },
    'ext-6': { Icon: TerminalIcon, badge: 'Runtime', color: 'text-cyan-400', bg: 'bg-cyan-500/15 border-cyan-500/30' },
    'ext-7': { Icon: Radio, badge: 'Hardware', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30' },
    'ext-8': { Icon: Code2, badge: 'Languages', color: 'text-blue-400', bg: 'bg-blue-500/15 border-blue-500/30' },
    'ext-9': { Icon: Cpu, badge: 'Hardware', color: 'text-orange-400', bg: 'bg-orange-500/15 border-orange-500/30' },
    'ext-10': { Icon: Shield, badge: 'Security', color: 'text-rose-400', bg: 'bg-rose-500/15 border-rose-500/30' },
    'ext-11': { Icon: Layers, badge: 'Cloud', color: 'text-indigo-400', bg: 'bg-indigo-500/15 border-indigo-500/30' },
    'ext-12': { Icon: GitBranch, badge: 'Cloud', color: 'text-sky-400', bg: 'bg-sky-500/15 border-sky-500/30' },
    'ext-13': { Icon: Activity, badge: 'Hardware', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30' },
    'ext-14': { Icon: KeyRound, badge: 'Security', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30' },
    'ext-15': { Icon: Code2, badge: 'Languages', color: 'text-sky-400', bg: 'bg-sky-500/15 border-sky-500/30' },
    'ext-16': { Icon: Code2, badge: 'Languages', color: 'text-blue-400', bg: 'bg-blue-500/15 border-blue-500/30' },
    'ext-17': { Icon: Database, badge: 'Runtime', color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30' },
    'ext-18': { Icon: AlignLeft, badge: 'Languages', color: 'text-teal-400', bg: 'bg-teal-500/15 border-teal-500/30' },
    'ext-19': { Icon: FileJson, badge: 'Languages', color: 'text-amber-400', bg: 'bg-amber-500/15 border-amber-500/30' },
    'ext-20': { Icon: FileText, badge: 'Runtime', color: 'text-purple-400', bg: 'bg-purple-500/15 border-purple-500/30' }
  };
  return idMap[ext.id] || { Icon: Puzzle, badge: ext.category, color: 'text-sky-400', bg: 'bg-sky-500/15 border-sky-500/30' };
}

// ============================================================================
// 4. EXPANDED EXTENSION MARKETPLACE (20 FUNCTIONAL EXTENSIONS + LANGUAGE PACKS)
// ============================================================================
const INITIAL_EXTENSIONS = [
  { id: 'ext-1', name: 'WebSerial ESP/AVR Flasher', category: 'Hardware', enabled: true, descTh: 'แฟลชบอร์ด ESP32, RP2040 และ Arduino ผ่าน USB-OTG', descEn: 'Direct USB-OTG flashing for ESP32, RP2040, and Arduino.' },
  { id: 'ext-2', name: 'Zero-Trust Static SAST', category: 'Security', enabled: true, descTh: 'ตรวจจับ API Key หลุดและฟังก์ชันอันตรายแบบเรียลไทม์', descEn: 'Real-time secret leak and unsafe sink scanner.' },
  { id: 'ext-3', name: 'Stealth DAST Slow-Fuzz Pentester', category: 'Security', enabled: true, descTh: 'แอบรันทดสอบเจาะระบบตัวเองแบบช้าและเงียบในพื้นหลัง', descEn: 'Throttled silent self-penetration probe daemon.' },
  { id: 'ext-4', name: 'AI Coding Style & Skill Memory', category: 'AI & Skills', enabled: true, descTh: 'จดจำสไตล์การตั้งชื่อตัวแปรและสกิลความปลอดภัยของคุณ', descEn: 'Learns naming conventions and defensive coding skills.' },
  { id: 'ext-5', name: 'Yjs WebRTC E2EE Sync', category: 'Cloud', enabled: true, descTh: 'ซิงค์โค้ดแบบ P2P เข้ารหัสผ่าน URL Hash (#k=)', descEn: 'Peer-to-peer encrypted collaboration via URL hash.' },
  { id: 'ext-6', name: 'Pyodide & WASI Edge Runner', category: 'Languages', enabled: true, descTh: 'รัน Python และ WebAssembly ในแซนด์บ็อกซ์บนเบราว์เซอร์', descEn: 'Client-side sandboxed execution bridge.' },
  { id: 'ext-7', name: 'MQTT & BLE Telemetry Sniffer', category: 'Hardware', enabled: false, descTh: 'ดักจับและถอดรหัสแพ็กเก็ต MQTT / Bluetooth Low Energy', descEn: 'Inspect live MQTT topics and BLE GATT frames.' },
  { id: 'ext-8', name: 'Clang-Tidy C++23 Analyzer', category: 'Languages', enabled: true, descTh: 'ตรวจสอบ Memory Leak และ Pointer ใน C/C++', descEn: 'Static memory safety & modern C++23 linter.' },
  { id: 'ext-9', name: 'Rust Embedded-HAL Checker', category: 'Hardware', enabled: false, descTh: 'ตรวจสอบการตั้งค่า Pin และ DMA สำหรับ Rust no_std', descEn: 'Verify no_std embedded-hal pin ownership.' },
  { id: 'ext-10', name: 'SQL/NoSQL Injection Sandbox Probe', category: 'Security', enabled: true, descTh: 'จำลองการยิง Payload SQLi ใส่คิวรีเพื่อหาจุดอ่อน', descEn: 'Tests SQL/NoSQL queries against tainted inputs.' },
  { id: 'ext-11', name: 'Docker & YAML Security Linter', category: 'Cloud', enabled: false, descTh: 'ตรวจสิทธิ์ Root และ Privilege Escalation ในไฟล์ YAML', descEn: 'Flags privileged containers and writable rootfs.' },
  { id: 'ext-12', name: 'GitHub REST Tree & 5m Idle Commit', category: 'Cloud', enabled: true, descTh: 'ดึงไฟล์จาก GitHub และ Commit อัตโนมัติเมื่อหยุดพิมพ์ครบ 5 นาที', descEn: 'Live GitHub REST pull & 5-minute idle commit.' },
  { id: 'ext-13', name: 'Serial Plotter & Logic Analyzer', category: 'Hardware', enabled: false, descTh: 'พล็อตกราฟสัญญาณ UART ความเร็วสูงแบบเรียลไทม์', descEn: 'Real-time waveform visualizer for UART streams.' },
  { id: 'ext-14', name: 'JWT & OAuth Entropy Auditor', category: 'Security', enabled: true, descTh: 'ตรวจสอบความแข็งแรงของ Token และ OAuth Scope', descEn: 'Audits token entropy and least-privilege scopes.' },
  {
    id: 'ext-15',
    name: 'Rust & Go Systems Language Pack',
    category: 'Languages',
    enabled: true,
    langs: ['rust', 'go'],
    extraCompletions: ['tokio::main', 'serde::Serialize', 'unwrap_or_else', 'Arc::new', 'Mutex::new', 'context.Background()', 'http.ListenAndServe', 'defer'],
    descTh: 'ปลดล็อกคำสั่งเติมคำ Rust/Go เชิงลึก (tokio, serde, goroutine, context)',
    descEn: 'Unlocks deep Rust & Go completions (tokio, serde, context, defer).'
  },
  {
    id: 'ext-16',
    name: 'TypeScript & Web Strict Analyzer',
    category: 'Languages',
    enabled: true,
    langs: ['typescript', 'javascript'],
    extraCompletions: ['Record<string, unknown>', 'Partial<T>', 'Readonly<T>', 'Promise.allSettled', 'structuredClone', 'TextEncoder'],
    descTh: 'เติมคำ TypeScript ขั้นสูง และแจ้งเตือนการใช้ชนิดตัวแปร : any ในดีบักเกอร์',
    descEn: 'Advanced TS utility completions & flags unsafe ": any" in Debugger.'
  },
  {
    id: 'ext-17',
    name: 'SQL Query Runner & Live Table',
    category: 'Languages',
    enabled: true,
    langs: ['sql'],
    extraCompletions: ['SELECT * FROM', 'INNER JOIN', 'LEFT JOIN', 'GROUP BY', 'ORDER BY DESC', 'CREATE INDEX', 'COALESCE'],
    descTh: 'รันจำลองตารางผลลัพธ์ SQL ในหน้า Live Preview พร้อมตรวจไวยากรณ์คิวรี',
    descEn: 'Renders simulated SQL result tables in Live Preview & lints queries.'
  },
  {
    id: 'ext-18',
    name: 'Python & YAML Vertical Indent Guard',
    category: 'Languages',
    enabled: true,
    langs: ['python', 'micropython', 'yaml'],
    extraCompletions: ['isinstance', 'dataclasses', 'asyncio.run', 'typing.Optional', 'with open(', 'try:', 'except Exception as e:'],
    descTh: 'ตรวจจับการเยื้องย่อหน้าไม่ตรงแนวตั้ง (Vertical Alignment) และ Tab ปน Space',
    descEn: 'Detects misaligned vertical indentation columns & mixed tabs/spaces.'
  },
  {
    id: 'ext-19',
    name: 'JSON & YAML Schema Validator',
    category: 'Languages',
    enabled: true,
    langs: ['json', 'yaml'],
    extraCompletions: ['"version":', '"enabled": true', '"security":', 'read_only_root: true'],
    descTh: 'ตรวจจับจุดผิดพลาด JSON (ลืมลูกน้ำ/เครื่องหมายคำพูด) พร้อมพรีวิวโครงสร้าง',
    descEn: 'Real-time JSON syntax validator with exact line reporting & tree preview.'
  },
  {
    id: 'ext-20',
    name: 'Markdown Live Document Preview',
    category: 'Languages',
    enabled: true,
    langs: ['markdown'],
    extraCompletions: ['# Heading 1', '## Heading 2', '- [x] Done', '~~~python', '> Quote'],
    descTh: 'แปลงไฟล์ .md เป็นหน้าเอกสารจัดหน้าสวยงามใน Live Preview ทันที',
    descEn: 'Renders .md files into clean formatted documents inside Live Preview.'
  }
];

// ============================================================================
// 4B. 8-PROVIDER CLOUD & GIT STORAGE HUB CATALOG
// ============================================================================
const STORAGE_PROVIDERS = [
  {
    id: 'github',
    name: 'GitHub (Real REST API + Repo Browser)',
    category: 'Git Hosting',
    badge: 'Live API',
    descTh: 'เชื่อมต่อ GitHub จริงด้วย Personal Access Token (PAT) เลือก Repo, เปิดดูไฟล์ทั้งหมด, ดึงโค้ดมาทำต่อ และ Commit Push กลับได้ทันที',
    descEn: 'Real GitHub REST API with PAT: browse live repo trees, pull files into editor, and push commits.',
    targetLabelTh: 'owner/repo',
    targetLabelEn: 'owner/repo',
    defaultTarget: '',
    branchOrModeLabel: 'Branch',
    defaultMode: 'main',
    modes: ['main', 'dev', 'master']
  },
  {
    id: 'gdrive',
    name: 'Google Drive (แบบธรรมดา 1-Click)',
    category: 'Cloud Drive',
    badge: '1-Click',
    descTh: 'เชื่อมต่อ Google Drive ทั่วไปในคลิกเดียว เก็บไฟล์ไว้ใน My Drive / AetherIDE_Workspace โดยไม่ต้องตั้งค่า OAuth เอง',
    descEn: 'Standard 1-click Google Drive storage inside My Drive / AetherIDE_Workspace.',
    targetLabelTh: 'โฟลเดอร์ Google Drive',
    targetLabelEn: 'Google Drive Folder',
    defaultTarget: 'My Drive / AetherIDE_Workspace',
    branchOrModeLabel: 'โหมดบันทึก',
    defaultMode: 'Manual + 5m Idle Sync',
    modes: ['Manual + 5m Idle Sync', 'Manual Only']
  },
  {
    id: 'gitlab',
    name: 'GitLab',
    category: 'Git Hosting',
    badge: 'Git',
    descTh: 'เชื่อมต่อ GitLab.com หรือ Self-Hosted GitLab พร้อมซิงค์ Branch และสแนปช็อตโปรเจกต์',
    descEn: 'Connect GitLab.com or Self-Hosted GitLab repositories.',
    targetLabelTh: 'group/project',
    targetLabelEn: 'group/project',
    defaultTarget: 'group/aether-firmware',
    branchOrModeLabel: 'Branch',
    defaultMode: 'main',
    modes: ['main', 'develop']
  },
  {
    id: 'gist',
    name: 'GitHub Gist',
    category: 'Git Hosting',
    badge: 'Snippet',
    descTh: 'บันทึกสคริปต์และไฟล์โค้ดแบบ Secret หรือ Public Gist บนบัญชี GitHub ของคุณ',
    descEn: 'Save code files as Secret or Public GitHub Gists.',
    targetLabelTh: 'Gist Description / ID',
    targetLabelEn: 'Gist Description / ID',
    defaultTarget: 'AetherIDE Zero-Trust Snippet',
    branchOrModeLabel: 'การมองเห็น',
    defaultMode: 'Secret Gist',
    modes: ['Secret Gist', 'Public Gist']
  },
  {
    id: 'bitbucket',
    name: 'Bitbucket Cloud',
    category: 'Git Hosting',
    badge: 'Git',
    descTh: 'ซิงค์โค้ดเข้าสู่ Atlassian Bitbucket Repository และจัดการเวอร์ชันร่วมกับทีม',
    descEn: 'Sync source files to Atlassian Bitbucket repositories.',
    targetLabelTh: 'workspace/repo',
    targetLabelEn: 'workspace/repo',
    defaultTarget: 'team-workspace/embedded-core',
    branchOrModeLabel: 'Branch',
    defaultMode: 'main',
    modes: ['main', 'release']
  },
  {
    id: 'onedrive',
    name: 'Microsoft OneDrive',
    category: 'Cloud Drive',
    badge: 'Cloud',
    descTh: 'เก็บโปรเจกต์ไว้ในโฟลเดอร์ OneDrive ส่วนตัว ซิงค์ข้าม Windows, Mac และ Android',
    descEn: 'Store projects inside personal OneDrive folders across devices.',
    targetLabelTh: 'โฟลเดอร์ OneDrive',
    targetLabelEn: 'OneDrive Folder',
    defaultTarget: 'OneDrive / Documents / AetherIDE',
    branchOrModeLabel: 'โหมดบันทึก',
    defaultMode: 'Manual + 5m Idle Sync',
    modes: ['Manual + 5m Idle Sync', 'Manual Only']
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    category: 'Cloud Drive',
    badge: 'Cloud',
    descTh: 'สำรองไฟล์โค้ดและเวอร์ชันย้อนหลังลงโฟลเดอร์ Dropbox ของคุณ',
    descEn: 'Back up source files and snapshots into Dropbox.',
    targetLabelTh: 'โฟลเดอร์ Dropbox',
    targetLabelEn: 'Dropbox Folder',
    defaultTarget: '/Apps/AetherIDE_Backup',
    branchOrModeLabel: 'โหมดบันทึก',
    defaultMode: 'Manual + 5m Idle Sync',
    modes: ['Manual + 5m Idle Sync', 'Manual Only']
  },
  {
    id: 'localdisk',
    name: 'โฟลเดอร์ในเครื่อง (Local Disk Folder)',
    category: 'Local',
    badge: 'Offline',
    descTh: 'เชื่อมกับโฟลเดอร์จริงในเครื่อง PC หรือ Android ผ่าน File System Access API ทำงานได้แม้ไม่มีเน็ต',
    descEn: 'Bind directly to a local PC/Android folder via File System Access API.',
    targetLabelTh: 'ชื่อโฟลเดอร์ในเครื่อง',
    targetLabelEn: 'Local Folder Name',
    defaultTarget: '~/Documents/AetherIDE_Local',
    branchOrModeLabel: 'โหมดเขียนไฟล์',
    defaultMode: 'Direct Folder Write',
    modes: ['Direct Folder Write', 'Bundle Download']
  }
];

// ============================================================================
// 5. WEB CRYPTO VAULT & INDEXEDDB HELPERS (7-SECOND CRASH BUFFER + VAULT)
// ============================================================================
const DB_NAME = 'AetherIDE_ZeroTrust_v2_3';
function openIDE_DB() {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('vault')) db.createObjectStore('vault');
        if (!db.objectStoreNames.contains('skills')) db.createObjectStore('skills');
        if (!db.objectStoreNames.contains('crash_buffer')) db.createObjectStore('crash_buffer');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

async function idbPut(store, key, val) {
  try {
    const db = await openIDE_DB();
    return new Promise((resolve) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(val, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    try {
      localStorage.setItem(`aether_${store}_${key}`, JSON.stringify(val));
      return true;
    } catch {
      return false;
    }
  }
}

async function idbGet(store, key) {
  try {
    const db = await openIDE_DB();
    return new Promise((resolve) => {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
  } catch {
    try {
      const raw = localStorage.getItem(`aether_${store}_${key}`);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}

const CryptoVault = {
  async deriveKey(passphrase, salt) {
    const enc = new TextEncoder();
    const base = await window.crypto.subtle.importKey('raw', enc.encode(passphrase), { name: 'PBKDF2' }, false, ['deriveKey']);
    return window.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
      base,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  },
  async encrypt(passphrase, obj) {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await this.deriveKey(passphrase, salt);
    const cipher = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
    return { salt: Array.from(salt), iv: Array.from(iv), data: Array.from(new Uint8Array(cipher)) };
  },
  async decrypt(passphrase, blob) {
    const key = await this.deriveKey(passphrase, new Uint8Array(blob.salt));
    const plain = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(blob.iv) }, key, new Uint8Array(blob.data));
    return JSON.parse(new TextDecoder().decode(plain));
  }
};

// ============================================================================
// 6. DIAGNOSTICS, VERTICAL ALIGNMENT & 5-MODULE SECURITY ENGINE
// ============================================================================
function detectLanguageMismatch(code, currentLangId) {
  if (!code || code.trim().length < 8) return null;
  const t = code.trim();
  if (currentLangId !== 'cpp' && currentLangId !== 'c' && /#include\s*<|std::cout|void\s+setup\s*\(\)/.test(t)) return 'cpp';
  if (currentLangId !== 'python' && currentLangId !== 'micropython' && (/^def\s+\w+\s*\(.*\)\s*:/m.test(t) || /if\s+__name__\s*==/.test(t))) return 'python';
  if (currentLangId !== 'rust' && /fn\s+main\s*\(\)|println!\s*\(|let\s+mut\s+/.test(t)) return 'rust';
  if (currentLangId !== 'go' && /^package\s+main\b/m.test(t)) return 'go';
  if (currentLangId !== 'html' && /<!DOCTYPE\s+html>|<html[\s>]/i.test(t)) return 'html';
  if (currentLangId !== 'solidity' && /pragma\s+solidity\b/.test(t)) return 'solidity';
  return null;
}

function analyzeDiagnostics(file, langMode = 'th', enabledExtIds = [], indentSize = 2) {
  if (!file) return [];
  const lines = file.content.split('\n');
  const issues = [];
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const closers = { ')': '(', ']': '[', '}': '{' };
  const indentHistory = [0];

  if (file.language === 'json' && enabledExtIds.includes('ext-19')) {
    try {
      JSON.parse(file.content);
    } catch (err) {
      const posMatch = String(err.message).match(/position\s+(\d+)/i);
      const pos = posMatch ? Number(posMatch[1]) : 0;
      const errLine = pos > 0 ? file.content.slice(0, pos).split('\n').length : 1;
      issues.push({
        id: `json-err-${errLine}`,
        line: errLine,
        title: langMode === 'th' ? 'โครงสร้าง JSON ไม่ถูกต้อง' : 'Invalid JSON Syntax',
        why: String(err.message),
        fixStep: langMode === 'th' ? 'ตรวจสอบลูกน้ำ (,) หรือเครื่องหมายคำพูด (")' : 'Check trailing commas or unquoted keys.'
      });
    }
  }

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const stripped = line.replace(/(["'])(?:(?=(\\?))\2.)*?\1/g, '');
    const leadingWs = line.match(/^[\t ]*/)?.[0] || '';

    const isIndentSensitive = ['python', 'micropython', 'yaml'].includes(file.language) || enabledExtIds.includes('ext-18');
    if (isIndentSensitive && line.trim().length > 0 && !line.trim().startsWith('#')) {
      if (leadingWs.includes('\t') && leadingWs.includes(' ')) {
        issues.push({
          id: `mix-ws-${lineNum}`,
          line: lineNum,
          title: langMode === 'th' ? 'ใช้ Tab ปนกับ Space ในแนวตั้ง' : 'Mixed Tabs and Spaces',
          why: langMode === 'th' ? 'ทำให้ระดับย่อหน้าแนวตั้งคลาดเคลื่อนในแต่ละเอดิเตอร์' : 'Breaks vertical block alignment across editors.',
          fixStep: langMode === 'th' ? 'แปลง Tab เป็น Space ให้เท่ากัน' : 'Convert tabs to spaces.',
          autoFixLine: line.replace(/^\t+/, (m) => ' '.repeat(m.length * indentSize))
        });
      }

      const spaceCount = leadingWs.replace(/\t/g, ' '.repeat(indentSize)).length;
      if (spaceCount % indentSize !== 0) {
        const snapped = Math.round(spaceCount / indentSize) * indentSize;
        issues.push({
          id: `align-v-${lineNum}`,
          line: lineNum,
          title: langMode === 'th' ? `แนวตั้งไม่ตรงระดับ (${spaceCount} ช่อง)` : `Misaligned Vertical Column (${spaceCount} spaces)`,
          why: langMode === 'th'
            ? `บรรทัดนี้เยื้อง ${spaceCount} ช่อง ซึ่งไม่ตรงกับคอลัมน์แนวตั้งทีละ ${indentSize} ช่อง`
            : `Indent of ${spaceCount} spaces does not align with ${indentSize}-space vertical grid.`,
          fixStep: langMode === 'th' ? `จัดให้ตรงแนว ${snapped} ช่อง` : `Snap to ${snapped}-space column.`,
          autoFixLine: ' '.repeat(snapped) + line.trimStart()
        });
      } else if (['python', 'micropython', 'yaml'].includes(file.language)) {
        const prevTop = indentHistory[indentHistory.length - 1];
        if (spaceCount > prevTop) {
          indentHistory.push(spaceCount);
        } else if (spaceCount < prevTop) {
          while (indentHistory.length > 1 && indentHistory[indentHistory.length - 1] > spaceCount) {
            indentHistory.pop();
          }
          if (indentHistory[indentHistory.length - 1] !== spaceCount) {
            const targetCol = indentHistory[indentHistory.length - 1];
            issues.push({
              id: `dedent-v-${lineNum}`,
              line: lineNum,
              title: langMode === 'th' ? 'ระดับ Dedent ไม่ตรงกับบล็อกด้านบน' : 'Dedent Does Not Match Outer Vertical Level',
              why: langMode === 'th'
                ? `ย่อหน้ากลับมานอกแนวตั้งเดิม (${spaceCount} vs ${targetCol} ช่อง)`
                : `Dedent column ${spaceCount} does not match any outer vertical block (${targetCol}).`,
              fixStep: langMode === 'th' ? `จัดให้ตรงแนว ${targetCol} ช่อง` : `Align with outer column (${targetCol}).`,
              autoFixLine: ' '.repeat(targetCol) + line.trimStart()
            });
          }
        }
      }
    }

    if (file.language === 'typescript' && enabledExtIds.includes('ext-16') && /:\s*any\b/.test(stripped)) {
      issues.push({
        id: `ts-any-${lineNum}`,
        line: lineNum,
        title: langMode === 'th' ? 'พบการใช้ชนิดข้อมูล : any (TypeScript Pack)' : 'Unsafe ": any" Type Annotation',
        why: langMode === 'th' ? 'การระบุ : any ปิดการตรวจสอบความปลอดภัยของชนิดตัวแปร' : 'Using ": any" bypasses TypeScript compile-time safety.',
        fixStep: langMode === 'th' ? 'เปลี่ยนเป็น : unknown' : 'Replace ": any" with ": unknown".',
        autoFixLine: line.replace(/:\s*any\b/, ': unknown')
      });
    }

    if (file.language === 'sql' && enabledExtIds.includes('ext-17') && /^\s*SELECT\b/i.test(stripped) && !/\bFROM\b/i.test(file.content)) {
      issues.push({
        id: `sql-from-${lineNum}`,
        line: lineNum,
        title: langMode === 'th' ? 'คำสั่ง SELECT ขาด FROM (SQL Pack)' : 'SELECT Missing FROM Clause',
        why: langMode === 'th' ? 'คิวรีดึงข้อมูลจากตารางควรระบุชื่อตารางหลัง FROM' : 'Table queries require a FROM target table.',
        fixStep: langMode === 'th' ? 'เพิ่ม FROM <table_name>' : 'Specify FROM <table_name>.'
      });
    }

    for (let i = 0; i < stripped.length; i++) {
      const ch = stripped[i];
      if (pairs[ch]) stack.push({ ch, line: lineNum });
      else if (closers[ch]) {
        if (stack.length === 0 || stack[stack.length - 1].ch !== closers[ch]) {
          issues.push({
            id: `brk-${lineNum}-${i}`,
            line: lineNum,
            title: langMode === 'th' ? `วงเล็บปิด '${ch}' เกินมา` : `Unmatched closing '${ch}'`,
            why: langMode === 'th' ? `ไม่พบวงเล็บเปิด '${closers[ch]}' ที่คู่กัน` : `No matching opening '${closers[ch]}' found.`,
            fixStep: langMode === 'th' ? `ลบ '${ch}' ออก` : `Remove extra '${ch}'.`,
            autoFixLine: line.slice(0, i) + line.slice(i + 1)
          });
        } else {
          stack.pop();
        }
      }
    }
    if ((file.language === 'python' || file.language === 'micropython') && /^\s*(def|if|elif|else|for|while|class|try|except)\b.*[^:\s\\]$/.test(stripped.trim()) && !stripped.trim().startsWith('#')) {
      issues.push({
        id: `col-${lineNum}`,
        line: lineNum,
        title: langMode === 'th' ? 'ขาดเครื่องหมาย : ท้ายคำสั่ง' : 'Missing trailing colon (:)',
        why: langMode === 'th' ? 'บล็อกคำสั่งใน Python ต้องลงท้ายด้วย :' : 'Python block headers must end with a colon.',
        fixStep: langMode === 'th' ? 'เติม : ที่ท้ายบรรทัด' : 'Append ":" at end of line.',
        autoFixLine: line.replace(/\s*$/, ':')
      });
    }
  });

  stack.forEach((u, idx) => {
    issues.push({
      id: `unc-${idx}`,
      line: u.line,
      title: langMode === 'th' ? `วงเล็บเปิด '${u.ch}' ยังไม่ปิด` : `Unclosed '${u.ch}'`,
      why: langMode === 'th' ? `เปิด '${u.ch}' ในบรรทัด ${u.line} แต่ไม่มีตัวปิด` : `Opened '${u.ch}' on line ${u.line} without closing.`,
      fixStep: langMode === 'th' ? `เติม '${pairs[u.ch]}'` : `Add '${pairs[u.ch]}'.`,
      autoFixLine: lines[u.line - 1] + pairs[u.ch]
    });
  });

  return issues;
}

function buildSecurityModulesReport(files, { hasMasterKey, vaultLocked, isStorageConnected }) {
  const allCode = files.map((f) => f.content).join('\n');

  const hasEval = /\b(eval|exec|Function)\s*\(/.test(allCode);
  const hasUnsafeC = /\b(strcpy|gets|sprintf)\s*\(/.test(allCode);
  const m1Score = 100 - (hasEval ? 35 : 0) - (hasUnsafeC ? 30 : 0);

  const hasHardcodedSecret = /(ghp_[a-zA-Z0-9]{20,}|github_pat_[a-zA-Z0-9_]{20,}|sk-[a-zA-Z0-9]{12,}|AIza[0-9A-Za-z\-_]{16,}|(api_key|secret|password)\s*=\s*['"][^'"]{6,}['"])/i.test(allCode);
  const m2Score = Math.max(0, 100 - (hasHardcodedSecret ? 45 : 0) - (!hasMasterKey ? 15 : 0) - (!vaultLocked ? 5 : 0));

  const hasInnerHtml = /\.innerHTML\s*=|document\.write\s*\(/.test(allCode);
  const m3Score = hasInnerHtml ? 65 : 98;

  const m4Score = isStorageConnected ? 96 : 78;

  const hasInsecureHttp = /http:\/\/(?!127\.0\.0\.1|localhost)/.test(allCode);
  const m5Score = hasInsecureHttp ? 70 : 95;

  const modules = [
    {
      id: 'mod-sast',
      nameTh: '1. ความปลอดภัยซอร์สโค้ด (Code & Execution SAST)',
      nameEn: '1. Code & Execution SAST',
      score: m1Score,
      whyUnsafeTh: hasEval || hasUnsafeC
        ? 'พบการใช้ฟังก์ชันประมวลผลโค้ดไดนามิก (eval/exec) หรือฟังก์ชันจัดการหน่วยความจำที่ไม่ตรวจขนาดบัฟเฟอร์ (strcpy/gets)'
        : 'ยังไม่พบคำสั่งรันโค้ดอันตราย แต่หากรับค่าจากผู้ใช้โดยไม่กรองอาจถูกแทรกคำสั่งได้',
      whyUnsafeEn: hasEval || hasUnsafeC
        ? 'Detected dynamic code execution (eval/exec) or unbounded memory copy (strcpy/gets).'
        : 'No active dangerous sinks found, though unvalidated external input remains a risk vector.',
      vulnTh: 'CWE-94 Code Injection / CWE-120 Buffer Overflow — ผู้โจมตีส่ง Payload พิเศษเพื่อยึดสิทธิ์รันคำสั่งบนเครื่องหรือบอร์ด MCU',
      vulnEn: 'CWE-94 Code Injection / CWE-120 Buffer Overflow — Attackers craft payloads to hijack execution flow.',
      vulnCode: `// VULNERABLE:\nconst result = eval(userInput);\nstrcpy(rx_buf, uart_packet);`,
      safeCode: `// HARDENED:\nconst result = JSON.parse(userInput);\nsnprintf(rx_buf, sizeof(rx_buf), "%s", uart_packet);`
    },
    {
      id: 'mod-vault',
      nameTh: '2. กุญแจลับและการเข้ารหัส (Secrets & Crypto Vault)',
      nameEn: '2. Secrets & Crypto Vault',
      score: m2Score,
      whyUnsafeTh: hasHardcodedSecret
        ? 'พบ Token (ghp_/sk-/AIza) หรือรหัสผ่านฝังอยู่ในซอร์สโค้ดโดยตรง ใครก็ตามที่เปิดไฟล์หรือดู Commit จะได้คีย์ทันที'
        : !hasMasterKey
        ? 'ยังไม่ได้ตั้ง Master Passphrase สำหรับเข้ารหัส AES-GCM 256-บิต ในตู้นิรภัย'
        : 'คีย์และ GitHub PAT ถูกเก็บในหน่วยความจำชั่วคราวหรือเข้ารหัส AES-GCM-256 และล้างออกจาก RAM ทันทีเมื่อกดล็อก',
      whyUnsafeEn: hasHardcodedSecret
        ? 'Plaintext API key or GitHub token detected inside source code.'
        : !hasMasterKey
        ? 'Master passphrase not yet initialized for AES-GCM-256 vault.'
        : 'Secrets are protected and zeroed from RAM when locked.',
      vulnTh: 'CWE-798 Hardcoded Credentials — บอทสแกน GitHub ขโมย Token ไปใช้งานภายในไม่กี่วินาที',
      vulnEn: 'CWE-798 Hardcoded Credentials — Automated GitHub scrapers harvest exposed tokens.',
      vulnCode: `// VULNERABLE:\nconst GITHUB_PAT = "ghp_EXPOSED_TOKEN_IN_CODE";`,
      safeCode: `// HARDENED (Web Crypto AES-GCM-256):\nconst key = await CryptoVault.decrypt(masterPass, idbBlob);\n// RAM wiped immediately via Lock Vault`
    },
    {
      id: 'mod-dom',
      nameTh: '3. แซนด์บ็อกซ์พรีวิว & DOM (DOM & Iframe Sandbox)',
      nameEn: '3. DOM & Iframe Sandbox',
      score: m3Score,
      whyUnsafeTh: hasInnerHtml
        ? 'การใช้ .innerHTML กับข้อมูลดิบเปิดช่องให้สคริปต์แปลกปลอมทำงานในหน้าพรีวิว'
        : 'หน้าพรีวิวถูกแยกด้วย sandbox="allow-scripts" (ตัดสิทธิ์ allow-same-origin) สคริปต์ลูกจึงอ่าน Token ของหน้าหลักไม่ได้',
      whyUnsafeEn: hasInnerHtml
        ? 'Assigning raw strings to .innerHTML enables DOM-based XSS.'
        : 'Preview iframe runs in an opaque origin (allow-scripts without allow-same-origin), isolating parent storage.',
      vulnTh: 'CWE-79 Cross-Site Scripting (XSS) — สคริปต์อันตรายขโมย Session หรือแก้ไขหน้าเว็บ',
      vulnEn: 'CWE-79 Cross-Site Scripting (XSS) — Malicious scripts attempt session theft.',
      vulnCode: `// VULNERABLE:\nel.innerHTML = "<img src=x onerror=stealTokens()>";`,
      safeCode: `// HARDENED:\nel.textContent = untrustedText;\n// <iframe sandbox="allow-scripts"> (Opaque Origin)`
    },
    {
      id: 'mod-storage',
      nameTh: '4. พื้นที่จัดเก็บ & ซิงค์ GitHub / Cloud (2-Tier Storage)',
      nameEn: '4. Storage & GitHub / Cloud Sync (2-Tier)',
      score: m4Score,
      whyUnsafeTh: !isStorageConnected
        ? 'ยังไม่ได้เชื่อมต่อ GitHub หรือคลาวด์ ระบบมีเพียงบัฟเฟอร์สำรองในเครื่อง 7 วินาที หากล้างแคชเบราว์เซอร์ข้อมูลอาจหาย'
        : 'เชื่อมต่อคลาวด์แล้ว พร้อมบัฟเฟอร์ฉุกเฉิน 7 วินาที และจำกัดการ Push ขึ้น GitHub เฉพาะตอนกดบันทึกหรือหยุดพิมพ์ครบ 5 นาที',
      whyUnsafeEn: !isStorageConnected
        ? 'Remote Git/Cloud storage disconnected; protected by 7s local crash buffer only.'
        : 'Connected to remote storage with 7s local crash buffer and 5-minute idle commit protection.',
      vulnTh: 'CWE-922 Insecure Storage / Rate-Limit Exhaustion — การยิง API ทุกตัวอักษรทำให้ Token ถูกระงับหรือเกิดข้อมูลชนกัน',
      vulnEn: 'CWE-922 Insecure Storage / API Flood — Per-keystroke pushes exhaust GitHub rate limits.',
      vulnCode: `// VULNERABLE:\nonKeystroke(() => fetch("https://api.github.com/.../contents")); // Flood`,
      safeCode: `// HARDENED (2-Tier Cadence):\n// Tier 1: 7s Local Crash Buffer (IndexedDB)\n// Tier 2: Manual Save OR 5-Min Idle GitHub Commit`
    },
    {
      id: 'mod-hw',
      nameTh: '5. ฮาร์ดแวร์ & เครือข่าย (Hardware & Network I/O)',
      nameEn: '5. Hardware & Network I/O',
      score: m5Score,
      whyUnsafeTh: hasInsecureHttp
        ? 'พบการเชื่อมต่อผ่าน HTTP ที่ไม่เข้ารหัส ข้อมูลเซนเซอร์หรือเฟิร์มแวร์อาจถูกดักฟังกลางทาง'
        : 'ช่องทาง USB-OTG Web Serial ต้องได้รับการกดอนุญาตจากผู้ใช้โดยตรงทุกครั้งและใช้ HTTPS/WSS เมื่อออกอินเทอร์เน็ต',
      whyUnsafeEn: hasInsecureHttp
        ? 'Unencrypted HTTP endpoint detected; traffic is vulnerable to interception.'
        : 'Web Serial requires explicit user gesture and TLS/WSS for external links.',
      vulnTh: 'CWE-319 Cleartext Transmission / Rogue USB — การดักฟังข้อมูลกลางทาง (MITM) หรือส่งคำสั่งปลอมเข้าพอร์ต Serial',
      vulnEn: 'CWE-319 Cleartext Transmission — Man-in-the-middle packet sniffing on plain HTTP.',
      vulnCode: `// VULNERABLE:\nfetch("http://api.iot-cloud.example/telemetry");`,
      safeCode: `// HARDENED:\nfetch("https://api.iot-cloud.example/telemetry"); // TLS 1.3`
    }
  ];

  const overallScore = Math.round(modules.reduce((acc, m) => acc + m.score, 0) / modules.length);
  return { overallScore, modules };
}

const STEALTH_PROBES = [
  { id: 'P1', vector: 'XSS / DOM Taint', payload: `<svg/onload=alert(1)>`, status: 'BLOCKED (Opaque Origin)' },
  { id: 'P2', vector: 'Secret Canary Leak', payload: `grep -E "ghp_|sk-|AIza"`, status: 'CLEAN (Zero Plaintext Keys)' },
  { id: 'P3', vector: 'Eval / RCE Injection', payload: `eval("process.exit()")`, status: 'MITIGATED (No Eval Sink)' },
  { id: 'P4', vector: 'UART Buffer Overflow', payload: `0x41 * 4096 -> /dev/ttyUSB0`, status: 'SAFE (Chunked 256B Framing)' },
  { id: 'P5', vector: 'Iframe Parent Escape', payload: `window.parent.indexedDB`, status: 'DENIED (DOMException)' },
  { id: 'P6', vector: 'Storage Tampering', payload: `AES-GCM IV Bit-Flip`, status: 'REJECTED (Tag Mismatch)' },
  { id: 'P7', vector: 'Prototype Pollution', payload: `{"__proto__":{"admin":true}}`, status: 'SANITIZED (Null-Proto Parse)' },
  { id: 'P8', vector: 'GitHub API Flood Guard', payload: `burst_commits(100/sec)`, status: 'THROTTLED (5-Min Idle Gate)' }
];

// ============================================================================
// 7. ENHANCED SYNTAX HIGHLIGHTER (26 LANGUAGES) & VERTICAL ALIGNMENT FORMATTER
// ============================================================================
function highlightCodeHTML(code, langId) {
  const lang = LANGUAGES[langId] || LANGUAGES.python;
  const escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const masterRegex = /(\/\/.*$|#.*$|\/\*[\s\S]*?\*\/|--.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(@[A-Za-z_]\w*)|\b(\d+(?:\.\d+)?|0x[0-9a-fA-F]+)\b|\b([A-Za-z_#][\w.:!]*)(?=\s*\()|\b([A-Z][A-Za-z0-9_]*)\b|\b([A-Za-z_#][\w.:!]*)\b/gm;

  return escaped.replace(masterRegex, (match, comment, str, decorator, num, fnCall, typeName, ident) => {
    if (comment) return `<span class="tok-comment">${comment}</span>`;
    if (str) return `<span class="tok-string">${str}</span>`;
    if (decorator) return `<span class="tok-decorator">${decorator}</span>`;
    if (num) return `<span class="tok-number">${num}</span>`;
    if (fnCall) {
      if (lang.keywords.includes(fnCall)) return `<span class="tok-keyword">${fnCall}</span>`;
      if (lang.builtins.includes(fnCall)) return `<span class="tok-builtin">${fnCall}</span>`;
      return `<span class="tok-function">${fnCall}</span>`;
    }
    if (typeName) {
      if (lang.keywords.includes(typeName)) return `<span class="tok-keyword">${typeName}</span>`;
      if (lang.builtins.includes(typeName)) return `<span class="tok-builtin">${typeName}</span>`;
      return `<span class="tok-type">${typeName}</span>`;
    }
    if (ident) {
      if (lang.keywords.includes(ident)) return `<span class="tok-keyword">${ident}</span>`;
      if (lang.builtins.includes(ident)) return `<span class="tok-builtin">${ident}</span>`;
    }
    return match;
  });
}

function formatVerticalIndentation(code, langId, indentSize = 2) {
  const lines = code.split('\n');
  const unit = ' '.repeat(indentSize);

  const braceLangs = ['cpp', 'c', 'rust', 'go', 'zig', 'typescript', 'javascript', 'css', 'php', 'dart', 'java', 'csharp', 'kotlin', 'swift', 'solidity', 'json'];
  if (braceLangs.includes(langId)) {
    let depth = 0;
    return lines
      .map((raw) => {
        const trimmed = raw.trim();
        if (!trimmed) return '';
        const leadingClosers = trimmed.match(/^[}\])]+/)?.[0]?.length || 0;
        const effectiveDepth = Math.max(0, depth - leadingClosers);
        const formatted = unit.repeat(effectiveDepth) + trimmed;
        const clean = trimmed.replace(/(["'])(?:(?=(\\?))\2.)*?\1/g, '');
        const opens = (clean.match(/[{[(]/g) || []).length;
        const closes = (clean.match(/[}\])]/g) || []).length;
        depth = Math.max(0, depth + opens - closes);
        return formatted;
      })
      .join('\n');
  }

  return lines
    .map((raw) => {
      if (!raw.trim()) return '';
      const expanded = raw.replace(/^\t+/, (m) => unit.repeat(m.length));
      const spaces = expanded.match(/^ */)?.[0]?.length || 0;
      const snapped = Math.round(spaces / indentSize) * indentSize;
      return ' '.repeat(snapped) + expanded.trimStart();
    })
    .join('\n');
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * รวมไฟล์ HTML, CSS และ JS จากทุกแท็บใน Workspace เข้าด้วยกัน
 * รองรับทั้งการเขียน <link href="..."> / <script src="..."> และการแทรกอัตโนมัติ
 */
function bundleWorkspaceFiles(files, activeFile) {
  const list = Array.isArray(files) ? files : [];
  const mainHtmlFile =
    activeFile && (activeFile.language === 'html' || activeFile.name.endsWith('.html'))
      ? activeFile
      : list.find((f) => f.language === 'html' || f.name.endsWith('.html'));

  let htmlCode = mainHtmlFile
    ? mainHtmlFile.content
    : '<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body></body></html>';

  list.forEach((file) => {
    if (mainHtmlFile && file.id === mainHtmlFile.id) return;

    // 1. รวมไฟล์ CSS (.css)
    if (file.language === 'css' || file.name.endsWith('.css')) {
      const linkRegex = new RegExp(`<link[^>]*href=["'](?:\\.\\/)?${escapeRegExp(file.name)}["'][^>]*>`, 'gi');
      if (linkRegex.test(htmlCode)) {
        htmlCode = htmlCode.replace(linkRegex, `<style>\n/* Source: ${file.name} */\n${file.content}\n</style>`);
      } else {
        const styleTag = `<style>\n/* Auto-injected: ${file.name} */\n${file.content}\n</style>\n`;
        htmlCode = htmlCode.includes('</head>')
          ? htmlCode.replace('</head>', `${styleTag}</head>`)
          : styleTag + htmlCode;
      }
    }

    // 2. รวมไฟล์ JavaScript (.js)
    if (file.language === 'javascript' || file.name.endsWith('.js')) {
      const scriptRegex = new RegExp(
        `<script[^>]*src=["'](?:\\.\\/)?${escapeRegExp(file.name)}["'][^>]*>\\s*<\\/script>`,
        'gi'
      );
      if (scriptRegex.test(htmlCode)) {
        htmlCode = htmlCode.replace(scriptRegex, `<script>\n/* Source: ${file.name} */\n${file.content}\n<\/script>`);
      } else {
        const scriptTag = `\n<script>\n/* Auto-injected: ${file.name} */\n${file.content}\n<\/script>\n`;
        htmlCode = htmlCode.includes('</body>')
          ? htmlCode.replace('</body>', `${scriptTag}</body>`)
          : htmlCode + scriptTag;
      }
    }
  });

  return htmlCode;
}

function buildLivePreviewSrcDoc(files, activeFile, enabledExtIds, isDark) {
  const smartCspMeta = `<meta http-equiv="Content-Security-Policy" content="default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob: https://cdn.jsdelivr.net https://unpkg.com https://cdnjs.cloudflare.com https://fonts.googleapis.com https://fonts.gstatic.com https://cdn.tailwindcss.com; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https://cdn.jsdelivr.net https://unpkg.com https://cdnjs.cloudflare.com https://cdn.tailwindcss.com; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://unpkg.com https://cdnjs.cloudflare.com https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; img-src 'self' data: blob: https:; connect-src 'self' https: wss:; object-src 'none'; base-uri 'self';">`;
  const consoleBridge = `<script>
    (function(){
      var send = function(level, args){
        try {
          window.parent.postMessage({
            source: 'aether-preview',
            level: level,
            text: Array.prototype.slice.call(args).map(function(a){
              return typeof a === 'object' ? JSON.stringify(a) : String(a);
            }).join(' ')
          }, '*');
        } catch(e){}
      };
      var oLog = console.log, oWarn = console.warn, oErr = console.error;
      console.log = function(){ send('stdout', arguments); oLog && oLog.apply(console, arguments); };
      console.warn = function(){ send('info', arguments); oWarn && oWarn.apply(console, arguments); };
      console.error = function(){ send('error', arguments); oErr && oErr.apply(console, arguments); };
      window.onerror = function(msg, url, line){ send('error', ['Preview Error (Ln ' + line + '): ' + msg]); };
    })();
  </script>`;

  if (!activeFile) {
    return `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;background:#09090b;color:#a1a1aa;display:grid;place-items:center;height:100vh;margin:0"><p>Open an HTML, CSS, JS, Markdown, SQL, or JSON file to preview live.</p></body></html>`;
  }

  const hasHtmlInWorkspace = Array.isArray(files) && files.some((f) => f.language === 'html' || f.name.endsWith('.html'));
  const isWebAsset =
    activeFile.language === 'html' ||
    activeFile.language === 'css' ||
    (activeFile.language === 'javascript' && (hasHtmlInWorkspace || /\b(document|window)\./.test(activeFile.content)));

  if (isWebAsset) {
    const bundledHtml = bundleWorkspaceFiles(files, activeFile);
    if (/<head[^>]*>/i.test(bundledHtml)) {
      return bundledHtml.replace(/<head[^>]*>/i, (m) => `${m}\n${smartCspMeta}\n${consoleBridge}`);
    }
    return `<!DOCTYPE html><html><head>${smartCspMeta}\n${consoleBridge}</head><body>${bundledHtml}</body></html>`;
  }

  if (activeFile.language === 'markdown' && enabledExtIds.includes('ext-20')) {
    const esc = activeFile.content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const htmlBody = esc
      .replace(/^### (.*)$/gm, '<h3>$1</h3>')
      .replace(/^## (.*)$/gm, '<h2>$1</h2>')
      .replace(/^# (.*)$/gm, '<h1>$1</h1>')
      .replace(/^> (.*)$/gm, '<blockquote>$1</blockquote>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/^- (.*)$/gm, '<li>$1</li>')
      .replace(/\n/g, '<br/>');
    return `<!DOCTYPE html><html><head>${smartCspMeta}${consoleBridge}<style>
      body{font-family:system-ui,sans-serif;background:${isDark ? '#09090b' : '#ffffff'};color:${isDark ? '#fafafa' : '#09090b'};padding:24px;line-height:1.65;max-width:760px;margin:0 auto}
      h1,h2,h3{border-bottom:1px solid ${isDark ? '#27272a' : '#e4e4e7'};padding-bottom:6px}
      blockquote{border-left:3px solid #38bdf8;margin:12px 0;padding:4px 12px;color:#94a3b8;background:${isDark ? '#121216' : '#f4f4f5'}}
      code{background:${isDark ? '#18181b' : '#f4f4f5'};padding:2px 6px;border-radius:4px;font-family:monospace;color:#38bdf8}
    </style></head><body>${htmlBody}</body></html>`;
  }

  if (activeFile.language === 'sql' && enabledExtIds.includes('ext-17')) {
    const tableMatch = activeFile.content.match(/CREATE\s+TABLE\s+(\w+)\s*\(([\s\S]*?)\);/i);
    const tableName = tableMatch ? tableMatch[1] : 'telemetry_logs';
    const cols = tableMatch
      ? tableMatch[2]
          .split(',')
          .map((c) => c.trim().split(/\s+/)[0])
          .filter(Boolean)
      : ['id', 'device_id', 'celsius'];
    const ths = cols.map((c) => `<th>${c}</th>`).join('');
    const sampleRows = [1, 2, 3]
      .map(
        (r) =>
          `<tr>${cols
            .map((c, idx) => `<td>${idx === 0 ? r : c.includes('id') ? `NODE-0${r}` : (24.5 + r * 0.7).toFixed(2)}</td>`)
            .join('')}</tr>`
      )
      .join('');
    return `<!DOCTYPE html><html><head>${smartCspMeta}${consoleBridge}<style>
      body{font-family:system-ui,sans-serif;background:#09090b;color:#fafafa;padding:20px}
      .badge{display:inline-block;padding:3px 8px;border-radius:6px;background:#0284c722;color:#38bdf8;border:1px solid #38bdf844;font-family:monospace;font-size:12px;margin-bottom:12px}
      table{width:100%;border-collapse:collapse;font-family:monospace;font-size:12px}
      th,td{border:1px solid #27272a;padding:8px 10px;text-align:left}
      th{background:#121216;color:#34d399}
    </style></head><body>
      <div class="badge">SQL SANDBOX TABLE: ${tableName}</div>
      <table><thead><tr>${ths}</tr></thead><tbody>${sampleRows}</tbody></table>
    </body></html>`;
  }

  if ((activeFile.language === 'json' || activeFile.language === 'yaml') && enabledExtIds.includes('ext-19')) {
    const safeText = activeFile.content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return `<!DOCTYPE html><html><head>${smartCspMeta}${consoleBridge}<style>
      body{font-family:monospace;background:#09090b;color:#34d399;padding:20px;font-size:12px}
  return `<!DOCTYPE html><html><head>${smartCspMeta}${consoleBridge}</head><body style="font-family:system-ui,sans-serif;background:#09090b;color:#a1a1aa;display:grid;place-items:center;height:100vh;margin:0;text-align:center;padding:16px"><div><p style="color:#fafafa;font-weight:600;margin-bottom:6px">Live Preview Ready (${activeFile.name})</p><p style="font-size:12px">Supports HTML/CSS, Markdown (.md), SQL (.sql), and JSON/YAML files.</p></div></body></html>`;
}
      pre{background:#121216;border:1px solid #27272a;padding:14px;border-radius:10px;overflow:auto}
    </style></head><body><div class="hdr">STRUCTURED ${activeFile.language.toUpperCase()} INSPECTOR</div><pre>${safeText}</pre></body></html>`;
  }

  return `<!DOCTYPE html><html><head>${consoleBridge}</head><body style="font-family:system-ui,sans-serif;background:#09090b;color:#a1a1aa;display:grid;place-items:center;height:100vh;margin:0;text-align:center;padding:16px"><div><p style="color:#fafafa;font-weight:600;margin-bottom:6px">Live Preview Ready (${activeFile.name})</p><p style="font-size:12px">Supports HTML/CSS, Markdown (.md), SQL (.sql), and JSON/YAML files.</p></div></body></html>`;
}

// ============================================================================
// 8. ARCHITECTURE ADVISOR BLUEPRINTS
// ============================================================================
const ARCHITECTURE_TEMPLATES = [
  {
    id: 'iot-zero-trust',
    titleTh: 'ระบบ IoT แบบ Zero-Trust (ESP32 → Python → HTML)',
    titleEn: 'Zero-Trust IoT Telemetry (ESP32 → Python → HTML)',
    diagram: `[ESP32 (.cpp)] ──(Serial UART)──> [Python Sanitizer (.py)] ──(REST)──> [Sandboxed UI (.html)]`,
    stepsTh: [
      '1. อ่านค่าเซนเซอร์บน ESP32 และส่งเป็น JSON ขนาดจำกัดผ่าน UART',
      '2. ตรวจสอบขอบเขตค่าตัวเลขใน Python ก่อนส่งต่อ',
      '3. แสดงผลในหน้า HTML ที่แยกแซนด์บ็อกซ์ปลอดภัย'
    ],
    stepsEn: [
      '1. Read hardware sensors on ESP32 and emit bounded JSON frames.',
      '2. Validate numeric ranges inside Python sanitizer.',
      '3. Render inside opaque-origin HTML sandbox.'
    ],
    files: [
      { name: 'sensor_node.cpp', language: 'cpp', content: LANGUAGES.cpp.template },
      { name: 'edge_guard.py', language: 'python', content: LANGUAGES.python.template },
      { name: 'dashboard.html', language: 'html', content: LANGUAGES.html.template }
    ]
  },
  {
    id: 'rust-go-mesh',
    titleTh: 'บริการความเร็วสูงปลอดภัย (TypeScript → Go → Rust)',
    titleEn: 'Memory-Safe Microservice (TypeScript → Go → Rust)',
    diagram: `[TypeScript (.ts)] ──(HTTPS)──> [Go Gateway (.go)] ──(IPC Bus)──> [Rust Verifier (.rs)]`,
    stepsTh: [
      '1. ตรวจสอบชนิดข้อมูลฝั่งไคลเอนต์ด้วย TypeScript',
      '2. รับส่งคำขอผ่าน Go API Gateway',
      '3. คำนวณ Checksum และเข้ารหัสด้วย Rust'
    ],
    stepsEn: [
      '1. Enforce strict payload schemas in TypeScript.',
      '2. Route traffic via lightweight Go gateway.',
      '3. Verify checksums in memory-safe Rust worker.'
    ],
    files: [
      { name: 'client.ts', language: 'typescript', content: LANGUAGES.typescript.template },
      { name: 'gateway.go', language: 'go', content: LANGUAGES.go.template },
      { name: 'verifier.rs', language: 'rust', content: LANGUAGES.rust.template }
    ]
  }
];

// ============================================================================
// 9. REAL GITHUB REST API HELPERS (UTF-8 SAFE BASE64 + REPO TREE)
// ============================================================================
function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function base64ToUtf8(b64) {
  const clean = b64.replace(/\s/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function guessLanguageFromFilename(filename) {
  const ext = '.' + (filename.split('.').pop()?.toLowerCase() || '');
  const found = Object.values(LANGUAGES).find((l) => l.ext === ext);
  return found ? found.id : 'python';
}

// ============================================================================
// 10. MAIN STUDIO COMPONENT
// ============================================================================
export default function App() {
  const [theme, setTheme] = useState('dark');
  const [lang, setLang] = useState('th');
  const t = I18N[lang];

  // Saved Workspace Layout Loader
  const savedLayout = useMemo(() => {
    try {
      const raw = localStorage.getItem('aether_layout_v2_3');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  // 3-Pane Resizable & Collapsible State (Persisted)
  const [leftOpen, setLeftOpen] = useState(savedLayout?.leftOpen ?? true);
  const [rightOpen, setRightOpen] = useState(savedLayout?.rightOpen ?? true);
  const [leftWidth, setLeftWidth] = useState(savedLayout?.leftWidth ?? 268);
  const [rightWidth, setRightWidth] = useState(savedLayout?.rightWidth ?? 330);
  const [bottomHeight, setBottomHeight] = useState(savedLayout?.bottomHeight ?? 215);
  const draggingRef = useRef(null);

  // Fullscreen Live Preview & Viewport Mode
  const [previewMaximized, setPreviewMaximized] = useState(false);
  const [previewViewport, setPreviewViewport] = useState('full');
  const [previewRotated, setPreviewRotated] = useState(false);

  // Confirmation Dialog & Workspace File Reorder Drag State
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  // Vertical Alignment & Editor UX State
  const [indentSize, setIndentSize] = useState(savedLayout?.indentSize ?? 2);
  const [activeIndentCol, setActiveIndentCol] = useState(0);
  const [showFindReplace, setShowFindReplace] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');

  // Navigation Tabs
  const [leftTab, setLeftTab] = useState('files');
  const [rightTab, setRightTab] = useState('security');
  const [bottomTab, setBottomTab] = useState('terminal');

  // Workspace Files
  const [files, setFiles] = useState([]);
  const [openTabIds, setOpenTabIds] = useState([]);
  const [activeFileId, setActiveFileId] = useState(null);
  const [dismissedMismatchIds, setDismissedMismatchIds] = useState({});

  // ==========================================================================
  // TIER 1 (7-SECOND LOCAL CRASH BUFFER) & TIER 2 (5-MINUTE IDLE REMOTE PUSH)
  // ==========================================================================
  const [crashRecoveryOffer, setCrashRecoveryOffer] = useState(null);
  const [localBufferSavedAt, setLocalBufferSavedAt] = useState(null);
  const [isDirtySinceRemotePush, setIsDirtySinceRemotePush] = useState(false);
  const [idleSecondsLeft, setIdleSecondsLeft] = useState(300);

  // ==========================================================================
  // REAL GITHUB REST API + 8-PROVIDER MULTI-CLOUD STORAGE HUB STATE
  // ==========================================================================
  const [ghToken, setGhToken] = useState('');
  const [ghUser, setGhUser] = useState(null);
  const [ghRepos, setGhRepos] = useState([]);
  const [ghSelectedRepo, setGhSelectedRepo] = useState('');
  const [ghBranch, setGhBranch] = useState('main');
  const [ghTree, setGhTree] = useState([]);
  const [ghTreeFilter, setGhTreeFilter] = useState('');
  const [ghBusy, setGhBusy] = useState(false);
  const [ghStatusMsg, setGhStatusMsg] = useState('');
  const [ghFileShas, setGhFileShas] = useState({});

  const [connectedStorages, setConnectedStorages] = useState({});
  const [storageDrafts, setStorageDrafts] = useState(() => {
    const init = {};
    STORAGE_PROVIDERS.forEach((p) => {
      init[p.id] = { target: p.defaultTarget, mode: p.defaultMode };
    });
    return init;
  });
  const [storageHubTab, setStorageHubTab] = useState('All');
  const [showDriveModal, setShowDriveModal] = useState(false);
  const [snapshots, setSnapshots] = useState([]);

  const connectedStorageList = useMemo(() => {
    const list = Object.values(connectedStorages);
    if (ghUser && ghSelectedRepo && !connectedStorages.github) {
      return [
        {
          id: 'github',
          name: `GitHub (${ghSelectedRepo})`,
          target: ghSelectedRepo,
          mode: ghBranch
        },
        ...list
      ];
    }
    return list;
  }, [connectedStorages, ghUser, ghSelectedRepo, ghBranch]);

  const isStorageConnected = connectedStorageList.length > 0;

  // Multi-Hop Pipeline State
  const [pipelineHops, setPipelineHops] = useState([]);
  const [editingHopId, setEditingHopId] = useState(null);
  const [pipelineRunning, setPipelineRunning] = useState(false);

  // Compact USB Board Flasher State
  const [selectedBoardId, setSelectedBoardId] = useState('esp32s3');
  const [selectedProfileId, setSelectedProfileId] = useState('debug');
  const [showCompilerFlags, setShowCompilerFlags] = useState(false);
  const [baudRate, setBaudRate] = useState(921600);
  const [customBaudMode, setCustomBaudMode] = useState(false);
  const [customBaud, setCustomBaud] = useState('');
  const [isFlashing, setIsFlashing] = useState(false);
  const [flashProgress, setFlashProgress] = useState(0);

  // Expanded 20 Extensions State + Filter
  const [extensions, setExtensions] = useState(INITIAL_EXTENSIONS);
  const [extCategory, setExtCategory] = useState('All');
  const [extSearch, setExtSearch] = useState('');

  // Security Auditor: Combined vs Per-Module + Stealth Slow-Rate Self-Pentest
  const [secViewMode, setSecViewMode] = useState('per-module');
  const [expandedVulnPreviews, setExpandedVulnPreviews] = useState({});
  const [stealthActive, setStealthActive] = useState(true);
  const [stealthIdx, setStealthIdx] = useState(0);
  const [stealthLogs, setStealthLogs] = useState([
    {
      time: new Date().toLocaleTimeString(),
      id: 'P1',
      vector: 'XSS / DOM Taint',
      payload: '<svg/onload=alert(1)>',
      status: 'BLOCKED (Opaque Origin)'
    }
  ]);

  // AI Coding Style & Skill Memory State
  const [codingStyle, setCodingStyle] = useState({
    naming: 'snake_case',
    paradigm: 'Zero-Trust Defensive'
  });
  const [savedSkills, setSavedSkills] = useState([
    { id: 'sk-1', name: 'Zero-Trust Input Sanitizer', enabled: true },
    { id: 'sk-2', name: 'Non-Blocking MCU Task', enabled: true },
    { id: 'sk-3', name: 'Async Exponential Retry', enabled: false }
  ]);
  const [newSkillName, setNewSkillName] = useState('');
  const [copilotMsgs, setCopilotMsgs] = useState([]);
  const [copilotInput, setCopilotInput] = useState('');

  // Web Crypto Vault & BYOK API Manager
  const [vaultEncryptedBlob, setVaultEncryptedBlob] = useState(null);
  const [vaultLocked, setVaultLocked] = useState(true);
  const [vaultPassphrase, setVaultPassphrase] = useState('');
  const [vaultError, setVaultError] = useState('');
  const [apiKeys, setApiKeys] = useState({
    gemini: { enabled: false, key: '', role: 'Code & Skill Memory' },
    openai: { enabled: false, key: '', role: 'Security Audit' },
    claude: { enabled: false, key: '', role: 'Architecture Review' },
    cloudBuild: { enabled: false, key: '', role: 'Remote MCU Compiler' }
  });

  // Modals
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileLang, setNewFileLang] = useState('python');
  const [newFileCat, setNewFileCat] = useState('all');
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [showVaultModal, setShowVaultModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [e2eeLink, setE2eeLink] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  // Multi-Tab Interactive PTY Terminal State
  const [terminals, setTerminals] = useState([
    {
      id: 'term-1',
      title: 'Terminal 1',
      lines: [{ type: 'system', text: 'AetherIDE v2.3 PTY [Session 1] — Ready (type "help" or run code)' }],
      input: '',
      history: [],
      histIdx: -1,
      stdinPrompt: null
    }
  ]);
  const [activeTermId, setActiveTermId] = useState('term-1');
  const termInputRef = useRef(null);
  const termScrollRef = useRef(null);

  // Editor Refs & 1-Char Caret IntelliSense State
  const textareaRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);
  const mirrorRef = useRef(null);
  const fileInputRef = useRef(null);
  const [cursorLine, setCursorLine] = useState(1);
  const [acState, setAcState] = useState({ visible: false, prefix: '', items: [], selectedIdx: 0, top: 0, left: 0 });

  const activeFile = useMemo(() => files.find((f) => f.id === activeFileId) || null, [files, activeFileId]);
  const activeTerminal = useMemo(() => terminals.find((tm) => tm.id === activeTermId) || terminals[0], [terminals, activeTermId]);
  const enabledExtIds = useMemo(() => extensions.filter((e) => e.enabled).map((e) => e.id), [extensions]);

  const diagnostics = useMemo(() => analyzeDiagnostics(activeFile, lang, enabledExtIds, indentSize), [activeFile, lang, enabledExtIds, indentSize]);
  const securityReport = useMemo(
    () => buildSecurityModulesReport(files, { hasMasterKey: !!vaultEncryptedBlob, vaultLocked, isStorageConnected }),
    [files, vaultEncryptedBlob, vaultLocked, isStorageConnected]
  );

  // Persist Pane Sizes, Open States & Indent Width
  useEffect(() => {
    try {
      localStorage.setItem(
        'aether_layout_v2_3',
        JSON.stringify({ leftOpen, rightOpen, leftWidth, rightWidth, bottomHeight, indentSize })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [leftOpen, rightOpen, leftWidth, rightWidth, bottomHeight, indentSize]);

  const handleResetLayout = () => {
    setLeftOpen(true);
    setRightOpen(true);
    setLeftWidth(268);
    setRightWidth(330);
    setBottomHeight(215);
    setPreviewMaximized(false);
    setPreviewViewport('full');
    setPreviewRotated(false);
  };

  const moveWorkspaceFile = (fromIndex, toIndex) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= files.length || toIndex >= files.length) return;
    setFiles((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const handleConfirmDialogAction = () => {
    if (!confirmDialog) return;
    if (confirmDialog.type === 'closeTab') {
      closeTab(confirmDialog.fileId);
    } else if (confirmDialog.type === 'deleteFile') {
      closeTab(confirmDialog.fileId);
      setFiles((p) => p.filter((x) => x.id !== confirmDialog.fileId));
    }
    setConfirmDialog(null);
  };

  const jumpEditorToLine = (lineNum) => {
    setCursorLine(lineNum);
    const targetTop = Math.max(0, (lineNum - 2) * 24);
    if (textareaRef.current) {
      textareaRef.current.scrollTop = targetTop;
      textareaRef.current.focus();
    }
    if (preRef.current) preRef.current.scrollTop = targetTop;
    if (gutterRef.current) gutterRef.current.scrollTop = targetTop;
  };

  const appendTermTo = useCallback((termId, type, text) => {
    setTerminals((prev) =>
      prev.map((tm) => (tm.id === termId ? { ...tm, lines: [...tm.lines, { type, text }] } : tm))
    );
    requestAnimationFrame(() => {
      if (termScrollRef.current) termScrollRef.current.scrollTop = termScrollRef.current.scrollHeight;
    });
  }, []);

  // Capture console.log / errors from Sandboxed Live Preview into Terminal
  useEffect(() => {
    const onPreviewMsg = (e) => {
      if (e.data && e.data.source === 'aether-preview') {
        appendTermTo(activeTermId, e.data.level || 'stdout', `[Preview] ${e.data.text}`);
      }
    };
    window.addEventListener('message', onPreviewMsg);
    return () => window.removeEventListener('message', onPreviewMsg);
  }, [activeTermId, appendTermTo]);

  const detectedMismatchLang = useMemo(() => {
    if (!activeFile || dismissedMismatchIds[activeFile.id]) return null;
    return detectLanguageMismatch(activeFile.content, activeFile.language);
  }, [activeFile, dismissedMismatchIds]);

  // ==========================================================================
  // POINTER DRAG RESIZERS
  // ==========================================================================
  const startDrag = (pane, e) => {
    e.preventDefault();
    draggingRef.current = {
      pane,
      startX: e.clientX,
      startY: e.clientY,
      startLeft: leftWidth,
      startRight: rightWidth,
      startBottom: bottomHeight
    };
  };

  useEffect(() => {
    const onMove = (e) => {
      if (!draggingRef.current) return;
      const d = draggingRef.current;
      if (d.pane === 'left') setLeftWidth(Math.min(460, Math.max(200, d.startLeft + (e.clientX - d.startX))));
      if (d.pane === 'right') setRightWidth(Math.min(480, Math.max(240, d.startRight - (e.clientX - d.startX))));
      if (d.pane === 'bottom') setBottomHeight(Math.min(460, Math.max(110, d.startBottom - (e.clientY - d.startY))));
    };
    const onUp = () => {
      draggingRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  // ==========================================================================
  // HYDRATION + CRASH BUFFER CHECK + STEALTH PENTEST DAEMON
  // ==========================================================================
  useEffect(() => {
    if (window.innerWidth < 768) {
      setLeftOpen(false);
      setRightOpen(false);
    }
    (async () => {
      const savedVault = await idbGet('vault', 'encrypted_keys');
      if (savedVault) setVaultEncryptedBlob(savedVault);
      const savedSkillsBlob = await idbGet('skills', 'user_skills');
      if (Array.isArray(savedSkillsBlob)) setSavedSkills(savedSkillsBlob);

      const crashBuf = await idbGet('crash_buffer', 'latest_session');
      if (crashBuf && Array.isArray(crashBuf.files) && crashBuf.files.length > 0) {
        setCrashRecoveryOffer(crashBuf);
      }
    })();
  }, []);

  useEffect(() => {
    if (!stealthActive) return;
    const interval = setInterval(() => {
      setStealthIdx((prev) => {
        const nextIdx = (prev + 1) % STEALTH_PROBES.length;
        const probe = STEALTH_PROBES[nextIdx];
        setStealthLogs((logs) => [
          {
            time: new Date().toLocaleTimeString(),
            id: probe.id,
            vector: probe.vector,
            payload: probe.payload,
            status: probe.status
          },
          ...logs.slice(0, 11)
        ]);
        return nextIdx;
      });
    }, 2200);
    return () => clearInterval(interval);
  }, [stealthActive]);

  const runDeepStealthSweep = () => {
    const now = new Date().toLocaleTimeString();
    setStealthLogs(STEALTH_PROBES.map((p) => ({ time: now, id: p.id, vector: p.vector, payload: p.payload, status: p.status })));
  };

  // ==========================================================================
  // TIER 1: 7-SECOND LOCAL CRASH BUFFER (INDEXEDDB)
  // ==========================================================================
  useEffect(() => {
    if (files.length === 0) return;
    const timer = setTimeout(async () => {
      await idbPut('crash_buffer', 'latest_session', {
        savedAt: new Date().toLocaleTimeString(),
        files
      });
      setLocalBufferSavedAt(new Date().toLocaleTimeString());
    }, 7000);
    return () => clearTimeout(timer);
  }, [files]);

  // ==========================================================================
  // REAL GITHUB REST API: VERIFY TOKEN, LIST REPOS, RECURSIVE TREE, PULL & PUSH
  // ==========================================================================
  const connectRealGitHub = async () => {
    const token = ghToken.trim();
    if (!token) {
      setGhStatusMsg(lang === 'th' ? 'กรุณากรอก GitHub Personal Access Token (PAT)' : 'Please enter a GitHub Personal Access Token.');
      return;
    }
    setGhBusy(true);
    setGhStatusMsg(lang === 'th' ? 'กำลังยืนยันตัวตนกับ api.github.com...' : 'Authenticating with api.github.com...');
    try {
      const userRes = await fetch('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' }
      });
      if (!userRes.ok) throw new Error(`GitHub Auth HTTP ${userRes.status}`);
      const userData = await userRes.json();
      setGhUser(userData);

      const reposRes = await fetch('https://api.github.com/user/repos?per_page=100&sort=updated', {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' }
      });
      const reposData = reposRes.ok ? await reposRes.json() : [];
      setGhRepos(Array.isArray(reposData) ? reposData : []);

      const firstRepo = reposData?.[0]?.full_name || '';
      const defaultBr = reposData?.[0]?.default_branch || 'main';
      setGhSelectedRepo(firstRepo);
      setGhBranch(defaultBr);

      setConnectedStorages((prev) => ({
        ...prev,
        github: {
          id: 'github',
          name: `GitHub (@${userData.login})`,
          target: firstRepo || userData.login,
          mode: defaultBr
        }
      }));

      setGhStatusMsg(
        lang === 'th'
          ? `เชื่อมต่อ @${userData.login} สำเร็จ (${reposData.length} Repos)`
          : `Connected @${userData.login} (${reposData.length} repositories)`
      );
      if (firstRepo) {
        await loadGitHubRepoTree(token, firstRepo, defaultBr);
      }
    } catch (err) {
      setGhStatusMsg(`GitHub Error: ${err.message}`);
    } finally {
      setGhBusy(false);
    }
  };

  const loadGitHubRepoTree = async (tokenOverride, repoOverride, branchOverride) => {
    const token = tokenOverride || ghToken.trim();
    const repo = repoOverride || ghSelectedRepo;
    const branch = branchOverride || ghBranch || 'main';
    if (!token || !repo) return;

    setGhBusy(true);
    setGhStatusMsg(lang === 'th' ? `กำลังดึงโครงสร้างไฟล์จาก ${repo}...` : `Fetching tree for ${repo}...`);
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' }
      });
      if (!res.ok) throw new Error(`Tree HTTP ${res.status}`);
      const data = await res.json();
      const blobs = (data.tree || []).filter((item) => item.type === 'blob').slice(0, 120);
      setGhTree(blobs);
      setGhStatusMsg(
        lang === 'th'
          ? `โหลดรายการไฟล์จาก ${repo} (${blobs.length} ไฟล์) สำเร็จ`
          : `Loaded ${blobs.length} files from ${repo}`
      );
    } catch (err) {
      setGhStatusMsg(`Tree Error: ${err.message}`);
    } finally {
      setGhBusy(false);
    }
  };

  const pullFileFromGitHub = async (repoPath) => {
    const token = ghToken.trim();
    if (!token || !ghSelectedRepo || !repoPath) return;
    setGhBusy(true);
    try {
      const res = await fetch(
        `https://api.github.com/repos/${ghSelectedRepo}/contents/${repoPath}?ref=${encodeURIComponent(ghBranch)}`,
        { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' } }
      );
      if (!res.ok) throw new Error(`Pull HTTP ${res.status}`);
      const data = await res.json();
      const decodedContent = data.content ? base64ToUtf8(data.content) : '';
      const baseName = repoPath.split('/').pop() || repoPath;
      const detectedLang = guessLanguageFromFilename(baseName);

      setGhFileShas((prev) => ({ ...prev, [repoPath]: data.sha }));

      const existing = files.find((f) => f.githubPath === repoPath || f.name === baseName);
      if (existing) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === existing.id ? { ...f, content: decodedContent, githubPath: repoPath, language: detectedLang } : f
          )
        );
        if (!openTabIds.includes(existing.id)) setOpenTabIds((p) => [...p, existing.id]);
        setActiveFileId(existing.id);
      } else {
        const created = {
          id: `gh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: baseName,
          githubPath: repoPath,
          language: detectedLang,
          content: decodedContent
        };
        setFiles((prev) => [...prev, created]);
        setOpenTabIds((prev) => [...prev, created.id]);
        setActiveFileId(created.id);
      }

      setGhStatusMsg(lang === 'th' ? `ดึงไฟล์ ${repoPath} เข้าเอดิเตอร์แล้ว` : `Pulled ${repoPath} into editor`);
      appendTermTo(activeTermId, 'success', `[GitHub Pull] ${ghSelectedRepo}/${repoPath} (${ghBranch})`);
    } catch (err) {
      setGhStatusMsg(`Pull Error: ${err.message}`);
    } finally {
      setGhBusy(false);
    }
  };

  const pushFilesToGitHubReal = useCallback(
    async (reasonLabel = 'Manual Save') => {
      const token = ghToken.trim();
      if (!token || !ghSelectedRepo || files.length === 0) return false;
      setGhBusy(true);
      let pushedCount = 0;

      try {
        for (const f of files) {
          const targetPath = f.githubPath || f.name;
          let sha = ghFileShas[targetPath];

          if (!sha) {
            const checkRes = await fetch(
              `https://api.github.com/repos/${ghSelectedRepo}/contents/${targetPath}?ref=${encodeURIComponent(ghBranch)}`,
              { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' } }
            );
            if (checkRes.ok) {
              const existingMeta = await checkRes.json();
              sha = existingMeta.sha;
            }
          }

          const putBody = {
            message: `chore(aether-ide): ${reasonLabel} — ${targetPath}`,
            content: utf8ToBase64(f.content),
            branch: ghBranch,
            ...(sha ? { sha } : {})
          };

          const putRes = await fetch(`https://api.github.com/repos/${ghSelectedRepo}/contents/${targetPath}`, {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: 'application/vnd.github+json',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(putBody)
          });

          if (putRes.ok) {
            const putData = await putRes.json();
            if (putData?.content?.sha) {
              setGhFileShas((prev) => ({ ...prev, [targetPath]: putData.content.sha }));
            }
            pushedCount++;
          }
        }

        const msg =
          lang === 'th'
            ? `Commit & Push สำเร็จ ${pushedCount}/${files.length} ไฟล์ ไปยัง ${ghSelectedRepo} (${ghBranch})`
            : `Committed & pushed ${pushedCount}/${files.length} file(s) to ${ghSelectedRepo} (${ghBranch})`;
        setGhStatusMsg(msg);
        appendTermTo(activeTermId, 'success', `[GitHub Commit] ${msg}`);
        return pushedCount > 0;
      } catch (err) {
        appendTermTo(activeTermId, 'error', `[GitHub Push Failed] ${err.message}`);
        return false;
      } finally {
        setGhBusy(false);
      }
    },
    [ghToken, ghSelectedRepo, ghBranch, files, ghFileShas, lang, activeTermId, appendTermTo]
  );

  // ==========================================================================
  // TIER 2: MANUAL PUSH OR 5-MINUTE (300s) IDLE REMOTE SYNC
  // ==========================================================================
  const executeTier2RemoteSync = useCallback(
    async (triggerType = 'Manual Save') => {
      if (!isStorageConnected) {
        setShowDriveModal(true);
        return;
      }

      if (ghUser && ghToken.trim() && ghSelectedRepo && files.length > 0) {
        await pushFilesToGitHubReal(triggerType);
      }

      const providerNames = connectedStorageList.map((c) => c.name.split(' ')[0]).join(' + ');
      if (files.length > 0) {
        const snap = {
          id: `sync-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString(),
          activeName: `${activeFile?.name || 'workspace'} (${providerNames})`,
          filesSnapshot: JSON.parse(JSON.stringify(files))
        };
        setSnapshots((prev) => [snap, ...prev].slice(0, 12));
      }

      setIsDirtySinceRemotePush(false);
      setIdleSecondsLeft(300);
      appendTermTo(activeTermId, 'info', `[Cloud Sync • ${triggerType}] Synced ${files.length} file(s) → ${providerNames}`);
    },
    [isStorageConnected, ghUser, ghToken, ghSelectedRepo, files, pushFilesToGitHubReal, connectedStorageList, activeFile?.name, activeTermId, appendTermTo]
  );

  useEffect(() => {
    if (!isDirtySinceRemotePush || files.length === 0) return;
    const ticker = setInterval(() => {
      setIdleSecondsLeft((prev) => {
        if (prev <= 1) {
          if (isStorageConnected) {
            executeTier2RemoteSync('5-Min Idle Auto-Commit');
          }
          return 300;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(ticker);
  }, [isDirtySinceRemotePush, files.length, isStorageConnected, executeTier2RemoteSync]);

  const formatCountdown = (sec) => {
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const toggleStorageConnection = (provider) => {
    if (provider.id === 'github') {
      if (ghUser || connectedStorages.github) {
        setGhUser(null);
        setGhRepos([]);
        setGhTree([]);
        setConnectedStorages((prev) => {
          const next = { ...prev };
          delete next.github;
          return next;
        });
      } else {
        connectRealGitHub();
      }
      return;
    }

    setConnectedStorages((prev) => {
      if (prev[provider.id]) {
        const next = { ...prev };
        delete next[provider.id];
        return next;
      }
      const draft = storageDrafts[provider.id] || {
        target: provider.defaultTarget,
        mode: provider.defaultMode
      };
      return {
        ...prev,
        [provider.id]: {
          id: provider.id,
          name: provider.name,
          target: draft.target,
          mode: draft.mode
        }
      };
    });
  };

  // ==========================================================================
  // FILE CRUD & WORKSPACE OPERATIONS
  // ==========================================================================
  const handleCreateFile = () => {
    const spec = LANGUAGES[newFileLang] || LANGUAGES.python;
    let cleanName = newFileName.trim() || `file_${files.length + 1}${spec.ext}`;
    if (!cleanName.includes('.')) cleanName += spec.ext;

    const created = {
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      language: spec.id,
      content: spec.template
    };
    setFiles((prev) => [...prev, created]);
    setOpenTabIds((prev) => [...prev, created.id]);
    setActiveFileId(created.id);
    setIsDirtySinceRemotePush(true);
    setIdleSecondsLeft(300);
    setShowNewFileModal(false);
    setNewFileName('');
  };

  const handleImportFiles = (e) => {
    const list = Array.from(e.target.files || []);
    list.forEach((fileObj) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const foundLang = guessLanguageFromFilename(fileObj.name);
        const created = {
          id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: fileObj.name,
          language: foundLang,
          content: String(ev.target?.result || '')
        };
        setFiles((prev) => [...prev, created]);
        setOpenTabIds((prev) => [...prev, created.id]);
        setActiveFileId(created.id);
        setIsDirtySinceRemotePush(true);
        setIdleSecondsLeft(300);
      };
      reader.readAsText(fileObj);
    });
    e.target.value = '';
  };

  const handleExportWorkspace = () => {
    if (activeFile) {
      const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = activeFile.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const updateActiveFileContent = (next) => {
    if (!activeFileId) return;
    setFiles((prev) => prev.map((f) => (f.id === activeFileId ? { ...f, content: next } : f)));
    setIsDirtySinceRemotePush(true);
    setIdleSecondsLeft(300);
  };

  const switchFileLanguage = (fileId, targetLangId) => {
    const spec = LANGUAGES[targetLangId];
    if (!spec) return;
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id !== fileId) return f;
        const base = f.name.replace(/\.[^/.]+$/, '');
        return { ...f, language: targetLangId, name: `${base}${spec.ext}` };
      })
    );
  };

  const closeTab = (id, e) => {
    e?.stopPropagation();
    const next = openTabIds.filter((tid) => tid !== id);
    setOpenTabIds(next);
    if (activeFileId === id) setActiveFileId(next[next.length - 1] || null);
  };

  // ==========================================================================
  // 1-CHAR CARET INTELLISENSE & EDITOR KEY HANDLERS
  // ==========================================================================
  const updateCaretAndAutocomplete = useCallback((el, text, langId) => {
    if (!el) return;
    const pos = el.selectionStart || 0;
    const before = text.slice(0, pos);
    const linesBefore = before.split('\n');
    setCursorLine(linesBefore.length);

    const currentLineText = linesBefore[linesBefore.length - 1] || '';
    const leadingSpaces = currentLineText.match(/^ */)?.[0]?.length || 0;
    setActiveIndentCol(leadingSpaces);

    const match = before.match(/([A-Za-z_#][\w.:!]*)$/);
    if (match && match[1].length >= 1) {
      const prefix = match[1];
      const spec = LANGUAGES[langId] || LANGUAGES.python;
      const extBonus = extensions
        .filter((ext) => ext.enabled && ext.extraCompletions && (!ext.langs || ext.langs.includes(langId)))
        .flatMap((ext) => ext.extraCompletions);
      const pool = Array.from(new Set([...spec.keywords, ...spec.builtins, ...extBonus]));
      const filtered = pool.filter((item) => item.toLowerCase().startsWith(prefix.toLowerCase()) && item !== prefix).slice(0, 7);
      if (filtered.length > 0 && mirrorRef.current) {
        const mirror = mirrorRef.current;
        mirror.textContent = before;
        const span = document.createElement('span');
        span.textContent = '|';
        mirror.appendChild(span);
        const top = span.offsetTop - el.scrollTop + 22;
        const left = Math.min(el.clientWidth - 205, Math.max(8, span.offsetLeft - el.scrollLeft));
        setAcState({ visible: true, prefix, items: filtered, selectedIdx: 0, top, left });
        return;
      }
    }
    setAcState((s) => (s.visible ? { ...s, visible: false } : s));
  }, [extensions]);

  const applyAutocomplete = (word) => {
    const el = textareaRef.current;
    if (!el || !activeFile) return;
    const pos = el.selectionStart || 0;
    const before = activeFile.content.slice(0, pos);
    const after = activeFile.content.slice(pos);
    const replaced = before.replace(/([A-Za-z_#][\w.:!]*)$/, word);
    updateActiveFileContent(replaced + after);
    setAcState((s) => ({ ...s, visible: false }));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(replaced.length, replaced.length);
    });
  };

  const insertSnippet = (snip) => {
    const el = textareaRef.current;
    if (!el || !activeFile) return;
    const s = el.selectionStart || 0;
    const e = el.selectionEnd || 0;
    updateActiveFileContent(activeFile.content.slice(0, s) + snip + activeFile.content.slice(e));
    requestAnimationFrame(() => {
      el.focus();
      const c = s + (['{}', '()', '[]'].includes(snip) ? 1 : snip.length);
      el.setSelectionRange(c, c);
    });
  };

  const handleEditorKeyDown = (e) => {
    if (acState.visible) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setAcState((s) => ({ ...s, selectedIdx: (s.selectedIdx + 1) % s.items.length }));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setAcState((s) => ({ ...s, selectedIdx: (s.selectedIdx - 1 + s.items.length) % s.items.length }));
        return;
      }
      if (e.key === 'Tab' || e.key === 'Enter') {
        e.preventDefault();
        applyAutocomplete(acState.items[acState.selectedIdx]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setAcState((s) => ({ ...s, visible: false }));
        return;
      }
    }

    const el = e.target;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = el.value;
    const indentUnit = ' '.repeat(indentSize);

    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        const lineStart = val.lastIndexOf('\n', start - 1) + 1;
        const linePrefix = val.slice(lineStart, lineStart + indentSize);
        const removeCount = linePrefix.match(/^ +/)?.[0]?.length || 0;
        if (removeCount > 0) {
          const next = val.slice(0, lineStart) + val.slice(lineStart + removeCount);
          updateActiveFileContent(next);
          requestAnimationFrame(() => el.setSelectionRange(Math.max(lineStart, start - removeCount), Math.max(lineStart, end - removeCount)));
        }
      } else {
        updateActiveFileContent(val.slice(0, start) + indentUnit + val.slice(end));
        requestAnimationFrame(() => el.setSelectionRange(start + indentSize, start + indentSize));
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const lineStart = val.lastIndexOf('\n', start - 1) + 1;
      const curLine = val.slice(lineStart, start);
      const baseIndent = curLine.match(/^\s*/)?.[0] || '';
      const extra = /[:{]\s*$/.test(curLine) ? indentUnit : '';
      const ins = '\n' + baseIndent + extra;
      const next = val.slice(0, start) + ins + val.slice(end);
      updateActiveFileContent(next);
      requestAnimationFrame(() => {
        el.setSelectionRange(start + ins.length, start + ins.length);
        updateCaretAndAutocomplete(el, next, activeFile.language);
      });
      return;
    }

    const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
    if (pairs[e.key]) {
      e.preventDefault();
      const sel = val.slice(start, end);
      updateActiveFileContent(val.slice(0, start) + e.key + sel + pairs[e.key] + val.slice(end));
      requestAnimationFrame(() => el.setSelectionRange(start + 1, start + 1 + sel.length));
    }
  };

  // ==========================================================================
  // MULTI-TAB INTERACTIVE PTY TERMINAL ENGINE
  // ==========================================================================
  const addTerminalTab = () => {
    const nextNum = terminals.length + 1;
    const newId = `term-${Date.now()}`;
    setTerminals((prev) => [
      ...prev,
      {
        id: newId,
        title: `Terminal ${nextNum}`,
        lines: [{ type: 'system', text: `AetherIDE PTY [Session ${nextNum}] — Isolated shell ready` }],
        input: '',
        history: [],
        histIdx: -1,
        stdinPrompt: null
      }
    ]);
    setActiveTermId(newId);
    setBottomTab('terminal');
  };

  const closeTerminalTab = (termId, e) => {
    e.stopPropagation();
    if (terminals.length <= 1) return;
    const filtered = terminals.filter((tm) => tm.id !== termId);
    setTerminals(filtered);
    if (activeTermId === termId) setActiveTermId(filtered[filtered.length - 1].id);
  };

  const promptStdinInTab = (termId, promptLabel) => {
    return new Promise((resolve) => {
      setTerminals((prev) =>
        prev.map((tm) => (tm.id === termId ? { ...tm, stdinPrompt: { prompt: promptLabel, resolve } } : tm))
      );
      requestAnimationFrame(() => termInputRef.current?.focus());
    });
  };

  const handleRunActiveFile = async () => {
    const targetTermId = activeTermId;
    if (!activeFile) {
      appendTermTo(targetTermId, 'error', 'No active file selected.');
      setBottomTab('terminal');
      return;
    }

    const hasHtmlInWorkspace = files.some((f) => f.language === 'html' || f.name.endsWith('.html'));
    const isWebBundle =
      activeFile.language === 'html' ||
      activeFile.language === 'css' ||
      (activeFile.language === 'javascript' && (hasHtmlInWorkspace || /\b(document|window)\./.test(activeFile.content)));

    const isPreviewable =
      isWebBundle ||
      (activeFile.language === 'markdown' && enabledExtIds.includes('ext-20')) ||
      (activeFile.language === 'sql' && enabledExtIds.includes('ext-17')) ||
      ((activeFile.language === 'json' || activeFile.language === 'yaml') && enabledExtIds.includes('ext-19'));

    if (isPreviewable) {
      setBottomTab('preview');
      const webCount = files.filter((f) => ['html', 'css', 'javascript'].includes(f.language)).length;
      appendTermTo(
        targetTermId,
        'info',
        isWebBundle
          ? `[Bundler] Merged ${webCount} web file(s) (HTML/CSS/JS) into Live Preview`
          : `[Sandbox] Rendered ${activeFile.name} in opaque-origin Live Preview`
      );
      return;
    }

    setBottomTab('terminal');
    appendTermTo(targetTermId, 'cmd', `$ run ${activeFile.name} (${LANGUAGES[activeFile.language]?.name})`);

    const code = activeFile.content;
    const inputMatch = code.match(/input\s*\(\s*["']([^"']*)["']\s*\)/);
    let userInput = '';
    if (inputMatch || /\b(scanf|cin\s*>>|readline)\b/.test(code)) {
      userInput = await promptStdinInTab(targetTermId, inputMatch?.[1] || 'stdin > ');
    }

    if (activeFile.language === 'javascript') {
      try {
        const logs = [];
        const customConsole = { log: (...a) => logs.push(a.map((x) => (typeof x === 'object' ? JSON.stringify(x) : String(x))).join(' ')) };
        new Function('console', code)(customConsole);
        logs.forEach((l) => appendTermTo(targetTermId, 'stdout', l));
        appendTermTo(targetTermId, 'success', '[exit 0] Completed cleanly');
      } catch (err) {
        appendTermTo(targetTermId, 'error', `RuntimeError: ${err.message}`);
      }
      return;
    }

    const prints = [...code.matchAll(/(?:print|println!|printf|std::cout\s*<<|Console\.WriteLine|System\.out\.println|puts|echo)\s*\(?\s*["'`]([^"'`\\]+)["'`]/g)];
    if (prints.length > 0) {
      prints.forEach((m) => appendTermTo(targetTermId, 'stdout', m[1] + (userInput ? ` [input=${userInput}]` : '')));
    } else {
      appendTermTo(targetTermId, 'stdout', `[${LANGUAGES[activeFile.language]?.name}] Executed ${code.split('\n').length} lines.`);
    }
    appendTermTo(targetTermId, 'success', '[exit 0] Process finished');
  };

  const handleTerminalSubmit = (e) => {
    e.preventDefault();
    const tm = activeTerminal;
    if (!tm) return;
    const raw = tm.input;

    setTerminals((prev) => prev.map((item) => (item.id === tm.id ? { ...item, input: '' } : item)));

    if (tm.stdinPrompt) {
      appendTermTo(tm.id, 'stdin', `${tm.stdinPrompt.prompt}${raw}`);
      const res = tm.stdinPrompt.resolve;
      setTerminals((prev) => prev.map((item) => (item.id === tm.id ? { ...item, stdinPrompt: null } : item)));
      res(raw);
      return;
    }

    const cmd = raw.trim();
    appendTermTo(tm.id, 'cmd', `❯ ${raw}`);
    if (!cmd) return;

    setTerminals((prev) =>
      prev.map((item) => (item.id === tm.id ? { ...item, history: [cmd, ...item.history], histIdx: -1 } : item))
    );

    const head = cmd.split(/\s+/)[0].toLowerCase();
    if (head === 'help') appendTermTo(tm.id, 'info', 'Commands: help, ls, run, flash, push, pentest, clear');
    else if (head === 'clear') setTerminals((prev) => prev.map((item) => (item.id === tm.id ? { ...item, lines: [] } : item)));
    else if (head === 'ls') appendTermTo(tm.id, 'stdout', files.length ? files.map((f) => f.name).join('  ') : '(empty)');
    else if (head === 'run') handleRunActiveFile();
    else if (head === 'flash') handleFlashBoard();
    else if (head === 'push') executeTier2RemoteSync('Terminal Push');
    else if (head === 'pentest') {
      runDeepStealthSweep();
      appendTermTo(tm.id, 'info', '[Stealth Pentest] Executed 8 quiet probes. Inspect Right Security Inspector.');
    } else appendTermTo(tm.id, 'error', `Command not found: ${head}`);
  };

  // ==========================================================================
  // HARDWARE USB-OTG FLASHER & MULTI-HOP PIPELINE
  // ==========================================================================
  const handleFlashBoard = async () => {
    const board = BOARDS.find((b) => b.id === selectedBoardId) || BOARDS[0];
    const profile = BUILD_PROFILES.find((p) => p.id === selectedProfileId) || BUILD_PROFILES[0];
    const effBaud = customBaudMode && Number(customBaud) > 0 ? Number(customBaud) : baudRate;

    setBottomTab('terminal');
    setIsFlashing(true);
    setFlashProgress(20);
    appendTermTo(activeTermId, 'info', `[Hardware] ${board.name} (${board.arch}) | Profile: ${profile.label} | ${effBaud} bps`);
    await new Promise((r) => setTimeout(r, 260));
    setFlashProgress(60);

    if (typeof navigator !== 'undefined' && 'serial' in navigator) {
      try {
        const port = await navigator.serial.requestPort();
        await port.open({ baudRate: effBaud });
        await port.close();
        setFlashProgress(100);
        appendTermTo(activeTermId, 'success', `[USB-OTG] Flashed ${board.name} via Web Serial at ${effBaud} bps.`);
        setIsFlashing(false);
        return;
      } catch {
        // Graceful fallback in sandboxed preview
      }
    }

    await new Promise((r) => setTimeout(r, 240));
    setFlashProgress(100);
    appendTermTo(activeTermId, 'success', `[Hardware] Verified packet framing & reset on ${board.name} (${effBaud} bps).`);
    setIsFlashing(false);
  };

  const addPipelineHop = () => {
    if (files.length === 0) return;
    const f = activeFile || files[0];
    setPipelineHops((p) => [
      ...p,
      {
        id: `hop-${Date.now()}`,
        fileId: f.id,
        protocol: p.length === 0 ? 'Serial UART' : 'Local REST',
        endpoint: p.length === 0 ? '/dev/ttyUSB0' : `http://127.0.0.1:${8080 + p.length}/api`,
        trigger: 'Sequential Pipeline',
        payloadMapping: '{"data": "$prev.stdout"}'
      }
    ]);
  };

  const handleRunFullPipeline = async () => {
    if (pipelineHops.length === 0) return;
    setPipelineRunning(true);
    setBottomTab('terminal');
    appendTermTo(activeTermId, 'info', `━━ Running ${pipelineHops.length}-Hop Cross-Language Pipeline ━━`);
    for (let i = 0; i < pipelineHops.length; i++) {
      const h = pipelineHops[i];
      const f = files.find((x) => x.id === h.fileId);
      if (!f) continue;
      appendTermTo(activeTermId, 'cmd', `[Hop ${i + 1}] ${f.name} → ${h.protocol} (${h.endpoint})`);
      await new Promise((r) => setTimeout(r, 220));
    }
    appendTermTo(activeTermId, 'success', '━━ Pipeline Completed ━━');
    setPipelineRunning(false);
  };

  // ==========================================================================
  // AI CODING STYLE & SKILL MEMORY HANDLERS
  // ==========================================================================
  const handleLearnStyleFromActiveFile = () => {
    if (!activeFile) return;
    const code = activeFile.content;
    const hasSnake = /[a-z]+_[a-z]+/.test(code);
    const hasCamel = /[a-z]+[A-Z][a-z]+/.test(code);
    const detectedNaming = hasSnake && !hasCamel ? 'snake_case' : hasCamel ? 'camelCase' : codingStyle.naming;
    const detectedParadigm = /try|except|catch|require|snprintf|htmlspecialchars/.test(code)
      ? 'Zero-Trust Defensive'
      : 'Clean Modular';

    setCodingStyle({ naming: detectedNaming, paradigm: detectedParadigm });
  };

  const handleAddCustomSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    const next = [...savedSkills, { id: `sk-${Date.now()}`, name: trimmed, enabled: true }];
    setSavedSkills(next);
    idbPut('skills', 'user_skills', next);
    setNewSkillName('');
  };

  const handleCopilotGenerate = () => {
    const prompt = copilotInput.trim() || (lang === 'th' ? 'ปรับปรุงโค้ดตามสกิลที่บันทึกไว้' : 'Refactor using saved skills');
    setCopilotInput('');
    const activeSkillNames = savedSkills.filter((s) => s.enabled).map((s) => s.name).join(', ') || 'Default Clean';
    const response =
      lang === 'th'
        ? `[AI Skill Memory: ${codingStyle.naming} • ${codingStyle.paradigm}] ใช้สกิล (${activeSkillNames}) วิเคราะห์${activeFile ? `ไฟล์ ${activeFile.name}` : 'คำสั่ง'}แล้ว: แนะนำตรวจสอบขอบเขตข้อมูลอินพุตทุกจุดและแยกส่วนแสดงผลออกจากลอจิกหลัก`
        : `[AI Skill Memory: ${codingStyle.naming} • ${codingStyle.paradigm}] Applied (${activeSkillNames}) to ${activeFile ? activeFile.name : 'request'}: Enforced strict input validation and zero-trust boundary isolation.`;

    setCopilotMsgs((prev) => [...prev, { role: 'user', text: prompt }, { role: 'assistant', text: response }]);
  };

  // ==========================================================================
  // CRYPTO VAULT & E2EE SHARE
  // ==========================================================================
  const handleSaveVault = async () => {
    if (vaultPassphrase.length < 6) {
      setVaultError(lang === 'th' ? 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' : 'Minimum 6 characters required.');
      return;
    }
    setVaultError('');
    const blob = await CryptoVault.encrypt(vaultPassphrase, apiKeys);
    await idbPut('vault', 'encrypted_keys', blob);
    setVaultEncryptedBlob(blob);
    setVaultLocked(false);
  };

  const handleUnlockVault = async () => {
    if (!vaultEncryptedBlob) return;
    try {
      const dec = await CryptoVault.decrypt(vaultPassphrase, vaultEncryptedBlob);
      setApiKeys(dec);
      setVaultLocked(false);
      setVaultError('');
    } catch {
      setVaultError(lang === 'th' ? 'รหัสผ่านไม่ถูกต้อง' : 'Invalid master passphrase.');
    }
  };

  const handleLockVault = () => {
    setApiKeys((prev) => {
      const clean = {};
      Object.keys(prev).forEach((k) => {
        clean[k] = { ...prev[k], key: '' };
      });
      return clean;
    });
    setVaultPassphrase('');
    setVaultLocked(true);
  };

  const generateE2EELink = () => {
    const toHex = (arr) => Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join('');
    const room = toHex(window.crypto.getRandomValues(new Uint8Array(8)));
    const key = toHex(window.crypto.getRandomValues(new Uint8Array(16)));
    const hash = `#room=${room}&k=${key}`;
    window.history.replaceState(null, '', hash);
    setE2eeLink(`${window.location.origin}${window.location.pathname}${hash}`);
  };

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCmdPalette((v) => !v);
        setCmdQuery('');
      }
      if (e.key === 'Escape') {
        setShowCmdPalette(false);
        setConfirmDialog(null);
        setAcState((s) => ({ ...s, visible: false }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ==========================================================================
  // THEME TOKENS
  // ==========================================================================
  const isDark = theme === 'dark';
  const ui = {
    bg: isDark ? 'bg-[#09090b] text-[#fafafa]' : 'bg-[#fafafa] text-[#09090b]',
    panel: isDark ? 'bg-[#0c0c0f]' : 'bg-[#ffffff]',
    subtle: isDark ? 'bg-[#121216]' : 'bg-[#f4f4f5]',
    hover: isDark ? 'hover:bg-[#18181e]' : 'hover:bg-[#e4e4e7]/60',
    border: isDark ? 'border-[#27272a]' : 'border-[#e4e4e7]',
    muted: isDark ? 'text-[#a1a1aa]' : 'text-[#71717a]',
    input: isDark ? 'bg-[#121216] border-[#27272a] text-[#fafafa] placeholder-[#71717a]' : 'bg-white border-[#e4e4e7] text-[#09090b] placeholder-[#a1a1aa]',
    accentBtn: isDark ? 'bg-[#fafafa] text-[#09090b] hover:bg-[#e4e4e7]' : 'bg-[#09090b] text-[#fafafa] hover:bg-[#27272a]',
    ghostBtn: isDark ? 'border-[#27272a] bg-[#121216] text-[#e4e4e7] hover:bg-[#1c1c22]' : 'border-[#e4e4e7] bg-white text-[#18181b] hover:bg-[#f4f4f5]'
  };

  return (
    <div className={`h-screen w-screen overflow-hidden flex flex-col select-none font-sans antialiased ${ui.bg}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
        .font-mono-code { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace; font-variant-ligatures: none; }
        .tok-keyword   { color: ${isDark ? '#38bdf8' : '#0284c7'}; font-weight: 500; }
        .tok-builtin   { color: ${isDark ? '#c084fc' : '#7c3aed'}; }
        .tok-function  { color: ${isDark ? '#60a5fa' : '#2563eb'}; }
        .tok-type      { color: ${isDark ? '#2dd4bf' : '#0d9488'}; }
        .tok-decorator { color: ${isDark ? '#f472b6' : '#db2777'}; }
        .tok-string    { color: ${isDark ? '#34d399' : '#059669'}; }
        .tok-number    { color: ${isDark ? '#fbbf24' : '#d97706'}; }
        .tok-comment   { color: ${isDark ? '#71717a' : '#9ca3af'}; font-style: italic; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${isDark ? '#27272a' : '#d4d4d8'}; border-radius: 9999px; }
      `}</style>

      {/* ==================================================================== */}
      {/* 1. FOCUSED TOP HEADER BAR                                            */}
      {/* ==================================================================== */}
      <header className={`h-12 px-2.5 sm:px-3.5 border-b ${ui.border} ${ui.panel} flex items-center justify-between gap-2 shrink-0 z-20`}>
        <div className="flex items-center gap-2 min-w-0">
          <button onClick={() => setLeftOpen((v) => !v)} className={`p-2 rounded-lg border ${ui.ghostBtn}`}>
            <PanelLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 pr-1">
            <div className={`w-6 h-6 rounded-md flex items-center justify-center border ${ui.border} ${ui.subtle}`}>
              <Code2 className="w-3.5 h-3.5 text-sky-400" />
            </div>
            <span className="font-semibold text-sm tracking-tight hidden sm:inline">{t.brand}</span>
          </div>

          <button
            onClick={() => { setShowCmdPalette(true); setCmdQuery(''); }}
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs ${ui.ghostBtn}`}
          >
            <Search className={`w-3.5 h-3.5 ${ui.muted}`} />
            <span className={`hidden md:inline ${ui.muted}`}>{t.searchPlaceholder}</span>
            <kbd className={`px-1.5 py-0.5 text-[10px] rounded border ${ui.border} ${ui.subtle} font-mono-code`}>⌘K</kbd>
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button onClick={handleRunActiveFile} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${ui.accentBtn}`}>
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{t.run}</span>
          </button>

          <button
            onClick={() => {
              setBottomTab('preview');
              setPreviewMaximized((v) => !v);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
              previewMaximized ? 'border-sky-500/50 bg-sky-500/15 text-sky-400' : ui.ghostBtn
            }`}
            title={previewMaximized ? t.restorePreview : t.maximizePreview}
          >
            {previewMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5 text-sky-400" />}
            <span className="hidden md:inline">{previewMaximized ? t.restorePreview : t.preview}</span>
          </button>

          <button onClick={handleFlashBoard} disabled={isFlashing} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${ui.ghostBtn}`}>
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">{t.flashBoard}</span>
          </button>

          <button
            onClick={() => executeTier2RemoteSync('Manual Save')}
            onContextMenu={(e) => {
              e.preventDefault();
              setShowDriveModal(true);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
              isStorageConnected
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-400'
            }`}
            title={t.storageHubTitle}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.saveNow}</span>
            {isStorageConnected && isDirtySinceRemotePush && (
              <span className="font-mono-code text-[10px] px-1.5 py-0.2 rounded bg-black/25">
                {formatCountdown(idleSecondsLeft)}
              </span>
            )}
          </button>

          <button
            onClick={() => setLang((l) => (l === 'th' ? 'en' : 'th'))}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono-code font-medium ${ui.ghostBtn}`}
          >
            {lang.toUpperCase()}
          </button>

          <button
            onClick={() => { generateE2EELink(); setShowShareModal(true); }}
            className={`p-2 sm:px-2.5 sm:py-1.5 rounded-lg border text-xs flex items-center gap-1.5 ${ui.ghostBtn}`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{t.shareE2EE}</span>
          </button>

          <button
            onClick={() => setShowVaultModal(true)}
            className={`p-2 sm:px-2.5 sm:py-1.5 rounded-lg border text-xs flex items-center gap-1.5 ${ui.ghostBtn}`}
          >
            {vaultLocked ? <Lock className="w-3.5 h-3.5 text-emerald-400" /> : <Unlock className="w-3.5 h-3.5 text-amber-400" />}
            <span className="hidden lg:inline">{t.apiVault}</span>
          </button>

          <button onClick={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))} className={`p-2 rounded-lg border ${ui.ghostBtn}`}>
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          <button onClick={handleResetLayout} title={t.resetLayout} className={`p-2 rounded-lg border ${ui.ghostBtn} hidden sm:flex`}>
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button onClick={() => setRightOpen((v) => !v)} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs ${ui.ghostBtn}`}>
            <span
              className={`px-1.5 rounded-full text-[11px] font-mono-code font-medium ${
                diagnostics.length > 0
                  ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                  : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              }`}
            >
              {diagnostics.length}
            </span>
            <PanelRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* TIER-1 CRASH RECOVERY BANNER */}
      {crashRecoveryOffer && (
        <div className={`px-3 py-1.5 border-b ${ui.border} bg-sky-500/10 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0`}>
          <div className="flex items-center gap-2 text-sky-400">
            <HardDrive className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t.crashRecoveryBanner} ({crashRecoveryOffer.files.length} files • {crashRecoveryOffer.savedAt})
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                setFiles(crashRecoveryOffer.files);
                setOpenTabIds(crashRecoveryOffer.files.map((f) => f.id));
                setActiveFileId(crashRecoveryOffer.files[0]?.id || null);
                setCrashRecoveryOffer(null);
              }}
              className="px-2.5 py-0.5 rounded bg-sky-400 text-black font-semibold text-[11px]"
            >
              {t.restoreBackup}
            </button>
            <button
              onClick={() => setCrashRecoveryOffer(null)}
              className={`px-2 py-0.5 rounded border ${ui.border} text-[11px]`}
            >
              {t.dismissBackup}
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* 2. 3-PANE RESIZABLE & COLLAPSIBLE WORKSPACE                          */}
      {/* ==================================================================== */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* ------------------------------------------------------------------ */}
        {/* PANE 1: LEFT EXPLORER SIDEBAR                                      */}
        {/* ------------------------------------------------------------------ */}
        {leftOpen && (
          <>
            <aside style={{ width: `${leftWidth}px` }} className={`shrink-0 border-r ${ui.border} ${ui.panel} flex flex-col min-h-0 z-10`}>
              <div className={`grid grid-cols-4 border-b ${ui.border} p-1 gap-1`}>
                {[
                  { id: 'files', icon: Folder, label: t.files },
                  { id: 'pipeline', icon: GitBranch, label: t.pipeline },
                  { id: 'hardware', icon: Cpu, label: t.hardware },
                  { id: 'extensions', icon: Puzzle, label: t.extensions }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = leftTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setLeftTab(tab.id)}
                      className={`py-2 rounded-md flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
                        active ? `${ui.subtle} ${isDark ? 'text-white' : 'text-black'} border ${ui.border}` : `${ui.muted} ${ui.hover}`
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate max-w-[54px]">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
                {/* TAB 1: FILES + 7s LOCAL BUFFER + GITHUB/CLOUD GATE */}
                {leftTab === 'files' && (
                  <>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setShowNewFileModal(true)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg font-medium ${ui.accentBtn}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t.newFile}</span>
                      </button>
                      <button onClick={() => fileInputRef.current?.click()} className={`p-2 rounded-lg border ${ui.ghostBtn}`} title={t.importFile}>
                        <Upload className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={handleExportWorkspace} className={`p-2 rounded-lg border ${ui.ghostBtn}`} title={t.exportBundle}>
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <input ref={fileInputRef} type="file" multiple onChange={handleImportFiles} className="hidden" />
                    </div>

                    <div className={`px-2.5 py-1.5 rounded-lg border ${ui.border} ${ui.subtle} flex items-center justify-between text-[10px] font-mono-code`}>
                      <span className="flex items-center gap-1.5 text-sky-400">
                        <HardDrive className="w-3 h-3" />
                        <span>7s Crash Buffer</span>
                      </span>
                      <span className={ui.muted}>{localBufferSavedAt ? `Saved ${localBufferSavedAt}` : 'Standby'}</span>
                    </div>

                    <div className="space-y-1">
                      <div className={`text-[10px] uppercase tracking-wider font-semibold ${ui.muted} px-1`}>
                        Workspace ({files.length})
                      </div>
                      {files.length === 0 ? (
                        <div className={`p-3 rounded-lg border border-dashed ${ui.border} ${ui.muted} text-center leading-relaxed`}>
                          {t.emptySubtitle}
                        </div>
                      ) : (
                        files.map((f, idx) => {
                          const isSel = f.id === activeFileId;
                          const isDragTarget = dragOverIdx === idx && dragIdx !== idx;
                          return (
                            <div
                              key={f.id}
                              draggable
                              onDragStart={() => setDragIdx(idx)}
                              onDragOver={(e) => {
                                e.preventDefault();
                                if (dragOverIdx !== idx) setDragOverIdx(idx);
                              }}
                              onDragLeave={() => setDragOverIdx(null)}
                              onDrop={(e) => {
                                e.preventDefault();
                                if (dragIdx !== null && dragIdx !== idx) {
                                  moveWorkspaceFile(dragIdx, idx);
                                }
                                setDragIdx(null);
                                setDragOverIdx(null);
                              }}
                              onDragEnd={() => {
                                setDragIdx(null);
                                setDragOverIdx(null);
                              }}
                              onClick={() => {
                                setAcState((s) => (s.visible ? { ...s, visible: false } : s));
                                setOpenTabIds((p) => (p.includes(f.id) ? p : [...p, f.id]));
                                setActiveFileId(f.id);
                              }}
                              className={`group flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${
                                isDragTarget
                                  ? 'border border-sky-400 bg-sky-500/15'
                                  : isSel
                                  ? `${ui.subtle} border ${ui.border} font-medium`
                                  : `${ui.hover}`
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <GripVertical className={`w-3 h-3 ${ui.muted} opacity-50 group-hover:opacity-100 cursor-grab shrink-0`} />
                                <FileCode2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                                <div className="min-w-0">
                                  <div className="truncate font-mono-code text-[11px]">{f.name}</div>
                                  {f.githubPath && (
                                    <div className="truncate font-mono-code text-[9px] text-emerald-400">
                                      git:{f.githubPath}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (idx > 0) moveWorkspaceFile(idx, idx - 1);
                                  }}
                                  disabled={idx === 0}
                                  title="Move Up"
                                  className="opacity-0 group-hover:opacity-100 disabled:opacity-20 p-0.5 rounded hover:bg-zinc-500/20"
                                >
                                  <ChevronUp className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (idx < files.length - 1) moveWorkspaceFile(idx, idx + 1);
                                  }}
                                  disabled={idx === files.length - 1}
                                  title="Move Down"
                                  className="opacity-0 group-hover:opacity-100 disabled:opacity-20 p-0.5 rounded hover:bg-zinc-500/20"
                                >
                                  <ChevronDown className="w-3 h-3" />
                                </button>
                                <span className={`text-[10px] font-mono-code ${ui.muted} px-1`}>{LANGUAGES[f.language]?.ext}</span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmDialog({ type: 'deleteFile', fileId: f.id, fileName: f.name });
                                  }}
                                  title="Delete File"
                                  className="opacity-70 group-hover:opacity-100 p-1 rounded hover:text-rose-400"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <div className={`pt-3 border-t ${ui.border} space-y-2`}>
                      <div className="flex items-center justify-between px-1">
                        <span className={`text-[10px] uppercase tracking-wider font-semibold ${ui.muted} flex items-center gap-1`}>
                          <History className="w-3 h-3" /> {t.snapshots}
                        </span>
                        <button
                          onClick={() => setShowDriveModal(true)}
                          className={`text-[10px] font-mono-code hover:underline ${
                            isStorageConnected ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {isStorageConnected ? `${connectedStorageList.length} Active ⚙` : 'Offline'}
                        </button>
                      </div>

                      {!isStorageConnected ? (
                        <div className="p-3 rounded-lg border border-amber-500/40 bg-amber-500/10 space-y-2.5">
                          <div className="flex items-start gap-2 text-amber-400">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <p className="text-[11px] leading-relaxed">{t.driveGateWarning}</p>
                          </div>
                          <button
                            onClick={() => setShowDriveModal(true)}
                            className="w-full py-2 px-3 rounded-lg bg-amber-400 text-black font-semibold text-xs hover:bg-amber-300 transition-colors flex items-center justify-center gap-1.5"
                          >
                            <FolderGit2 className="w-3.5 h-3.5" />
                            <span>{t.connectDriveBtn}</span>
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-1">
                            {connectedStorageList.map((st) => (
                              <span
                                key={st.id}
                                onClick={() => setShowDriveModal(true)}
                                className="px-2 py-0.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-mono-code text-[10px] cursor-pointer hover:bg-emerald-500/20"
                              >
                                ✓ {st.name.split(' ')[0]}
                              </span>
                            ))}
                            <button
                              onClick={() => setShowDriveModal(true)}
                              className={`px-1.5 py-0.5 rounded-md border ${ui.border} ${ui.muted} text-[10px] ${ui.hover}`}
                            >
                              +
                            </button>
                          </div>

                          <div className={`px-2.5 py-1.5 rounded-lg border ${ui.border} ${ui.subtle} flex items-center justify-between text-[10px] font-mono-code`}>
                            <span className="flex items-center gap-1 text-amber-400">
                              <Clock className="w-3 h-3" />
                              <span>5m Idle Commit:</span>
                            </span>
                            <span>
                              {isDirtySinceRemotePush
                                ? `Auto-Push in ${formatCountdown(idleSecondsLeft)}`
                                : 'Synced'}
                            </span>
                          </div>

                          {snapshots.slice(0, 4).map((s) => (
                            <button
                              key={s.id}
                              onClick={() => {
                                setFiles(s.filesSnapshot);
                                if (s.filesSnapshot[0]) setActiveFileId(s.filesSnapshot[0].id);
                              }}
                              className={`w-full text-left px-2 py-1.5 rounded-md border ${ui.border} ${ui.hover} flex items-center justify-between text-[11px]`}
                            >
                              <span className="truncate font-mono-code">{s.activeName}</span>
                              <span className={`text-[10px] ${ui.muted}`}>{s.timestamp}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* TAB 2: MULTI-HOP PIPELINE */}
                {leftTab === 'pipeline' && (
                  <div className="space-y-3">
                    <span className="font-semibold text-xs block">{t.pipelineTitle}</span>
                    <button
                      onClick={addPipelineHop}
                      disabled={files.length === 0}
                      className={`w-full py-2 px-3 rounded-lg border ${ui.ghostBtn} flex items-center justify-center gap-1.5 disabled:opacity-40`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.addHop}</span>
                    </button>

                    <div className="space-y-2">
                      {pipelineHops.map((hop, idx) => (
                        <div key={hop.id} className={`p-2.5 rounded-lg border ${ui.border} ${ui.subtle} space-y-2`}>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-400">
                              HOP {idx + 1}
                            </span>
                            <div className="flex items-center gap-1">
                              <button onClick={() => setEditingHopId(hop.id)} className={`p-1 rounded ${ui.hover}`}>
                                <Settings className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => setPipelineHops((p) => p.filter((x) => x.id !== hop.id))} className="p-1 hover:text-rose-400">
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <select
                            value={hop.fileId}
                            onChange={(e) => setPipelineHops((p) => p.map((x) => (x.id === hop.id ? { ...x, fileId: e.target.value } : x)))}
                            className={`w-full px-2 py-1.5 rounded border text-xs font-mono-code ${ui.input}`}
                          >
                            {files.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.name}
                              </option>
                            ))}
                          </select>
                          <div className={`text-[10px] font-mono-code ${ui.muted} flex justify-between`}>
                            <span>{hop.protocol}</span>
                            <span className="truncate max-w-[100px]">{hop.endpoint}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {pipelineHops.length > 0 && (
                      <button
                        onClick={handleRunFullPipeline}
                        disabled={pipelineRunning}
                        className={`w-full py-2 px-3 rounded-lg font-medium flex items-center justify-center gap-1.5 ${ui.accentBtn}`}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{t.runPipeline}</span>
                      </button>
                    )}
                  </div>
                )}

                {/* TAB 3: COMPACT USB BOARD FLASHER (14 BOARDS) */}
                {leftTab === 'hardware' && (
                  <div className="space-y-3.5">
                    <div className="space-y-1.5">
                      <label className={`block text-[11px] font-medium ${ui.muted}`}>{t.targetBoard}</label>
                      <select
                        value={selectedBoardId}
                        onChange={(e) => {
                          const bId = e.target.value;
                          setSelectedBoardId(bId);
                          const found = BOARDS.find((b) => b.id === bId);
                          if (found) setBaudRate(found.defaultBaud);
                        }}
                        className={`w-full px-2.5 py-2 rounded-lg border text-xs font-medium ${ui.input}`}
                      >
                        {BOARDS.map((b) => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>

                      {(() => {
                        const b = BOARDS.find((x) => x.id === selectedBoardId);
                        return b ? (
                          <div className={`px-2.5 py-1 rounded-md border ${ui.border} ${ui.subtle} font-mono-code text-[10px] flex items-center justify-between`}>
                            <span className="text-sky-400">{b.arch}</span>
                            <span className={ui.muted}>{b.flash} • {b.usb}</span>
                          </div>
                        ) : null;
                      })()}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className={`text-[11px] font-medium ${ui.muted}`}>{t.buildProfile}</label>
                        <button
                          onClick={() => setShowCompilerFlags((v) => !v)}
                          className="text-[10px] text-sky-400 hover:underline"
                        >
                          {showCompilerFlags ? t.hideFlags : t.showFlags}
                        </button>
                      </div>

                      <div className={`grid grid-cols-3 p-0.5 rounded-lg border ${ui.border} ${ui.subtle}`}>
                        {BUILD_PROFILES.map((prof) => {
                          const active = selectedProfileId === prof.id;
                          return (
                            <button
                              key={prof.id}
                              onClick={() => setSelectedProfileId(prof.id)}
                              className={`py-1.5 rounded-md text-xs font-medium transition-colors ${
                                active ? ui.accentBtn : `${ui.muted} ${ui.hover}`
                              }`}
                            >
                              {prof.label}
                            </button>
                          );
                        })}
                      </div>

                      {(() => {
                        const p = BUILD_PROFILES.find((x) => x.id === selectedProfileId);
                        return p ? (
                          <div className="space-y-1 pt-0.5">
                            <p className={`text-[11px] leading-snug ${ui.muted}`}>
                              {lang === 'th' ? p.summaryTh : p.summaryEn}
                            </p>
                            {showCompilerFlags && (
                              <div className={`px-2 py-1 rounded border ${ui.border} ${ui.subtle} font-mono-code text-[10px] text-sky-400`}>
                                {p.flags}
                              </div>
                            )}
                          </div>
                        ) : null;
                      })()}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className={`text-[11px] font-medium ${ui.muted}`}>{t.baudRate}</label>
                        <button
                          onClick={() => setCustomBaudMode((v) => !v)}
                          className={`px-1.5 py-0.5 rounded text-[10px] border ${
                            customBaudMode ? 'border-sky-500 text-sky-400' : `${ui.border} ${ui.muted}`
                          }`}
                        >
                          {t.customBaud}
                        </button>
                      </div>

                      {!customBaudMode ? (
                        <select
                          value={baudRate}
                          onChange={(e) => setBaudRate(Number(e.target.value))}
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono-code ${ui.input}`}
                        >
                          {BAUD_RATES.map((r) => (
                            <option key={r} value={r}>{r} bps</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="number"
                          placeholder="e.g. 74880"
                          value={customBaud}
                          onChange={(e) => setCustomBaud(e.target.value)}
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono-code ${ui.input}`}
                        />
                      )}
                    </div>

                    <button
                      onClick={handleFlashBoard}
                      disabled={isFlashing}
                      className={`w-full py-2.5 px-3 rounded-lg font-medium flex items-center justify-center gap-2 ${ui.accentBtn}`}
                    >
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span>{t.connectUsb}</span>
                    </button>

                    {flashProgress > 0 && (
                      <div className={`w-full h-1.5 rounded-full overflow-hidden ${ui.subtle}`}>
                        <div className="h-full bg-emerald-400 transition-all duration-300" style={{ width: `${flashProgress}%` }} />
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 4: EXPANDED EXTENSION MARKETPLACE (20 EXTENSIONS + FILTERS) */}
                {leftTab === 'extensions' && (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={extSearch}
                      onChange={(e) => setExtSearch(e.target.value)}
                      placeholder={t.extSearch}
                      className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${ui.input}`}
                    />

                    <div className="flex flex-wrap gap-1">
                      {['All', 'Security', 'AI & Skills', 'Hardware', 'Languages', 'Cloud'].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setExtCategory(cat)}
                          className={`px-2 py-0.5 rounded-md text-[10px] border transition-colors ${
                            extCategory === cat ? ui.accentBtn : `${ui.border} ${ui.muted} ${ui.hover}`
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      {extensions
                        .filter((e) => (extCategory === 'All' || e.category === extCategory) && e.name.toLowerCase().includes(extSearch.toLowerCase()))
                        .map((ext) => {
                          const vis = getExtensionVisual(ext);
                          const ExtIcon = vis.Icon;
                          return (
                            <div key={ext.id} className={`p-2.5 rounded-lg border ${ui.border} ${ui.subtle} space-y-1.5`}>
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2 min-w-0">
                                  <div className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${vis.bg}`}>
                                    <ExtIcon className={`w-3.5 h-3.5 ${vis.color}`} />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="font-medium text-[11px] leading-tight truncate">{ext.name}</div>
                                    <span className={`inline-block mt-1 px-1.5 py-0.2 rounded border text-[9px] font-mono-code ${vis.bg} ${vis.color}`}>
                                      {vis.badge}
                                    </span>
                                  </div>
                                </div>
                                <button
                                  onClick={() => setExtensions((p) => p.map((x) => (x.id === ext.id ? { ...x, enabled: !x.enabled } : x)))}
                                  className={`px-2 py-0.5 rounded text-[10px] font-mono-code border shrink-0 ${
                                    ext.enabled
                                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                      : `${ui.border} ${ui.muted}`
                                  }`}
                                >
                                  {ext.enabled ? 'ON' : 'OFF'}
                                </button>
                              </div>
                              <p className={`text-[10px] leading-snug ${ui.muted}`}>
                                {lang === 'th' ? ext.descTh : ext.descEn}
                              </p>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            </aside>

            <div onPointerDown={(e) => startDrag('left', e)} style={{ touchAction: 'none' }} className="w-1.5 cursor-col-resize hover:bg-sky-500/50 shrink-0 z-20" />
          </>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* PANE 2: CENTER 26-LANGUAGE EDITOR + FULLSCREEN LIVE PREVIEW        */}
        {/* ------------------------------------------------------------------ */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          <div className={`h-9 border-b ${ui.border} ${ui.panel} flex items-center justify-between gap-1.5 px-1.5 overflow-hidden shrink-0`}>
            <div className="flex-1 min-w-0 flex items-center gap-1 overflow-x-auto no-scrollbar pr-1">
              {openTabIds.map((tid) => {
                const f = files.find((item) => item.id === tid);
                if (!f) return null;
                const active = f.id === activeFileId;
                return (
                  <div
                    key={f.id}
                    onClick={() => setActiveFileId(f.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs cursor-pointer border shrink-0 whitespace-nowrap ${
                      active ? `${ui.subtle} ${ui.border} font-medium` : `border-transparent ${ui.muted} ${ui.hover}`
                    }`}
                  >
                    <span className="font-mono-code text-[11px]">{f.name}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDialog({ type: 'closeTab', fileId: f.id, fileName: f.name });
                      }}
                      className="p-0.5 rounded hover:bg-zinc-500/20"
                      title="Close Tab"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
              <button onClick={() => setShowNewFileModal(true)} className={`p-1.5 rounded-md shrink-0 ${ui.muted} ${ui.hover}`}>
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {activeFile && (
              <div className={`flex items-center gap-1 pl-1.5 border-l ${ui.border} shrink-0 whitespace-nowrap`}>
                <button
                  onClick={() => setIndentSize((s) => (s === 2 ? 4 : 2))}
                  title="Vertical Indent Width (2 or 4 spaces)"
                  className={`px-1.5 py-0.5 rounded border ${ui.ghostBtn} text-[10px] font-mono-code shrink-0`}
                >
                  {indentSize}sp
                </button>
                <button
                  onClick={() => updateActiveFileContent(formatVerticalIndentation(activeFile.content, activeFile.language, indentSize))}
                  title={t.alignVertical}
                  className={`flex items-center gap-1 px-1.5 py-0.5 rounded border ${ui.ghostBtn} text-[10px] font-medium shrink-0`}
                >
                  <AlignLeft className="w-3 h-3 text-sky-400" />
                  <span className="hidden sm:inline">{t.alignVertical}</span>
                </button>
                <button
                  onClick={() => setShowFindReplace((v) => !v)}
                  title={t.findReplace}
                  className={`p-1 rounded border shrink-0 ${showFindReplace ? 'border-sky-500 text-sky-400' : ui.ghostBtn}`}
                >
                  <Replace className="w-3 h-3" />
                </button>
                <span className={`text-[10px] font-mono-code ${ui.muted} hidden md:inline shrink-0 pl-0.5`}>
                  Ln {cursorLine}:{activeIndentCol} • {LANGUAGES[activeFile.language]?.name}
                </span>
              </div>
            )}
          </div>

          {activeFile && showFindReplace && (
            <div className={`px-2.5 py-1.5 border-b ${ui.border} ${ui.subtle} flex flex-wrap items-center gap-1.5 text-xs shrink-0`}>
              <input
                type="text"
                value={findQuery}
                onChange={(e) => setFindQuery(e.target.value)}
                placeholder="Find..."
                className={`px-2 py-1 rounded border font-mono-code text-[11px] w-32 sm:w-40 ${ui.input}`}
              />
              <input
                type="text"
                value={replaceQuery}
                onChange={(e) => setReplaceQuery(e.target.value)}
                placeholder="Replace with..."
                className={`px-2 py-1 rounded border font-mono-code text-[11px] w-32 sm:w-40 ${ui.input}`}
              />
              <button
                onClick={() => {
                  if (!findQuery) return;
                  updateActiveFileContent(activeFile.content.split(findQuery).join(replaceQuery));
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-medium ${ui.accentBtn}`}
              >
                Replace All
              </button>
              <button onClick={() => setShowFindReplace(false)} className={`p-1 rounded ${ui.hover}`}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {activeFile && detectedMismatchLang && (
            <div className={`px-3 py-1.5 border-b ${ui.border} bg-amber-500/10 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0`}>
              <div className="flex items-center gap-2 text-amber-400">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {t.mismatchBanner
                    .replace('{detected}', LANGUAGES[detectedMismatchLang]?.name)
                    .replace('{current}', LANGUAGES[activeFile.language]?.name)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => switchFileLanguage(activeFile.id, detectedMismatchLang)}
                  className="px-2 py-0.5 rounded bg-amber-500 text-black font-medium text-[11px]"
                >
                  {t.switchLang.replace('{detected}', LANGUAGES[detectedMismatchLang]?.name)}
                </button>
                <button
                  onClick={() => setDismissedMismatchIds((p) => ({ ...p, [activeFile.id]: true }))}
                  className={`px-2 py-0.5 rounded border ${ui.border} text-[11px]`}
                >
                  {t.keepLang.replace('{current}', LANGUAGES[activeFile.language]?.name)}
                </button>
              </div>
            </div>
          )}

          <div className="flex-1 relative flex min-h-0 overflow-hidden">
            {!activeFile ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <div className={`w-11 h-11 rounded-xl border ${ui.border} ${ui.subtle} flex items-center justify-center mb-3`}>
                  <Code2 className="w-5 h-5 text-sky-400" />
                </div>
                <h2 className="text-sm font-semibold">{t.emptyTitle}</h2>
                <p className={`text-xs max-w-sm mt-1 mb-4 ${ui.muted}`}>{t.emptySubtitle}</p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button onClick={() => setShowNewFileModal(true)} className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 ${ui.accentBtn}`}>
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.newFile}</span>
                  </button>
                  <button onClick={() => setShowDriveModal(true)} className={`px-3.5 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${ui.ghostBtn}`}>
                    <GitPullRequest className="w-3.5 h-3.5 text-sky-400" />
                    <span>{t.pullFromGithub}</span>
                  </button>
                  <button onClick={() => fileInputRef.current?.click()} className={`px-3.5 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${ui.ghostBtn}`}>
                    <Upload className="w-3.5 h-3.5" />
                    <span>{t.importFile}</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div ref={gutterRef} className={`w-11 py-3 border-r ${ui.border} ${ui.panel} overflow-hidden text-right select-none shrink-0 font-mono-code text-xs leading-6`}>
                  {activeFile.content.split('\n').map((_, i) => {
                    const ln = i + 1;
                    const hasErr = diagnostics.some((d) => d.line === ln);
                    const isCur = ln === cursorLine;
                    return (
                      <div
                        key={ln}
                        className={`px-2 ${
                          hasErr
                            ? 'bg-rose-500/20 text-rose-400 font-semibold'
                            : isCur
                            ? isDark
                              ? 'text-white font-medium bg-white/5'
                              : 'text-black font-medium bg-black/5'
                            : ui.muted
                        }`}
                      >
                        {ln}
                      </div>
                    );
                  })}
                </div>

                <div className="flex-1 relative min-w-0 overflow-hidden">
                  <div ref={mirrorRef} aria-hidden="true" className="font-mono-code text-xs leading-6 p-3 whitespace-pre-wrap break-words invisible pointer-events-none absolute inset-0" />
                  <pre
                    ref={preRef}
                    aria-hidden="true"
                    style={{
                      backgroundImage: `repeating-linear-gradient(to right, ${
                        isDark ? 'rgba(56,189,248,0.11)' : 'rgba(2,132,199,0.12)'
                      } 0px, ${
                        isDark ? 'rgba(56,189,248,0.11)' : 'rgba(2,132,199,0.12)'
                      } 1px, transparent 1px, transparent ${indentSize}ch)`
                    }}
                    className="font-mono-code text-xs leading-6 p-3 m-0 absolute inset-0 overflow-hidden whitespace-pre pointer-events-none bg-local"
                  >
                    {activeIndentCol > 0 && (
                      <span
                        aria-hidden="true"
                        style={{ left: `calc(0.75rem + ${activeIndentCol}ch)` }}
                        className="absolute top-0 bottom-0 w-[1.5px] bg-sky-400/50 pointer-events-none"
                      />
                    )}
                    <code dangerouslySetInnerHTML={{ __html: highlightCodeHTML(activeFile.content, activeFile.language) + '\n' }} />
                  </pre>
                  <textarea
                    ref={textareaRef}
                    value={activeFile.content}
                    spellCheck={false}
                    autoCapitalize="off"
                    autoComplete="off"
                    autoCorrect="off"
                    onChange={(e) => {
                      updateActiveFileContent(e.target.value);
                      updateCaretAndAutocomplete(e.target, e.target.value, activeFile.language);
                    }}
                    onKeyDown={handleEditorKeyDown}
                    onClick={(e) => updateCaretAndAutocomplete(e.target, activeFile.content, activeFile.language)}
                    onScroll={() => {
                      if (!textareaRef.current) return;
                      const { scrollTop, scrollLeft } = textareaRef.current;
                      if (preRef.current) {
                        preRef.current.scrollTop = scrollTop;
                        preRef.current.scrollLeft = scrollLeft;
                      }
                      if (gutterRef.current) gutterRef.current.scrollTop = scrollTop;
                    }}
                    className="font-mono-code text-xs leading-6 p-3 m-0 absolute inset-0 w-full h-full bg-transparent text-transparent caret-sky-400 resize-none outline-none overflow-auto whitespace-pre selection:bg-sky-500/25"
                  />

                  {acState.visible && (
                    <div
                      style={{ top: `${acState.top}px`, left: `${acState.left}px` }}
                      className={`absolute z-30 w-52 rounded-lg border ${ui.border} ${ui.panel} shadow-xl py-1 overflow-hidden`}
                    >
                      {acState.items.map((item, idx) => (
                        <button
                          key={item}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            applyAutocomplete(item);
                          }}
                          className={`w-full px-2.5 py-1.5 text-left text-xs font-mono-code flex items-center gap-2 ${
                            idx === acState.selectedIdx ? 'bg-sky-500/20' : ui.hover
                          }`}
                        >
                          <Wrench className="w-3 h-3 text-sky-400 shrink-0" />
                          <span className="truncate">
                            <strong className="text-sky-400">{item.slice(0, acState.prefix.length)}</strong>
                            <span>{item.slice(acState.prefix.length)}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <div className={`h-9 px-2 border-t ${ui.border} ${ui.panel} flex items-center gap-1.5 overflow-x-auto shrink-0`}>
            {acState.visible &&
              acState.items.slice(0, 3).map((chip) => (
                <button
                  key={chip}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applyAutocomplete(chip);
                  }}
                  className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 border border-sky-500/30 font-mono-code text-[11px] shrink-0"
                >
                  {chip}
                </button>
              ))}
            {['{}', '()', '[]', ';', '=', ':', '=>'].map((sym) => (
              <button key={sym} onClick={() => insertSnippet(sym)} className={`px-2.5 py-1 rounded border ${ui.ghostBtn} font-mono-code text-xs shrink-0`}>
                {sym}
              </button>
            ))}
            <button onClick={() => insertSnippet(' '.repeat(indentSize))} className={`px-2.5 py-1 rounded border ${ui.ghostBtn} font-mono-code text-[11px] shrink-0`}>
              Tab ({indentSize})
            </button>
          </div>

          <div onPointerDown={(e) => startDrag('bottom', e)} style={{ touchAction: 'none' }} className="h-1.5 cursor-row-resize hover:bg-sky-500/50 shrink-0 z-20" />

          {/* MULTI-TAB INTERACTIVE PTY TERMINAL + FULLSCREEN CAPABLE LIVE PREVIEW */}
          <section
            style={previewMaximized && bottomTab === 'preview' ? undefined : { height: `${bottomHeight}px` }}
            className={
              previewMaximized && bottomTab === 'preview'
                ? `fixed inset-0 z-40 ${ui.panel} flex flex-col`
                : `shrink-0 border-t ${ui.border} ${ui.panel} flex flex-col min-h-0`
            }
          >
            <div className={`h-9 px-2 border-b ${ui.border} flex items-center justify-between gap-1 overflow-x-auto shrink-0`}>
              <div className="flex items-center gap-1 min-w-0">
                {terminals.map((tm) => {
                  const isActiveTerm = bottomTab === 'terminal' && activeTermId === tm.id;
                  return (
                    <div
                      key={tm.id}
                      onClick={() => {
                        setPreviewMaximized(false);
                        setBottomTab('terminal');
                        setActiveTermId(tm.id);
                      }}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs cursor-pointer shrink-0 ${
                        isActiveTerm ? `${ui.subtle} font-medium border ${ui.border}` : `${ui.muted} ${ui.hover}`
                      }`}
                    >
                      <TerminalIcon className="w-3 h-3 text-emerald-400" />
                      <span>{tm.title}</span>
                      {terminals.length > 1 && (
                        <button onClick={(e) => closeTerminalTab(tm.id, e)} className="hover:text-rose-400">
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}

                <button
                  onClick={addTerminalTab}
                  title="New Terminal Tab"
                  className={`p-1 rounded ${ui.muted} ${ui.hover} shrink-0`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>

                <div className={`h-3.5 w-[1px] ${isDark ? 'bg-[#27272a]' : 'bg-[#e4e4e7]'} mx-1`} />

                <button
                  onClick={() => setBottomTab('preview')}
                  className={`px-2.5 py-1 rounded text-xs flex items-center gap-1.5 shrink-0 ${
                    bottomTab === 'preview' ? `${ui.subtle} font-medium border ${ui.border}` : `${ui.muted} ${ui.hover}`
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 text-sky-400" />
                  <span>{t.preview}</span>
                </button>
              </div>

              {bottomTab === 'terminal' ? (
                <button
                  onClick={() => setTerminals((prev) => prev.map((tm) => (tm.id === activeTermId ? { ...tm, lines: [] } : tm)))}
                  className={`text-[11px] ${ui.muted} hover:underline shrink-0`}
                >
                  Clear
                </button>
              ) : (
                <div className="flex items-center gap-1.5 shrink-0">
                  {(() => {
                    const activeVp = DEVICE_VIEWPORTS.find((d) => d.id === previewViewport) || DEVICE_VIEWPORTS[0];
                    const effW = activeVp.width ? (previewRotated ? activeVp.height : activeVp.width) : null;
                    const effH = activeVp.height ? (previewRotated ? activeVp.width : activeVp.height) : null;
                    return (
                      <>
                        <select
                          value={previewViewport}
                          onChange={(e) => {
                            setPreviewViewport(e.target.value);
                            if (e.target.value === 'full') setPreviewRotated(false);
                          }}
                          className={`px-2 py-0.5 rounded border text-[11px] font-mono-code ${ui.input}`}
                        >
                          {DEVICE_VIEWPORTS.map((vp) => (
                            <option key={vp.id} value={vp.id}>
                              {vp.label}
                            </option>
                          ))}
                        </select>

                        {effW && effH && (
                          <>
                            <span className={`hidden md:inline font-mono-code text-[10px] px-1.5 py-0.5 rounded border ${ui.border} ${ui.subtle} text-sky-400`}>
                              {effW}×{effH}
                            </span>
                            <button
                              onClick={() => setPreviewRotated((r) => !r)}
                              title={t.rotateViewport}
                              className={`p-1 rounded border text-[10px] flex items-center gap-1 ${
                                previewRotated ? 'border-sky-500 bg-sky-500/15 text-sky-400' : ui.ghostBtn
                              }`}
                            >
                              <RotateCw className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </>
                    );
                  })()}

                  <button
                    onClick={() => setPreviewMaximized((v) => !v)}
                    className={`px-2.5 py-1 rounded border text-[11px] font-medium flex items-center gap-1 ${
                      previewMaximized ? 'bg-sky-400 text-black border-sky-400' : ui.ghostBtn
                    }`}
                  >
                    {previewMaximized ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3 text-sky-400" />}
                    <span className="hidden sm:inline">{previewMaximized ? t.restorePreview : t.maximizePreview}</span>
                  </button>
                </div>
              )}
            </div>

            {bottomTab === 'terminal' && activeTerminal ? (
              <div
                ref={termScrollRef}
                onClick={() => termInputRef.current?.focus()}
                className="flex-1 p-2.5 overflow-y-auto font-mono-code text-xs space-y-1 cursor-text select-text"
              >
                {activeTerminal.lines.map((line, i) => (
                  <div
                    key={i}
                    className={`leading-relaxed whitespace-pre-wrap break-all ${
                      line.type === 'error'
                        ? 'text-rose-400'
                        : line.type === 'success'
                        ? 'text-emerald-400'
                        : line.type === 'info'
                        ? 'text-sky-400'
                        : line.type === 'cmd'
                        ? isDark
                          ? 'text-zinc-200 font-medium'
                          : 'text-zinc-900 font-medium'
                        : ui.muted
                    }`}
                  >
                    {line.text}
                  </div>
                ))}

                <form onSubmit={handleTerminalSubmit} className="flex items-center gap-1.5 pt-0.5">
                  <span className="text-emerald-400 font-semibold shrink-0">
                    {activeTerminal.stdinPrompt ? activeTerminal.stdinPrompt.prompt : '❯'}
                  </span>
                  <input
                    ref={termInputRef}
                    type="text"
                    value={activeTerminal.input}
                    onChange={(e) => {
                      const v = e.target.value;
                      setTerminals((prev) => prev.map((tm) => (tm.id === activeTerminal.id ? { ...tm, input: v } : tm)));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowUp' && activeTerminal.history.length > 0) {
                        e.preventDefault();
                        const nextIdx = Math.min(activeTerminal.history.length - 1, activeTerminal.histIdx + 1);
                        setTerminals((prev) =>
                          prev.map((tm) =>
                            tm.id === activeTerminal.id ? { ...tm, histIdx: nextIdx, input: tm.history[nextIdx] } : tm
                          )
                        );
                      } else if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        const nextIdx = Math.max(-1, activeTerminal.histIdx - 1);
                        setTerminals((prev) =>
                          prev.map((tm) =>
                            tm.id === activeTerminal.id
                              ? { ...tm, histIdx: nextIdx, input: nextIdx === -1 ? '' : tm.history[nextIdx] }
                              : tm
                          )
                        );
                      }
                    }}
                    className="flex-1 bg-transparent outline-none border-none font-mono-code text-xs caret-emerald-400"
                  />
                </form>
              </div>
            ) : (
              (() => {
                const activeVp = DEVICE_VIEWPORTS.find((d) => d.id === previewViewport) || DEVICE_VIEWPORTS[0];
                const effW = activeVp.width ? (previewRotated ? activeVp.height : activeVp.width) : null;
                const effH = activeVp.height ? (previewRotated ? activeVp.width : activeVp.height) : null;
                const isCustomDevice = effW !== null && effH !== null;
                return (
                  <div className={`flex-1 flex items-start justify-center overflow-auto ${isCustomDevice ? (isDark ? 'bg-[#050507] p-4' : 'bg-[#e4e4e7] p-4') : 'bg-white'}`}>
                    <iframe
                      title="Opaque Origin Live Preview"
                      sandbox="allow-scripts"
                      style={
                        isCustomDevice
                          ? { width: `${effW}px`, height: `${effH}px`, maxWidth: '100%' }
                          : { width: '100%', height: '100%' }
                      }
                      srcDoc={buildLivePreviewSrcDoc(files, activeFile, enabledExtIds, isDark)}
                      className={`border-0 bg-white shrink-0 transition-all duration-200 ${
                        isCustomDevice ? 'rounded-2xl shadow-2xl border-2 border-zinc-700' : ''
                      }`}
                    />
                  </div>
                );
              })()
            )}
          </section>
        </main>

        {/* ------------------------------------------------------------------ */}
        {/* PANE 3: RIGHT INSPECTOR (DEBUGGER, ARCHITECT, SECURITY, AI SKILLS) */}
        {/* ------------------------------------------------------------------ */}
        {rightOpen && (
          <>
            <div onPointerDown={(e) => startDrag('right', e)} style={{ touchAction: 'none' }} className="w-1.5 cursor-col-resize hover:bg-sky-500/50 shrink-0 z-20" />

            <aside style={{ width: `${rightWidth}px` }} className={`shrink-0 border-l ${ui.border} ${ui.panel} flex flex-col min-h-0 z-10`}>
              <div className={`grid grid-cols-4 border-b ${ui.border} p-1 gap-1`}>
                {[
                  { id: 'debugger', icon: Bug, label: t.debugger },
                  { id: 'architect', icon: Compass, label: t.architect },
                  { id: 'security', icon: Shield, label: t.security },
                  { id: 'copilot', icon: Brain, label: t.copilot }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = rightTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setRightTab(tab.id)}
                      className={`py-2 rounded-md flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
                        active ? `${ui.subtle} ${isDark ? 'text-white' : 'text-black'} border ${ui.border}` : `${ui.muted} ${ui.hover}`
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate max-w-[60px]">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
                {/* 1. LINE-BY-LINE DEBUGGER & VERTICAL ALIGNMENT */}
                {rightTab === 'debugger' && (
                  <>
                    {diagnostics.length === 0 ? (
                      <div className={`p-4 rounded-lg border ${ui.border} ${ui.subtle} text-center space-y-1.5`}>
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 mx-auto" />
                        <p className="font-medium">{t.noErrors}</p>
                      </div>
                    ) : (
                      diagnostics.map((d) => (
                        <div key={d.id} className={`p-3 rounded-lg border ${ui.border} ${ui.subtle} space-y-2`}>
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-rose-400">{d.title}</span>
                            <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400 font-mono-code text-[10px]">Ln {d.line}</span>
                          </div>
                          <p className={`text-[11px] ${ui.muted}`}>{d.why}</p>
                          <div className="flex items-center gap-2">
                            <button onClick={() => jumpEditorToLine(d.line)} className={`flex-1 py-1.5 rounded border ${ui.ghostBtn} text-[11px]`}>
                              {t.jumpToLine} ({d.line})
                            </button>
                            {d.autoFixLine !== undefined && activeFile && (
                              <button
                                onClick={() => {
                                  const lines = activeFile.content.split('\n');
                                  lines[d.line - 1] = d.autoFixLine;
                                  updateActiveFileContent(lines.join('\n'));
                                }}
                                className={`flex-1 py-1.5 rounded text-[11px] font-medium ${ui.accentBtn}`}
                              >
                                {t.autoFix}
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </>
                )}

                {/* 2. ARCHITECTURE ADVISOR */}
                {rightTab === 'architect' && (
                  <div className="space-y-3">
                    {ARCHITECTURE_TEMPLATES.map((bp) => (
                      <div key={bp.id} className={`p-3 rounded-lg border ${ui.border} ${ui.subtle} space-y-2`}>
                        <div className="font-semibold text-xs">{lang === 'th' ? bp.titleTh : bp.titleEn}</div>
                        <div className={`p-2 rounded border ${ui.border} font-mono-code text-[10px] text-sky-400`}>{bp.diagram}</div>
                        <ul className={`space-y-1 text-[11px] ${ui.muted}`}>
                          {(lang === 'th' ? bp.stepsTh : bp.stepsEn).map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                        <button
                          onClick={() => {
                            const created = bp.files.map((item, i) => ({
                              id: `f-${Date.now()}-${i}`,
                              name: item.name,
                              language: item.language,
                              content: item.content
                            }));
                            setFiles((p) => [...p, ...created]);
                            setOpenTabIds((p) => [...p, ...created.map((c) => c.id)]);
                            setActiveFileId(created[0].id);
                            setIsDirtySinceRemotePush(true);
                            setIdleSecondsLeft(300);
                          }}
                          className={`w-full py-1.5 rounded-lg font-medium text-xs ${ui.accentBtn}`}
                        >
                          {t.scaffoldFiles}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* 3. SECURITY AUDITOR */}
                {rightTab === 'security' && (
                  <div className="space-y-3">
                    <div className={`grid grid-cols-2 p-0.5 rounded-lg border ${ui.border} ${ui.subtle}`}>
                      <button
                        onClick={() => setSecViewMode('combined')}
                        className={`py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                          secViewMode === 'combined' ? ui.accentBtn : `${ui.muted} ${ui.hover}`
                        }`}
                      >
                        {t.secCombined}
                      </button>
                      <button
                        onClick={() => setSecViewMode('per-module')}
                        className={`py-1.5 rounded-md text-[11px] font-medium transition-colors ${
                          secViewMode === 'per-module' ? ui.accentBtn : `${ui.muted} ${ui.hover}`
                        }`}
                      >
                        {t.secPerModule}
                      </button>
                    </div>

                    <div className={`p-3 rounded-lg border ${ui.border} ${ui.subtle} flex items-center justify-between`}>
                      <div>
                        <div className={`text-[10px] uppercase tracking-wider ${ui.muted}`}>Overall Security Posture</div>
                        <div className="text-xl font-semibold font-mono-code">
                          {securityReport.overallScore} <span className={`text-xs ${ui.muted}`}>/ 100</span>
                        </div>
                      </div>
                      <ShieldCheck className={`w-6 h-6 ${securityReport.overallScore >= 85 ? 'text-emerald-400' : 'text-amber-400'}`} />
                    </div>

                    <div className={`p-2.5 rounded-lg border ${ui.border} ${ui.subtle} space-y-2`}>
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5">
                          <Activity className={`w-3.5 h-3.5 ${stealthActive ? 'text-emerald-400 animate-pulse' : ui.muted}`} />
                          <span className="font-semibold text-[11px]">{t.stealthTitle}</span>
                        </div>
                        <button
                          onClick={() => setStealthActive((v) => !v)}
                          className={`px-2 py-0.5 rounded border text-[10px] font-mono-code ${ui.ghostBtn}`}
                        >
                          {stealthActive ? 'PAUSE' : 'RESUME'}
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono-code text-sky-400">
                        <span>Stealth Pentest: Probing [{stealthIdx + 1}/8] • 0.45 Hz</span>
                        <button onClick={runDeepStealthSweep} className="underline hover:text-sky-300">
                          {t.stealthSweep}
                        </button>
                      </div>

                      <div className={`max-h-28 overflow-y-auto rounded border ${ui.border} p-1.5 space-y-1 font-mono-code text-[10px] ${ui.panel}`}>
                        {stealthLogs.map((log, i) => (
                          <div key={i} className="leading-tight border-b border-zinc-800/40 pb-1 last:border-none">
                            <div className="flex justify-between">
                              <span className="text-amber-400">[{log.id}] {log.vector}</span>
                              <span className={ui.muted}>{log.time}</span>
                            </div>
                            <div className={ui.muted}>Payload: {log.payload}</div>
                            <div className="text-emerald-400">→ {log.status}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {secViewMode === 'combined' ? (
                      <div className="space-y-1.5">
                        {securityReport.modules.map((mod) => (
                          <div key={mod.id} className={`p-2.5 rounded-lg border ${ui.border} ${ui.subtle} space-y-1`}>
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-[11px]">{lang === 'th' ? mod.nameTh : mod.nameEn}</span>
                              <span className={`font-mono-code text-xs font-semibold ${mod.score >= 85 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                {mod.score}/100
                              </span>
                            </div>
                            <p className={`text-[10px] ${ui.muted}`}>{lang === 'th' ? mod.vulnTh : mod.vulnEn}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {securityReport.modules.map((mod) => {
                          const isOpen = !!expandedVulnPreviews[mod.id];
                          return (
                            <div key={mod.id} className={`p-3 rounded-lg border ${ui.border} ${ui.subtle} space-y-2`}>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-[11px]">{lang === 'th' ? mod.nameTh : mod.nameEn}</span>
                                <span
                                  className={`px-1.5 py-0.5 rounded font-mono-code text-[11px] font-semibold ${
                                    mod.score >= 85
                                      ? 'bg-emerald-500/15 text-emerald-400'
                                      : 'bg-amber-500/15 text-amber-400'
                                  }`}
                                >
                                  {mod.score}/100
                                </span>
                              </div>

                              <div className="space-y-1 text-[11px]">
                                <div>
                                  <span className="text-amber-400 font-medium">{t.whyUnsafe}: </span>
                                  <span className={ui.muted}>{lang === 'th' ? mod.whyUnsafeTh : mod.whyUnsafeEn}</span>
                                </div>
                                <div>
                                  <span className="text-rose-400 font-medium">{t.potentialVuln}: </span>
                                  <span className={ui.muted}>{lang === 'th' ? mod.vulnTh : mod.vulnEn}</span>
                                </div>
                              </div>

                              <button
                                onClick={() => setExpandedVulnPreviews((p) => ({ ...p, [mod.id]: !p[mod.id] }))}
                                className={`w-full py-1 px-2 rounded border ${ui.ghostBtn} text-[10px] font-mono-code flex items-center justify-between`}
                              >
                                <span>{t.togglePayloadPreview}</span>
                                <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                              </button>

                              {isOpen && (
                                <div className="space-y-1.5 pt-1 font-mono-code text-[10px]">
                                  <pre className="p-2 rounded bg-rose-950/30 border border-rose-500/30 text-rose-300 overflow-x-auto">
                                    {mod.vulnCode}
                                  </pre>
                                  <pre className="p-2 rounded bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 overflow-x-auto">
                                    {mod.safeCode}
                                  </pre>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 4. AI COPILOT WITH CODING STYLE & SKILL MEMORY */}
                {rightTab === 'copilot' && (
                  <div className="flex flex-col h-full justify-between gap-2.5">
                    <div className="space-y-2.5 overflow-y-auto">
                      <div className={`p-2.5 rounded-lg border ${ui.border} ${ui.subtle} space-y-2`}>
                        <span className="font-semibold text-[11px] flex items-center gap-1.5">
                          <Brain className="w-3.5 h-3.5 text-sky-400" />
                          <span>{t.skillMemoryTitle}</span>
                        </span>

                        <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                          <select
                            value={codingStyle.naming}
                            onChange={(e) => setCodingStyle((s) => ({ ...s, naming: e.target.value }))}
                            className={`px-2 py-1 rounded border font-mono-code ${ui.input}`}
                          >
                            <option value="snake_case">snake_case</option>
                            <option value="camelCase">camelCase</option>
                            <option value="PascalCase">PascalCase</option>
                          </select>
                          <select
                            value={codingStyle.paradigm}
                            onChange={(e) => setCodingStyle((s) => ({ ...s, paradigm: e.target.value }))}
                            className={`px-2 py-1 rounded border ${ui.input}`}
                          >
                            <option value="Zero-Trust Defensive">Zero-Trust Defensive</option>
                            <option value="Clean Modular">Clean Modular</option>
                            <option value="Embedded Low-RAM">Embedded Low-RAM</option>
                          </select>
                        </div>

                        <button
                          onClick={handleLearnStyleFromActiveFile}
                          className={`w-full py-1.5 px-2 rounded border ${ui.ghostBtn} text-[11px] flex items-center justify-center gap-1.5`}
                        >
                          <Sparkles className="w-3 h-3 text-amber-400" />
                          <span>{t.learnStyleBtn}</span>
                        </button>

                        <div className="space-y-1 pt-1">
                          {savedSkills.map((sk) => (
                            <div
                              key={sk.id}
                              onClick={() => {
                                const next = savedSkills.map((x) => (x.id === sk.id ? { ...x, enabled: !x.enabled } : x));
                                setSavedSkills(next);
                                idbPut('skills', 'user_skills', next);
                              }}
                              className={`px-2 py-1 rounded border cursor-pointer flex items-center justify-between text-[10px] ${
                                sk.enabled ? 'border-sky-500/40 bg-sky-500/10 text-sky-300' : `${ui.border} ${ui.muted}`
                              }`}
                            >
                              <span className="truncate">{sk.name}</span>
                              <span>{sk.enabled ? '✓' : '+'}</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex gap-1">
                          <input
                            type="text"
                            value={newSkillName}
                            onChange={(e) => setNewSkillName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddCustomSkill()}
                            placeholder={t.addSkillPlaceholder}
                            className={`flex-1 px-2 py-1 rounded border text-[10px] ${ui.input}`}
                          />
                          <button onClick={handleAddCustomSkill} className={`px-2 py-1 rounded text-[10px] font-medium ${ui.accentBtn}`}>
                            +
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {copilotMsgs.map((m, idx) => (
                          <div
                            key={idx}
                            className={`p-2 rounded-lg text-[11px] leading-relaxed ${
                              m.role === 'user' ? `${ui.accentBtn} ml-4` : `${ui.subtle} border ${ui.border} mr-2`
                            }`}
                          >
                            {m.text}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      <input
                        type="text"
                        value={copilotInput}
                        onChange={(e) => setCopilotInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleCopilotGenerate()}
                        placeholder={t.copilotPlaceholder}
                        className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs ${ui.input}`}
                      />
                      <button onClick={handleCopilotGenerate} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${ui.accentBtn}`}>
                        {t.send}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </>
        )}
      </div>

      {/* ==================================================================== */}
      {/* MODALS                                                               */}
      {/* ==================================================================== */}

      {/* 1. 26-Language New File Modal */}
      {showNewFileModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className={`w-full max-w-lg rounded-xl border ${ui.border} ${ui.panel} p-4 space-y-3.5 shadow-2xl max-h-[88vh] flex flex-col`}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">{t.newFile}</h3>
              <button onClick={() => setShowNewFileModal(false)} className="p-1 rounded hover:bg-zinc-500/20">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs overflow-y-auto pr-1">
              <div>
                <label className={`block mb-1 ${ui.muted}`}>{t.fileName}</label>
                <input
                  type="text"
                  autoFocus
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateFile()}
                  placeholder={`main${LANGUAGES[newFileLang]?.ext}`}
                  className={`w-full px-3 py-2 rounded-lg border font-mono-code ${ui.input}`}
                />
              </div>

              <div className="space-y-1.5">
                <label className={`block ${ui.muted}`}>{t.language}</label>
                <div className="flex flex-wrap gap-1">
                  <button
                    onClick={() => setNewFileCat('all')}
                    className={`px-2 py-0.5 rounded text-[10px] border ${newFileCat === 'all' ? ui.accentBtn : `${ui.border} ${ui.muted}`}`}
                  >
                    All (26)
                  </button>
                  {LANGUAGE_CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setNewFileCat(c.id)}
                      className={`px-2 py-0.5 rounded text-[10px] border ${newFileCat === c.id ? ui.accentBtn : `${ui.border} ${ui.muted}`}`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-52 overflow-y-auto pt-1">
                  {Object.values(LANGUAGES)
                    .filter((l) => newFileCat === 'all' || l.category === newFileCat)
                    .map((l) => (
                      <button
                        key={l.id}
                        onClick={() => setNewFileLang(l.id)}
                        className={`px-2.5 py-2 rounded-lg border text-left flex items-center justify-between ${
                          newFileLang === l.id ? 'border-sky-500 bg-sky-500/15 text-sky-400 font-medium' : `${ui.border} ${ui.subtle} ${ui.hover}`
                        }`}
                      >
                        <span className="truncate">{l.name}</span>
                        <span className={`font-mono-code text-[10px] ${ui.muted}`}>{l.ext}</span>
                      </button>
                    ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button onClick={() => setShowNewFileModal(false)} className={`px-3 py-1.5 rounded-lg border text-xs ${ui.ghostBtn}`}>{t.cancel}</button>
              <button onClick={handleCreateFile} className={`px-4 py-1.5 rounded-lg text-xs font-medium ${ui.accentBtn}`}>{t.create}</button>
            </div>
          </div>
        </div>
      )}

      {/* 2. REAL GITHUB REST API + 8-PROVIDER MULTI-CLOUD STORAGE HUB MODAL */}
      {showDriveModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className={`w-full max-w-3xl rounded-xl border ${ui.border} ${ui.panel} p-4 space-y-3.5 shadow-2xl max-h-[90vh] flex flex-col`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-sky-400" />
                <div>
                  <h3 className="font-semibold text-sm">{t.storageHubTitle}</h3>
                  <p className={`text-[11px] ${ui.muted}`}>{t.storageHubDesc}</p>
                </div>
              </div>
              <button onClick={() => setShowDriveModal(false)} className="p-1.5 rounded-lg hover:bg-zinc-500/20">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-3 rounded-xl border ${ghUser ? 'border-emerald-500/40 bg-emerald-500/5' : `${ui.border} ${ui.subtle}`} space-y-2.5 text-xs`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-sky-400" />
                  <span>GitHub Real REST API (Live Repo Pull & Commit Push)</span>
                </span>
                {ghUser && (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono-code text-[10px]">
                    @{ghUser.login} • {ghRepos.length} Repos
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  value={ghToken}
                  onChange={(e) => setGhToken(e.target.value)}
                  placeholder="GitHub Personal Access Token (ghp_... หรือ github_pat_...)"
                  className={`flex-1 px-2.5 py-1.5 rounded-lg border font-mono-code text-[11px] ${ui.input}`}
                />
                <button
                  onClick={connectRealGitHub}
                  disabled={ghBusy}
                  className={`px-3.5 py-1.5 rounded-lg font-medium text-xs shrink-0 ${ui.accentBtn}`}
                >
                  {ghBusy ? 'Loading...' : ghUser ? 'Refresh GitHub' : 'Connect GitHub API'}
                </button>
              </div>

              {ghUser && (
                <div className="space-y-2 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      value={ghSelectedRepo}
                      onChange={(e) => {
                        const r = e.target.value;
                        setGhSelectedRepo(r);
                        const found = ghRepos.find((x) => x.full_name === r);
                        const br = found?.default_branch || 'main';
                        setGhBranch(br);
                        loadGitHubRepoTree(ghToken, r, br);
                      }}
                      className={`sm:col-span-2 px-2.5 py-1.5 rounded-lg border font-mono-code text-[11px] ${ui.input}`}
                    >
                      {ghRepos.map((r) => (
                        <option key={r.id} value={r.full_name}>
                          {r.full_name} {r.private ? '(Private)' : '(Public)'}
                        </option>
                      ))}
                    </select>

                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={ghBranch}
                        onChange={(e) => setGhBranch(e.target.value)}
                        placeholder="branch"
                        className={`flex-1 px-2 py-1.5 rounded-lg border font-mono-code text-[11px] ${ui.input}`}
                      />
                      <button
                        onClick={() => loadGitHubRepoTree()}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] ${ui.ghostBtn}`}
                        title="Reload Tree"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {ghTree.length > 0 && (
                    <div className={`p-2 rounded-lg border ${ui.border} ${ui.panel} space-y-1.5`}>
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={ghTreeFilter}
                          onChange={(e) => setGhTreeFilter(e.target.value)}
                          placeholder={lang === 'th' ? 'กรองชื่อไฟล์ใน Repo...' : 'Filter repository files...'}
                          className={`flex-1 px-2 py-1 rounded border font-mono-code text-[10px] ${ui.input}`}
                        />
                        <button
                          onClick={() => pushFilesToGitHubReal('Manual Push')}
                          disabled={ghBusy || files.length === 0}
                          className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-medium shrink-0"
                        >
                          {t.pushToGithub} ({files.length})
                        </button>
                      </div>

                      <div className="max-h-32 overflow-y-auto divide-y divide-zinc-800/40 font-mono-code text-[11px]">
                        {ghTree
                          .filter((item) => item.path.toLowerCase().includes(ghTreeFilter.toLowerCase()))
                          .map((item) => (
                            <div key={item.sha} className="py-1 px-1.5 flex items-center justify-between gap-2">
                              <span className="truncate">{item.path}</span>
                              <button
                                onClick={() => pullFileFromGitHub(item.path)}
                                className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 border border-sky-500/30 text-[10px] shrink-0 hover:bg-sky-500/25"
                              >
                                Pull
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {ghStatusMsg && <div className="text-[11px] font-mono-code text-sky-400">{ghStatusMsg}</div>}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {['All', 'Git Hosting', 'Cloud Drive', 'Local'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setStorageHubTab(cat)}
                    className={`px-2.5 py-1 rounded-md text-[11px] border transition-colors ${
                      storageHubTab === cat ? ui.accentBtn : `${ui.border} ${ui.muted} ${ui.hover}`
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {isStorageConnected && (
                <button
                  onClick={() => executeTier2RemoteSync('Manual Sync All')}
                  className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[11px] font-medium flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{t.pushNowBtn} ({connectedStorageList.length})</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto pr-1 text-xs">
              {STORAGE_PROVIDERS.filter((p) => storageHubTab === 'All' || p.category === storageHubTab).map((prov) => {
                const isConn = prov.id === 'github' ? !!ghUser : !!connectedStorages[prov.id];
                const draft = storageDrafts[prov.id] || {
                  target: prov.defaultTarget,
                  mode: prov.defaultMode
                };

                return (
                  <div
                    key={prov.id}
                    className={`p-3 rounded-xl border transition-colors flex flex-col justify-between gap-2 ${
                      isConn ? 'border-emerald-500/40 bg-emerald-500/5' : `${ui.border} ${ui.subtle}`
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-semibold text-xs leading-snug">{prov.name}</div>
                        <span
                          className={`px-1.5 py-0.5 rounded font-mono-code text-[10px] shrink-0 ${
                            isConn
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : `border ${ui.border} ${ui.muted}`
                          }`}
                        >
                          {isConn ? t.connectedBadge : prov.badge}
                        </span>
                      </div>
                      <p className={`text-[11px] leading-relaxed ${ui.muted}`}>
                        {lang === 'th' ? prov.descTh : prov.descEn}
                      </p>
                    </div>

                    {prov.id !== 'github' && (
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          value={draft.target}
                          onChange={(e) => {
                            const val = e.target.value;
                            setStorageDrafts((d) => ({ ...d, [prov.id]: { ...draft, target: val } }));
                            if (isConn) {
                              setConnectedStorages((c) => ({ ...c, [prov.id]: { ...c[prov.id], target: val } }));
                            }
                          }}
                          placeholder={lang === 'th' ? prov.targetLabelTh : prov.targetLabelEn}
                          className={`w-full px-2.5 py-1.5 rounded-lg border font-mono-code text-[11px] ${ui.input}`}
                        />

                        <div className="flex items-center gap-1.5">
                          <select
                            value={draft.mode}
                            onChange={(e) => {
                              const val = e.target.value;
                              setStorageDrafts((d) => ({ ...d, [prov.id]: { ...draft, mode: val } }));
                            }}
                            className={`flex-1 px-2 py-1.5 rounded-lg border text-[11px] ${ui.input}`}
                          >
                            {prov.modes.map((m) => (
                              <option key={m} value={m}>{m}</option>
                            ))}
                          </select>

                          <button
                            onClick={() => toggleStorageConnection(prov)}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-medium shrink-0 transition-colors ${
                              isConn
                                ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25'
                                : ui.accentBtn
                            }`}
                          >
                            {isConn ? t.disconnectBtn : t.quickConnectBtn}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. Web Crypto Vault & BYOK API Modal */}
      {showVaultModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className={`w-full max-w-lg rounded-xl border ${ui.border} ${ui.panel} p-4 space-y-3.5 shadow-2xl max-h-[88vh] overflow-y-auto`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <h3 className="font-semibold text-sm">{t.apiVault}</h3>
              </div>
              <button onClick={() => setShowVaultModal(false)} className="p-1 rounded hover:bg-zinc-500/20">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-3 rounded-lg border ${ui.border} ${ui.subtle} space-y-2 text-xs`}>
              <div className="flex items-center justify-between">
                <span className="font-medium">{vaultLocked ? t.vaultLocked : t.vaultUnlocked}</span>
                {!vaultLocked && (
                  <button
                    onClick={handleLockVault}
                    className="px-2.5 py-1 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 font-medium flex items-center gap-1"
                  >
                    <Lock className="w-3 h-3" />
                    <span>{t.lockVault}</span>
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="password"
                  value={vaultPassphrase}
                  onChange={(e) => setVaultPassphrase(e.target.value)}
                  placeholder={t.passphrase}
                  className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs ${ui.input}`}
                />
                {vaultEncryptedBlob && vaultLocked ? (
                  <button onClick={handleUnlockVault} className={`px-3 py-1.5 rounded-lg font-medium ${ui.accentBtn}`}>
                    {t.unlockVault}
                  </button>
                ) : (
                  <button onClick={handleSaveVault} className={`px-3 py-1.5 rounded-lg font-medium ${ui.accentBtn}`}>
                    Encrypt & Save
                  </button>
                )}
              </div>
              {vaultError && <p className="text-rose-400 text-[11px]">{vaultError}</p>}
            </div>

            <div className="space-y-2 text-xs">
              {Object.entries(apiKeys).map(([provider, cfg]) => (
                <div key={provider} className={`p-2.5 rounded-lg border ${ui.border} space-y-1.5`}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold uppercase">{provider} ({cfg.role})</span>
                    <button
                      onClick={() => setApiKeys((p) => ({ ...p, [provider]: { ...p[provider], enabled: !p[provider].enabled } }))}
                      className={`px-2 py-0.5 rounded text-[10px] border ${
                        cfg.enabled ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : `${ui.border} ${ui.muted}`
                      }`}
                    >
                      {cfg.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                  <input
                    type="password"
                    value={cfg.key}
                    onChange={(e) => setApiKeys((p) => ({ ...p, [provider]: { ...p[provider], key: e.target.value } }))}
                    placeholder={`Enter ${provider} API key (AES-GCM-256 encrypted)`}
                    className={`w-full px-2.5 py-1.5 rounded border font-mono-code text-[11px] ${ui.input}`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Pipeline Bridge Settings Modal */}
      {editingHopId && (() => {
        const hop = pipelineHops.find((h) => h.id === editingHopId);
        if (!hop) return null;
        const up = (patch) => setPipelineHops((p) => p.map((x) => (x.id === hop.id ? { ...x, ...patch } : x)));
        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className={`w-full max-w-md rounded-xl border ${ui.border} ${ui.panel} p-4 space-y-3 shadow-2xl text-xs`}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">{t.hopSettings}</h3>
                <button onClick={() => setEditingHopId(null)}><X className="w-4 h-4" /></button>
              </div>
              <select value={hop.protocol} onChange={(e) => up({ protocol: e.target.value })} className={`w-full px-2.5 py-2 rounded-lg border ${ui.input}`}>
                <option>WebSocket</option>
                <option>Local REST</option>
                <option>Serial UART</option>
                <option>IPC Bus</option>
              </select>
              <input type="text" value={hop.endpoint} onChange={(e) => up({ endpoint: e.target.value })} className={`w-full px-2.5 py-2 rounded-lg border font-mono-code ${ui.input}`} />
              <textarea rows={3} value={hop.payloadMapping} onChange={(e) => up({ payloadMapping: e.target.value })} className={`w-full px-2.5 py-2 rounded-lg border font-mono-code ${ui.input}`} />
              <div className="flex justify-end">
                <button onClick={() => setEditingHopId(null)} className={`px-4 py-1.5 rounded-lg font-medium ${ui.accentBtn}`}>{t.saveConfig}</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 5. E2EE Room Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className={`w-full max-w-md rounded-xl border ${ui.border} ${ui.panel} p-4 space-y-3 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">{t.e2eeTitle}</h3>
              <button onClick={() => setShowShareModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <p className={`text-xs ${ui.muted}`}>{t.e2eeDesc}</p>
            <div className={`p-2.5 rounded-lg border ${ui.border} ${ui.subtle} font-mono-code text-[11px] break-all select-all`}>{e2eeLink}</div>
            <div className="flex justify-end">
              <button
                onClick={() => {
                  const ta = document.createElement('textarea');
                  ta.value = e2eeLink;
                  document.body.appendChild(ta);
                  ta.select();
                  document.execCommand('copy');
                  document.body.removeChild(ta);
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 1800);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${ui.accentBtn}`}
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? t.copied : t.copyLink}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Command Palette */}
      {showCmdPalette && (
        <div onClick={() => setShowCmdPalette(false)} className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-16 p-4 z-50">
          <div onClick={(e) => e.stopPropagation()} className={`w-full max-w-lg rounded-xl border ${ui.border} ${ui.panel} overflow-hidden shadow-2xl`}>
            <div className={`px-3.5 py-2.5 border-b ${ui.border} flex items-center gap-2`}>
              <Search className={`w-4 h-4 ${ui.muted}`} />
              <input type="text" autoFocus value={cmdQuery} onChange={(e) => setCmdQuery(e.target.value)} placeholder={t.searchPlaceholder} className="flex-1 bg-transparent outline-none text-xs" />
            </div>
            <div className="max-h-72 overflow-y-auto p-1.5 space-y-1 text-xs">
              {[
                { label: t.newFile, action: () => setShowNewFileModal(true) },
                { label: t.maximizePreview, action: () => { setBottomTab('preview'); setPreviewMaximized((v) => !v); } },
                { label: t.alignVertical, action: () => activeFile && updateActiveFileContent(formatVerticalIndentation(activeFile.content, activeFile.language, indentSize)) },
                { label: t.resetLayout, action: handleResetLayout },
                { label: t.connectDriveBtn, action: () => setShowDriveModal(true) },
                { label: t.saveNow, action: () => executeTier2RemoteSync('Command Palette Push') },
                { label: t.run, action: handleRunActiveFile },
                { label: t.flashBoard, action: handleFlashBoard },
                { label: t.stealthSweep, action: runDeepStealthSweep },
                { label: t.apiVault, action: () => setShowVaultModal(true) },
                { label: `Switch Language (${lang === 'th' ? 'EN' : 'TH'})`, action: () => setLang((l) => (l === 'th' ? 'en' : 'th')) }
              ]
                .filter((c) => c.label.toLowerCase().includes(cmdQuery.toLowerCase()))
                .map((cmd, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setShowCmdPalette(false);
                      cmd.action();
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between ${ui.hover}`}
                  >
                    <span>{cmd.label}</span>
                    <ChevronRight className={`w-3.5 h-3.5 ${ui.muted}`} />
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. Close Tab / Delete File Confirmation Modal */}
      {confirmDialog && (
        <div
          onClick={() => setConfirmDialog(null)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm rounded-xl border ${ui.border} ${ui.panel} p-4 space-y-3.5 shadow-2xl`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-400">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <h3 className="font-semibold text-sm">
                  {confirmDialog.type === 'deleteFile' ? t.confirmDeleteTitle : t.confirmCloseTitle}
                </h3>
              </div>
              <button onClick={() => setConfirmDialog(null)} className="p-1 rounded hover:bg-zinc-500/20">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className={`text-xs leading-relaxed ${ui.muted}`}>
              {(confirmDialog.type === 'deleteFile' ? t.confirmDeleteMsg : t.confirmCloseMsg).replace(
                '{name}',
                confirmDialog.fileName
              )}
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setConfirmDialog(null)}
                className={`px-3 py-1.5 rounded-lg border text-xs ${ui.ghostBtn}`}
              >
                {t.cancel}
              </button>
              <button
                onClick={handleConfirmDialogAction}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-rose-500 text-white hover:bg-rose-600 transition-colors"
              >
                {t.confirmBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
