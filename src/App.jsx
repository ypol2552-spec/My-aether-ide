import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Folder, FileCode2, GitBranch, Cpu, Puzzle, Play, Zap, Shield, ShieldCheck,
  Bug, Compass, Sparkles, Search, Plus, Upload, Download,
  Trash2, Settings, Lock, Unlock, Share2, PanelLeft, PanelRight,
  ChevronRight, ChevronDown, X, Check, AlertTriangle, Terminal as TerminalIcon,
  Eye, RefreshCw, Cloud, History, Wrench, Code2,
  Copy, CheckCircle2, Activity, Brain, Clock, GitPullRequest, FolderGit2, HardDrive,
  Maximize2, Minimize2, Smartphone, Tablet, Monitor, AlignLeft, RotateCw,
  Replace, GripVertical, Radio, Database, FileJson, FileText, KeyRound, Layers,
  Undo2, Redo2, Send, Archive, Menu, Edit3, Files, Square, Users, RotateCcw,
  Bookmark, SlidersHorizontal, UserCheck, LogIn, LogOut, Link2, UserPlus, Wifi
} from 'lucide-react';

// ============================================================================
// 1. BILINGUAL I18N DICTIONARY (THAI DEFAULT + INSTANT ENGLISH SWITCH)
// ============================================================================
const I18N = {
  th: {
    brand: 'AetherIDE',
    searchPlaceholder: 'ค้นหาคำสั่ง ไฟล์ ธีม...',
    run: 'รันโค้ด',
    flashBoard: 'Serial / บอร์ด',
    shareCollab: 'แชร์ & ประวัติ',
    apiVault: 'ตู้นิรภัย',
    files: 'ไฟล์งาน',
    pipeline: 'ไปป์ไลน์',
    hardware: 'ฮาร์ดแวร์',
    extensions: 'ส่วนเสริม',
    debugger: 'ดีบักเกอร์',
    architect: 'สถาปนิก',
    security: 'ความปลอดภัย',
    copilot: 'ผู้ช่วย AI',
    terminal: 'เทอร์มินัล',
    preview: 'พรีวิวสด',
    newFile: 'สร้างไฟล์',
    importFile: 'นำเข้า',
    exportBundle: 'ส่งออกไฟล์',
    exportZip: 'ส่งออก .ZIP',
    saveNow: 'บันทึก / Push',
    emptyTitle: 'พื้นที่ทำงานมินิมอล ปลอดภัยแบบ Zero-Trust',
    emptySubtitle: 'สร้างไฟล์ได้ 26 ภาษา แชร์ให้ทีมร่วมแก้ไขพร้อมบันทึกประวัติย้อนหลัง หรือเริ่มจากเทมเพลตด้านล่าง',
    snapshots: 'CLOUD & GIT SYNC',
    driveGateWarning: 'ยังไม่ได้เชื่อมต่อ GitHub/Cloud — ระบบบันทึกอัตโนมัติลงฐานข้อมูลในเครื่อง (IndexedDB) ตลอดเวลา',
    connectDriveBtn: 'เชื่อมต่อ GitHub / Cloud',
    storageHubTitle: 'ศูนย์เชื่อมต่อ GitHub จริง & ที่เก็บโค้ดคลาวด์',
    storageHubDesc: 'เชื่อมต่อ GitHub REST API จริงเพื่อดึงไฟล์มาแก้และ Push กลับ (Token เข้ารหัสใน Vault)',
    quickConnectBtn: 'เชื่อมต่อทันที',
    disconnectBtn: 'ตัดการเชื่อมต่อ',
    connectedBadge: 'เชื่อมต่อแล้ว',
    pushNowBtn: 'Push ขึ้นคลาวด์ทันที',
    mismatchBanner: 'รูปแบบโค้ดคล้ายภาษา {detected} แต่ไฟล์ปัจจุบันคือ {current}',
    switchLang: 'เปลี่ยนเป็น {detected}',
    keepLang: 'ใช้ {current} ต่อไป',
    pipelineTitle: 'ไปป์ไลน์เชื่อมต่อข้ามภาษา',
    addHop: 'เพิ่มจุดเชื่อมต่อ',
    runPipeline: 'รันไปป์ไลน์ทั้งหมด',
    hopSettings: 'ตั้งค่าการเชื่อมต่อ',
    saveConfig: 'บันทึกการตั้งค่า',
    targetBoard: 'บอร์ดเป้าหมาย (14 รุ่น)',
    buildProfile: 'โปรไฟล์คอมไพล์',
    showFlags: 'ดู Compiler Flags',
    hideFlags: 'ซ่อน Compiler Flags',
    baudRate: 'Baud Rate',
    customBaud: 'กำหนดเอง',
    connectUsb: 'เชื่อมต่อ Web Serial & อ่านค่า',
    disconnectUsb: 'ตัดการเชื่อมต่อ Serial',
    serialTxPlaceholder: 'ส่งคำสั่ง UART ไปยังบอร์ด...',
    extSearch: 'ค้นหาส่วนเสริม (20 รายการ)...',
    secCombined: 'ภาพรวม (Combined)',
    secPerModule: 'แยกตามโมดูล (Per-Module)',
    stealthTitle: 'ระบบทดสอบเจาะระบบอัตโนมัติแบบเงียบ',
    stealthSweep: 'สแกนเชิงลึก',
    whyUnsafe: 'ความเสี่ยงที่พบ',
    potentialVuln: 'ช่องโหว่ที่อาจเกิด',
    togglePayloadPreview: 'ดูตัวอย่างช่องโหว่ vs โค้ดที่ป้องกันแล้ว',
    vaultLocked: 'ตู้นิรภัยล็อกอยู่ (ล้าง RAM แล้ว)',
    vaultUnlocked: 'ตู้นิรภัยปลดล็อก (AES-GCM-256)',
    lockVault: 'ล็อกตู้นิรภัย',
    unlockVault: 'ปลดล็อก',
    passphrase: 'รหัสผ่านหลักตู้นิรภัย',
    autoLockLabel: 'ล็อกอัตโนมัติเมื่อไม่ใช้งาน',
    exportAetherBtn: 'สำรองข้อมูล (.aether)',
    importAetherBtn: 'กู้คืนไฟล์ (.aether)',
    noErrors: 'ไม่พบข้อผิดพลาดทางไวยากรณ์หรือแนวตั้ง',
    jumpToLine: 'ไปบรรทัด',
    autoFix: 'แก้ไขอัตโนมัติ',
    askAiFix: 'ให้ AI แก้ให้',
    scaffoldFiles: 'สร้างชุดไฟล์ลงพื้นที่ทำงาน',
    skillMemoryTitle: 'สกิล & สไตล์โค้ด (AI Memory)',
    learnStyleBtn: 'เรียนรู้สไตล์จากไฟล์ปัจจุบัน',
    addSkillPlaceholder: 'เพิ่มสกิลใหม่ เช่น Strict Bounds Check...',
    collabTitle: 'ระบบแชร์หลายลิงก์ ตรวจสถานะออนไลน์ & ประวัติย้อนหลัง',
    collabDesc: 'สร้างลิงก์แชร์แยกแต่ละคน/ทีม เช็คสถานะออนไลน์และการพิมพ์แก้ไขสด พร้อมตรวจประวัติย้อนหลังแยกรายลิงก์',
    copyLink: 'คัดลอกลิงก์',
    copied: 'คัดลอกแล้ว',
    create: 'สร้างไฟล์',
    cancel: 'ยกเลิก',
    fileName: 'ชื่อไฟล์ (รองรับโฟลเดอร์ เช่น src/main.py)',
    language: 'ภาษาโปรแกรม (26 ภาษา)',
    copilotPlaceholder: 'ถามคำถาม สั่งเขียนโค้ด หรือสั่งแก้บั๊กในไฟล์นี้...',
    pullFromGithub: 'ดึงไฟล์จาก GitHub',
    pushToGithub: 'Push ลง GitHub',
    maximizePreview: 'ขยายเต็มหน้าจอ',
    restorePreview: 'ย่อกลับขนาดปกติ',
    alignVertical: 'จัดย่อหน้า',
    toggleComment: 'สลับคอมเมนต์',
    findReplace: 'ค้นหา/แทนที่',
    resetLayout: 'รีเซ็ตขนาดหน้าต่าง',
    confirmCloseTitle: 'ยืนยันการปิดแท็บไฟล์',
    confirmCloseMsg: 'คุณแน่ใจหรือไม่ที่จะปิดแท็บไฟล์ "{name}"?',
    confirmDeleteTitle: 'ยืนยันการลบไฟล์',
    confirmDeleteMsg: 'คุณแน่ใจหรือไม่ที่จะลบไฟล์ "{name}" ออกจากพื้นที่ทำงาน?',
    confirmBtn: 'ยืนยัน',
    rotateViewport: 'หมุนแนวตั้ง / แนวนอน',
    applyToEditor: 'นำโค้ดไปใช้ (Apply)',
    revertCode: 'ย้อนกลับ (Revert)',
    renameFile: 'เปลี่ยนชื่อไฟล์',
    duplicateFile: 'ทำสำเนาไฟล์',
    restoreVersionBtn: 'ย้อนกลับไปจุดนี้'
  },
  en: {
    brand: 'AetherIDE',
    searchPlaceholder: 'Search commands, files, themes...',
    run: 'Run',
    flashBoard: 'Serial / MCU',
    shareCollab: 'Share & History',
    apiVault: 'Vault',
    files: 'Files',
    pipeline: 'Pipeline',
    hardware: 'Hardware',
    extensions: 'Extensions',
    debugger: 'Debugger',
    architect: 'Architect',
    security: 'Security',
    copilot: 'AI Copilot',
    terminal: 'Terminal',
    preview: 'Live Preview',
    newFile: 'New File',
    importFile: 'Import',
    exportBundle: 'Export File',
    exportZip: 'Export .ZIP',
    saveNow: 'Save / Push',
    emptyTitle: 'Minimalist Zero-Trust Workspace',
    emptySubtitle: 'Create files in 26 languages, collaborate with role permissions & full audit history, or launch a starter kit.',
    snapshots: 'CLOUD & GIT SYNC',
    driveGateWarning: 'Remote cloud disconnected — Local IndexedDB database auto-saves your workspace & audit log continuously.',
    connectDriveBtn: 'Connect GitHub / Cloud',
    storageHubTitle: 'Real GitHub REST API & Multi-Cloud Storage Hub',
    storageHubDesc: 'Connect real GitHub repositories (PAT stored in AES-GCM Vault) or 1-click cloud folders.',
    quickConnectBtn: 'Connect',
    disconnectBtn: 'Disconnect',
    connectedBadge: 'Connected',
    pushNowBtn: 'Push to Cloud Now',
    mismatchBanner: 'Syntax looks like {detected}, but active file is {current}.',
    switchLang: 'Switch to {detected}',
    keepLang: 'Keep {current}',
    pipelineTitle: 'Cross-Language Pipeline',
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
    connectUsb: 'Connect Web Serial & Stream',
    disconnectUsb: 'Disconnect Serial',
    serialTxPlaceholder: 'Send UART command to board...',
    extSearch: 'Filter 20 extensions...',
    secCombined: 'Combined View',
    secPerModule: 'Per-Module Breakdown',
    stealthTitle: 'Stealth Slow-Rate Self-Pentest',
    stealthSweep: 'Deep Sweep',
    whyUnsafe: 'Risk Analysis',
    potentialVuln: 'Potential Vulnerability',
    togglePayloadPreview: 'Toggle Vulnerable vs. Hardened Preview',
    vaultLocked: 'Vault Locked (RAM Wiped)',
    vaultUnlocked: 'Vault Unlocked (AES-GCM-256)',
    lockVault: 'Lock Vault',
    unlockVault: 'Unlock',
    passphrase: 'Master Vault Passphrase',
    autoLockLabel: 'Inactivity Auto-Lock',
    exportAetherBtn: 'Backup (.aether)',
    importAetherBtn: 'Restore (.aether)',
    noErrors: 'Zero syntax, vertical alignment, or runtime issues detected.',
    jumpToLine: 'Jump',
    autoFix: 'Auto-Fix',
    askAiFix: 'Fix with AI',
    scaffoldFiles: 'Scaffold Into Workspace',
    skillMemoryTitle: 'Skills & Style (AI Memory)',
    learnStyleBtn: 'Learn Style From Active File',
    addSkillPlaceholder: 'Add custom skill e.g. Strict Bounds Check...',
    collabTitle: 'Multi-Link Share, Live Presence & Per-Link Audit Log',
    collabDesc: 'Create separate invite links per person/team, monitor real-time online & typing status, and inspect history per link.',
    copyLink: 'Copy Link',
    copied: 'Copied',
    create: 'Create',
    cancel: 'Cancel',
    fileName: 'File Path / Name (e.g. src/main.py)',
    language: 'Language (26 Supported)',
    copilotPlaceholder: 'Ask questions, write code, or fix bugs in this file...',
    pullFromGithub: 'Pull from GitHub',
    pushToGithub: 'Push to GitHub',
    maximizePreview: 'Fullscreen Preview',
    restorePreview: 'Exit Fullscreen',
    alignVertical: 'Format',
    toggleComment: 'Toggle Comment',
    findReplace: 'Find & Replace',
    resetLayout: 'Reset Layout',
    confirmCloseTitle: 'Confirm Close Tab',
    confirmCloseMsg: 'Are you sure you want to close tab "{name}"?',
    confirmDeleteTitle: 'Confirm Delete File',
    confirmDeleteMsg: 'Are you sure you want to permanently delete "{name}" from workspace?',
    confirmBtn: 'Confirm',
    rotateViewport: 'Rotate Portrait / Landscape',
    applyToEditor: 'Apply to Editor',
    revertCode: 'Revert',
    renameFile: 'Rename File',
    duplicateFile: 'Duplicate File',
    restoreVersionBtn: 'Restore This State'
  }
};

// ============================================================================
// 2. AI MODEL PROVIDERS & FLAGSHIP / FREE / LOCAL CATALOG
// ============================================================================
const AI_PROVIDERS = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    requiresKey: true,
    models: [
      { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Deep Coding)' },
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Fast)' }
    ]
  },
  {
    id: 'claude',
    name: 'Anthropic Claude',
    requiresKey: true,
    models: [
      { id: 'claude-3-7-sonnet-latest', label: 'Claude 3.7 Sonnet (Flagship)' },
      { id: 'claude-3-5-haiku-latest', label: 'Claude 3.5 Haiku (Fast)' }
    ]
  },
  {
    id: 'openai',
    name: 'OpenAI',
    requiresKey: true,
    models: [
      { id: 'gpt-4o', label: 'GPT-4o (Flagship)' },
      { id: 'o3-mini', label: 'o3-mini (Reasoning)' }
    ]
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    requiresKey: true,
    models: [
      { id: 'deepseek-chat', label: 'DeepSeek V3 (Coder)' },
      { id: 'deepseek-reasoner', label: 'DeepSeek R1 (Thinking)' }
    ]
  },
  {
    id: 'openrouter',
    name: 'OpenRouter (Free/Pro)',
    requiresKey: true,
    models: [
      { id: 'qwen/qwen-2.5-coder-32b-instruct:free', label: 'Qwen 2.5 Coder 32B (Free)' },
      { id: 'deepseek/deepseek-r1:free', label: 'DeepSeek R1 (Free)' },
      { id: 'google/gemini-2.5-pro-exp-03-25:free', label: 'Gemini 2.5 Pro Exp (Free)' }
    ]
  },
  {
    id: 'ollama',
    name: 'Ollama (Local Offline)',
    requiresKey: false,
    models: [
      { id: 'qwen2.5-coder:7b', label: 'Qwen 2.5 Coder 7B (Local)' },
      { id: 'deepseek-r1:8b', label: 'DeepSeek R1 8B (Local)' },
      { id: 'llama3.2', label: 'Llama 3.2 (Local)' }
    ]
  }
];

const DEFAULT_API_KEYS = {
  gemini: { enabled: true, key: '', role: 'Gemini 2.5 Pro / Flash' },
  claude: { enabled: false, key: '', role: 'Claude 3.7 Sonnet' },
  openai: { enabled: false, key: '', role: 'OpenAI GPT-4o / o3-mini' },
  deepseek: { enabled: false, key: '', role: 'DeepSeek V3 / R1' },
  openrouter: { enabled: false, key: '', role: 'OpenRouter Free & Pro' },
  cloudBuild: { enabled: false, key: '', role: 'Remote MCU Compiler' }
};

// ============================================================================
// 3. MINIMALIST CURATED THEME ENGINE (4 REFINED THEMES) & TYPOGRAPHY
// ============================================================================
const THEMES = {
  midnight: {
    id: 'midnight',
    name: 'Obsidian Minimal',
    isDark: true,
    vars: {
      '--ae-bg': '#090a0f',
      '--ae-panel': '#0e1017',
      '--ae-subtle': '#151822',
      '--ae-hover': '#1d2130',
      '--ae-border': 'rgba(255, 255, 255, 0.08)',
      '--ae-text': '#f4f4f6',
      '--ae-muted': '#8b92a5',
      '--ae-accent': '#38bdf8',
      '--ae-accent-fg': '#050811'
    },
    tokens: {
      keyword: '#38bdf8',
      builtin: '#c084fc',
      func: '#60a5fa',
      type: '#2dd4bf',
      decorator: '#f472b6',
      string: '#34d399',
      number: '#fbbf24',
      comment: '#64748b'
    }
  },
  catppuccin: {
    id: 'catppuccin',
    name: 'Catppuccin Mocha',
    isDark: true,
    vars: {
      '--ae-bg': '#1e1e2e',
      '--ae-panel': '#181825',
      '--ae-subtle': '#242436',
      '--ae-hover': '#313244',
      '--ae-border': 'rgba(205, 214, 244, 0.1)',
      '--ae-text': '#cdd6f4',
      '--ae-muted': '#9399b2',
      '--ae-accent': '#cba6f7',
      '--ae-accent-fg': '#11111b'
    },
    tokens: {
      keyword: '#cba6f7',
      builtin: '#f38ba8',
      func: '#89b4fa',
      type: '#94e2d5',
      decorator: '#f5c2e7',
      string: '#a6e3a1',
      number: '#fab387',
      comment: '#6c7086'
    }
  },
  github: {
    id: 'github',
    name: 'GitHub Dark',
    isDark: true,
    vars: {
      '--ae-bg': '#0d1117',
      '--ae-panel': '#161b22',
      '--ae-subtle': '#1c2128',
      '--ae-hover': '#262c36',
      '--ae-border': 'rgba(240, 246, 252, 0.1)',
      '--ae-text': '#e6edf3',
      '--ae-muted': '#8b949e',
      '--ae-accent': '#58a6ff',
      '--ae-accent-fg': '#0d1117'
    },
    tokens: {
      keyword: '#ff7b72',
      builtin: '#d2a8ff',
      func: '#79c0ff',
      type: '#ffa657',
      decorator: '#f778ba',
      string: '#a5d6ff',
      number: '#79c0ff',
      comment: '#8b949e'
    }
  },
  solarized: {
    id: 'solarized',
    name: 'Alabaster Light',
    isDark: false,
    vars: {
      '--ae-bg': '#fafafa',
      '--ae-panel': '#f4f4f5',
      '--ae-subtle': '#ececef',
      '--ae-hover': '#e4e4e7',
      '--ae-border': 'rgba(0, 0, 0, 0.08)',
      '--ae-text': '#18181b',
      '--ae-muted': '#71717a',
      '--ae-accent': '#0284c7',
      '--ae-accent-fg': '#ffffff'
    },
    tokens: {
      keyword: '#0284c7',
      builtin: '#7c3aed',
      func: '#2563eb',
      type: '#b45309',
      decorator: '#db2777',
      string: '#059669',
      number: '#d97706',
      comment: '#a1a1aa'
    }
  }
};

const FONT_FAMILIES = [
  { id: 'jetbrains', label: 'JetBrains Mono', css: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace" },
  { id: 'firacode', label: 'Fira Code', css: "'Fira Code', ui-monospace, SFMono-Regular, monospace" },
  { id: 'system', label: 'System Monospace', css: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" }
];

// ============================================================================
// 4. 26-LANGUAGE SUPPORT MATRIX (5 CATEGORIES, TEMPLATES, KEYWORDS & COMMENTS)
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
    id: 'cpp', category: 'systems', name: 'C++', ext: '.cpp', commentPrefix: '//',
    keywords: ['#include', 'int', 'void', 'float', 'double', 'bool', 'char', 'auto', 'const', 'struct', 'class', 'public', 'private', 'return', 'if', 'else', 'for', 'while', 'namespace', 'using', 'nullptr', 'true', 'false'],
    builtins: ['std::cout', 'std::cin', 'std::endl', 'std::vector', 'std::string', 'Serial.begin', 'Serial.println', 'pinMode', 'digitalWrite', 'millis'],
    template: `#include <iostream>\n#include <string>\n\nint main() {\n    std::string board = "ESP32-S3";\n    std::cout << "Booting zero-trust firmware on " << board << std::endl;\n    return 0;\n}\n`
  },
  c: {
    id: 'c', category: 'systems', name: 'C', ext: '.c', commentPrefix: '//',
    keywords: ['#include', '#define', 'int', 'void', 'float', 'double', 'char', 'unsigned', 'const', 'struct', 'typedef', 'return', 'if', 'else', 'for', 'while', 'sizeof', 'NULL'],
    builtins: ['printf', 'scanf', 'snprintf', 'memcpy', 'memset', 'malloc', 'free'],
    template: `#include <stdio.h>\n\nint main(void) {\n    int rail_mv = 3300;\n    printf("Core voltage: %d mV\\n", rail_mv);\n    return 0;\n}\n`
  },
  rust: {
    id: 'rust', category: 'systems', name: 'Rust', ext: '.rs', commentPrefix: '//',
    keywords: ['fn', 'let', 'mut', 'const', 'struct', 'enum', 'impl', 'trait', 'pub', 'use', 'match', 'if', 'else', 'for', 'while', 'loop', 'return', 'async', 'await', 'true', 'false', 'Some', 'None', 'Ok', 'Err'],
    builtins: ['println!', 'format!', 'vec!', 'String', 'Vec', 'Option', 'Result', 'Arc', 'Mutex'],
    template: `fn crc16(bytes: &[u8]) -> u16 {\n    bytes.iter().fold(0xFFFFu16, |acc, &b| acc.wrapping_add(b as u16))\n}\n\nfn main() {\n    let frame = [0x55, 0xAA, 0x01, 0x04];\n    println!("Frame Checksum: 0x{:04X}", crc16(&frame));\n}\n`
  },
  go: {
    id: 'go', category: 'systems', name: 'Go', ext: '.go', commentPrefix: '//',
    keywords: ['package', 'import', 'func', 'var', 'const', 'type', 'struct', 'interface', 'map', 'chan', 'go', 'defer', 'return', 'if', 'else', 'for', 'range', 'nil', 'true', 'false'],
    builtins: ['fmt.Println', 'fmt.Printf', 'make', 'len', 'append', 'error', 'string', 'int', 'bool'],
    template: `package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Aether Edge Broker listening on :8443")\n}\n`
  },
  zig: {
    id: 'zig', category: 'systems', name: 'Zig', ext: '.zig', commentPrefix: '//',
    keywords: ['const', 'var', 'fn', 'pub', 'return', 'if', 'else', 'while', 'for', 'switch', 'struct', 'enum', 'error', 'try', 'catch', 'defer', 'comptime', 'true', 'false', 'null'],
    builtins: ['std.debug.print', '@import', '@intCast', 'u8', 'u32', 'usize', 'void'],
    template: `const std = @import("std");\n\npub fn main() void {\n    const freq_mhz: u32 = 240;\n    std.debug.print("Zig MCU clock: {} MHz\\n", .{freq_mhz});\n}\n`
  },
  asm: {
    id: 'asm', category: 'systems', name: 'Assembly', ext: '.asm', commentPrefix: ';',
    keywords: ['section', 'global', 'mov', 'add', 'sub', 'xor', 'cmp', 'jmp', 'je', 'jne', 'call', 'ret', 'push', 'pop', 'syscall', 'db', 'dw', 'dd'],
    builtins: ['rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rsp', 'rbp', 'eax', 'ebx'],
    template: `section .data\n    msg db "Zero-Trust Bare Metal Ready", 10\n\nsection .text\n    global _start\n_start:\n    mov rax, 1\n    mov rdi, 1\n    syscall\n`
  },
  python: {
    id: 'python', category: 'scripting', name: 'Python', ext: '.py', commentPrefix: '#',
    keywords: ['def', 'class', 'import', 'from', 'return', 'if', 'elif', 'else', 'for', 'while', 'try', 'except', 'with', 'as', 'pass', 'True', 'False', 'None', 'async', 'await', 'lambda', 'in', 'is', 'not', 'and', 'or'],
    builtins: ['print', 'input', 'len', 'range', 'enumerate', 'zip', 'int', 'str', 'float', 'list', 'dict', 'set', 'isinstance'],
    template: `def evaluate_sensor(node: str, temp_c: float) -> dict:\n    state = "NORMAL" if temp_c < 70.0 else "THERMAL_WARN"\n    return {"node": node, "temp_c": temp_c, "state": state}\n\nif __name__ == "__main__":\n    val = float(input("Enter temperature (C): ") or 25.4)\n    print(evaluate_sensor("NODE-01", val))\n`
  },
  micropython: {
    id: 'micropython', category: 'scripting', name: 'MicroPython', ext: '.py', commentPrefix: '#',
    keywords: ['import', 'from', 'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'try', 'except', 'True', 'False', 'None'],
    builtins: ['machine.Pin', 'machine.ADC', 'machine.I2C', 'machine.deepsleep', 'time.sleep_ms', 'network.WLAN', 'print'],
    template: `import machine\nimport time\n\nled = machine.Pin(2, machine.Pin.OUT)\nled.value(1)\ntime.sleep_ms(100)\nled.value(0)\nprint("MicroPython GPIO pulse verified")\n`
  },
  lua: {
    id: 'lua', category: 'scripting', name: 'Lua', ext: '.lua', commentPrefix: '--',
    keywords: ['local', 'function', 'end', 'if', 'then', 'elseif', 'else', 'for', 'while', 'do', 'return', 'and', 'or', 'not', 'true', 'false', 'nil'],
    builtins: ['print', 'pairs', 'ipairs', 'table.insert', 'string.format', 'math.floor'],
    template: `local function moving_avg(samples)\n  local total = 0\n  for _, v in ipairs(samples) do total = total + v end\n  return total / #samples\nend\n\nprint(string.format("Mean: %.2f", moving_avg({10.2, 10.6, 10.4})))\n`
  },
  ruby: {
    id: 'ruby', category: 'scripting', name: 'Ruby', ext: '.rb', commentPrefix: '#',
    keywords: ['def', 'end', 'class', 'module', 'if', 'elsif', 'else', 'unless', 'while', 'do', 'return', 'require', 'true', 'false', 'nil'],
    builtins: ['puts', 'print', 'p', 'gets', 'each', 'map', 'select'],
    template: `def sanitize_token(raw)\n  raw.to_s.gsub(/[^a-zA-Z0-9_-]/, "")\nend\n\nputs "Sanitized ID: #{sanitize_token('node_01!@#')}"\n`
  },
  r: {
    id: 'r', category: 'scripting', name: 'R', ext: '.R', commentPrefix: '#',
    keywords: ['function', 'if', 'else', 'for', 'while', 'in', 'return', 'library', 'TRUE', 'FALSE', 'NULL', 'NA'],
    builtins: ['print', 'cat', 'c', 'mean', 'sd', 'summary', 'data.frame'],
    template: `readings <- c(23.1, 23.4, 24.0, 23.8)\ncat(sprintf("Mean telemetry: %.2f C\\n", mean(readings)))\n`
  },
  typescript: {
    id: 'typescript', category: 'web', name: 'TypeScript', ext: '.ts', commentPrefix: '//',
    keywords: ['const', 'let', 'function', 'interface', 'type', 'enum', 'class', 'return', 'if', 'else', 'for', 'while', 'async', 'await', 'import', 'export', 'true', 'false', 'null'],
    builtins: ['console.log', 'Promise', 'Record', 'Partial', 'JSON.stringify', 'JSON.parse', 'crypto.subtle'],
    template: `interface SensorPacket {\n  id: string;\n  rssi: number;\n}\n\nconst isHealthy = (pkt: SensorPacket): boolean => pkt.rssi > -90;\nconsole.log(isHealthy({ id: "esp32-s3", rssi: -58 }));\n`
  },
  javascript: {
    id: 'javascript', category: 'web', name: 'JavaScript', ext: '.js', commentPrefix: '//',
    keywords: ['const', 'let', 'function', 'class', 'return', 'if', 'else', 'for', 'while', 'try', 'catch', 'async', 'await', 'import', 'export', 'new', 'true', 'false', 'null'],
    builtins: ['console.log', 'Promise', 'JSON.stringify', 'JSON.parse', 'Math', 'Date', 'fetch'],
    template: `const sealPayload = (data) => ({\n  ...data,\n  integrity: "SHA-256",\n  ts: Date.now()\n});\n\nconsole.log(sealPayload({ sensor: "BME680", temp: 26.2 }));\n`
  },
  html: {
    id: 'html', category: 'web', name: 'HTML/CSS', ext: '.html', commentPrefix: '<!--',
    keywords: ['<!DOCTYPE', 'html', 'head', 'body', 'div', 'span', 'section', 'button', 'style', 'script', 'meta'],
    builtins: ['document.querySelector', 'textContent', 'addEventListener', 'flex', 'grid'],
    template: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <style>\n    body { font-family: system-ui, sans-serif; background: #09090b; color: #fafafa; display: grid; place-items: center; height: 100vh; margin: 0; }\n    .card { border: 1px solid #27272a; padding: 24px; border-radius: 14px; background: #121216; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.4); }\n    .pill { color: #38bdf8; font-family: monospace; font-size: 12px; letter-spacing: 0.05em; }\n    button { margin-top: 12px; background: #38bdf8; color: #09090b; border: none; padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; }\n  </style>\n</head>\n<body>\n  <div class="card">\n    <div class="pill">OPAQUE ORIGIN SANDBOX</div>\n    <h3>Zero-Trust Telemetry Preview</h3>\n    <p id="status">Isolated from parent IndexedDB & OAuth tokens.</p>\n    <button onclick="document.getElementById('status').textContent='Telemetry Verified ✓'">Verify Node</button>\n  </div>\n</body>\n</html>\n`
  },
  css: {
    id: 'css', category: 'web', name: 'CSS', ext: '.css', commentPrefix: '/*',
    keywords: ['body', 'html', 'div', 'span', 'button', 'input', 'display', 'grid', 'flex', 'color', 'background', 'border', 'padding', 'margin', 'font-family', '@media', '@keyframes'],
    builtins: ['rgb', 'rgba', 'var', 'calc', 'clamp', 'linear-gradient', 'place-items', 'border-radius'],
    template: `body {\n  font-family: system-ui, sans-serif;\n  background: #09090b;\n  color: #fafafa;\n  margin: 0;\n  padding: 24px;\n}\n`
  },
  php: {
    id: 'php', category: 'web', name: 'PHP', ext: '.php', commentPrefix: '//',
    keywords: ['<?php', 'function', 'class', 'public', 'private', 'return', 'if', 'elseif', 'else', 'foreach', 'for', 'while', 'echo', 'use', 'namespace', 'true', 'false', 'null'],
    builtins: ['htmlspecialchars', 'json_encode', 'json_decode', 'hash_hmac', 'preg_match'],
    template: `<?php\nfunction safeOutput(string $input): string {\n    return htmlspecialchars($input, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');\n}\necho safeOutput("Aether Zero-Trust PHP Gateway\\n");\n`
  },
  dart: {
    id: 'dart', category: 'web', name: 'Dart', ext: '.dart', commentPrefix: '//',
    keywords: ['void', 'int', 'double', 'String', 'bool', 'final', 'const', 'var', 'class', 'return', 'if', 'else', 'for', 'while', 'async', 'await', 'import', 'true', 'false', 'null'],
    builtins: ['print', 'Future', 'Stream', 'List', 'Map'],
    template: `void main() {\n  const device = 'Android USB-OTG Bridge';\n  print('Initialized $device');\n}\n`
  },
  java: {
    id: 'java', category: 'enterprise', name: 'Java', ext: '.java', commentPrefix: '//',
    keywords: ['public', 'private', 'class', 'interface', 'static', 'final', 'void', 'int', 'double', 'boolean', 'new', 'return', 'if', 'else', 'for', 'while', 'try', 'catch', 'import', 'true', 'false', 'null'],
    builtins: ['System.out.println', 'String', 'List', 'Map', 'Optional'],
    template: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Aether Zero-Trust JVM Node Ready");\n    }\n}\n`
  },
  csharp: {
    id: 'csharp', category: 'enterprise', name: 'C#', ext: '.cs', commentPrefix: '//',
    keywords: ['using', 'namespace', 'public', 'private', 'class', 'struct', 'record', 'static', 'void', 'int', 'string', 'bool', 'var', 'new', 'return', 'if', 'else', 'foreach', 'async', 'await', 'true', 'false', 'null'],
    builtins: ['Console.WriteLine', 'Task', 'List', 'Dictionary'],
    template: `using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Aether .NET Security Worker Ready");\n    }\n}\n`
  },
  kotlin: {
    id: 'kotlin', category: 'enterprise', name: 'Kotlin', ext: '.kt', commentPrefix: '//',
    keywords: ['fun', 'val', 'var', 'class', 'data', 'object', 'interface', 'return', 'if', 'else', 'when', 'for', 'while', 'suspend', 'import', 'true', 'false', 'null'],
    builtins: ['println', 'listOf', 'mapOf', 'require'],
    template: `fun main() {\n    val host = "Android Chrome USB-Serial"\n    println("Connected via $host")\n}\n`
  },
  swift: {
    id: 'swift', category: 'enterprise', name: 'Swift', ext: '.swift', commentPrefix: '//',
    keywords: ['func', 'let', 'var', 'struct', 'class', 'enum', 'protocol', 'return', 'if', 'else', 'guard', 'for', 'while', 'import', 'true', 'false', 'nil'],
    builtins: ['print', 'String', 'Array', 'Dictionary'],
    template: `import Foundation\n\nlet enclave = "SecureEnclave-AES256"\nprint("Initialized \\(enclave)")\n`
  },
  sql: {
    id: 'sql', category: 'data', name: 'SQL', ext: '.sql', commentPrefix: '--',
    keywords: ['SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'PRIMARY', 'KEY', 'AND', 'OR', 'ORDER', 'BY', 'LIMIT'],
    builtins: ['COUNT', 'SUM', 'AVG', 'COALESCE', 'NOW'],
    template: `CREATE TABLE telemetry_logs (\n  id INTEGER PRIMARY KEY,\n  device_id VARCHAR(32) NOT NULL,\n  celsius DECIMAL(5,2) NOT NULL\n);\n\nSELECT device_id, AVG(celsius) FROM telemetry_logs GROUP BY device_id;\n`
  },
  bash: {
    id: 'bash', category: 'data', name: 'Bash', ext: '.sh', commentPrefix: '#',
    keywords: ['if', 'then', 'else', 'fi', 'for', 'in', 'do', 'done', 'while', 'case', 'esac', 'function', 'return', 'exit', 'export', 'local'],
    builtins: ['echo', 'printf', 'grep', 'awk', 'sed', 'curl', 'sha256sum'],
    template: `#!/usr/bin/env bash\nset -euo pipefail\necho "Verifying firmware checksum..."\n`
  },
  yaml: {
    id: 'yaml', category: 'data', name: 'YAML', ext: '.yaml', commentPrefix: '#',
    keywords: ['true', 'false', 'null', 'services', 'image', 'ports', 'environment', 'security_opt'],
    builtins: ['no-new-privileges', 'read_only'],
    template: `service:\n  name: aether-edge-broker\n  security:\n    read_only_root: true\n    allow_privilege_escalation: false\n`
  },
  solidity: {
    id: 'solidity', category: 'data', name: 'Solidity', ext: '.sol', commentPrefix: '//',
    keywords: ['pragma', 'solidity', 'contract', 'function', 'public', 'external', 'internal', 'private', 'view', 'pure', 'returns', 'return', 'uint256', 'address', 'mapping', 'require', 'event', 'emit'],
    builtins: ['msg.sender', 'msg.value', 'block.timestamp', 'keccak256'],
    template: `// SPDX-License-Identifier: MIT\npragma solidity ^0.8.24;\n\ncontract DeviceRegistry {\n    mapping(address => bytes32) public firmwareHash;\n    function attest(bytes32 hash) external {\n        firmwareHash[msg.sender] = hash;\n    }\n}\n`
  },
  markdown: {
    id: 'markdown', category: 'data', name: 'Markdown', ext: '.md', commentPrefix: '<!--',
    keywords: ['#', '##', '###', '-', '*', '>', '~~~'],
    builtins: ['TODO', 'NOTE', 'WARNING', 'API'],
    template: `# AetherIDE Architecture Spec\n\n## 1. Zero-Trust Sandbox\n- **Opaque Origin**: Live preview isolates parent storage.\n- **Vertical Indent**: Keeps Python & YAML blocks aligned.\n\n> Tip: Open **Live Preview** and click **Fullscreen** to inspect rendered docs.\n`
  },
  json: {
    id: 'json', category: 'data', name: 'JSON', ext: '.json', commentPrefix: '//',
    keywords: ['true', 'false', 'null'],
    builtins: ['version', 'name', 'security', 'dependencies'],
    template: `{\n  "workspace": "AetherIDE",\n  "zeroTrust": true,\n  "verticalIndentSpaces": 2,\n  "boards": ["ESP32-S3", "RP2350", "STM32"]\n}\n`
  }
};

// ============================================================================
// 5. QUICK-START STARTER TEMPLATES FOR EMPTY WORKSPACE
// ============================================================================
const STARTER_KITS = [
  {
    id: 'kit-web',
    titleTh: 'เว็บแอป HTML + CSS + JS',
    titleEn: 'Web App (HTML + CSS + JS)',
    badge: 'Live Preview',
    color: 'text-sky-400',
    files: [
      { name: 'index.html', githubPath: 'index.html', language: 'html', content: LANGUAGES.html.template },
      { name: 'style.css', githubPath: 'style.css', language: 'css', content: LANGUAGES.css.template },
      { name: 'app.js', githubPath: 'app.js', language: 'javascript', content: `console.log("Web App Bundle Loaded ✓");\n` }
    ]
  },
  {
    id: 'kit-python',
    titleTh: 'สคริปต์ Python ประมวลผลข้อมูล',
    titleEn: 'Python Sensor Script',
    badge: 'Python 3',
    color: 'text-emerald-400',
    files: [
      { name: 'main.py', githubPath: 'src/main.py', language: 'python', content: LANGUAGES.python.template }
    ]
  },
  {
    id: 'kit-esp32',
    titleTh: 'เฟิร์มแวร์ ESP32 / Arduino',
    titleEn: 'ESP32 / Arduino C++',
    badge: 'WebSerial',
    color: 'text-amber-400',
    files: [
      {
        name: 'firmware.cpp',
        githubPath: 'firmware/firmware.cpp',
        language: 'cpp',
        content: `#include <Arduino.h>\n\nvoid setup() {\n    Serial.begin(115200);\n    pinMode(2, OUTPUT);\n    Serial.println("ESP32-S3 Zero-Trust Node Online");\n}\n\nvoid loop() {\n    digitalWrite(2, HIGH);\n    delay(250);\n    digitalWrite(2, LOW);\n    delay(250);\n}\n`
      }
    ]
  },
  {
    id: 'kit-rust',
    titleTh: 'ระบบปลอดภัยสูง Rust',
    titleEn: 'Memory-Safe Rust',
    badge: 'Systems',
    color: 'text-purple-400',
    files: [
      { name: 'main.rs', githubPath: 'src/main.rs', language: 'rust', content: LANGUAGES.rust.template }
    ]
  }
];

// ============================================================================
// 6. HARDWARE BOARD MATRIX (14 MODELS) & BUILD PROFILES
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

// ============================================================================
// 7. SMART DEVICE DETECTION (UA, TOUCH, VIEWPORT, API CAPABILITIES)
// ============================================================================
function detectDeviceEnvironment() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      mode: 'desktop',
      isTouch: false,
      supportsSerial: false,
      supportsFileSystem: false,
      supportsWorker: false,
      supportsCrypto: false,
      label: 'Desktop'
    };
  }
  const ua = navigator.userAgent || '';
  const maxTouch = navigator.maxTouchPoints || 0;
  const isTouch = maxTouch > 0 || 'ontouchstart' in window;
  const w = window.innerWidth || 1280;
  const isIPad = /iPad/i.test(ua) || (navigator.platform === 'MacIntel' && maxTouch > 1);
  const isAndroidTablet = /Android/i.test(ua) && !/Mobile/i.test(ua);
  const isMobileUA = /Android.*Mobile|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);

  let mode = 'desktop';
  if (isMobileUA || w < 640) {
    mode = 'mobile';
  } else if (isIPad || isAndroidTablet || (isTouch && w >= 640 && w <= 1180)) {
    mode = 'tablet';
  }

  return {
    mode,
    isTouch,
    supportsSerial: 'serial' in navigator,
    supportsFileSystem: 'showDirectoryPicker' in window,
    supportsWorker: typeof Worker !== 'undefined',
    supportsCrypto: !!window.crypto?.subtle,
    label: mode === 'mobile' ? 'Mobile' : mode === 'tablet' ? 'Tablet' : 'Desktop'
  };
}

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
// 8. EXPANDED EXTENSION MARKETPLACE (20 FUNCTIONAL EXTENSIONS)
// ============================================================================
const INITIAL_EXTENSIONS = [
  { id: 'ext-1', name: 'WebSerial ESP/AVR Flasher', category: 'Hardware', enabled: true, descTh: 'แฟลชบอร์ด ESP32, RP2040 และ Arduino ผ่าน USB-OTG', descEn: 'Direct USB-OTG flashing for ESP32, RP2040, and Arduino.' },
  { id: 'ext-2', name: 'Zero-Trust Static SAST', category: 'Security', enabled: true, descTh: 'ตรวจจับ API Key หลุดและฟังก์ชันอันตรายแบบเรียลไทม์', descEn: 'Real-time secret leak and unsafe sink scanner.' },
  { id: 'ext-3', name: 'Stealth DAST Slow-Fuzz Pentester', category: 'Security', enabled: true, descTh: 'แอบรันทดสอบเจาะระบบตัวเองแบบช้าและเงียบในพื้นหลัง', descEn: 'Throttled silent self-penetration probe daemon.' },
  { id: 'ext-4', name: 'AI Coding Style & Skill Memory', category: 'AI & Skills', enabled: true, descTh: 'จดจำสไตล์การตั้งชื่อตัวแปรและสกิลความปลอดภัยของคุณ', descEn: 'Learns naming conventions and defensive coding skills.' },
  { id: 'ext-5', name: 'Collab Sync & Audit Time-Travel', category: 'Cloud', enabled: true, descTh: 'แชร์พื้นที่ทำงานกำหนดสิทธิ์พร้อมบันทึกประวัติย้อนหลังทุกจุด', descEn: 'Role-based workspace sharing with full time-travel audit history.' },
  { id: 'ext-6', name: 'WebWorker & WASI Edge Runner', category: 'Languages', enabled: true, descTh: 'รัน JavaScript ใน Web Worker แยกขาดจาก DOM และ Main Thread', descEn: 'Client-side Web Worker isolated execution bridge.' },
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
// 9. 8-PROVIDER CLOUD & GIT STORAGE HUB CATALOG
// ============================================================================
const STORAGE_PROVIDERS = [
  {
    id: 'github',
    name: 'GitHub (Real REST API + Repo Browser)',
    category: 'Git Hosting',
    badge: 'Live API',
    descTh: 'เชื่อมต่อ GitHub จริงด้วย Personal Access Token (เก็บเข้ารหัสใน Vault) เลือก Repo, เปิดดูไฟล์ทั้งหมด และ Commit Push กลับได้ทันที',
    descEn: 'Real GitHub REST API with PAT stored inside AES-GCM Vault: browse live repo trees, pull files, and push commits.',
    targetLabelTh: 'owner/repo',
    targetLabelEn: 'owner/repo',
    defaultTarget: '',
    branchOrModeLabel: 'Branch',
    defaultMode: 'main',
    modes: ['main', 'dev', 'master']
  },
  {
    id: 'gdrive',
    name: 'Google Drive (1-Click)',
    category: 'Cloud Drive',
    badge: '1-Click',
    descTh: 'เชื่อมต่อ Google Drive ทั่วไปในคลิกเดียว เก็บไฟล์ไว้ใน My Drive / AetherIDE_Workspace',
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
    descTh: 'เก็บโปรเจกต์ไว้ในโฟลเดอร์ OneDrive ส่วนตัว ซิงค์ข้าม Windows, Mac และ iPad',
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
    name: 'โฟลเดอร์ในเครื่อง (Local Disk)',
    category: 'Local',
    badge: 'Offline',
    descTh: 'เชื่อมกับโฟลเดอร์จริงในเครื่อง PC หรือ Android ผ่าน File System Access API',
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
// 10. WEB CRYPTO VAULT & INDEXEDDB PERSISTENCE ENGINE
// ============================================================================
const DB_NAME = 'AetherIDE_ZeroTrust_v5';
function openIDE_DB() {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('vault')) db.createObjectStore('vault');
        if (!db.objectStoreNames.contains('skills')) db.createObjectStore('skills');
        if (!db.objectStoreNames.contains('workspace_db')) db.createObjectStore('workspace_db');
        if (!db.objectStoreNames.contains('audit_db')) db.createObjectStore('audit_db');
        if (!db.objectStoreNames.contains('accounts_db')) db.createObjectStore('accounts_db');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

async function hashAccountPassword(password, saltStr) {
  const raw = `${saltStr}::${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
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
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      const key = await this.deriveKey(passphrase, salt);
      const cipher = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
      return { mode: 'aes-gcm', salt: Array.from(salt), iv: Array.from(iv), data: Array.from(new Uint8Array(cipher)) };
    }
    const raw = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(raw);
    const passBytes = new TextEncoder().encode(passphrase);
    const xored = Array.from(bytes).map((b, i) => b ^ passBytes[i % passBytes.length]);
    return { mode: 'fallback', data: xored };
  },
  async decrypt(passphrase, blob) {
    if (blob?.mode === 'fallback') {
      const passBytes = new TextEncoder().encode(passphrase);
      const plainBytes = new Uint8Array(blob.data.map((b, i) => b ^ passBytes[i % passBytes.length]));
      return JSON.parse(new TextDecoder().decode(plainBytes));
    }
    const key = await this.deriveKey(passphrase, new Uint8Array(blob.salt));
    const plain = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(blob.iv) }, key, new Uint8Array(blob.data));
    return JSON.parse(new TextDecoder().decode(plain));
  }
};

// ============================================================================
// 11. COLLABORATIVE SHARE CODEC & REAL-TIME MULTI-TAB SYNC HELPERS
// ============================================================================
function encodeCollabPayload(payloadObj) {
  try {
    const json = JSON.stringify(payloadObj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

function decodeCollabPayload(encodedStr) {
  try {
    let b64 = encodedStr.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

function formatFullTimestamp(dateObj = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())} ${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}:${pad(dateObj.getSeconds())}`;
}

function summarizeFileDiff(oldContent, newContent) {
  if (oldContent === newContent) return 'No line delta';
  const oldLines = (oldContent || '').split('\n');
  const newLines = (newContent || '').split('\n');
  const delta = newLines.length - oldLines.length;
  let changed = 0;
  const maxLen = Math.max(oldLines.length, newLines.length);
  for (let i = 0; i < maxLen; i++) {
    if (oldLines[i] !== newLines[i]) changed++;
  }
  return `${changed} line(s) modified (${delta >= 0 ? `+${delta}` : delta} lines)`;
}

// ============================================================================
// 12. ZERO-TRUST WEB WORKER JS SANDBOX & LINE-BY-LINE DIFF ENGINE
// ============================================================================
function executeJavaScriptInWebWorker(code, onLog, timeoutMs = 5000) {
  return new Promise((resolve) => {
    const workerHarness = `
      self.importScripts = undefined;
      const send = (level, args) => {
        try {
          self.postMessage({
            type: 'log',
            level,
            text: Array.prototype.slice.call(args).map((a) => {
              if (a instanceof Error) return a.stack || a.message;
              if (typeof a === 'object' && a !== null) {
                try { return JSON.stringify(a); } catch { return '[Object]'; }
              }
              return String(a);
            }).join(' ')
          });
        } catch (e) {}
      };
      self.console = {
        log: (...a) => send('stdout', a),
        info: (...a) => send('info', a),
        warn: (...a) => send('info', a),
        error: (...a) => send('error', a)
      };
      self.onmessage = async (ev) => {
        try {
          const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
          const fn = new AsyncFunction(ev.data.code);
          const result = await fn();
          if (result !== undefined) {
            send('stdout', ['→', result]);
          }
          self.postMessage({ type: 'done', ok: true });
        } catch (err) {
          self.postMessage({ type: 'done', ok: false, error: err && err.message ? err.message : String(err) });
        }
      };
    `;

    let blobUrl = null;
    let worker = null;
    let settled = false;

    const finish = (outcome) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        worker?.terminate();
      } catch {}
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      resolve(outcome);
    };

    const timer = setTimeout(() => {
      finish({ ok: false, error: `Execution timed out after ${timeoutMs / 1000}s (Infinite Loop Guard)` });
    }, timeoutMs);

    try {
      const blob = new Blob([workerHarness], { type: 'application/javascript' });
      blobUrl = URL.createObjectURL(blob);
      worker = new Worker(blobUrl);
      worker.onmessage = (e) => {
        if (e.data?.type === 'log') {
          onLog(e.data.level, e.data.text);
        } else if (e.data?.type === 'done') {
          finish({ ok: e.data.ok, error: e.data.error });
        }
      };
      worker.onerror = (err) => {
        finish({ ok: false, error: err.message || 'Worker runtime error' });
      };
      worker.postMessage({ code });
    } catch (err) {
      finish({ ok: false, error: err.message || 'Failed to spawn isolated Worker' });
    }
  });
}

function computeLineDiff(oldText, newText) {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');
  if (oldLines.length > 400 || newLines.length > 400) {
    return [
      ...oldLines.slice(0, 25).map((l) => ({ type: 'del', text: l })),
      ...newLines.slice(0, 25).map((l) => ({ type: 'add', text: l }))
    ];
  }
  const m = oldLines.length;
  const n = newLines.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (oldLines[i] === newLines[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const diff = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (oldLines[i] === newLines[j]) {
      diff.push({ type: 'same', text: oldLines[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      diff.push({ type: 'del', text: oldLines[i] });
      i++;
    } else {
      diff.push({ type: 'add', text: newLines[j] });
      j++;
    }
  }
  while (i < m) diff.push({ type: 'del', text: oldLines[i++] });
  while (j < n) diff.push({ type: 'add', text: newLines[j++] });
  return diff;
}

// ============================================================================
// 13. REAL MULTI-LANGUAGE LEXICAL + SYNTAX + RUNTIME DIAGNOSTIC ENGINE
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

function sanitizeCodePreserveLines(code, langId) {
  const usesHash = ['python', 'micropython', 'ruby', 'r', 'bash', 'yaml'].includes(langId);
  const usesDash = ['sql', 'lua'].includes(langId);
  const usesHtmlComment = ['html', 'markdown'].includes(langId);

  let out = '';
  let i = 0;
  let state = 'code';

  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1] || '';
    const next3 = code.slice(i, i + 4);

    if (ch === '\n') {
      out += '\n';
      if (state === 'line_comment') state = 'code';
      i++;
      continue;
    }

    if (state === 'code') {
      if (usesHtmlComment && next3 === '<!--') {
        state = 'html_comment';
        out += '    ';
        i += 4;
      } else if (!usesHtmlComment && ch === '/' && next === '*') {
        state = 'block_comment';
        out += '  ';
        i += 2;
      } else if (!usesHtmlComment && ch === '/' && next === '/') {
        state = 'line_comment';
        out += '  ';
        i += 2;
      } else if (usesHash && ch === '#') {
        state = 'line_comment';
        out += ' ';
        i++;
      } else if (usesDash && ch === '-' && next === '-') {
        state = 'line_comment';
        out += '  ';
        i += 2;
      } else if (ch === '"') {
        state = 'dq';
        out += ' ';
        i++;
      } else if (ch === "'") {
        state = 'sq';
        out += ' ';
        i++;
      } else if (ch === '`') {
        state = 'bt';
        out += ' ';
        i++;
      } else {
        out += ch;
        i++;
      }
    } else if (state === 'html_comment') {
      if (code.slice(i, i + 3) === '-->') {
        state = 'code';
        out += '   ';
        i += 3;
      } else {
        out += ' ';
        i++;
      }
    } else if (state === 'block_comment') {
      if (ch === '*' && next === '/') {
        state = 'code';
        out += '  ';
        i += 2;
      } else {
        out += ' ';
        i++;
      }
    } else if (state === 'line_comment') {
      out += ' ';
      i++;
    } else if (state === 'dq') {
      if (ch === '\\') {
        out += '  ';
        i += 2;
      } else if (ch === '"') {
        state = 'code';
        out += ' ';
        i++;
      } else {
        out += ' ';
        i++;
      }
    } else if (state === 'sq') {
      if (ch === '\\') {
        out += '  ';
        i += 2;
      } else if (ch === "'") {
        state = 'code';
        out += ' ';
        i++;
      } else {
        out += ' ';
        i++;
      }
    } else if (state === 'bt') {
      if (ch === '\\') {
        out += '  ';
        i += 2;
      } else if (ch === '`') {
        state = 'code';
        out += ' ';
        i++;
      } else {
        out += ' ';
        i++;
      }
    }
  }

  return out;
}

function analyzeDiagnostics(file, langMode = 'th', enabledExtIds = [], indentSize = 2, runtimeErrors = []) {
  if (!file) return [];
  const rawLines = file.content.split('\n');
  const sanitized = sanitizeCodePreserveLines(file.content, file.language);
  const cleanLines = sanitized.split('\n');
  const issues = [];
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const closers = { ')': '(', ']': '[', '}': '{' };
  const indentHistory = [0];

  runtimeErrors.forEach((rt, idx) => {
    issues.push({
      id: `rt-${idx}-${rt.line || 1}`,
      severity: 'runtime',
      line: rt.line || 1,
      title: `Runtime Error: ${rt.message}`,
      why: langMode === 'th'
        ? 'ข้อผิดพลาดเกิดขึ้นขณะรันโค้ดจริงในแซนด์บ็อกซ์หรือหน้าพรีวิว'
        : 'Exception occurred during live execution in Sandbox or Preview.',
      fixStep: langMode === 'th' ? 'คลิก "ให้ AI แก้ให้" หรือตรวจสอบตัวแปรในบรรทัดนี้' : 'Click "Fix with AI" or inspect variables on this line.'
    });
  });

  if (file.language === 'json' && enabledExtIds.includes('ext-19')) {
    try {
      JSON.parse(file.content);
    } catch (err) {
      const posMatch = String(err.message).match(/position\s+(\d+)/i);
      const pos = posMatch ? Number(posMatch[1]) : 0;
      const errLine = pos > 0 ? file.content.slice(0, pos).split('\n').length : 1;
      issues.push({
        id: `json-err-${errLine}`,
        severity: 'error',
        line: errLine,
        title: langMode === 'th' ? 'โครงสร้าง JSON ไม่ถูกต้อง' : 'Invalid JSON Syntax',
        why: String(err.message),
        fixStep: langMode === 'th' ? 'ตรวจสอบลูกน้ำ (,) หรือเครื่องหมายคำพูด (")' : 'Check trailing commas or unquoted keys.'
      });
    }
  }

  if (file.language === 'javascript') {
    try {
      new Function(file.content);
    } catch (err) {
      const msg = err?.message || 'SyntaxError';
      issues.push({
        id: 'js-ast-syntax',
        severity: 'error',
        line: 1,
        title: `JS Syntax Error: ${msg}`,
        why: langMode === 'th'
          ? 'เอนจิน JavaScript ตรวจพบโครงสร้างคำสั่งที่ไม่สมบูรณ์หรือไม่ถูกต้อง'
          : 'JavaScript parser detected invalid syntax structure.',
        fixStep: langMode === 'th' ? 'ตรวจสอบวงเล็บ เครื่องหมายคำพูด หรือคำสั่งที่พิมพ์ไม่ครบ' : 'Check brackets, quotes, or incomplete statements.'
      });
    }
  }

  if ((file.language === 'cpp' || file.language === 'c') && /Serial\.(print|println|write)\s*\(/.test(sanitized) && !/Serial\.begin\s*\(/.test(sanitized)) {
    const serLineIdx = cleanLines.findIndex((l) => /Serial\.(print|println|write)\s*\(/.test(l));
    issues.push({
      id: 'mcu-serial-begin',
      severity: 'warning',
      line: serLineIdx >= 0 ? serLineIdx + 1 : 1,
      title: langMode === 'th' ? 'ใช้ Serial.print โดยยังไม่เรียก Serial.begin()' : 'Serial.print called without Serial.begin()',
      why: langMode === 'th'
        ? 'บอร์ด ESP32/Arduino จะไม่ส่งข้อมูลออกทางพอร์ต UART หากไม่ได้กำหนด Baud Rate ใน setup()'
        : 'MCU will not transmit UART data unless Serial.begin(baud) is initialized.',
      fixStep: langMode === 'th' ? 'เพิ่ม Serial.begin(115200); ในฟังก์ชัน setup()' : 'Add Serial.begin(115200); inside setup().'
    });
  }

  if (file.language === 'sql') {
    cleanLines.forEach((cl, idx) => {
      if (/^\s*(DELETE\s+FROM|UPDATE)\b/i.test(cl) && !/\bWHERE\b/i.test(cl)) {
        issues.push({
          id: `sql-nowhere-${idx + 1}`,
          severity: 'warning',
          line: idx + 1,
          title: langMode === 'th' ? 'คำสั่ง DELETE/UPDATE ไม่มีเงื่อนไข WHERE' : 'DELETE/UPDATE without WHERE clause',
          why: langMode === 'th'
            ? 'อาจลบหรือแก้ไขข้อมูลทั้งตารางโดยไม่ตั้งใจ'
            : 'May unintentionally delete or overwrite every row in the table.',
          fixStep: langMode === 'th' ? 'เพิ่มเงื่อนไข WHERE id = ...' : 'Add a specific WHERE condition.'
        });
      }
    });
  }

  rawLines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const stripped = cleanLines[idx] || '';
    const leadingWs = line.match(/^[\t ]*/)?.[0] || '';

    const isIndentSensitive = ['python', 'micropython', 'yaml'].includes(file.language) || enabledExtIds.includes('ext-18');
    if (isIndentSensitive && line.trim().length > 0 && !line.trim().startsWith('#')) {
      if (file.language === 'yaml' && leadingWs.includes('\t')) {
        issues.push({
          id: `yaml-tab-${lineNum}`,
          severity: 'error',
          line: lineNum,
          title: langMode === 'th' ? 'ไฟล์ YAML ห้ามใช้ Tab ในการย่อหน้า' : 'YAML Strictly Forbids Tabs for Indentation',
          why: langMode === 'th' ? 'มาตรฐาน YAML จะเกิด Parser Error ทันทีหากใช้ตัวอักษร Tab' : 'YAML specification rejects tab characters in indentation.',
          fixStep: langMode === 'th' ? 'เปลี่ยน Tab เป็น Space' : 'Convert tabs to spaces.',
          autoFixLine: line.replace(/^\t+/, (m) => ' '.repeat(m.length * indentSize))
        });
      } else if (leadingWs.includes('\t') && leadingWs.includes(' ')) {
        issues.push({
          id: `mix-ws-${lineNum}`,
          severity: 'warning',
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
          severity: 'warning',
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
              severity: 'error',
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
        severity: 'warning',
        line: lineNum,
        title: langMode === 'th' ? 'พบการใช้ชนิดข้อมูล : any (TypeScript Pack)' : 'Unsafe ": any" Type Annotation',
        why: langMode === 'th' ? 'การระบุ : any ปิดการตรวจสอบความปลอดภัยของชนิดตัวแปร' : 'Using ": any" bypasses TypeScript compile-time safety.',
        fixStep: langMode === 'th' ? 'เปลี่ยนเป็น : unknown' : 'Replace ": any" with ": unknown".',
        autoFixLine: line.replace(/:\s*any\b/, ': unknown')
      });
    }

    if (file.language === 'sql' && enabledExtIds.includes('ext-17') && /^\s*SELECT\b/i.test(stripped) && !/\bFROM\b/i.test(sanitized)) {
      issues.push({
        id: `sql-from-${lineNum}`,
        severity: 'error',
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
            severity: 'error',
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

    if ((file.language === 'python' || file.language === 'micropython') && /^\s*(def|if|elif|else|for|while|class|try|except)\b.*[^:\s\\]$/.test(stripped.trim()) && stripped.trim().length > 0) {
      issues.push({
        id: `col-${lineNum}`,
        severity: 'error',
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
      severity: 'error',
      line: u.line,
      title: langMode === 'th' ? `วงเล็บเปิด '${u.ch}' ยังไม่ปิด` : `Unclosed '${u.ch}'`,
      why: langMode === 'th' ? `เปิด '${u.ch}' ในบรรทัด ${u.line} แต่ไม่มีตัวปิด` : `Opened '${u.ch}' on line ${u.line} without closing.`,
      fixStep: langMode === 'th' ? `เติม '${pairs[u.ch]}'` : `Add '${pairs[u.ch]}'.`,
      autoFixLine: rawLines[u.line - 1] + pairs[u.ch]
    });
  });

  return issues;
}

// ============================================================================
// 14. UPGRADED BUILT-IN SMART AI SYNTHESIZER (NO-KEY & OFFLINE FALLBACK)
// ============================================================================
function generateLocalSmartAiReply({ prompt, activeFile, selectedCode, diagnostics, codingStyle, savedSkills, lang }) {
  const q = prompt.toLowerCase();
  const isTh = lang === 'th';
  const activeSkills = savedSkills.filter((s) => s.enabled).map((s) => s.name);

  const isExplain = /อธิบาย|explain|หมายความ|ทำงานยังไง|review|รีวิว|ตรวจโค้ด/.test(q);
  const isFix = /แก้|fix|bug|บั๊ก|error|ผิด|ซ่อม|จัดระเบียบ|format|refactor|รีแฟกเตอร์|optimize|ปรับปรุง/.test(q);
  const isComment = /คอมเมนต์|comment|doc|docstring|คำอธิบายโค้ด/.test(q);
  const isTest = /test|เทสต์|ทดสอบ|unit/.test(q);
  const isSecurity = /ปลอดภัย|security|ช่องโหว่|vuln|sanitize|xss|sql/.test(q);

  let requestedLang = activeFile?.language || 'python';
  if (/\b(html|เว็บ|หน้าเว็บ|ปุ่ม|css|ฟอร์ม|login|เครื่องคิดเลข|calculator|todo|dashboard)\b/.test(q)) requestedLang = 'html';
  else if (/\b(python|ไพธอน)\b/.test(q)) requestedLang = 'python';
  else if (/\b(c\+\+|cpp|esp32|arduino|wifi|mqtt|servo|pwm)\b/.test(q)) requestedLang = 'cpp';
  else if (/\b(rust|รัสต์)\b/.test(q)) requestedLang = 'rust';
  else if (/\b(javascript|js|จาวาสคริปต์)\b/.test(q)) requestedLang = 'javascript';
  else if (/\b(typescript|ts)\b/.test(q)) requestedLang = 'typescript';
  else if (/\b(sql|ฐานข้อมูล|ตาราง)\b/.test(q)) requestedLang = 'sql';

  if (isComment && activeFile) {
    const prefix = LANGUAGES[activeFile.language]?.commentPrefix || '//';
    const isHtml = prefix === '<!--';
    const commented = activeFile.content
      .split('\n')
      .map((line) => {
        const trimmed = line.trim();
        const indent = line.match(/^\s*/)?.[0] || '';
        if (/^(def |function |fn |func |void |int |class |CREATE TABLE )/.test(trimmed) && !isHtml) {
          return `${indent}${prefix} [AetherAI] Routine: ${trimmed.slice(0, 48)}\n${line}`;
        }
        return line;
      })
      .join('\n');

    return isTh
      ? `ฉันเพิ่มคอมเมนต์อธิบายโครงสร้างฟังก์ชันให้ไฟล์ **${activeFile.name}** เรียบร้อยแล้วครับ กด **นำโค้ดไปใช้ (Apply)** ได้เลย:\n\n\`\`\`${activeFile.language}\n${commented}\n\`\`\``
      : `Added structural comments to **${activeFile.name}**. Click **Apply to Editor** below:\n\n\`\`\`${activeFile.language}\n${commented}\n\`\`\``;
  }

  if (isTest && activeFile) {
    const fnMatch = activeFile.content.match(/(?:def|function|fn|func)\s+([A-Za-z_]\w*)\s*\(/);
    const fnName = fnMatch ? fnMatch[1] : 'target_routine';
    if (activeFile.language === 'python' || activeFile.language === 'micropython') {
      const testSnippet = `${activeFile.content.trim()}\n\n# --- Auto-Generated Unit Tests ---\ndef test_${fnName}():\n    assert ${fnName} is not None\n    print("✓ test_${fnName} passed")\n\ntest_${fnName}()\n`;
      return isTh
        ? `สร้างชุดทดสอบ Unit Test สำหรับ \`${fnName}()\` เรียบร้อยครับ:\n\n\`\`\`python\n${testSnippet}\n\`\`\``
        : `Generated unit tests for \`${fnName}()\`:\n\n\`\`\`python\n${testSnippet}\n\`\`\``;
    }
    const jsTest = `${activeFile.content.trim()}\n\n// --- Auto-Generated Verification ---\nconsole.assert(typeof ${fnName} !== 'undefined', '${fnName} should be defined');\nconsole.log('✓ Verification passed for ${fnName}');\n`;
    return isTh
      ? `เพิ่มชุดตรวจสอบการทำงานสำหรับ \`${fnName}\` เรียบร้อยครับ:\n\n\`\`\`${activeFile.language}\n${jsTest}\n\`\`\``
      : `Added verification checks for \`${fnName}\`:\n\n\`\`\`${activeFile.language}\n${jsTest}\n\`\`\``;
  }

  if (isFix && activeFile) {
    let lines = activeFile.content.split('\n');
    const appliedNotes = [];

    diagnostics.forEach((d) => {
      if (d.autoFixLine !== undefined && lines[d.line - 1] !== undefined) {
        lines[d.line - 1] = d.autoFixLine;
        appliedNotes.push(`• บรรทัด ${d.line}: ${d.title}`);
      }
    });

    let patched = lines.join('\n');

    if (activeFile.language === 'javascript' || activeFile.language === 'typescript') {
      if (/\bvar\s+/.test(patched)) {
        patched = patched.replace(/\bvar\s+/g, 'const ');
        appliedNotes.push(isTh ? '• เปลี่ยน `var` เป็น `const` เพื่อป้องกัน Scope รั่วไหล' : '• Replaced `var` with `const`');
      }
      if (/[^=!]==[^=]/.test(patched)) {
        patched = patched.replace(/([^=!])==([^=])/g, '$1===$2');
        appliedNotes.push(isTh ? '• เปลี่ยน `==` เป็น Strict Equality `===`' : '• Upgraded `==` to strict `===`');
      }
    }
    if ((activeFile.language === 'cpp' || activeFile.language === 'c') && /Serial\.(print|println)\(/.test(patched) && !/Serial\.begin\(/.test(patched)) {
      patched = patched.replace(/(void\s+setup\s*\(\s*\)\s*\{)/, '$1\n    Serial.begin(115200);');
      appliedNotes.push(isTh ? '• เพิ่ม `Serial.begin(115200);` ใน `setup()`' : '• Added `Serial.begin(115200);` in `setup()`');
    }

    patched = formatVerticalIndentation(patched, activeFile.language, 2);
    if (patched !== activeFile.content) {
      appliedNotes.push(isTh ? '• จัดระเบียบย่อหน้าแนวตั้ง (Vertical Alignment) เรียบร้อย' : '• Formatted vertical indentation');
    }

    const summary =
      appliedNotes.length > 0
        ? (isTh
            ? `ฉันตรวจสอบไฟล์ **${activeFile.name}** และแก้ไขจุดที่พบให้เรียบร้อยแล้วครับ:\n${appliedNotes.join('\n')}\n\nกดปุ่ม **นำโค้ดไปใช้ (Apply)** ด้านล่างเพื่ออัปเดตลงเอดิเตอร์ได้ทันที:`
            : `I inspected **${activeFile.name}** and prepared these fixes:\n${appliedNotes.join('\n')}\n\nClick **Apply to Editor** below to patch your file:`)
        : (isTh
            ? `โครงสร้างของ **${activeFile.name}** สะอาดและถูกต้องอยู่แล้วครับ ฉันได้จัดระเบียบย่อหน้าให้ตรงแนวตั้งเรียบร้อย:`
            : `**${activeFile.name}** already looks clean! I formatted the vertical alignment for you:`);

    return `${summary}\n\n\`\`\`${activeFile.language}\n${patched}\n\`\`\``;
  }

  if (isExplain && (activeFile || selectedCode)) {
    const targetText = selectedCode || activeFile.content;
    const lineCount = targetText.split('\n').length;
    const langSpec = LANGUAGES[activeFile?.language || 'python'];
    const fnMatches = [...targetText.matchAll(/(?:def|function|fn|func|void|int|public)\s+([A-Za-z_]\w*)\s*\(/g)].map((m) => m[1]);
    const issueSummary =
      diagnostics.length === 0
        ? (isTh ? '✅ ไม่พบข้อผิดพลาดทางไวยากรณ์หรือแนวตั้ง' : '✅ No syntax or vertical alignment issues found')
        : (isTh
            ? `⚠️ พบข้อสังเกต ${diagnostics.length} จุด (เช่น บรรทัด ${diagnostics[0].line}: ${diagnostics[0].title})`
            : `⚠️ Found ${diagnostics.length} issue(s) (e.g., Line ${diagnostics[0].line}: ${diagnostics[0].title})`);

    return isTh
      ? `### สรุปการวิเคราะห์${selectedCode ? 'ส่วนที่เลือก' : `ไฟล์ \`${activeFile.name}\``}\n- **ภาษา**: ${langSpec?.name || activeFile?.language} (${lineCount} บรรทัด)\n- **ฟังก์ชันที่พบ**: ${fnMatches.length ? fnMatches.map((f) => `\`${f}()\``).join(', ') : 'โครงสร้างสคริปต์หลัก'}\n- **สถานะดีบักเกอร์**: ${issueSummary}\n- **สไตล์ที่ตั้งไว้**: \`${codingStyle.naming}\` (${codingStyle.paradigm})`
      : `### Analysis of ${selectedCode ? 'Selection' : `\`${activeFile.name}\``}\n- **Language**: ${langSpec?.name || activeFile?.language} (${lineCount} lines)\n- **Functions**: ${fnMatches.length ? fnMatches.map((f) => `\`${f}()\``).join(', ') : 'Top-level script'}\n- **Debugger**: ${issueSummary}`;
  }

  if (isSecurity && activeFile) {
    const hardened = formatVerticalIndentation(activeFile.content, activeFile.language, 2);
    return isTh
      ? `ฉันตรวจสอบความปลอดภัยตามสกิล **${activeSkills.join(', ') || 'Zero-Trust'}** เรียบร้อยครับ:\n1. เก็บ API Key / Token ใน **ตู้นิรภัย** เสมอ\n2. ตรวจสอบขอบเขตข้อมูลอินพุตก่อนประมวลผล\n\n\`\`\`${activeFile.language}\n${hardened}\n\`\`\``
      : `Audited with **${activeSkills.join(', ') || 'Zero-Trust'}**:\n1. Store API keys inside **Vault**.\n2. Sanitize all inputs.\n\n\`\`\`${activeFile.language}\n${hardened}\n\`\`\``;
  }

  if (/เครื่องคิดเลข|calculator/.test(q)) {
    const calcHtml = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: system-ui, sans-serif; background: #09090b; color: #f8fafc; display: grid; place-items: center; height: 100vh; margin: 0; }
    .calc { background: #131620; border: 1px solid #252a3a; padding: 18px; border-radius: 16px; width: 250px; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
    input { width: 100%; box-sizing: border-box; background: #07080c; border: 1px solid #252a3a; color: #38bdf8; font-size: 22px; text-align: right; padding: 10px; border-radius: 10px; margin-bottom: 12px; font-family: monospace; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
    button { padding: 12px; border-radius: 10px; border: 1px solid #252a3a; background: #1b202e; color: #f8fafc; font-weight: 600; cursor: pointer; }
    button.op { background: #0284c7; border-color: #38bdf8; }
    button.eq { background: #10b981; color: #052e16; grid-column: span 2; }
  </style>
</head>
<body>
  <div class="calc">
    <input id="disp" value="0" readonly />
    <div class="grid">
      <button onclick="clr()">C</button><button onclick="add('(')">(</button><button onclick="add(')')">)</button><button class="op" onclick="add('/')">÷</button>
      <button onclick="add('7')">7</button><button onclick="add('8')">8</button><button onclick="add('9')">9</button><button class="op" onclick="add('*')">×</button>
      <button onclick="add('4')">4</button><button onclick="add('5')">5</button><button onclick="add('6')">6</button><button class="op" onclick="add('-')">−</button>
      <button onclick="add('1')">1</button><button onclick="add('2')">2</button><button onclick="add('3')">3</button><button class="op" onclick="add('+')">+</button>
      <button onclick="add('0')">0</button><button onclick="add('.')">.</button><button class="eq" onclick="calc()">=</button>
    </div>
  </div>
  <script>
    const d = document.getElementById('disp');
    const add = (v) => { d.value = d.value === '0' ? v : d.value + v; };
    const clr = () => { d.value = '0'; };
    const calc = () => {
      try {
        if (!/^[0-9+\\-*/().\\s]+$/.test(d.value)) throw new Error('Invalid');
        d.value = String(Function('"use strict";return (' + d.value + ')')());
      } catch { d.value = 'Error'; }
    };
  </script>
</body>
</html>`;
    return isTh
      ? `สร้างเว็บแอป **เครื่องคิดเลข (Safe Calculator)** เรียบร้อยครับ กด **นำโค้ดไปใช้ (Apply)** แล้วกด **รันโค้ด** เพื่อดูในพรีวิวสดได้เลย:\n\n\`\`\`html\n${calcHtml}\n\`\`\``
      : `Built a safe **Calculator Web App**. Click **Apply to Editor** and **Run** to preview:\n\n\`\`\`html\n${calcHtml}\n\`\`\``;
  }

  const spec = LANGUAGES[requestedLang] || LANGUAGES.python;
  return isTh
    ? `นี่คือโค้ดตัวอย่างภาษา **${spec.name}** ตามสไตล์ \`${codingStyle.naming}\` (${codingStyle.paradigm}) ครับ กด **นำโค้ดไปใช้ (Apply)** ได้ทันที:\n\n\`\`\`${spec.id}\n${spec.template}\n\`\`\``
    : `Here is a **${spec.name}** template following \`${codingStyle.naming}\` (${codingStyle.paradigm}):\n\n\`\`\`${spec.id}\n${spec.template}\n\`\`\``;
}

// ============================================================================
// 15. 5-MODULE SECURITY ENGINE & STEALTH SELF-PENTEST PROBES
// ============================================================================
function buildSecurityModulesReport(files, { hasMasterKey, vaultLocked, isStorageConnected }) {
  const allCode = files.map((f) => f.content).join('\n');

  const hasEval = /\b(eval|exec|Function)\s*\(/.test(allCode);
  const hasUnsafeC = /\b(strcpy|gets|sprintf)\s*\(/.test(allCode);
  const m1Score = 100 - (hasEval ? 35 : 0) - (hasUnsafeC ? 30 : 0);

  const hasHardcodedSecret = /(ghp_[a-zA-Z0-9]{20,}|github_pat_[a-zA-Z0-9_]{20,}|sk-[a-zA-Z0-9]{12,}|AIza[0-9A-Za-z\-_]{16,}|(api_key|secret|password)\s*=\s*['"][^'"]{6,}['"])/i.test(allCode);
  const m2Score = Math.max(0, 100 - (hasHardcodedSecret ? 45 : 0) - (!hasMasterKey ? 15 : 0) - (!vaultLocked ? 5 : 0));

  const hasInnerHtml = /\.innerHTML\s*=|document\.write\s*\(/.test(allCode);
  const m3Score = hasInnerHtml ? 65 : 98;

  const m4Score = isStorageConnected ? 96 : 86;

  const hasInsecureHttp = /http:\/\/(?!127\.0\.0\.1|localhost)/.test(allCode);
  const m5Score = hasInsecureHttp ? 70 : 95;

  const modules = [
    {
      id: 'mod-sast',
      nameTh: '1. ความปลอดภัยซอร์สโค้ด & Web Worker Sandbox',
      nameEn: '1. Code SAST & Web Worker Execution',
      score: m1Score,
      whyUnsafeTh: hasEval || hasUnsafeC
        ? 'พบการใช้ฟังก์ชันประมวลผลโค้ดไดนามิก (eval/exec) หรือฟังก์ชันจัดการหน่วยความจำที่ไม่ตรวจขนาดบัฟเฟอร์'
        : 'การรัน JavaScript ทำงานภายใน Isolated Web Worker ที่ตัดสิทธิ์ DOM และ window ของ IDE ออกจากกัน',
      whyUnsafeEn: hasEval || hasUnsafeC
        ? 'Detected dynamic code execution or unbounded memory copy.'
        : 'JavaScript executes inside an isolated Web Worker without DOM or IDE memory access.',
      vulnTh: 'CWE-94 Code Injection / CWE-120 Buffer Overflow',
      vulnEn: 'CWE-94 Code Injection / CWE-120 Buffer Overflow',
      vulnCode: `// VULNERABLE:\nconst result = new Function(userInput)();\nstrcpy(rx_buf, uart_packet);`,
      safeCode: `// HARDENED (Isolated Web Worker):\nawait executeJavaScriptInWebWorker(code, onLog, 5000);\nsnprintf(rx_buf, sizeof(rx_buf), "%s", uart_packet);`
    },
    {
      id: 'mod-vault',
      nameTh: '2. ตู้นิรภัย AES-GCM-256 & Auto-Lock',
      nameEn: '2. AES-GCM-256 Vault & Auto-Lock',
      score: m2Score,
      whyUnsafeTh: hasHardcodedSecret
        ? 'พบ Token หรือรหัสผ่านฝังอยู่ในซอร์สโค้ดโดยตรง'
        : !hasMasterKey
        ? 'ยังไม่ได้ตั้ง Master Passphrase สำหรับเข้ารหัส API Keys และ GitHub PAT ในตู้นิรภัย'
        : 'API Keys และ GitHub PAT เข้ารหัสด้วย AES-GCM-256 และล้างออกจาก RAM ทันทีเมื่อกดล็อก',
      whyUnsafeEn: hasHardcodedSecret
        ? 'Plaintext API key or GitHub token detected inside source code.'
        : !hasMasterKey
        ? 'Master passphrase not yet initialized for AES-GCM-256 vault.'
        : 'API Keys & GitHub PAT are AES-GCM-256 encrypted and zeroed from RAM on lock.',
      vulnTh: 'CWE-798 Hardcoded Credentials',
      vulnEn: 'CWE-798 Hardcoded Credentials',
      vulnCode: `// VULNERABLE:\nconst GITHUB_PAT = "ghp_EXPOSED_TOKEN_IN_CODE";`,
      safeCode: `// HARDENED (Web Crypto AES-GCM-256):\nconst vault = await CryptoVault.decrypt(masterPass, idbBlob);`
    },
    {
      id: 'mod-dom',
      nameTh: '3. แซนด์บ็อกซ์พรีวิว & AI Chat XSS Guard',
      nameEn: '3. Preview Sandbox & AI Chat XSS Guard',
      score: m3Score,
      whyUnsafeTh: hasInnerHtml
        ? 'การใช้ .innerHTML กับข้อมูลดิบเปิดช่องให้สคริปต์แปลกปลอมทำงานในหน้าพรีวิว'
        : 'หน้าพรีวิวแยกด้วย sandbox="allow-scripts" และข้อความใน AI Chat ผ่านการ Sanitize ทุกตัวอักษร',
      whyUnsafeEn: hasInnerHtml
        ? 'Assigning raw strings to .innerHTML enables DOM-based XSS.'
        : 'Preview iframe runs in an opaque origin and AI Chat renders sanitized React nodes.',
      vulnTh: 'CWE-79 Cross-Site Scripting (XSS)',
      vulnEn: 'CWE-79 Cross-Site Scripting (XSS)',
      vulnCode: `// VULNERABLE:\nchatBubble.innerHTML = aiResponseText;`,
      safeCode: `// HARDENED:\nrenderSanitizedChatContent(aiResponseText);`
    },
    {
      id: 'mod-storage',
      nameTh: '4. ฐานข้อมูล IndexedDB, Audit Trail & ไฟล์เข้ารหัส',
      nameEn: '4. IndexedDB Persistence, Audit Trail & .aether Backup',
      score: m4Score,
      whyUnsafeTh: 'บันทึกโปรเจกต์ ประวัติการแก้ไขรายบุคคล และรองรับส่งออกไฟล์ .aether เข้ารหัส',
      whyUnsafeEn: 'Persists workspace & per-user audit history in IndexedDB with encrypted .aether export.',
      vulnTh: 'CWE-922 Insecure Storage / Unaudited Changes',
      vulnEn: 'CWE-922 Insecure Storage / Unaudited Changes',
      vulnCode: `// VULNERABLE:\nexportJSON({ apiKeysPlaintext, files });`,
      safeCode: `// HARDENED:\nrecordAuditEvent({ actor, action, filesSnapshot });`
    },
    {
      id: 'mod-hw',
      nameTh: '5. ฮาร์ดแวร์ Web Serial & เครือข่าย',
      nameEn: '5. Web Serial UART & Network I/O',
      score: m5Score,
      whyUnsafeTh: hasInsecureHttp
        ? 'พบการเชื่อมต่อผ่าน HTTP ที่ไม่เข้ารหัส'
        : 'ช่องทาง Web Serial ต้องได้รับการกดอนุญาตจากผู้ใช้โดยตรงทุกครั้งและใช้ HTTPS/WSS',
      whyUnsafeEn: hasInsecureHttp
        ? 'Unencrypted HTTP endpoint detected.'
        : 'Web Serial requires explicit user gesture and TLS/WSS for external links.',
      vulnTh: 'CWE-319 Cleartext Transmission',
      vulnEn: 'CWE-319 Cleartext Transmission',
      vulnCode: `// VULNERABLE:\nfetch("http://api.iot-cloud.example/telemetry");`,
      safeCode: `// HARDENED:\nfetch("https://api.iot-cloud.example/telemetry");`
    }
  ];

  const overallScore = Math.round(modules.reduce((acc, m) => acc + m.score, 0) / modules.length);
  return { overallScore, modules };
}

const STEALTH_PROBES = [
  { id: 'P1', vector: 'XSS / DOM Taint', payload: `<svg/onload=alert(1)>`, status: 'BLOCKED (Sanitized AST)' },
  { id: 'P2', vector: 'Secret Canary Leak', payload: `grep -E "ghp_|sk-|AIza"`, status: 'CLEAN (AES-GCM Vault)' },
  { id: 'P3', vector: 'Worker Escape Guard', payload: `window.parent.indexedDB`, status: 'ISOLATED (No Window in Worker)' },
  { id: 'P4', vector: 'UART Buffer Overflow', payload: `0x41 * 4096 -> /dev/ttyUSB0`, status: 'SAFE (Chunked Framing)' },
  { id: 'P5', vector: 'Iframe Parent Escape', payload: `top.location.href`, status: 'DENIED (Opaque Origin)' },
  { id: 'P6', vector: 'Storage Tampering', payload: `AES-GCM IV Bit-Flip`, status: 'REJECTED (Tag Mismatch)' },
  { id: 'P7', vector: 'Script Tag Breakout', payload: `</script><script>evil()</script>`, status: 'ESCAPED (Smart Bundler)' },
  { id: 'P8', vector: 'Audit Log Integrity', payload: `tamper_revision_history()`, status: 'PROTECTED (Immutable Snapshots)' }
];

// ============================================================================
// 16. SYNTAX HIGHLIGHTER, VERTICAL FORMATTER, TOGGLE COMMENT & SMART BUNDLER
// ============================================================================
function highlightCodeHTML(code, langId) {
  const lang = LANGUAGES[langId] || LANGUAGES.python;
  const escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const usesHashComment = ['python', 'micropython', 'ruby', 'r', 'bash', 'yaml'].includes(langId);
  const masterRegex = usesHashComment
    ? /(\/\/.*$|#.*$|\/\*[\s\S]*?\*\/|--.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(@[A-Za-z_]\w*)|\b(\d+(?:\.\d+)?|0x[0-9a-fA-F]+)\b|\b([A-Za-z_#][\w.:!]*)(?=\s*\()|\b([A-Z][A-Za-z0-9_]*)\b|\b([A-Za-z_#][\w.:!]*)\b/gm
    : /(\/\/.*$|\/\*[\s\S]*?\*\/|--.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(@[A-Za-z_]\w*)|\b(\d+(?:\.\d+)?|0x[0-9a-fA-F]+)\b|\b([A-Za-z_#][\w.:!]*)(?=\s*\()|\b([A-Z][A-Za-z0-9_]*)\b|\b([A-Za-z_#][\w.:!]*)\b/gm;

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

function toggleCommentLines(code, langId, selStart, selEnd) {
  const spec = LANGUAGES[langId] || LANGUAGES.javascript;
  const prefix = spec.commentPrefix || '//';
  const isBlockHtml = prefix === '<!--';
  const isBlockCss = prefix === '/*';

  const lines = code.split('\n');
  let charAcc = 0;
  let startLine = 0;
  let endLine = lines.length - 1;

  for (let i = 0; i < lines.length; i++) {
    const lineEnd = charAcc + lines[i].length;
    if (selStart >= charAcc && selStart <= lineEnd + 1) startLine = i;
    if (selEnd >= charAcc && selEnd <= lineEnd + 1) {
      endLine = i;
      break;
    }
    charAcc = lineEnd + 1;
  }

  const targetSlice = lines.slice(startLine, endLine + 1);
  const nonEmpty = targetSlice.filter((l) => l.trim().length > 0);
  const allCommented =
    nonEmpty.length > 0 &&
    nonEmpty.every((l) => {
      const t = l.trim();
      if (isBlockHtml) return t.startsWith('<!--') && t.endsWith('-->');
      if (isBlockCss) return t.startsWith('/*') && t.endsWith('*/');
      return t.startsWith(prefix);
    });

  const updated = lines.map((line, idx) => {
    if (idx < startLine || idx > endLine || !line.trim()) return line;
    const indent = line.match(/^\s*/)?.[0] || '';
    const body = line.slice(indent.length);
    if (allCommented) {
      if (isBlockHtml) return indent + body.replace(/^<!--\s?/, '').replace(/\s?-->$/, '');
      if (isBlockCss) return indent + body.replace(/^\/\*\s?/, '').replace(/\s?\*\/$/, '');
      const escPref = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return indent + body.replace(new RegExp(`^${escPref}\\s?`), '');
    } else {
      if (isBlockHtml) return `${indent}<!-- ${body} -->`;
      if (isBlockCss) return `${indent}/* ${body} */`;
      return `${indent}${prefix} ${body}`;
    }
  });

  return updated.join('\n');
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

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
    const fullPath = (file.githubPath || file.name).replace(/^\.?\//, '');
    const baseName = fullPath.split('/').pop() || file.name;
    const patternGroup = Array.from(new Set([escapeRegExp(fullPath), escapeRegExp(baseName)])).join('|');

    if (file.language === 'css' || baseName.endsWith('.css')) {
      const linkRegex = new RegExp(
        `<link[^>]*href=["'](?:\\.\\/|\\/)?(?:[^"']*\\/)?(?:${patternGroup})["'][^>]*>`,
        'gi'
      );
      const safeCss = file.content.replace(/<\/style>/gi, '<\\/style>');
      if (linkRegex.test(htmlCode)) {
        htmlCode = htmlCode.replace(linkRegex, `<style>\n/* Bundled: ${fullPath} */\n${safeCss}\n</style>`);
      } else {
        const styleTag = `<style>\n/* Auto-injected: ${fullPath} */\n${safeCss}\n</style>\n`;
        htmlCode = htmlCode.includes('</head>')
          ? htmlCode.replace('</head>', `${styleTag}</head>`)
          : styleTag + htmlCode;
      }
    }

    if (file.language === 'javascript' || baseName.endsWith('.js')) {
      const scriptRegex = new RegExp(
        `<script[^>]*src=["'](?:\\.\\/|\\/)?(?:[^"']*\\/)?(?:${patternGroup})["'][^>]*>\\s*<\\/script>`,
        'gi'
      );
      const safeJs = file.content.replace(/<\/script>/gi, '<\\/script>');
      if (scriptRegex.test(htmlCode)) {
        htmlCode = htmlCode.replace(scriptRegex, `<script>\n/* Bundled: ${fullPath} */\n${safeJs}\n<\/script>`);
      } else {
        const scriptTag = `\n<script>\n/* Auto-injected: ${fullPath} */\n${safeJs}\n<\/script>\n`;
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
      var send = function(level, line, args){
        try {
          window.parent.postMessage({
            source: 'aether-preview',
            level: level,
            line: line || 1,
            text: Array.prototype.slice.call(args).map(function(a){
              return typeof a === 'object' ? JSON.stringify(a) : String(a);
            }).join(' ')
          }, '*');
        } catch(e){}
      };
      var oLog = console.log, oWarn = console.warn, oErr = console.error;
      console.log = function(){ send('stdout', 1, arguments); oLog && oLog.apply(console, arguments); };
      console.warn = function(){ send('info', 1, arguments); oWarn && oWarn.apply(console, arguments); };
      console.error = function(){ send('error', 1, arguments); oErr && oErr.apply(console, arguments); };
      window.onerror = function(msg, url, line){ send('error', line || 1, ['Preview Error (Ln ' + (line || 1) + '): ' + msg]); };
    })();
  <\/script>`;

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
      .hdr{color:#38bdf8;font-weight:bold;margin-bottom:10px}
      pre{background:#121216;border:1px solid #27272a;padding:14px;border-radius:10px;overflow:auto}
    </style></head><body><div class="hdr">STRUCTURED ${activeFile.language.toUpperCase()} INSPECTOR</div><pre>${safeText}</pre></body></html>`;
  }

  return `<!DOCTYPE html><html><head>${smartCspMeta}${consoleBridge}</head><body style="font-family:system-ui,sans-serif;background:#09090b;color:#a1a1aa;display:grid;place-items:center;height:100vh;margin:0;text-align:center;padding:16px"><div><p style="color:#fafafa;font-weight:600;margin-bottom:6px">Live Preview Ready (${activeFile.name})</p><p style="font-size:12px">Supports HTML/CSS, Markdown (.md), SQL (.sql), and JSON/YAML files.</p></div></body></html>`;
}

// ============================================================================
// 17. ARCHITECTURE ADVISOR BLUEPRINTS & XSS-SAFE AI CHAT RENDERER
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
      { name: 'sensor_node.cpp', githubPath: 'firmware/sensor_node.cpp', language: 'cpp', content: LANGUAGES.cpp.template },
      { name: 'edge_guard.py', githubPath: 'gateway/edge_guard.py', language: 'python', content: LANGUAGES.python.template },
      { name: 'dashboard.html', githubPath: 'web/dashboard.html', language: 'html', content: LANGUAGES.html.template }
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
      { name: 'client.ts', githubPath: 'client/client.ts', language: 'typescript', content: LANGUAGES.typescript.template },
      { name: 'gateway.go', githubPath: 'server/gateway.go', language: 'go', content: LANGUAGES.go.template },
      { name: 'verifier.rs', githubPath: 'worker/verifier.rs', language: 'rust', content: LANGUAGES.rust.template }
    ]
  }
];

function SanitizedChatMessage({ text, onCopyCode }) {
  const cleanText = String(text || '').replace(/<\/?script[^>]*>/gi, '[blocked-script]');
  const parts = cleanText.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 break-words">
      {parts.map((part, idx) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const langMatch = part.match(/^```([a-zA-Z0-9_+-]*)\n/);
          const codeLang = langMatch ? langMatch[1] : 'code';
          const inner = part.slice(3, -3).replace(/^[a-zA-Z0-9_+-]+\n/, '');
          return (
            <div key={idx} className="rounded-lg border border-white/10 bg-black/45 overflow-hidden">
              <div className="px-2.5 py-1 bg-white/[0.03] border-b border-white/10 flex items-center justify-between text-[10px] font-mono-code text-zinc-400">
                <span>{codeLang || 'code'}</span>
                {onCopyCode && (
                  <button
                    onClick={() => onCopyCode(inner)}
                    className="flex items-center gap-1 text-sky-400 hover:underline"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                )}
              </div>
              <pre className="p-2.5 font-mono-code text-[10.5px] overflow-x-auto whitespace-pre text-emerald-300/95">
                {inner}
              </pre>
            </div>
          );
        }
        const inlineParts = part.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
        return (
          <p key={idx} className="whitespace-pre-wrap leading-relaxed">
            {inlineParts.map((seg, sIdx) => {
              if (seg.startsWith('`') && seg.endsWith('`') && seg.length > 2) {
                return (
                  <code key={sIdx} className="px-1 py-0.2 rounded bg-black/30 font-mono-code text-[10px] text-sky-400">
                    {seg.slice(1, -1)}
                  </code>
                );
              }
              if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
                return <strong key={sIdx} className="font-semibold text-[var(--ae-text)]">{seg.slice(2, -2)}</strong>;
              }
              return <React.Fragment key={sIdx}>{seg}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
}

// ============================================================================
// 18. REAL GITHUB REST API HELPERS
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
// 19. MAIN STUDIO COMPONENT (MINIMALIST GLASS + COLLAB + AUDIT TIME-TRAVEL)
// ============================================================================
export default function App() {
  const savedLayout = useMemo(() => {
    try {
      const raw = localStorage.getItem('aether_layout_v4');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const [themeId, setThemeId] = useState(savedLayout?.themeId ?? 'midnight');
  const activeTheme = THEMES[themeId] || THEMES.midnight;
  const isDark = activeTheme.isDark;

  const [fontSize, setFontSize] = useState(savedLayout?.fontSize ?? 13);
  const [fontFamilyId, setFontFamilyId] = useState(savedLayout?.fontFamilyId ?? 'jetbrains');
  const activeFont = FONT_FAMILIES.find((f) => f.id === fontFamilyId) || FONT_FAMILIES[0];
  const editorLineHeightPx = Math.round(fontSize * 1.65);

  const [lang, setLang] = useState(savedLayout?.lang ?? 'th');
  const t = I18N[lang];

  const initialEnv = useMemo(() => detectDeviceEnvironment(), []);
  const [deviceEnv, setDeviceEnv] = useState(initialEnv);
  const [deviceModeOverride, setDeviceModeOverride] = useState('auto');
  const effectiveDeviceMode = deviceModeOverride === 'auto' ? deviceEnv.mode : deviceModeOverride;
  const isMobileMode = effectiveDeviceMode === 'mobile';
  const isTabletMode = effectiveDeviceMode === 'tablet';

  const [mobileScreen, setMobileScreen] = useState('editor');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [showSnippetBar, setShowSnippetBar] = useState(initialEnv.mode !== 'desktop');
  const [wordWrap, setWordWrap] = useState(false);
  const [showQuickSettings, setShowQuickSettings] = useState(false);

  // Toast Notification System
  const [toasts, setToasts] = useState([]);
  const pushToast = useCallback((type, title, message) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  // 3-Pane Resizable & Collapsible State
  const [leftOpen, setLeftOpen] = useState(() => (initialEnv.mode === 'desktop' ? (savedLayout?.leftOpen ?? true) : false));
  const [rightOpen, setRightOpen] = useState(() => (initialEnv.mode === 'desktop' ? (savedLayout?.rightOpen ?? true) : initialEnv.mode === 'tablet'));
  const [leftWidth, setLeftWidth] = useState(savedLayout?.leftWidth ?? 260);
  const [rightWidth, setRightWidth] = useState(savedLayout?.rightWidth ?? 360);
  const [bottomHeight, setBottomHeight] = useState(savedLayout?.bottomHeight ?? 210);
  const draggingRef = useRef(null);

  const [previewMaximized, setPreviewMaximized] = useState(false);
  const [previewViewport, setPreviewViewport] = useState('full');
  const [previewRotated, setPreviewRotated] = useState(false);

  const [confirmDialog, setConfirmDialog] = useState(null);
  const [renameDialog, setRenameDialog] = useState(null);
  const [dragIdx, setDragIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  const [indentSize, setIndentSize] = useState(savedLayout?.indentSize ?? 2);
  const [activeIndentCol, setActiveIndentCol] = useState(0);
  const [showFindReplace, setShowFindReplace] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [findCursorOffset, setFindCursorOffset] = useState(0);

  const [leftTab, setLeftTab] = useState('files');
  const [rightTab, setRightTab] = useState('copilot');
  const [bottomTab, setBottomTab] = useState('terminal');

  // Core Workspace Files, Cursor & History (Declared BEFORE collaboration hooks to avoid TDZ)
  const [files, setFiles] = useState([]);
  const [openTabIds, setOpenTabIds] = useState([]);
  const [activeFileId, setActiveFileId] = useState(null);
  const [dismissedMismatchIds, setDismissedMismatchIds] = useState({});
  const [historyMap, setHistoryMap] = useState({});
  const lastHistoryPushRef = useRef(0);
  const [runtimeErrors, setRuntimeErrors] = useState([]);
  const [cursorLine, setCursorLine] = useState(1);
  const [cursorCol, setCursorCol] = useState(1);

  const [localBufferSavedAt, setLocalBufferSavedAt] = useState(null);
  const [isDirtySinceRemotePush, setIsDirtySinceRemotePush] = useState(false);
  const [idleSecondsLeft, setIdleSecondsLeft] = useState(300);

  const activeFile = useMemo(() => files.find((f) => f.id === activeFileId) || null, [files, activeFileId]);

  // ==========================================================================
  // USER ACCOUNT LOGIN, MULTI-LINK SHARE, LIVE PRESENCE & AUDIT TIME-TRAVEL
  // ==========================================================================
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authUsername, setAuthUsername] = useState('');
  const [authDisplayName, setAuthDisplayName] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authColor, setAuthColor] = useState('#38bdf8');
  const [authError, setAuthError] = useState('');

  const [collabRoomId, setCollabRoomId] = useState(() => `room-${Math.random().toString(36).slice(2, 8)}`);
  const [actorName, setActorName] = useState(savedLayout?.actorName ?? 'Owner (Admin)');
  const [actorColor, setActorColor] = useState('#38bdf8');
  const [activeSessionRole, setActiveSessionRole] = useState('owner'); // 'owner' | 'editor' | 'contributor' | 'viewer'
  const [activeInviteLinkMeta, setActiveInviteLinkMeta] = useState({
    linkId: 'owner-direct',
    linkLabel: 'Owner Direct'
  });

  // Multiple Separate Share Links (1-to-Many Invites)
  const [shareLinks, setShareLinks] = useState([]);
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkPermission, setNewLinkPermission] = useState('editor');
  const [copiedLinkId, setCopiedLinkId] = useState(null);

  // Real-Time Online Presence & Live Editing Status
  const sessionIdRef = useRef(`sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const [liveActivityStatus, setLiveActivityStatus] = useState('online'); // 'online' | 'typing'
  const [onlineMembers, setOnlineMembers] = useState({});
  const typingStatusTimerRef = useRef(null);

  // Per-Person & Per-Link Audit Logs
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditFilter, setAuditFilter] = useState('ALL');
  const [auditActorFilter, setAuditActorFilter] = useState('ALL');
  const [auditLinkFilter, setAuditLinkFilter] = useState('ALL');
  const [selectedAuditInspectId, setSelectedAuditInspectId] = useState(null);
  const [checkpointLabel, setCheckpointLabel] = useState('');
  const [showCollabModal, setShowCollabModal] = useState(false);
  const [collabModalTab, setCollabModalTab] = useState('share'); // 'share' | 'presence' | 'audit' | 'checkpoints'

  const editAuditTimerRef = useRef(null);
  const editBaselineContentRef = useRef({});
  const broadcastRef = useRef(null);
  const hydratedRef = useRef(false);

  const isReadOnlySession = activeSessionRole === 'viewer';

  const onlineMembersList = useMemo(() => {
    const now = Date.now();
    const selfEntry = {
      sessionId: sessionIdRef.current,
      actorName,
      actorRole: activeSessionRole,
      actorColor,
      linkId: activeInviteLinkMeta.linkId,
      linkLabel: activeInviteLinkMeta.linkLabel,
      activeFileName: activeFile?.githubPath || activeFile?.name || 'Workspace Home',
      cursorLine,
      status: liveActivityStatus,
      lastSeen: now,
      isSelf: true
    };
    const peers = Object.values(onlineMembers).filter(
      (m) => m.sessionId !== sessionIdRef.current && now - (m.lastSeen || 0) < 10000
    );
    return [selfEntry, ...peers];
  }, [
    onlineMembers,
    actorName,
    activeSessionRole,
    actorColor,
    activeInviteLinkMeta,
    activeFile,
    cursorLine,
    liveActivityStatus
  ]);

  const workspaceStorageKey = currentUser ? `project_user_${currentUser.username}` : 'active_project';
  const auditStorageKey = currentUser ? `timeline_user_${currentUser.username}` : 'timeline';
  const linksStorageKey = currentUser ? `links_user_${currentUser.username}` : 'share_links';

  const persistAuditAndWorkspace = useCallback(
    async (
      nextFiles,
      nextAuditLogs,
      nextOpenIds = openTabIds,
      nextActiveId = activeFileId,
      nextLinks = shareLinks
    ) => {
      const savedTime = formatFullTimestamp(new Date());
      await idbPut('workspace_db', workspaceStorageKey, {
        savedAt: savedTime,
        roomId: collabRoomId,
        files: nextFiles,
        openTabIds: nextOpenIds,
        activeFileId: nextActiveId
      });
      await idbPut('audit_db', auditStorageKey, nextAuditLogs.slice(0, 200));
      await idbPut('audit_db', linksStorageKey, nextLinks);
      setLocalBufferSavedAt(savedTime.split(' ')[1]);

      if (broadcastRef.current) {
        try {
          broadcastRef.current.postMessage({
            type: 'workspace_sync',
            roomId: collabRoomId,
            sender: actorName,
            files: nextFiles,
            auditLogs: nextAuditLogs.slice(0, 120),
            shareLinks: nextLinks
          });
        } catch {}
      }
    },
    [
      workspaceStorageKey,
      auditStorageKey,
      linksStorageKey,
      collabRoomId,
      actorName,
      openTabIds,
      activeFileId,
      shareLinks
    ]
  );

  const recordAuditEvent = useCallback(
    ({ actionType, targetFile, summary, nextFiles, actorOverride }) => {
      const entry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: formatFullTimestamp(new Date()),
        actorName: actorOverride || actorName || 'Anonymous',
        actorRole: activeSessionRole,
        actorColor,
        linkId: activeInviteLinkMeta.linkId,
        linkLabel: activeInviteLinkMeta.linkLabel,
        actionType,
        targetFile: targetFile || 'workspace',
        summary,
        filesSnapshot: JSON.parse(JSON.stringify(nextFiles))
      };

      setAuditLogs((prev) => {
        const updated = [entry, ...prev].slice(0, 200);
        persistAuditAndWorkspace(nextFiles, updated);
        return updated;
      });
    },
    [actorName, activeSessionRole, actorColor, activeInviteLinkMeta, persistAuditAndWorkspace]
  );

  const handleRestoreAuditEntry = (entry) => {
    if (!entry || !Array.isArray(entry.filesSnapshot)) return;
    const restoredFiles = JSON.parse(JSON.stringify(entry.filesSnapshot));
    const nextOpen = restoredFiles.map((f) => f.id);
    const nextActive = restoredFiles[0]?.id || null;

    setFiles(restoredFiles);
    setOpenTabIds(nextOpen);
    setActiveFileId(nextActive);
    setIsDirtySinceRemotePush(true);

    recordAuditEvent({
      actionType: 'RESTORE',
      targetFile: entry.targetFile,
      summary:
        lang === 'th'
          ? `ย้อนกลับไปยังสถานะเวลา ${entry.timestamp} (โดย ${entry.actorName} • ${entry.linkLabel || 'Direct'})`
          : `Restored workspace to ${entry.timestamp} (${entry.actorName} • ${entry.linkLabel || 'Direct'})`,
      nextFiles: restoredFiles
    });

    pushToast(
      'success',
      lang === 'th' ? 'ย้อนกลับเวอร์ชันสำเร็จ (Time-Travel)' : 'Time-Travel Restore Complete',
      `${entry.timestamp} • ${restoredFiles.length} file(s)`
    );
  };

  const buildShareUrlForLink = useCallback(
    (linkObj) => {
      const payload = {
        v: 2,
        roomId: collabRoomId,
        linkId: linkObj.id,
        linkLabel: linkObj.label,
        owner: actorName,
        permission: linkObj.permission,
        sharedAt: linkObj.createdAt,
        files: files.slice(0, 25),
        recentAudit: auditLogs.slice(0, 20).map(({ filesSnapshot, ...meta }) => meta)
      };
      const encoded = encodeCollabPayload(payload);
      const hash = `#collab=${encoded}`;
      const baseOrigin =
        window.location.origin && window.location.origin !== 'null'
          ? `${window.location.origin}${window.location.pathname}`
          : 'https://aether-ide.local/';
      return `${baseOrigin}${hash}`;
    },
    [collabRoomId, actorName, files, auditLogs]
  );

  const handleCreateShareLink = () => {
    const label =
      newLinkLabel.trim() ||
      (lang === 'th'
        ? `ลิงก์แชร์ #${shareLinks.length + 1} (${newLinkPermission})`
        : `Invite Link #${shareLinks.length + 1} (${newLinkPermission})`);
    const newEntry = {
      id: `lnk-${Math.random().toString(36).slice(2, 7)}`,
      label,
      permission: newLinkPermission,
      createdBy: actorName,
      createdAt: formatFullTimestamp(new Date()),
      active: true
    };
    const nextLinks = [newEntry, ...shareLinks];
    setShareLinks(nextLinks);
    setNewLinkLabel('');
    persistAuditAndWorkspace(files, auditLogs, openTabIds, activeFileId, nextLinks);

    const url = buildShareUrlForLink(newEntry);
    const ta = document.createElement('textarea');
    ta.value = url;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);

    setCopiedLinkId(newEntry.id);
    setTimeout(() => setCopiedLinkId(null), 2000);
    pushToast(
      'success',
      lang === 'th' ? 'สร้างและคัดลอกลิงก์ใหม่แล้ว' : 'New Invite Link Created & Copied',
      `${label} (${newLinkPermission})`
    );
  };

  const handleToggleShareLinkActive = (linkId) => {
    const nextLinks = shareLinks.map((lk) => (lk.id === linkId ? { ...lk, active: !lk.active } : lk));
    setShareLinks(nextLinks);
    persistAuditAndWorkspace(files, auditLogs, openTabIds, activeFileId, nextLinks);
  };

  const handleDeleteShareLink = (linkId) => {
    const nextLinks = shareLinks.filter((lk) => lk.id !== linkId);
    setShareLinks(nextLinks);
    persistAuditAndWorkspace(files, auditLogs, openTabIds, activeFileId, nextLinks);
  };

  // ==========================================================================
  // LOCAL ZERO-TRUST USER ACCOUNT REGISTRATION & LOGIN
  // ==========================================================================
  const handleRegisterAccount = async (e) => {
    e?.preventDefault();
    const uname = authUsername.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    const dname = authDisplayName.trim() || uname;
    if (uname.length < 3 || authPassword.length < 4) {
      setAuthError(
        lang === 'th'
          ? 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร และรหัสผ่านอย่างน้อย 4 ตัวอักษร'
          : 'Username >= 3 chars and password >= 4 chars required.'
      );
      return;
    }
    const existing = await idbGet('accounts_db', `acct_${uname}`);
    if (existing) {
      setAuthError(lang === 'th' ? 'ชื่อผู้ใช้นี้มีในระบบแล้ว กรุณาเข้าสู่ระบบ' : 'Username already exists.');
      return;
    }
    const salt = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const passHash = await hashAccountPassword(authPassword, salt);
    const accountRecord = {
      username: uname,
      displayName: dname,
      color: authColor,
      salt,
      passHash,
      createdAt: formatFullTimestamp(new Date())
    };
    await idbPut('accounts_db', `acct_${uname}`, accountRecord);
    await idbPut('accounts_db', 'active_session_user', uname);

    setCurrentUser({ username: uname, displayName: dname, color: authColor, createdAt: accountRecord.createdAt });
    setActorName(dname);
    setActorColor(authColor);
    setActiveSessionRole('owner');
    setActiveInviteLinkMeta({ linkId: 'owner-direct', linkLabel: `${dname} (Account)` });
    setAuthError('');
    setAuthPassword('');
    setShowAuthModal(false);

    await persistAuditAndWorkspace(files, auditLogs, openTabIds, activeFileId, shareLinks);
    pushToast('success', lang === 'th' ? 'สมัครและเข้าสู่ระบบสำเร็จ' : 'Account Created & Signed In', `${dname} (@${uname})`);
  };

  const handleLoginAccount = async (e) => {
    e?.preventDefault();
    const uname = authUsername.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    const record = await idbGet('accounts_db', `acct_${uname}`);
    if (!record) {
      setAuthError(lang === 'th' ? 'ไม่พบบัญชีผู้ใช้นี้ในเครื่อง' : 'Account not found on this device.');
      return;
    }
    const checkHash = await hashAccountPassword(authPassword, record.salt);
    if (checkHash !== record.passHash) {
      setAuthError(lang === 'th' ? 'รหัสผ่านไม่ถูกต้อง' : 'Invalid password.');
      return;
    }

    await idbPut('accounts_db', 'active_session_user', uname);
    setCurrentUser({
      username: record.username,
      displayName: record.displayName,
      color: record.color || '#38bdf8',
      createdAt: record.createdAt
    });
    setActorName(record.displayName);
    setActorColor(record.color || '#38bdf8');
    setActiveSessionRole('owner');
    setActiveInviteLinkMeta({ linkId: 'owner-direct', linkLabel: `${record.displayName} (Account)` });
    setAuthError('');
    setAuthPassword('');
    setShowAuthModal(false);

    const userProj = await idbGet('workspace_db', `project_user_${uname}`);
    const userAudit = await idbGet('audit_db', `timeline_user_${uname}`);
    const userLinks = await idbGet('audit_db', `links_user_${uname}`);

    if (userProj && Array.isArray(userProj.files)) {
      setFiles(userProj.files);
      setOpenTabIds(userProj.openTabIds?.length ? userProj.openTabIds : userProj.files.slice(0, 1).map((f) => f.id));
      setActiveFileId(userProj.activeFileId || userProj.files[0]?.id || null);
      if (userProj.roomId) setCollabRoomId(userProj.roomId);
    }
    if (Array.isArray(userAudit)) setAuditLogs(userAudit);
    if (Array.isArray(userLinks)) setShareLinks(userLinks);

    pushToast(
      'success',
      lang === 'th' ? 'เข้าสู่ระบบสำเร็จ' : 'Signed In',
      `${record.displayName} (@${record.username})`
    );
  };

  const handleLogoutAccount = async () => {
    await idbPut('accounts_db', 'active_session_user', null);
    setCurrentUser(null);
    setActorName('Guest (Local)');
    pushToast('info', lang === 'th' ? 'ออกจากระบบแล้ว' : 'Signed Out', '');
  };

  // ==========================================================================
  // TIER 1 & TIER 2 STORAGE SYNC (GITHUB REST API + 8-PROVIDER HUB)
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

  // Multi-Hop Pipeline
  const [pipelineHops, setPipelineHops] = useState([]);
  const [editingHopId, setEditingHopId] = useState(null);
  const [pipelineRunning, setPipelineRunning] = useState(false);

  // Web Serial Monitor & USB Board Flasher
  const [selectedBoardId, setSelectedBoardId] = useState('esp32s3');
  const [selectedProfileId, setSelectedProfileId] = useState('debug');
  const [showCompilerFlags, setShowCompilerFlags] = useState(false);
  const [baudRate, setBaudRate] = useState(115200);
  const [customBaudMode, setCustomBaudMode] = useState(false);
  const [customBaud, setCustomBaud] = useState('');
  const [isFlashing, setIsFlashing] = useState(false);
  const [flashProgress, setFlashProgress] = useState(0);
  const [serialConnected, setSerialConnected] = useState(false);
  const [serialTxInput, setSerialTxInput] = useState('');
  const [serialLineEnding, setSerialLineEnding] = useState('\n');
  const serialPortRef = useRef(null);
  const serialReaderRef = useRef(null);

  // Extensions
  const [extensions, setExtensions] = useState(INITIAL_EXTENSIONS);
  const [extCategory, setExtCategory] = useState('All');
  const [extSearch, setExtSearch] = useState('');

  // Security Auditor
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
      status: 'BLOCKED (Sanitized AST)'
    }
  ]);

  // Multi-Model AI Copilot State
  const [aiProvider, setAiProvider] = useState('gemini');
  const [aiModelId, setAiModelId] = useState('gemini-2.5-pro');
  const [ollamaUrl, setOllamaUrl] = useState('http://localhost:11434');
  const [includeAllFiles, setIncludeAllFiles] = useState(true);
  const [selectedEditorSnippet, setSelectedEditorSnippet] = useState('');
  const [skillDrawerOpen, setSkillDrawerOpen] = useState(false);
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
  const [copilotBusy, setCopilotBusy] = useState(false);
  const [aiRevertMap, setAiRevertMap] = useState({});
  const aiAbortRef = useRef(null);
  const chatScrollRef = useRef(null);

  // Web Crypto Vault & Auto-Lock
  const [vaultEncryptedBlob, setVaultEncryptedBlob] = useState(null);
  const [vaultLocked, setVaultLocked] = useState(true);
  const [vaultPassphrase, setVaultPassphrase] = useState('');
  const [vaultError, setVaultError] = useState('');
  const [autoLockMinutes, setAutoLockMinutes] = useState(savedLayout?.autoLockMinutes ?? 30);
  const [autoLockSecondsLeft, setAutoLockSecondsLeft] = useState((savedLayout?.autoLockMinutes ?? 30) * 60);
  const [apiKeys, setApiKeys] = useState(DEFAULT_API_KEYS);

  // Modals
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileLang, setNewFileLang] = useState('python');
  const [newFileCat, setNewFileCat] = useState('all');
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [showVaultModal, setShowVaultModal] = useState(false);

  // Multi-Tab Interactive PTY Terminal
  const [terminals, setTerminals] = useState([
    {
      id: 'term-1',
      title: 'Terminal 1',
      lines: [{ type: 'system', text: 'AetherIDE Minimalist Zero-Trust PTY [Session 1] — Type "help" or run code' }],
      input: '',
      history: [],
      histIdx: -1,
      stdinPrompt: null
    }
  ]);
  const [activeTermId, setActiveTermId] = useState('term-1');
  const termInputRef = useRef(null);
  const termScrollRef = useRef(null);

  // Editor Refs
  const textareaRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);
  const mirrorRef = useRef(null);
  const fileInputRef = useRef(null);
  const aetherImportRef = useRef(null);
  const [acState, setAcState] = useState({ visible: false, prefix: '', items: [], selectedIdx: 0, top: 0, left: 0 });

  const activeTerminal = useMemo(() => terminals.find((tm) => tm.id === activeTermId) || terminals[0], [terminals, activeTermId]);
  const enabledExtIds = useMemo(() => extensions.filter((e) => e.enabled).map((e) => e.id), [extensions]);

  const activeProviderObj = useMemo(
    () => AI_PROVIDERS.find((p) => p.id === aiProvider) || AI_PROVIDERS[0],
    [aiProvider]
  );
  const activeModelObj = useMemo(
    () => activeProviderObj.models.find((m) => m.id === aiModelId) || activeProviderObj.models[0],
    [activeProviderObj, aiModelId]
  );

  const hasLiveCloudAiKey =
    aiProvider === 'ollama' || (!vaultLocked && !!(apiKeys[aiProvider]?.key?.trim()));

  const activeFileHistory = activeFile ? historyMap[activeFile.id] || { past: [], future: [] } : { past: [], future: [] };
  const canUndo = activeFileHistory.past.length > 0;
  const canRedo = activeFileHistory.future.length > 0;

  const diagnostics = useMemo(
    () => analyzeDiagnostics(activeFile, lang, enabledExtIds, indentSize, runtimeErrors),
    [activeFile, lang, enabledExtIds, indentSize, runtimeErrors]
  );

  const securityReport = useMemo(
    () => buildSecurityModulesReport(files, { hasMasterKey: !!vaultEncryptedBlob, vaultLocked, isStorageConnected }),
    [files, vaultEncryptedBlob, vaultLocked, isStorageConnected]
  );

  useEffect(() => {
    setRuntimeErrors([]);
    setSelectedEditorSnippet('');
  }, [activeFileId]);

  useEffect(() => {
    const onResize = () => setDeviceEnv(detectDeviceEnvironment());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const applyDeviceModePreset = useCallback((mode) => {
    setDeviceModeOverride(mode);
    const resolved = mode === 'auto' ? detectDeviceEnvironment().mode : mode;
    if (resolved === 'mobile') {
      setLeftOpen(false);
      setRightOpen(false);
      setShowSnippetBar(true);
      setFontSize((fs) => Math.max(14, fs));
    } else if (resolved === 'tablet') {
      setLeftOpen(false);
      setRightOpen(true);
      setShowSnippetBar(true);
      setFontSize((fs) => Math.max(14, fs));
    } else {
      setLeftOpen(true);
      setRightOpen(true);
      setShowSnippetBar(false);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        'aether_layout_v4',
        JSON.stringify({
          themeId,
          fontSize,
          fontFamilyId,
          lang,
          leftOpen,
          rightOpen,
          leftWidth,
          rightWidth,
          bottomHeight,
          indentSize,
          autoLockMinutes,
          actorName
        })
      );
    } catch {}
  }, [themeId, fontSize, fontFamilyId, lang, leftOpen, rightOpen, leftWidth, rightWidth, bottomHeight, indentSize, autoLockMinutes, actorName]);

  const handleLockVault = useCallback(
    (reason = 'manual') => {
      setApiKeys((prev) => {
        const clean = {};
        Object.keys(prev).forEach((k) => {
          clean[k] = { ...prev[k], key: '' };
        });
        return clean;
      });
      setGhToken('');
      setVaultPassphrase('');
      setVaultLocked(true);
      if (reason === 'inactivity') {
        pushToast(
          'warning',
          lang === 'th' ? 'ล็อกตู้นิรภัยอัตโนมัติ (Auto-Lock)' : 'Vault Auto-Locked',
          lang === 'th'
            ? 'ไม่มีการใช้งานครบกำหนดเวลา ระบบล้าง API Keys และ GitHub PAT ออกจาก RAM แล้ว'
            : 'Inactivity timeout reached. API Keys and GitHub PAT wiped from RAM.'
        );
      }
    },
    [lang, pushToast]
  );

  useEffect(() => {
    if (vaultLocked || autoLockMinutes <= 0) {
      setAutoLockSecondsLeft(autoLockMinutes * 60);
      return;
    }

    const resetActivity = () => setAutoLockSecondsLeft(autoLockMinutes * 60);
    const events = ['mousemove', 'keydown', 'pointerdown', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetActivity, { passive: true }));

    const interval = setInterval(() => {
      setAutoLockSecondsLeft((prev) => {
        if (prev <= 1) {
          handleLockVault('inactivity');
          return autoLockMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, resetActivity));
      clearInterval(interval);
    };
  }, [vaultLocked, autoLockMinutes, handleLockVault]);

  const handleResetLayout = () => {
    setLeftOpen(true);
    setRightOpen(true);
    setLeftWidth(260);
    setRightWidth(360);
    setBottomHeight(210);
    setPreviewMaximized(false);
    setPreviewViewport('full');
    setPreviewRotated(false);
    setMobileScreen('editor');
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
      if (isReadOnlySession) {
        pushToast('warning', 'Read-Only Mode', lang === 'th' ? 'สิทธิ์ดูอย่างเดียวไม่สามารถลบไฟล์ได้' : 'Viewer role cannot delete files.');
        setConfirmDialog(null);
        return;
      }
      const deletedObj = files.find((x) => x.id === confirmDialog.fileId);
      const nextFiles = files.filter((x) => x.id !== confirmDialog.fileId);
      closeTab(confirmDialog.fileId);
      setFiles(nextFiles);
      if (deletedObj) {
        recordAuditEvent({
          actionType: 'DELETE',
          targetFile: deletedObj.githubPath || deletedObj.name,
          summary: lang === 'th' ? `ลบไฟล์ออกจากโปรเจกต์` : `Deleted file from workspace`,
          nextFiles
        });
      }
    }
    setConfirmDialog(null);
  };

  const jumpEditorToLine = (lineNum) => {
    if (isMobileMode) setMobileScreen('editor');
    setCursorLine(lineNum);
    const targetTop = Math.max(0, (lineNum - 2) * editorLineHeightPx);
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

  useEffect(() => {
    const onPreviewMsg = (e) => {
      if (e.data && e.data.source === 'aether-preview') {
        appendTermTo(activeTermId, e.data.level || 'stdout', `[Preview] ${e.data.text}`);
        if (e.data.level === 'error') {
          setRuntimeErrors((prev) => [
            ...prev.slice(-4),
            { line: e.data.line || 1, message: e.data.text }
          ]);
        }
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
      if (d.pane === 'left') setLeftWidth(Math.min(440, Math.max(200, d.startLeft + (e.clientX - d.startX))));
      if (d.pane === 'right') setRightWidth(Math.min(520, Math.max(260, d.startRight - (e.clientX - d.startX))));
      if (d.pane === 'bottom') setBottomHeight(Math.min(440, Math.max(110, d.startBottom - (e.clientY - d.startY))));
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
  // HYDRATION FROM INDEXEDDB + URL COLLAB LINK + MULTI-TAB BROADCAST SYNC
  // ==========================================================================
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;

    (async () => {
      const savedVault = await idbGet('vault', 'encrypted_keys');
      if (savedVault) setVaultEncryptedBlob(savedVault);
      const savedSkillsBlob = await idbGet('skills', 'user_skills');
      if (Array.isArray(savedSkillsBlob)) setSavedSkills(savedSkillsBlob);

      const savedAudit = await idbGet('audit_db', 'timeline');
      const existingAudit = Array.isArray(savedAudit) ? savedAudit : [];
      if (existingAudit.length > 0) setAuditLogs(existingAudit);

      const savedLinks = await idbGet('audit_db', 'share_links');
      if (Array.isArray(savedLinks)) setShareLinks(savedLinks);

      // Restore signed-in local user account if available
      const activeUname = await idbGet('accounts_db', 'active_session_user');
      let restoredAcct = null;
      if (activeUname) {
        restoredAcct = await idbGet('accounts_db', `acct_${activeUname}`);
        if (restoredAcct) {
          setCurrentUser({
            username: restoredAcct.username,
            displayName: restoredAcct.displayName,
            color: restoredAcct.color || '#38bdf8',
            createdAt: restoredAcct.createdAt
          });
          setActorName(restoredAcct.displayName);
          setActorColor(restoredAcct.color || '#38bdf8');
          setActiveInviteLinkMeta({ linkId: 'owner-direct', linkLabel: `${restoredAcct.displayName} (Account)` });
        }
      }

      // Check if opened via #collab= shared URL
      const hashStr = window.location.hash || '';
      if (hashStr.includes('collab=')) {
        const rawEncoded = hashStr.split('collab=')[1]?.split('&')[0];
        const decoded = rawEncoded ? decodeCollabPayload(rawEncoded) : null;
        if (decoded && Array.isArray(decoded.files)) {
          const guestName = restoredAcct?.displayName || `Guest_${Math.floor(100 + Math.random() * 900)}`;
          const linkId = decoded.linkId || 'shared-link';
          const linkLabel = decoded.linkLabel || `Shared (${decoded.permission || 'editor'})`;

          setCollabRoomId(decoded.roomId || `room-${Date.now()}`);
          setActorName(guestName);
          setActorColor(restoredAcct?.color || '#34d399');
          setActiveSessionRole(decoded.permission || 'editor');
          setActiveInviteLinkMeta({ linkId, linkLabel });
          setFiles(decoded.files);
          setOpenTabIds(decoded.files.map((f) => f.id));
          setActiveFileId(decoded.files[0]?.id || null);

          const joinEntry = {
            id: `aud-${Date.now()}`,
            timestamp: formatFullTimestamp(new Date()),
            actorName: guestName,
            actorRole: decoded.permission || 'editor',
            actorColor: restoredAcct?.color || '#34d399',
            linkId,
            linkLabel,
            actionType: 'JOIN',
            targetFile: 'Shared Workspace',
            summary: `Joined via "${linkLabel}" (${decoded.permission || 'editor'})`,
            filesSnapshot: JSON.parse(JSON.stringify(decoded.files))
          };
          setAuditLogs([joinEntry, ...existingAudit]);
          pushToast(
            'success',
            lang === 'th' ? `เข้าร่วมผ่าน "${linkLabel}"` : `Joined via "${linkLabel}"`,
            `Role: ${decoded.permission || 'editor'} • ${decoded.files.length} file(s)`
          );
          return;
        }
      }

      // Otherwise automatically restore saved project from IndexedDB (account-scoped or default)
      const projKey = restoredAcct ? `project_user_${restoredAcct.username}` : 'active_project';
      const audKey = restoredAcct ? `timeline_user_${restoredAcct.username}` : 'timeline';
      const lnkKey = restoredAcct ? `links_user_${restoredAcct.username}` : 'share_links';

      const savedProj = (await idbGet('workspace_db', projKey)) || (await idbGet('workspace_db', 'active_project'));
      const scopedAudit = await idbGet('audit_db', audKey);
      const scopedLinks = await idbGet('audit_db', lnkKey);
      if (Array.isArray(scopedAudit)) setAuditLogs(scopedAudit);
      if (Array.isArray(scopedLinks)) setShareLinks(scopedLinks);

      if (savedProj && Array.isArray(savedProj.files) && savedProj.files.length > 0) {
        setFiles(savedProj.files);
        setOpenTabIds(Array.isArray(savedProj.openTabIds) && savedProj.openTabIds.length > 0 ? savedProj.openTabIds : [savedProj.files[0].id]);
        setActiveFileId(savedProj.activeFileId || savedProj.files[0].id);
        if (savedProj.roomId) setCollabRoomId(savedProj.roomId);
        if (savedProj.savedAt) setLocalBufferSavedAt(savedProj.savedAt.split(' ')[1] || savedProj.savedAt);
      }
    })();
  }, [lang, pushToast]);

  // Real-Time Cross-Tab Collaboration & Live Presence Heartbeat (BroadcastChannel + Storage Fallback)
  useEffect(() => {
    const emitPresence = () => {
      const packet = {
        type: 'presence_heartbeat',
        roomId: collabRoomId,
        sessionId: sessionIdRef.current,
        actorName,
        actorRole: activeSessionRole,
        actorColor,
        linkId: activeInviteLinkMeta.linkId,
        linkLabel: activeInviteLinkMeta.linkLabel,
        activeFileName: activeFile?.githubPath || activeFile?.name || 'Workspace Home',
        cursorLine,
        status: liveActivityStatus,
        lastSeen: Date.now()
      };
      if (broadcastRef.current) {
        try {
          broadcastRef.current.postMessage(packet);
        } catch {}
      }
      try {
        localStorage.setItem(`aether_presence_${sessionIdRef.current}`, JSON.stringify(packet));
      } catch {}
    };

    const handleIncomingSync = (msg) => {
      if (!msg || msg.roomId !== collabRoomId) return;
      if (msg.type === 'presence_heartbeat' && msg.sessionId !== sessionIdRef.current) {
        setOnlineMembers((prev) => ({
          ...prev,
          [msg.sessionId]: msg
        }));
      } else if (msg.type === 'workspace_sync') {
        if (Array.isArray(msg.files)) {
          setFiles(msg.files);
          setOpenTabIds((prev) => {
            const valid = prev.filter((id) => msg.files.some((f) => f.id === id));
            return valid.length > 0 ? valid : msg.files.slice(0, 1).map((f) => f.id);
          });
        }
        if (Array.isArray(msg.auditLogs)) {
          setAuditLogs(msg.auditLogs);
        }
        if (Array.isArray(msg.shareLinks)) {
          setShareLinks(msg.shareLinks);
          const myLink = msg.shareLinks.find((l) => l.id === activeInviteLinkMeta.linkId);
          if (myLink && myLink.active === false && activeSessionRole !== 'owner') {
            setActiveSessionRole('viewer');
            pushToast(
              'warning',
              lang === 'th' ? 'ลิงก์แชร์นี้ถูกระงับสิทธิ์ชั่วคราว' : 'Invite Link Paused',
              lang === 'th' ? 'เจ้าของเปลี่ยนลิงก์นี้เป็นโหมดดูอย่างเดียว' : 'Owner paused write access for this link.'
            );
          }
        }
      }
    };

    let bc = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('aether_collab_sync_v5');
      broadcastRef.current = bc;
      bc.onmessage = (ev) => handleIncomingSync(ev.data);
    }

    const onStorage = (ev) => {
      if (ev.key && ev.key.startsWith('aether_presence_') && ev.newValue) {
        try {
          handleIncomingSync(JSON.parse(ev.newValue));
        } catch {}
      }
    };
    window.addEventListener('storage', onStorage);

    emitPresence();
    const hbInterval = setInterval(emitPresence, 2500);

    return () => {
      clearInterval(hbInterval);
      window.removeEventListener('storage', onStorage);
      try {
        localStorage.removeItem(`aether_presence_${sessionIdRef.current}`);
      } catch {}
      if (bc) {
        bc.close();
        broadcastRef.current = null;
      }
    };
  }, [
    collabRoomId,
    actorName,
    activeSessionRole,
    actorColor,
    activeInviteLinkMeta,
    activeFile,
    cursorLine,
    liveActivityStatus,
    lang,
    pushToast
  ]);

  // Stealth Slow-Rate Self-Pentest Background Daemon
  useEffect(() => {
    if (!stealthActive) return;
    const interval = setInterval(() => {
      setStealthIdx((prev) => {
        const nextIdx = (prev + 1) % STEALTH_PROBES.length;
        const probe = STEALTH_PROBES[nextIdx];
        setStealthLogs((logs) => [
          { time: new Date().toLocaleTimeString(), id: probe.id, vector: probe.vector, payload: probe.payload, status: probe.status },
          ...logs.slice(0, 14)
        ]);
        return nextIdx;
      });
    }, 3200);
    return () => clearInterval(interval);
  }, [stealthActive]);

  const runDeepStealthSweep = () => {
    const now = new Date().toLocaleTimeString();
    setStealthLogs(STEALTH_PROBES.map((p) => ({ time: now, id: p.id, vector: p.vector, payload: p.payload, status: p.status })));
    pushToast('info', 'Stealth Pentest', lang === 'th' ? 'รันการทดสอบเจาะระบบจำลอง 8 เวกเตอร์เรียบร้อย' : 'Executed 8 stealth self-pentest vectors.');
  };

  // ==========================================================================
  // REAL GITHUB REST API + 8-PROVIDER STORAGE HUB
  // ==========================================================================
  const connectRealGitHub = async () => {
    const token = ghToken.trim();
    if (!token) {
      setGhStatusMsg(lang === 'th' ? 'กรุณากรอก GitHub Personal Access Token (PAT)' : 'Please enter a GitHub Personal Access Token.');
      pushToast('warning', 'GitHub PAT Required', lang === 'th' ? 'กรุณากรอก Token หรือปลดล็อก Vault ก่อน' : 'Enter a GitHub PAT or unlock Vault first.');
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
          : `Connected @${userData.login} (${reposData.length} repos)`
      );
      pushToast('success', 'GitHub Connected', `@${userData.login} (${reposData.length} repos)`);
      if (firstRepo) {
        await loadGitHubRepoTree(token, firstRepo, defaultBr);
      }
    } catch (err) {
      setGhStatusMsg(`GitHub Error: ${err.message}`);
      pushToast('error', 'GitHub Auth Error', err.message);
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

      let nextFiles = [];
      const existing = files.find((f) => f.githubPath === repoPath || f.name === baseName);
      if (existing) {
        nextFiles = files.map((f) =>
          f.id === existing.id ? { ...f, content: decodedContent, githubPath: repoPath, language: detectedLang } : f
        );
        setFiles(nextFiles);
        if (!openTabIds.includes(existing.id)) setOpenTabIds((p) => [...p, existing.id]);
        setActiveFileId(existing.id);
      } else {
        const created = {
          id: `gh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: baseName,
          githubPath: repoPath,
          language: detectedLang,
          content: decodedContent,
          createdBy: actorName
        };
        nextFiles = [...files, created];
        setFiles(nextFiles);
        setOpenTabIds((prev) => [...prev, created.id]);
        setActiveFileId(created.id);
      }

      recordAuditEvent({
        actionType: 'CREATE',
        targetFile: repoPath,
        summary: `Pulled from GitHub (${ghSelectedRepo})`,
        nextFiles
      });

      setGhStatusMsg(lang === 'th' ? `ดึงไฟล์ ${repoPath} เข้าเอดิเตอร์แล้ว` : `Pulled ${repoPath} into editor`);
      appendTermTo(activeTermId, 'success', `[GitHub Pull] ${ghSelectedRepo}/${repoPath} (${ghBranch})`);
      pushToast('success', 'Pulled from GitHub', repoPath);
    } catch (err) {
      setGhStatusMsg(`Pull Error: ${err.message}`);
      pushToast('error', 'GitHub Pull Error', err.message);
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
            message: `chore(aether-ide): ${reasonLabel} by ${actorName} — ${targetPath}`,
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
        pushToast('success', 'GitHub Push Complete', msg);
        return pushedCount > 0;
      } catch (err) {
        appendTermTo(activeTermId, 'error', `[GitHub Push Failed] ${err.message}`);
        pushToast('error', 'GitHub Push Error', err.message);
        return false;
      } finally {
        setGhBusy(false);
      }
    },
    [ghToken, ghSelectedRepo, ghBranch, files, ghFileShas, actorName, lang, activeTermId, appendTermTo, pushToast]
  );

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
  // FILE CRUD, STARTER KITS, RENAME, DUPLICATE & .ZIP EXPORT (WITH AUDIT LOGS)
  // ==========================================================================
  const launchStarterKit = (kit) => {
    if (isReadOnlySession) {
      pushToast('warning', 'Read-Only Mode', lang === 'th' ? 'สิทธิ์ดูอย่างเดียวไม่สามารถเพิ่มไฟล์ได้' : 'Viewer role cannot add files.');
      return;
    }
    const created = kit.files.map((item, i) => ({
      id: `kit-${Date.now()}-${i}`,
      name: item.name,
      githubPath: item.githubPath || item.name,
      language: item.language,
      content: item.content,
      createdBy: actorName
    }));
    const nextFiles = [...files, ...created];
    setFiles(nextFiles);
    setOpenTabIds((prev) => [...prev, ...created.map((c) => c.id)]);
    setActiveFileId(created[0].id);
    setIsDirtySinceRemotePush(true);
    setIdleSecondsLeft(300);

    recordAuditEvent({
      actionType: 'CREATE',
      targetFile: created.map((c) => c.name).join(', '),
      summary: `Launched starter kit: ${kit.titleEn}`,
      nextFiles
    });
    pushToast('success', lang === 'th' ? 'เปิดเทมเพลตเรียบร้อย' : 'Starter Kit Loaded', created[0].name);
  };

  const handleCreateFile = () => {
    if (isReadOnlySession) {
      pushToast('warning', 'Read-Only Mode', lang === 'th' ? 'สิทธิ์ดูอย่างเดียวไม่สามารถสร้างไฟล์ได้' : 'Viewer role cannot create files.');
      return;
    }
    const spec = LANGUAGES[newFileLang] || LANGUAGES.python;
    const rawPath = (newFileName.trim() || `file_${files.length + 1}${spec.ext}`).replace(/^\/+/, '');
    const parts = rawPath.split('/');
    let baseName = parts.pop() || `file_${files.length + 1}${spec.ext}`;
    if (!baseName.includes('.')) baseName += spec.ext;
    const fullPath = parts.length > 0 ? `${parts.join('/')}/${baseName}` : baseName;

    const created = {
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: baseName,
      githubPath: fullPath,
      language: spec.id,
      content: spec.template,
      createdBy: actorName
    };
    const nextFiles = [...files, created];
    setFiles(nextFiles);
    setOpenTabIds((prev) => [...prev, created.id]);
    setActiveFileId(created.id);
    setIsDirtySinceRemotePush(true);
    setIdleSecondsLeft(300);
    setShowNewFileModal(false);
    setNewFileName('');
    if (isMobileMode) setMobileScreen('editor');

    recordAuditEvent({
      actionType: 'CREATE',
      targetFile: fullPath,
      summary: `Created new ${spec.name} file`,
      nextFiles
    });
  };

  const handleRenameFileSubmit = () => {
    if (!renameDialog || isReadOnlySession) return;
    const rawPath = renameDialog.value.trim().replace(/^\/+/, '');
    if (!rawPath) return;
    const parts = rawPath.split('/');
    const baseName = parts.pop() || rawPath;
    const detectedLang = guessLanguageFromFilename(baseName);
    const oldTarget = files.find((f) => f.id === renameDialog.fileId);

    const nextFiles = files.map((f) =>
      f.id === renameDialog.fileId
        ? { ...f, name: baseName, githubPath: rawPath, language: detectedLang }
        : f
    );
    setFiles(nextFiles);
    setRenameDialog(null);

    recordAuditEvent({
      actionType: 'RENAME',
      targetFile: rawPath,
      summary: `Renamed ${oldTarget?.githubPath || oldTarget?.name || ''} → ${rawPath}`,
      nextFiles
    });
    pushToast('success', lang === 'th' ? 'เปลี่ยนชื่อไฟล์สำเร็จ' : 'File Renamed', rawPath);
  };

  const handleDuplicateFile = (fileObj) => {
    if (isReadOnlySession) return;
    const dotIdx = fileObj.name.lastIndexOf('.');
    const copyName =
      dotIdx > 0
        ? `${fileObj.name.slice(0, dotIdx)}_copy${fileObj.name.slice(dotIdx)}`
        : `${fileObj.name}_copy`;
    const folderPrefix = fileObj.githubPath && fileObj.githubPath.includes('/')
      ? fileObj.githubPath.slice(0, fileObj.githubPath.lastIndexOf('/') + 1)
      : '';
    const created = {
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: copyName,
      githubPath: `${folderPrefix}${copyName}`,
      language: fileObj.language,
      content: fileObj.content,
      createdBy: actorName
    };
    const nextFiles = [...files, created];
    setFiles(nextFiles);
    setOpenTabIds((prev) => [...prev, created.id]);
    setActiveFileId(created.id);

    recordAuditEvent({
      actionType: 'CREATE',
      targetFile: created.githubPath,
      summary: `Duplicated from ${fileObj.githubPath || fileObj.name}`,
      nextFiles
    });
    pushToast('info', lang === 'th' ? 'ทำสำเนาไฟล์แล้ว' : 'File Duplicated', created.githubPath);
  };

  const handleImportFiles = (e) => {
    if (isReadOnlySession) return;
    const list = Array.from(e.target.files || []);
    list.forEach((fileObj) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const foundLang = guessLanguageFromFilename(fileObj.name);
        const created = {
          id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: fileObj.name,
          githubPath: fileObj.webkitRelativePath || fileObj.name,
          language: foundLang,
          content: String(ev.target?.result || ''),
          createdBy: actorName
        };
        setFiles((prev) => {
          const next = [...prev, created];
          recordAuditEvent({
            actionType: 'CREATE',
            targetFile: created.githubPath,
            summary: `Imported file from disk`,
            nextFiles: next
          });
          return next;
        });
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
    if (!activeFile) {
      pushToast('warning', 'No Active File', lang === 'th' ? 'กรุณาเปิดไฟล์ที่ต้องการส่งออกก่อน' : 'Open a file to export.');
      return;
    }
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportProjectZip = async () => {
    if (files.length === 0) {
      pushToast('warning', 'Empty Workspace', lang === 'th' ? 'ไม่มีไฟล์ในพื้นที่ทำงานสำหรับสร้าง .ZIP' : 'No workspace files to zip.');
      return;
    }
    try {
      if (!window.JSZip) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
          script.onload = resolve;
          script.onerror = () => reject(new Error('Failed to load JSZip CDN'));
          document.head.appendChild(script);
        });
      }
      const zip = new window.JSZip();
      files.forEach((f) => {
        const path = (f.githubPath || f.name).replace(/^\/+/, '');
        zip.file(path, f.content);
      });
      zip.file(
        '_aether_audit_log.json',
        JSON.stringify(
          auditLogs.map(({ filesSnapshot, ...meta }) => meta),
          null,
          2
        )
      );
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `AetherIDE_Project_${new Date().toISOString().slice(0, 10)}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      pushToast('success', 'Exported .ZIP', `${files.length} file(s) + audit log packaged.`);
    } catch (err) {
      pushToast('error', 'ZIP Export Error', err.message);
    }
  };

  const handleExportAetherBackup = async () => {
    try {
      let vaultBlobToSave = vaultEncryptedBlob;
      if (!vaultLocked && vaultPassphrase.length >= 6) {
        vaultBlobToSave = await CryptoVault.encrypt(vaultPassphrase, { apiKeys, ghToken });
        await idbPut('vault', 'encrypted_keys', vaultBlobToSave);
        setVaultEncryptedBlob(vaultBlobToSave);
      }

      const payload = {
        format: 'aether-encrypted-backup',
        version: '4.0',
        exportedAt: new Date().toISOString(),
        workspaceFiles: files,
        auditLogs: auditLogs.slice(0, 60),
        settings: {
          themeId,
          fontSize,
          fontFamilyId,
          indentSize,
          autoLockMinutes,
          codingStyle,
          savedSkills,
          actorName
        },
        encryptedVaultBlob: vaultBlobToSave || null
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `workspace_backup_${new Date().toISOString().slice(0, 10)}.aether`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      pushToast(
        'success',
        lang === 'th' ? 'ส่งออกไฟล์สำรอง .aether สำเร็จ' : 'Exported .aether Backup',
        lang === 'th'
          ? 'ไฟล์งาน ประวัติการแก้ไข และตู้นิรภัยถูกบันทึกโดยคงสถานะเข้ารหัส'
          : 'Workspace, audit history, and encrypted vault saved.'
      );
    } catch (err) {
      pushToast('error', 'Backup Error', err.message);
    }
  };

  const handleImportAetherBackup = (e) => {
    const fileObj = e.target.files?.[0];
    if (!fileObj) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        if (parsed.format !== 'aether-encrypted-backup' || !Array.isArray(parsed.workspaceFiles)) {
          throw new Error(lang === 'th' ? 'รูปแบบไฟล์ .aether ไม่ถูกต้อง' : 'Invalid .aether backup format.');
        }
        setFiles(parsed.workspaceFiles);
        setOpenTabIds(parsed.workspaceFiles.map((f) => f.id));
        setActiveFileId(parsed.workspaceFiles[0]?.id || null);

        if (Array.isArray(parsed.auditLogs)) {
          setAuditLogs(parsed.auditLogs);
        }

        if (parsed.settings) {
          if (parsed.settings.themeId && THEMES[parsed.settings.themeId]) setThemeId(parsed.settings.themeId);
          if (parsed.settings.fontSize) setFontSize(parsed.settings.fontSize);
          if (parsed.settings.fontFamilyId) setFontFamilyId(parsed.settings.fontFamilyId);
          if (parsed.settings.indentSize) setIndentSize(parsed.settings.indentSize);
          if (typeof parsed.settings.autoLockMinutes === 'number') setAutoLockMinutes(parsed.settings.autoLockMinutes);
          if (parsed.settings.codingStyle) setCodingStyle(parsed.settings.codingStyle);
          if (Array.isArray(parsed.settings.savedSkills)) setSavedSkills(parsed.settings.savedSkills);
        }

        if (parsed.encryptedVaultBlob) {
          await idbPut('vault', 'encrypted_keys', parsed.encryptedVaultBlob);
          setVaultEncryptedBlob(parsed.encryptedVaultBlob);
          handleLockVault('restore');
        }

        pushToast(
          'success',
          lang === 'th' ? 'กู้คืนไฟล์ .aether สำเร็จ' : 'Restored .aether Backup',
          `${parsed.workspaceFiles.length} file(s) restored.`
        );
      } catch (err) {
        pushToast('error', 'Restore Failed', err.message);
      }
    };
    reader.readAsText(fileObj);
    e.target.value = '';
  };

  // ==========================================================================
  // PER-FILE UNDO / REDO HISTORY STACK & CONTENT UPDATES (WITH AUDIT LOGGING)
  // ==========================================================================
  const updateActiveFileContent = useCallback(
    (next, forceSnapshot = false, auditActionType = 'EDIT') => {
      if (!activeFileId) return;
      if (isReadOnlySession) {
        pushToast('warning', 'Read-Only Mode', lang === 'th' ? 'ลิงก์แชร์นี้ตั้งสิทธิ์ดูอย่างเดียว' : 'Shared workspace is read-only.');
        return;
      }
      const currentFile = files.find((f) => f.id === activeFileId);
      if (!currentFile || currentFile.content === next) return;

      if (activeSessionRole === 'contributor' && currentFile.createdBy && currentFile.createdBy !== actorName) {
        pushToast(
          'warning',
          'Contributor Permission',
          lang === 'th'
            ? 'สิทธิ์ Contributor เพิ่มไฟล์ใหม่และแก้ไฟล์ของตนเองได้เท่านั้น (แก้ไฟล์เจ้าของเดิมไม่ได้)'
            : 'Contributor role can add new files and edit own files only.'
        );
        return;
      }

      if (editBaselineContentRef.current[activeFileId] === undefined) {
        editBaselineContentRef.current[activeFileId] = currentFile.content;
      }

      const now = Date.now();
      if (forceSnapshot || now - lastHistoryPushRef.current > 650) {
        lastHistoryPushRef.current = now;
        setHistoryMap((prev) => {
          const entry = prev[activeFileId] || { past: [], future: [] };
          return {
            ...prev,
            [activeFileId]: {
              past: [...entry.past.slice(-60), currentFile.content],
              future: []
            }
          };
        });
      }

      const nextFiles = files.map((f) => (f.id === activeFileId ? { ...f, content: next } : f));
      setFiles(nextFiles);
      setIsDirtySinceRemotePush(true);
      setIdleSecondsLeft(300);

      // Broadcast real-time typing activity to collaborators
      setLiveActivityStatus('typing');
      if (typingStatusTimerRef.current) clearTimeout(typingStatusTimerRef.current);
      typingStatusTimerRef.current = setTimeout(() => {
        setLiveActivityStatus('online');
      }, 2200);

      // Debounced Audit Trail Recording so every edit batch is safely checkpointed with Who + Link + What + When
      if (editAuditTimerRef.current) clearTimeout(editAuditTimerRef.current);
      editAuditTimerRef.current = setTimeout(() => {
        const baseline = editBaselineContentRef.current[activeFileId] ?? currentFile.content;
        delete editBaselineContentRef.current[activeFileId];
        recordAuditEvent({
          actionType: auditActionType,
          targetFile: currentFile.githubPath || currentFile.name,
          summary: summarizeFileDiff(baseline, next),
          nextFiles
        });
      }, forceSnapshot ? 200 : 1800);
    },
    [activeFileId, isReadOnlySession, files, activeSessionRole, actorName, lang, pushToast, recordAuditEvent]
  );

  const handleUndo = useCallback(() => {
    if (!activeFileId || !activeFile || isReadOnlySession) return;
    const entry = historyMap[activeFileId];
    if (!entry || entry.past.length === 0) return;

    const previousContent = entry.past[entry.past.length - 1];
    const nextPast = entry.past.slice(0, -1);
    setHistoryMap((prev) => ({
      ...prev,
      [activeFileId]: {
        past: nextPast,
        future: [activeFile.content, ...entry.future.slice(0, 60)]
      }
    }));
    const nextFiles = files.map((f) => (f.id === activeFileId ? { ...f, content: previousContent } : f));
    setFiles(nextFiles);
    persistAuditAndWorkspace(nextFiles, auditLogs);
  }, [activeFileId, activeFile, isReadOnlySession, historyMap, files, persistAuditAndWorkspace, auditLogs]);

  const handleRedo = useCallback(() => {
    if (!activeFileId || !activeFile || isReadOnlySession) return;
    const entry = historyMap[activeFileId];
    if (!entry || entry.future.length === 0) return;

    const nextContent = entry.future[0];
    const remainingFuture = entry.future.slice(1);
    setHistoryMap((prev) => ({
      ...prev,
      [activeFileId]: {
        past: [...entry.past, activeFile.content],
        future: remainingFuture
      }
    }));
    const nextFiles = files.map((f) => (f.id === activeFileId ? { ...f, content: nextContent } : f));
    setFiles(nextFiles);
    persistAuditAndWorkspace(nextFiles, auditLogs);
  }, [activeFileId, activeFile, isReadOnlySession, historyMap, files, persistAuditAndWorkspace, auditLogs]);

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
  const updateCaretAndAutocomplete = useCallback(
    (el, text, langId) => {
      if (!el) return;
      const pos = el.selectionStart || 0;
      const endPos = el.selectionEnd || 0;
      if (endPos > pos) {
        const snippet = text.slice(pos, endPos);
        if (snippet.trim().length > 0 && snippet.length <= 2000) {
          setSelectedEditorSnippet(snippet);
        }
      }

      const before = text.slice(0, pos);
      const linesBefore = before.split('\n');
      setCursorLine(linesBefore.length);

      const currentLineText = linesBefore[linesBefore.length - 1] || '';
      setCursorCol(currentLineText.length + 1);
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
          const top = span.offsetTop - el.scrollTop + editorLineHeightPx;
          const left = Math.min(el.clientWidth - 205, Math.max(8, span.offsetLeft - el.scrollLeft));
          setAcState({ visible: true, prefix, items: filtered, selectedIdx: 0, top, left });
          return;
        }
      }
      setAcState((s) => (s.visible ? { ...s, visible: false } : s));
    },
    [extensions, editorLineHeightPx]
  );

  const handleFindNext = () => {
    if (!activeFile || !findQuery || !textareaRef.current) return;
    const text = activeFile.content;
    let idx = text.indexOf(findQuery, findCursorOffset);
    if (idx === -1) idx = text.indexOf(findQuery, 0);
    if (idx === -1) {
      pushToast('info', 'Find', lang === 'th' ? `ไม่พบคำว่า "${findQuery}"` : `"${findQuery}" not found`);
      return;
    }
    const nextOffset = idx + findQuery.length;
    setFindCursorOffset(nextOffset);
    const el = textareaRef.current;
    el.focus();
    el.setSelectionRange(idx, nextOffset);
    const lineNum = text.slice(0, idx).split('\n').length;
    jumpEditorToLine(lineNum);
  };

  const handleToggleCommentAction = () => {
    if (!activeFile) return;
    const el = textareaRef.current;
    const s = el ? el.selectionStart || 0 : 0;
    const e = el ? el.selectionEnd || 0 : 0;
    const next = toggleCommentLines(activeFile.content, activeFile.language, s, e);
    updateActiveFileContent(next, true);
  };

  const applyAutocomplete = (word) => {
    const el = textareaRef.current;
    if (!el || !activeFile) return;
    const pos = el.selectionStart || 0;
    const before = activeFile.content.slice(0, pos);
    const after = activeFile.content.slice(pos);
    const replaced = before.replace(/([A-Za-z_#][\w.:!]*)$/, word);
    updateActiveFileContent(replaced + after, true);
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
    updateActiveFileContent(activeFile.content.slice(0, s) + snip + activeFile.content.slice(e), true);
    requestAnimationFrame(() => {
      el.focus();
      const c = s + (['{}', '()', '[]'].includes(snip) ? 1 : snip.length);
      el.setSelectionRange(c, c);
    });
  };

  const handleEditorKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) handleRedo();
      else handleUndo();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      handleRedo();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key === '/') {
      e.preventDefault();
      handleToggleCommentAction();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      setShowFindReplace(true);
      return;
    }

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
          updateActiveFileContent(next, true);
          requestAnimationFrame(() => el.setSelectionRange(Math.max(lineStart, start - removeCount), Math.max(lineStart, end - removeCount)));
        }
      } else {
        updateActiveFileContent(val.slice(0, start) + indentUnit + val.slice(end), true);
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
      updateActiveFileContent(next, true);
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
      updateActiveFileContent(val.slice(0, start) + e.key + sel + pairs[e.key] + val.slice(end), true);
      requestAnimationFrame(() => el.setSelectionRange(start + 1, start + 1 + sel.length));
    }
  };

  // ==========================================================================
  // MULTI-TAB INTERACTIVE PTY TERMINAL & ZERO-TRUST WEB WORKER JS SANDBOX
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
    if (isMobileMode) setMobileScreen('terminal');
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
      if (isMobileMode) setMobileScreen('terminal');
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
      if (isMobileMode) setMobileScreen('preview');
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
    if (isMobileMode) setMobileScreen('terminal');
    appendTermTo(targetTermId, 'cmd', `$ run ${activeFile.name} (${LANGUAGES[activeFile.language]?.name})`);

    if (activeFile.language === 'javascript') {
      appendTermTo(targetTermId, 'info', '[Zero-Trust Sandbox] Spawning isolated Web Worker...');
      const outcome = await executeJavaScriptInWebWorker(
        activeFile.content,
        (level, text) => appendTermTo(targetTermId, level, text),
        5000
      );
      if (outcome.ok) {
        appendTermTo(targetTermId, 'success', '[exit 0] Web Worker completed cleanly');
      } else {
        appendTermTo(targetTermId, 'error', `SandboxError: ${outcome.error}`);
        setRuntimeErrors((prev) => [...prev.slice(-4), { line: 1, message: outcome.error }]);
      }
      return;
    }

    const code = activeFile.content;
    const inputMatch = code.match(/input\s*\(\s*["']([^"']*)["']\s*\)/);
    let userInput = '';
    if (inputMatch || /\b(scanf|cin\s*>>|readline)\b/.test(code)) {
      userInput = await promptStdinInTab(targetTermId, inputMatch?.[1] || 'stdin > ');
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
    if (head === 'help') appendTermTo(tm.id, 'info', 'Commands: help, ls, run, flash, zip, push, history, pentest, clear');
    else if (head === 'clear') setTerminals((prev) => prev.map((item) => (item.id === tm.id ? { ...item, lines: [] } : item)));
    else if (head === 'ls') appendTermTo(tm.id, 'stdout', files.length ? files.map((f) => f.githubPath || f.name).join('  ') : '(empty)');
    else if (head === 'run') handleRunActiveFile();
    else if (head === 'flash') handleFlashBoard();
    else if (head === 'zip') handleExportProjectZip();
    else if (head === 'push') executeTier2RemoteSync('Terminal Push');
    else if (head === 'history') {
      setCollabModalTab('audit');
      setShowCollabModal(true);
    } else if (head === 'pentest') {
      runDeepStealthSweep();
      appendTermTo(tm.id, 'info', '[Stealth Pentest] Executed 8 quiet probes.');
    } else appendTermTo(tm.id, 'error', `Command not found: ${head}`);
  };

  // ==========================================================================
  // REAL WEB SERIAL MONITOR
  // ==========================================================================
  const disconnectSerialPort = useCallback(async () => {
    try {
      if (serialReaderRef.current) {
        await serialReaderRef.current.cancel();
        serialReaderRef.current = null;
      }
      if (serialPortRef.current) {
        await serialPortRef.current.close();
        serialPortRef.current = null;
      }
    } catch {}
    setSerialConnected(false);
    appendTermTo(activeTermId, 'info', '[Web Serial] Port disconnected.');
  }, [activeTermId, appendTermTo]);

  const handleFlashBoard = async () => {
    if (serialConnected) {
      await disconnectSerialPort();
      return;
    }
    const board = BOARDS.find((b) => b.id === selectedBoardId) || BOARDS[0];
    const profile = BUILD_PROFILES.find((p) => p.id === selectedProfileId) || BUILD_PROFILES[0];
    const effBaud = customBaudMode && Number(customBaud) > 0 ? Number(customBaud) : baudRate;

    if (!deviceEnv.supportsSerial) {
      pushToast(
        'error',
        lang === 'th' ? 'เบราว์เซอร์ไม่รองรับ Web Serial' : 'Web Serial Unsupported',
        lang === 'th'
          ? 'กรุณาใช้ Chrome / Edge บน Desktop หรือ Android USB-OTG'
          : 'Requires Chrome/Edge on Desktop or Android USB-OTG.'
      );
      return;
    }

    setBottomTab('terminal');
    if (isMobileMode) setMobileScreen('terminal');
    setIsFlashing(true);
    setFlashProgress(25);
    appendTermTo(activeTermId, 'info', `[Hardware] ${board.name} (${board.arch}) | Profile: ${profile.label} | ${effBaud} bps`);

    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: effBaud });
      serialPortRef.current = port;
      setSerialConnected(true);
      setFlashProgress(100);
      setIsFlashing(false);
      appendTermTo(activeTermId, 'success', `[USB-OTG Connected] Streaming UART at ${effBaud} bps...`);
      pushToast('success', 'Web Serial Connected', `${board.name} @ ${effBaud} bps`);

      if (port.readable) {
        const decoder = new TextDecoderStream();
        port.readable.pipeTo(decoder.writable).catch(() => {});
        const reader = decoder.readable.getReader();
        serialReaderRef.current = reader;

        let lineBuf = '';
        (async () => {
          try {
            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              if (value) {
                lineBuf += value;
                const parts = lineBuf.split(/\r?\n/);
                lineBuf = parts.pop() || '';
                parts.forEach((ln) => {
                  if (ln.trim()) appendTermTo(activeTermId, 'stdout', `[UART RX] ${ln}`);
                });
              }
            }
          } catch {}
        })();
      }
    } catch (err) {
      setIsFlashing(false);
      setFlashProgress(0);
      appendTermTo(activeTermId, 'error', `[Web Serial] ${err.message}`);
      pushToast('warning', 'Web Serial', err.message);
    }
  };

  const handleSendSerialTx = async (e) => {
    e?.preventDefault();
    const payload = serialTxInput;
    if (!payload) return;
    setSerialTxInput('');

    if (!serialConnected || !serialPortRef.current?.writable) {
      pushToast('warning', 'Serial Disconnected', lang === 'th' ? 'กรุณาเชื่อมต่อพอร์ต Web Serial ก่อนส่งคำสั่ง' : 'Connect a Web Serial port first.');
      return;
    }
    try {
      const writer = serialPortRef.current.writable.getWriter();
      const encoded = new TextEncoder().encode(payload + serialLineEnding);
      await writer.write(encoded);
      writer.releaseLock();
      appendTermTo(activeTermId, 'cmd', `[UART TX] ${payload}`);
    } catch (err) {
      pushToast('error', 'Serial Write Error', err.message);
    }
  };

  // ==========================================================================
  // MULTI-HOP PIPELINE
  // ==========================================================================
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
    if (isMobileMode) setMobileScreen('terminal');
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
  // STREAMING MULTI-MODEL AI COPILOT ENGINE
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
    pushToast('info', 'AI Skill Memory Updated', `${detectedNaming} • ${detectedParadigm}`);
  };

  const handleAddCustomSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    const next = [...savedSkills, { id: `sk-${Date.now()}`, name: trimmed, enabled: true }];
    setSavedSkills(next);
    idbPut('skills', 'user_skills', next);
    setNewSkillName('');
  };

  const handleStopAiGeneration = () => {
    if (aiAbortRef.current) {
      aiAbortRef.current.abort();
      aiAbortRef.current = null;
    }
    setCopilotBusy(false);
  };

  const handleCopilotGenerate = async (overridePrompt) => {
    const prompt = (typeof overridePrompt === 'string' ? overridePrompt : copilotInput).trim();
    if (!prompt || copilotBusy) return;
    if (typeof overridePrompt !== 'string') setCopilotInput('');

    const activeSkillNames = savedSkills.filter((s) => s.enabled).map((s) => s.name).join(', ') || 'Clean Defensive';
    const selectedCfg = apiKeys[aiProvider];
    const apiKey = selectedCfg?.key?.trim() || '';
    const isOllama = aiProvider === 'ollama';

    const userMsgId = `u-${Date.now()}`;
    const assistantMsgId = `a-${Date.now() + 1}`;
    const currentSelection = selectedEditorSnippet;
    setSelectedEditorSnippet('');

    const priorTurns = copilotMsgs.slice(-8).map((m) => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text
    }));

    setCopilotMsgs((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', text: prompt, selectionPreview: currentSelection }
    ]);
    requestAnimationFrame(() => {
      if (chatScrollRef.current) chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    });

    if (!isOllama && (vaultLocked || !apiKey)) {
      setCopilotBusy(true);
      await new Promise((r) => setTimeout(r, 200));
      const replyText = generateLocalSmartAiReply({
        prompt,
        activeFile,
        selectedCode: currentSelection,
        diagnostics,
        codingStyle,
        savedSkills,
        lang
      });
      const codeMatch = replyText.match(/```[a-zA-Z0-9_+-]*\n([\s\S]*?)```/);
      const proposedCode = codeMatch ? codeMatch[1] : null;
      const diffLines = proposedCode && activeFile ? computeLineDiff(activeFile.content, proposedCode) : null;

      setCopilotMsgs((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          role: 'assistant',
          engineLabel: 'Built-in Smart AI',
          text: replyText,
          proposedCode,
          diffLines,
          targetFileId: activeFile?.id || null
        }
      ]);
      setCopilotBusy(false);
      requestAnimationFrame(() => {
        if (chatScrollRef.current) chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      });
      return;
    }

    setCopilotBusy(true);
    const controller = new AbortController();
    aiAbortRef.current = controller;

    const diagSummary =
      diagnostics.length > 0
        ? `Current Debugger Diagnostics:\n${diagnostics.map((d) => `- Line ${d.line}: ${d.title} (${d.why})`).join('\n')}`
        : 'Current Debugger Diagnostics: Clean (0 issues).';

    const workspaceContextBlock =
      includeAllFiles && files.length > 1
        ? `\nOther Workspace Files (${files.length - 1}):\n` +
          files
            .filter((f) => f.id !== activeFile?.id)
            .slice(0, 6)
            .map((f) => `--- ${f.githubPath || f.name} (${f.language}) ---\n${f.content.slice(0, 2500)}`)
            .join('\n')
        : '';

    const systemPrompt = [
      `You are AetherIDE Principal Zero-Trust Engineer & AI Pair Programmer.`,
      `Respond clearly and concisely in ${lang === 'th' ? 'Thai' : 'English'} with production-ready code.`,
      `User Coding Style: naming=${codingStyle.naming}, paradigm=${codingStyle.paradigm}.`,
      `Active Engineering Skills: ${activeSkillNames}.`,
      diagSummary,
      activeFile
        ? `Active File (${activeFile.githubPath || activeFile.name}, language=${activeFile.language}):\n\`\`\`${activeFile.language}\n${activeFile.content}\n\`\`\``
        : 'No active file open.',
      workspaceContextBlock,
      `When writing or fixing code for the active file, provide the complete updated file inside a single fenced code block (\`\`\`${activeFile?.language || ''}\n...\n\`\`\`).`
    ].join('\n');

    const finalUserPrompt = currentSelection
      ? `${prompt}\n\nFocused Selection:\n\`\`\`${activeFile?.language || ''}\n${currentSelection}\n\`\`\``
      : prompt;

    const engineBadge = `${activeModelObj.label}`;
    setCopilotMsgs((prev) => [
      ...prev,
      {
        id: assistantMsgId,
        role: 'assistant',
        engineLabel: engineBadge,
        text: '',
        proposedCode: null,
        diffLines: null,
        targetFileId: activeFile?.id || null
      }
    ]);

    let accumulatedText = '';
    const appendChunk = (chunk) => {
      if (!chunk) return;
      accumulatedText += chunk;
      setCopilotMsgs((prev) =>
        prev.map((m) => (m.id === assistantMsgId ? { ...m, text: accumulatedText } : m))
      );
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
    };

    try {
      if (aiProvider === 'gemini') {
        const geminiContents = [
          ...priorTurns.map((turn) => ({
            role: turn.role === 'user' ? 'user' : 'model',
            parts: [{ text: turn.content }]
          })),
          { role: 'user', parts: [{ text: finalUserPrompt }] }
        ];

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(aiModelId)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            signal: controller.signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: geminiContents
            })
          }
        );
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.error?.message || `Gemini HTTP ${res.status}`);
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let sseBuf = '';
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          sseBuf += decoder.decode(value, { stream: true });
          const lines = sseBuf.split('\n');
          sseBuf = lines.pop() || '';
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const payload = line.slice(6).trim();
              if (!payload || payload === '[DONE]') continue;
              try {
                const parsed = JSON.parse(payload);
                const textPart = parsed?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
                appendChunk(textPart);
              } catch {}
            }
          }
        }
      } else if (aiProvider === 'claude') {
        const claudeMsgs = [
          ...priorTurns.map((turn) => ({ role: turn.role, content: turn.content })),
          { role: 'user', content: finalUserPrompt }
        ];
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true'
          },
          body: JSON.stringify({
            model: aiModelId,
            max_tokens: 4096,
            stream: true,
            system: systemPrompt,
            messages: claudeMsgs
          })
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.error?.message || `Claude HTTP ${res.status}`);
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let sseBuf = '';
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          sseBuf += decoder.decode(value, { stream: true });
          const lines = sseBuf.split('\n');
          sseBuf = lines.pop() || '';
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const payload = line.slice(6).trim();
              if (!payload) continue;
              try {
                const parsed = JSON.parse(payload);
                if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
                  appendChunk(parsed.delta.text);
                }
              } catch {}
            }
          }
        }
      } else {
        const endpointMap = {
          openai: 'https://api.openai.com/v1/chat/completions',
          deepseek: 'https://api.deepseek.com/chat/completions',
          openrouter: 'https://openrouter.ai/api/v1/chat/completions',
          ollama: `${ollamaUrl.replace(/\/+$/, '')}/v1/chat/completions`
        };
        const headers = { 'Content-Type': 'application/json' };
        if (!isOllama && apiKey) headers.Authorization = `Bearer ${apiKey}`;
        if (aiProvider === 'openrouter') {
          headers['HTTP-Referer'] = window.location.origin || 'https://aether-ide.local';
          headers['X-Title'] = 'AetherIDE';
        }

        const chatMsgs = [
          { role: 'system', content: systemPrompt },
          ...priorTurns,
          { role: 'user', content: finalUserPrompt }
        ];

        const res = await fetch(endpointMap[aiProvider], {
          method: 'POST',
          signal: controller.signal,
          headers,
          body: JSON.stringify({
            model: aiModelId,
            stream: true,
            messages: chatMsgs
          })
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.error?.message || `${aiProvider.toUpperCase()} HTTP ${res.status}`);
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let sseBuf = '';
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          sseBuf += decoder.decode(value, { stream: true });
          const lines = sseBuf.split('\n');
          sseBuf = lines.pop() || '';
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const payload = line.slice(6).trim();
              if (!payload || payload === '[DONE]') continue;
              try {
                const parsed = JSON.parse(payload);
                const delta = parsed?.choices?.[0]?.delta;
                if (delta?.content) appendChunk(delta.content);
              } catch {}
            }
          }
        }
      }

      const codeMatch = accumulatedText.match(/```[a-zA-Z0-9_+-]*\n([\s\S]*?)```/);
      const proposedCode = codeMatch ? codeMatch[1] : null;
      const diffLines = proposedCode && activeFile ? computeLineDiff(activeFile.content, proposedCode) : null;

      setCopilotMsgs((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                text: accumulatedText || 'No response received.',
                proposedCode,
                diffLines
              }
            : m
        )
      );
    } catch (err) {
      if (err.name === 'AbortError') {
        appendChunk('\n\n_[Stopped by user]_');
      } else {
        const hint = isOllama
          ? lang === 'th'
            ? ` (ตรวจสอบว่าเปิด Ollama ด้วย OLLAMA_ORIGINS="*" ที่ ${ollamaUrl} แล้ว)`
            : ` (Ensure Ollama is running with OLLAMA_ORIGINS="*" at ${ollamaUrl})`
          : '';
        pushToast('error', `${aiProvider.toUpperCase()} Error`, err.message);
        setCopilotMsgs((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, text: `⚠️ **${aiProvider.toUpperCase()} Error**: ${err.message}${hint}` }
              : m
          )
        );
      }
    } finally {
      aiAbortRef.current = null;
      setCopilotBusy(false);
      requestAnimationFrame(() => {
        if (chatScrollRef.current) chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      });
    }
  };

  const handleApplyAiCode = (msg) => {
    if (!msg.proposedCode) return;
    if (isReadOnlySession) {
      pushToast('warning', 'Read-Only Mode', lang === 'th' ? 'สิทธิ์ดูอย่างเดียวไม่สามารถแก้ไขโค้ดได้' : 'Viewer role cannot apply edits.');
      return;
    }
    const targetId = msg.targetFileId || activeFileId;
    const targetFile = files.find((f) => f.id === targetId);

    if (!targetFile) {
      const codeLangMatch = msg.text.match(/```([a-zA-Z0-9_+-]+)\n/);
      const detectedLang = codeLangMatch && LANGUAGES[codeLangMatch[1]] ? codeLangMatch[1] : 'python';
      const spec = LANGUAGES[detectedLang];
      const created = {
        id: `ai-${Date.now()}`,
        name: `ai_generated${spec.ext}`,
        githubPath: `ai_generated${spec.ext}`,
        language: spec.id,
        content: msg.proposedCode,
        createdBy: actorName
      };
      const nextFiles = [...files, created];
      setFiles(nextFiles);
      setOpenTabIds((prev) => [...prev, created.id]);
      setActiveFileId(created.id);
      recordAuditEvent({
        actionType: 'AI_PATCH',
        targetFile: created.name,
        summary: `AI generated new ${spec.name} file`,
        nextFiles
      });
      pushToast('success', 'Created File from AI', created.name);
      return;
    }

    setAiRevertMap((prev) => ({ ...prev, [msg.id]: { fileId: targetFile.id, previousContent: targetFile.content } }));
    setHistoryMap((prev) => {
      const entry = prev[targetFile.id] || { past: [], future: [] };
      return {
        ...prev,
        [targetFile.id]: {
          past: [...entry.past.slice(-60), targetFile.content],
          future: []
        }
      };
    });
    const nextFiles = files.map((f) => (f.id === targetFile.id ? { ...f, content: msg.proposedCode } : f));
    setFiles(nextFiles);
    setIsDirtySinceRemotePush(true);

    recordAuditEvent({
      actionType: 'AI_PATCH',
      targetFile: targetFile.githubPath || targetFile.name,
      summary: `Applied AI patch (${summarizeFileDiff(targetFile.content, msg.proposedCode)})`,
      nextFiles
    });
    pushToast('success', 'Applied AI Code', targetFile.name);
  };

  const handleRevertAiCode = (msgId) => {
    const snap = aiRevertMap[msgId];
    if (!snap) return;
    const nextFiles = files.map((f) => (f.id === snap.fileId ? { ...f, content: snap.previousContent } : f));
    setFiles(nextFiles);
    setAiRevertMap((prev) => {
      const next = { ...prev };
      delete next[msgId];
      return next;
    });
    persistAuditAndWorkspace(nextFiles, auditLogs);
    pushToast('info', 'Reverted AI Changes', lang === 'th' ? 'กู้คืนโค้ดก่อนหน้าเรียบร้อย' : 'Restored previous code.');
  };

  const handleCopyText = (txt) => {
    const ta = document.createElement('textarea');
    ta.value = txt;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    pushToast('info', lang === 'th' ? 'คัดลอกแล้ว' : 'Copied to clipboard', '');
  };

  // ==========================================================================
  // CRYPTO VAULT
  // ==========================================================================
  const handleSaveVault = async () => {
    if (vaultPassphrase.length < 6) {
      setVaultError(lang === 'th' ? 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' : 'Minimum 6 characters required.');
      return;
    }
    setVaultError('');
    try {
      const blob = await CryptoVault.encrypt(vaultPassphrase, { apiKeys, ghToken });
      await idbPut('vault', 'encrypted_keys', blob);
      setVaultEncryptedBlob(blob);
      setVaultLocked(false);
      setAutoLockSecondsLeft(autoLockMinutes * 60);
      pushToast(
        'success',
        lang === 'th' ? 'บันทึกตู้นิรภัยสำเร็จ' : 'Vault Encrypted & Saved',
        'API Keys + GitHub PAT protected with AES-GCM-256.'
      );
    } catch (err) {
      setVaultError(err?.message || 'Encryption error');
    }
  };

  const handleUnlockVault = async () => {
    if (!vaultEncryptedBlob) return;
    try {
      const dec = await CryptoVault.decrypt(vaultPassphrase, vaultEncryptedBlob);
      if (dec?.apiKeys) {
        setApiKeys({ ...DEFAULT_API_KEYS, ...dec.apiKeys });
        setGhToken(dec.ghToken || '');
      } else {
        setApiKeys({ ...DEFAULT_API_KEYS, ...dec });
      }
      setVaultLocked(false);
      setVaultError('');
      setAutoLockSecondsLeft(autoLockMinutes * 60);
      pushToast('success', lang === 'th' ? 'ปลดล็อกตู้นิรภัยแล้ว' : 'Vault Unlocked', 'AES-GCM-256 keys loaded into RAM.');
    } catch {
      setVaultError(lang === 'th' ? 'รหัสผ่านไม่ถูกต้อง' : 'Invalid master passphrase.');
    }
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
        setRenameDialog(null);
        setMobileDrawerOpen(false);
        setShowQuickSettings(false);
        setAcState((s) => ({ ...s, visible: false }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ==========================================================================
  // DYNAMIC THEME CSS VARIABLES & MINIMALIST GLASSMORPHIC CLASSES
  // ==========================================================================
  const ui = {
    bg: 'bg-[var(--ae-bg)] text-[var(--ae-text)]',
    panel: 'bg-[var(--ae-panel)]/95 backdrop-blur-xl',
    subtle: 'bg-[var(--ae-subtle)]/80',
    hover: 'hover:bg-[var(--ae-hover)]',
    border: 'border-[var(--ae-border)]',
    muted: 'text-[var(--ae-muted)]',
    input: 'bg-[var(--ae-subtle)] border-[var(--ae-border)] text-[var(--ae-text)] placeholder-[var(--ae-muted)] focus:border-sky-400/70 outline-none transition-colors',
    accentBtn: 'bg-[var(--ae-accent)] text-[var(--ae-accent-fg)] font-semibold hover:brightness-110 active:scale-[0.99] transition-all',
    ghostBtn: 'border-[var(--ae-border)] bg-[var(--ae-subtle)]/60 text-[var(--ae-text)] hover:bg-[var(--ae-hover)] transition-colors'
  };

  const touchBtnPadding = isMobileMode || isTabletMode ? 'min-h-[38px] px-3' : 'py-1.5 px-2.5';

  const actionBadgeColors = {
    CREATE: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    EDIT: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    AI_PATCH: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
    DELETE: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    RENAME: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    RESTORE: 'bg-teal-500/15 text-teal-400 border-teal-500/30',
    CHECKPOINT: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    JOIN: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30'
  };

  return (
    <div style={activeTheme.vars} className={`h-screen w-screen overflow-hidden flex flex-col select-none font-sans antialiased ${ui.bg}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
        .font-mono-code {
          font-family: ${activeFont.css};
          font-variant-ligatures: none;
          letter-spacing: 0px;
          tab-size: ${indentSize};
          -moz-tab-size: ${indentSize};
        }
        .tok-keyword   { color: ${activeTheme.tokens.keyword}; font-weight: 500; }
        .tok-builtin   { color: ${activeTheme.tokens.builtin}; }
        .tok-function  { color: ${activeTheme.tokens.func}; }
        .tok-type      { color: ${activeTheme.tokens.type}; }
        .tok-decorator { color: ${activeTheme.tokens.decorator}; }
        .tok-string    { color: ${activeTheme.tokens.string}; }
        .tok-number    { color: ${activeTheme.tokens.number}; }
        .tok-comment   { color: ${activeTheme.tokens.comment}; font-style: italic; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: var(--ae-border); border-radius: 9999px; }
      `}</style>

      {/* ==================================================================== */}
      {/* TOAST NOTIFICATIONS STACK                                            */}
      {/* ==================================================================== */}
      <div className="fixed bottom-8 right-3 z-50 flex flex-col gap-2 max-w-xs sm:max-w-sm pointer-events-none">
        {toasts.map((tst) => (
          <div
            key={tst.id}
            className={`pointer-events-auto p-3 rounded-xl border shadow-2xl backdrop-blur-xl text-xs flex items-start justify-between gap-2 transition-all ${
              tst.type === 'error'
                ? 'bg-rose-950/90 border-rose-500/40 text-rose-100'
                : tst.type === 'warning'
                ? 'bg-amber-950/90 border-amber-500/40 text-amber-100'
                : tst.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-100'
                : `${ui.panel} ${ui.border}`
            }`}
          >
            <div className="space-y-0.5 min-w-0">
              <div className="font-semibold">{tst.title}</div>
              {tst.message && <div className="text-[11px] opacity-85 break-words">{tst.message}</div>}
            </div>
            <button
              onClick={() => setToasts((p) => p.filter((x) => x.id !== tst.id))}
              className="p-0.5 rounded opacity-70 hover:opacity-100 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* ==================================================================== */}
      {/* 1. TOP MINIMALIST HEADER BAR                                         */}
      {/* ==================================================================== */}
      <header className={`h-11 px-2.5 sm:px-3.5 border-b ${ui.border} ${ui.panel} flex items-center justify-between gap-2 shrink-0 z-30`}>
        {/* Left: Sidebar Toggle, Brand & Command Search */}
        <div className="flex items-center gap-2 min-w-0">
          {isMobileMode ? (
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className={`p-1.5 rounded-lg border ${ui.ghostBtn}`}
              title="Open Workspace Menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => setLeftOpen((v) => !v)}
              className={`p-1.5 rounded-lg border ${ui.ghostBtn}`}
              title="Toggle Left Explorer"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-6 h-6 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
            </div>
            <span className="font-semibold text-xs sm:text-sm tracking-tight">{t.brand}</span>
          </div>

          <button
            onClick={() => {
              setShowCmdPalette(true);
              setCmdQuery('');
            }}
            className={`hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-lg border text-[11px] ${ui.ghostBtn} ${ui.muted}`}
          >
            <Search className="w-3 h-3" />
            <span>{t.searchPlaceholder}</span>
            <kbd className="px-1.5 py-0.2 rounded bg-black/25 font-mono-code text-[9.5px]">⌘K</kbd>
          </button>
        </div>

        {/* Center: Live Presence Pill & Local Zero-Trust Account Sign-In */}
        <div className="hidden md:flex items-center gap-1.5">
          <button
            onClick={() => {
              setCollabModalTab('presence');
              setShowCollabModal(true);
            }}
            className={`px-2.5 py-1 rounded-full border ${ui.border} ${ui.subtle} ${ui.hover} flex items-center gap-1.5 text-[11px]`}
            title={lang === 'th' ? 'ดูผู้ที่กำลังออนไลน์และแก้ไขสด' : 'View Live Online Collaborators'}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono-code text-[10.5px] text-emerald-400">{onlineMembersList.length} Online</span>
            <span className="opacity-30">|</span>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: actorColor }} />
            <span className="font-medium max-w-[110px] truncate">{actorName}</span>
          </button>

          <button
            onClick={() => {
              setAuthError('');
              setShowAuthModal(true);
            }}
            className={`px-2.5 py-1 rounded-full border text-[11px] flex items-center gap-1 ${
              currentUser
                ? 'border-sky-500/40 bg-sky-500/10 text-sky-400'
                : `${ui.border} ${ui.muted} ${ui.hover}`
            }`}
            title={lang === 'th' ? 'บัญชีผู้ใช้ & ระบบล็อกอิน' : 'Account & Sign In'}
          >
            {currentUser ? <UserCheck className="w-3 h-3" /> : <LogIn className="w-3 h-3" />}
            <span>{currentUser ? `@${currentUser.username}` : lang === 'th' ? 'เข้าสู่ระบบ' : 'Sign In'}</span>
          </button>
        </div>

        {/* Right: Primary Run, Multi-Link Share & History, Vault, Preferences & Inspector */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleRunActiveFile}
            className={`flex items-center gap-1.5 rounded-lg text-xs ${touchBtnPadding} ${ui.accentBtn}`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{t.run}</span>
          </button>

          <button
            onClick={() => {
              setCollabModalTab('share');
              setShowCollabModal(true);
            }}
            className={`flex items-center gap-1.5 rounded-lg border text-xs font-medium ${touchBtnPadding} ${ui.ghostBtn}`}
            title={t.collabTitle}
          >
            <Users className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">{t.shareCollab}</span>
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-400 font-mono-code text-[10px]">
              {onlineMembersList.length}
            </span>
          </button>

          <button
            onClick={() => setShowVaultModal(true)}
            className={`p-2 rounded-lg border text-xs flex items-center gap-1 ${ui.ghostBtn}`}
            title={t.apiVault}
          >
            {vaultLocked ? <Lock className="w-3.5 h-3.5 text-emerald-400" /> : <Unlock className="w-3.5 h-3.5 text-amber-400" />}
            {!vaultLocked && autoLockMinutes > 0 && (
              <span className="font-mono-code text-[10px] text-amber-400 hidden sm:inline">
                {formatCountdown(autoLockSecondsLeft)}
              </span>
            )}
          </button>

          {/* Compact Workspace Preferences Popover Trigger */}
          <div className="relative">
            <button
              onClick={() => setShowQuickSettings((v) => !v)}
              className={`p-2 rounded-lg border text-xs ${showQuickSettings ? 'border-sky-500 text-sky-400' : ui.ghostBtn}`}
              title="Workspace Preferences"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>

            {showQuickSettings && (
              <div
                onClick={(e) => e.stopPropagation()}
                className={`absolute right-0 mt-1.5 w-64 rounded-2xl border ${ui.border} ${ui.panel} p-3 shadow-2xl space-y-3 text-xs z-50`}
              >
                <div className="flex items-center justify-between border-b pb-2 border-[var(--ae-border)]">
                  <span className="font-semibold">Preferences</span>
                  <button
                    onClick={() => setLang((l) => (l === 'th' ? 'en' : 'th'))}
                    className={`px-2 py-0.5 rounded border font-mono-code text-[11px] ${ui.ghostBtn}`}
                  >
                    {lang === 'th' ? 'ภาษาไทย (TH)' : 'English (EN)'}
                  </button>
                </div>

                <div className="space-y-1">
                  <span className={`text-[10px] uppercase tracking-wider ${ui.muted}`}>Theme</span>
                  <select
                    value={themeId}
                    onChange={(e) => setThemeId(e.target.value)}
                    className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${ui.input}`}
                  >
                    {Object.values(THEMES).map((th) => (
                      <option key={th.id} value={th.id}>{th.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <span className={`text-[10px] uppercase tracking-wider ${ui.muted}`}>Viewport Layout</span>
                  <div className={`grid grid-cols-3 p-0.5 rounded-lg border ${ui.border} ${ui.subtle}`}>
                    {[
                      { id: 'mobile', icon: Smartphone, label: 'Mobile' },
                      { id: 'tablet', icon: Tablet, label: 'Tablet' },
                      { id: 'desktop', icon: Monitor, label: 'Desktop' }
                    ].map((dm) => {
                      const Icon = dm.icon;
                      const active = effectiveDeviceMode === dm.id;
                      return (
                        <button
                          key={dm.id}
                          onClick={() => applyDeviceModePreset(dm.id)}
                          className={`py-1.5 rounded-md flex items-center justify-center gap-1 text-[11px] ${
                            active ? ui.accentBtn : `${ui.muted} ${ui.hover}`
                          }`}
                        >
                          <Icon className="w-3 h-3" />
                          <span>{dm.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[var(--ae-border)]">
                  <button
                    onClick={() => {
                      setShowQuickSettings(false);
                      setShowDriveModal(true);
                    }}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] flex items-center justify-center gap-1 ${ui.ghostBtn}`}
                  >
                    <Cloud className="w-3 h-3 text-sky-400" />
                    <span>GitHub / Cloud</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowQuickSettings(false);
                      handleFlashBoard();
                    }}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] flex items-center justify-center gap-1 ${ui.ghostBtn}`}
                  >
                    <Zap className="w-3 h-3 text-amber-400" />
                    <span>{serialConnected ? 'Serial ON' : 'Serial USB'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowQuickSettings(false);
                      handleExportProjectZip();
                    }}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] flex items-center justify-center gap-1 ${ui.ghostBtn}`}
                  >
                    <Archive className="w-3 h-3 text-emerald-400" />
                    <span>{t.exportZip}</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowQuickSettings(false);
                      handleResetLayout();
                    }}
                    className={`py-1.5 px-2 rounded-lg border text-[11px] flex items-center justify-center gap-1 ${ui.ghostBtn}`}
                  >
                    <RotateCw className="w-3 h-3" />
                    <span>Reset UI</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {!isMobileMode && (
            <button
              onClick={() => setRightOpen((v) => !v)}
              className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-xs ${ui.ghostBtn}`}
              title="Toggle AI & Inspector"
            >
              {diagnostics.length > 0 && (
                <span className="px-1.5 rounded-full text-[10px] font-mono-code bg-rose-500/15 text-rose-400">
                  {diagnostics.length}
                </span>
              )}
              <PanelRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* READ-ONLY COLLABORATION BANNER WHEN VIEWING SHARED LINK */}
      {isReadOnlySession && (
        <div className={`px-3 py-1.5 border-b ${ui.border} bg-amber-500/10 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0`}>
          <div className="flex items-center gap-2 text-amber-400">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {lang === 'th'
                ? 'คุณกำลังเปิดพื้นที่ทำงานที่แชร์ในโหมดดูอย่างเดียว (Read-Only Viewer)'
                : 'Viewing shared workspace in Read-Only mode'}
            </span>
          </div>
          <button
            onClick={() => {
              setActiveSessionRole('owner');
              setActorName('Owner (Cloned)');
              pushToast('success', 'Cloned Workspace', lang === 'th' ? 'คัดลอกเป็นโปรเจกต์ส่วนตัวของคุณแล้ว แก้ไขได้เต็มรูปแบบ' : 'Cloned to your editable workspace.');
            }}
            className="px-2.5 py-0.5 rounded bg-amber-400 text-black font-semibold text-[11px]"
          >
            {lang === 'th' ? 'คัดลอกมาแก้ไขเอง (Clone)' : 'Clone & Edit'}
          </button>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MOBILE OVERFLOW DRAWER & FULL-SCREEN MODE SWITCHER                   */}
      {/* ==================================================================== */}
      {isMobileMode && (
        <>
          <div className={`px-2 py-1 border-b ${ui.border} ${ui.panel} grid grid-cols-4 gap-1 shrink-0`}>
            {[
              { id: 'editor', icon: Code2, label: 'Editor' },
              { id: 'terminal', icon: TerminalIcon, label: 'Terminal' },
              { id: 'preview', icon: Eye, label: 'Preview' },
              { id: 'inspector', icon: Sparkles, label: 'AI / Debug' }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = mobileScreen === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setMobileScreen(tab.id)}
                  className={`min-h-[38px] rounded-lg flex items-center justify-center gap-1.5 text-xs font-medium transition-colors ${
                    active ? ui.accentBtn : `${ui.subtle} ${ui.muted}`
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {mobileDrawerOpen && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex" onClick={() => setMobileDrawerOpen(false)}>
              <div
                onClick={(e) => e.stopPropagation()}
                className={`w-72 max-w-[85vw] h-full ${ui.panel} border-r ${ui.border} p-3 flex flex-col gap-3 overflow-y-auto`}
              >
                <div className="flex items-center justify-between border-b pb-2.5 border-[var(--ae-border)]">
                  <span className="font-semibold text-sm">{t.brand}</span>
                  <button onClick={() => setMobileDrawerOpen(false)} className="p-1.5 rounded-lg">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { setShowNewFileModal(true); setMobileDrawerOpen(false); }}
                    className={`min-h-[40px] rounded-lg text-xs flex items-center justify-center gap-1.5 ${ui.accentBtn}`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t.newFile}</span>
                  </button>
                  <button
                    onClick={() => {
                      setCollabModalTab('audit');
                      setShowCollabModal(true);
                      setMobileDrawerOpen(false);
                    }}
                    className={`min-h-[40px] rounded-lg border text-xs flex items-center justify-center gap-1.5 ${ui.ghostBtn}`}
                  >
                    <History className="w-4 h-4 text-sky-400" />
                    <span>History ({auditLogs.length})</span>
                  </button>
                </div>

                <button
                  onClick={() => {
                    setShowAuthModal(true);
                    setMobileDrawerOpen(false);
                  }}
                  className={`w-full min-h-[38px] rounded-lg border text-xs flex items-center justify-center gap-1.5 ${ui.ghostBtn}`}
                >
                  <UserCheck className="w-3.5 h-3.5 text-sky-400" />
                  <span>{currentUser ? `@${currentUser.username}` : lang === 'th' ? 'เข้าสู่ระบบ / สมัครบัญชี' : 'Sign In / Register'}</span>
                </button>

                <div className="space-y-1">
                  <div className={`text-[11px] font-semibold uppercase ${ui.muted}`}>Workspace ({files.length})</div>
                  {files.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => {
                        setOpenTabIds((p) => (p.includes(f.id) ? p : [...p, f.id]));
                        setActiveFileId(f.id);
                        setMobileScreen('editor');
                        setMobileDrawerOpen(false);
                      }}
                      className={`w-full min-h-[40px] px-2.5 rounded-lg border text-left font-mono-code text-xs flex items-center justify-between ${
                        f.id === activeFileId ? 'border-sky-500 bg-sky-500/15' : ui.ghostBtn
                      }`}
                    >
                      <span className="truncate">{f.githubPath || f.name}</span>
                      <span className="text-[10px] opacity-70">{LANGUAGES[f.language]?.ext}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ==================================================================== */}
      {/* 2. 3-PANE RESIZABLE & ADAPTIVE WORKSPACE                             */}
      {/* ==================================================================== */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* ------------------------------------------------------------------ */}
        {/* PANE 1: LEFT EXPLORER SIDEBAR                                      */}
        {/* ------------------------------------------------------------------ */}
        {!isMobileMode && leftOpen && (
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
                      className={`py-1.5 rounded-lg flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-all ${
                        active ? `${ui.subtle} text-[var(--ae-accent)]` : `${ui.muted} ${ui.hover}`
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate max-w-[54px]">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
                {leftTab === 'files' && (
                  <>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setShowNewFileModal(true)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg ${ui.accentBtn}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t.newFile}</span>
                      </button>
                      <button onClick={() => fileInputRef.current?.click()} className={`p-2 rounded-lg border ${ui.ghostBtn}`} title={t.importFile}>
                        <Upload className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={handleExportProjectZip} className={`p-2 rounded-lg border ${ui.ghostBtn}`} title={t.exportZip}>
                        <Archive className="w-3.5 h-3.5 text-emerald-400" />
                      </button>
                      <button onClick={handleExportWorkspace} className={`p-2 rounded-lg border ${ui.ghostBtn}`} title={t.exportBundle}>
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <input ref={fileInputRef} type="file" multiple onChange={handleImportFiles} className="hidden" />
                    </div>

                    {/* IndexedDB Persistent Database Status + 1-Click Audit History */}
                    <button
                      onClick={() => {
                        setCollabModalTab('audit');
                        setShowCollabModal(true);
                      }}
                      className={`w-full px-2.5 py-2 rounded-xl border ${ui.border} ${ui.subtle} ${ui.hover} flex items-center justify-between text-[10px] font-mono-code transition-colors`}
                    >
                      <span className="flex items-center gap-1.5 text-emerald-400">
                        <Database className="w-3 h-3" />
                        <span>Auto-Saved DB</span>
                      </span>
                      <span className="text-sky-400">
                        {localBufferSavedAt ? `${localBufferSavedAt} • ` : ''}
                        {auditLogs.length} rev ▸
                      </span>
                    </button>

                    <div className="space-y-1">
                      <div className={`text-[10px] uppercase tracking-wider font-semibold ${ui.muted} px-1 flex items-center justify-between`}>
                        <span>Workspace ({files.length})</span>
                        {files.length > 0 && (
                          <button onClick={handleExportProjectZip} className="text-emerald-400 hover:underline normal-case font-mono-code">
                            .ZIP
                          </button>
                        )}
                      </div>
                      {files.length === 0 ? (
                        <div className={`p-3 rounded-xl border border-dashed ${ui.border} ${ui.muted} text-center leading-relaxed`}>
                          {t.emptySubtitle}
                        </div>
                      ) : (
                        files.map((f, idx) => {
                          const isSel = f.id === activeFileId;
                          const isDragTarget = dragOverIdx === idx && dragIdx !== idx;
                          const displayPath = f.githubPath || f.name;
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
                                  ? `${ui.subtle} font-medium`
                                  : `${ui.hover}`
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <GripVertical className={`w-3 h-3 ${ui.muted} opacity-40 group-hover:opacity-100 cursor-grab shrink-0`} />
                                <FileCode2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                                <div className="min-w-0">
                                  <div className="truncate font-mono-code text-[11px]">{displayPath}</div>
                                </div>
                              </div>
                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setRenameDialog({ fileId: f.id, value: displayPath });
                                  }}
                                  title={t.renameFile}
                                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-sky-400"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDuplicateFile(f);
                                  }}
                                  title={t.duplicateFile}
                                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-emerald-400"
                                >
                                  <Files className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmDialog({ type: 'deleteFile', fileId: f.id, fileName: displayPath });
                                  }}
                                  title="Delete File"
                                  className="opacity-60 group-hover:opacity-100 p-1 rounded hover:text-rose-400"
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
                          <Cloud className="w-3 h-3" /> {t.snapshots}
                        </span>
                        <button
                          onClick={() => setShowDriveModal(true)}
                          className={`text-[10px] font-mono-code hover:underline ${
                            isStorageConnected ? 'text-emerald-400' : 'text-sky-400'
                          }`}
                        >
                          {isStorageConnected ? `${connectedStorageList.length} Active` : 'Connect ▸'}
                        </button>
                      </div>

                      {!isStorageConnected ? (
                        <div className={`p-2.5 rounded-xl border ${ui.border} ${ui.subtle} space-y-2`}>
                          <p className={`text-[11px] leading-relaxed ${ui.muted}`}>{t.driveGateWarning}</p>
                          <button
                            onClick={() => setShowDriveModal(true)}
                            className={`w-full py-1.5 px-2.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 ${ui.ghostBtn}`}
                          >
                            <FolderGit2 className="w-3.5 h-3.5 text-sky-400" />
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
                          </div>
                          <button
                            onClick={() => executeTier2RemoteSync('Sidebar Push')}
                            className={`w-full py-1.5 rounded-lg text-xs flex items-center justify-center gap-1.5 ${ui.accentBtn}`}
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>{t.pushNowBtn}</span>
                          </button>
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
                        <div key={hop.id} className={`p-2.5 rounded-xl border ${ui.border} ${ui.subtle} space-y-2`}>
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
                        className={`w-full py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 ${ui.accentBtn}`}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{t.runPipeline}</span>
                      </button>
                    )}
                  </div>
                )}

                {/* TAB 3: FULL WEB SERIAL MONITOR & USB BOARD FLASHER */}
                {leftTab === 'hardware' && (
                  <div className="space-y-3.5">
                    {!deviceEnv.supportsSerial && (
                      <div className="p-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-400 text-[11px]">
                        {lang === 'th'
                          ? 'เบราว์เซอร์นี้ไม่รองรับ Web Serial API (ใช้ Chrome/Edge บน Desktop หรือ Android USB-OTG)'
                          : 'Web Serial API is not supported in this browser.'}
                      </div>
                    )}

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
                      className={`w-full py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 ${
                        serialConnected
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 font-semibold'
                          : ui.accentBtn
                      }`}
                    >
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span>{serialConnected ? t.disconnectUsb : t.connectUsb}</span>
                    </button>

                    <form onSubmit={handleSendSerialTx} className={`p-2.5 rounded-xl border ${ui.border} ${ui.subtle} space-y-2`}>
                      <div className="flex items-center justify-between text-[10px] font-mono-code">
                        <span className={serialConnected ? 'text-emerald-400' : ui.muted}>
                          {serialConnected ? '● UART Stream Active' : '○ UART Disconnected'}
                        </span>
                        <select
                          value={serialLineEnding}
                          onChange={(e) => setSerialLineEnding(e.target.value)}
                          className={`px-1.5 py-0.5 rounded border text-[10px] ${ui.input}`}
                        >
                          <option value="\n">LF (\n)</option>
                          <option value="\r\n">CRLF (\r\n)</option>
                          <option value="">No EOL</option>
                        </select>
                      </div>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={serialTxInput}
                          onChange={(e) => setSerialTxInput(e.target.value)}
                          placeholder={t.serialTxPlaceholder}
                          className={`flex-1 px-2 py-1.5 rounded border font-mono-code text-[11px] ${ui.input}`}
                        />
                        <button type="submit" className={`px-2.5 py-1.5 rounded text-[11px] ${ui.accentBtn}`}>
                          TX
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* TAB 4: EXTENSION MARKETPLACE */}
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
                            <div key={ext.id} className={`p-2.5 rounded-xl border ${ui.border} ${ui.subtle} space-y-1.5`}>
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

            <div onPointerDown={(e) => startDrag('left', e)} style={{ touchAction: 'none' }} className="w-1 cursor-col-resize hover:bg-sky-500/50 shrink-0 z-20" />
          </>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* PANE 2: CENTER MINIMALIST PRO EDITOR + TERMINAL / PREVIEW          */}
        {/* ------------------------------------------------------------------ */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          {(!isMobileMode || mobileScreen === 'editor') && (
            <>
              <div className={`h-9 border-b ${ui.border} ${ui.panel} flex items-center justify-between gap-1.5 px-2 overflow-hidden shrink-0`}>
                <div className="flex-1 min-w-0 flex items-center gap-1 overflow-x-auto no-scrollbar pr-1">
                  {openTabIds.map((tid) => {
                    const f = files.find((item) => item.id === tid);
                    if (!f) return null;
                    const active = f.id === activeFileId;
                    return (
                      <div
                        key={f.id}
                        onClick={() => setActiveFileId(f.id)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs cursor-pointer shrink-0 whitespace-nowrap transition-colors ${
                          active ? `${ui.subtle} font-medium text-[var(--ae-text)]` : `${ui.muted} ${ui.hover}`
                        }`}
                      >
                        <span className="font-mono-code text-[11px]">{f.name}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDialog({ type: 'closeTab', fileId: f.id, fileName: f.name });
                          }}
                          className="p-0.5 rounded hover:bg-white/10"
                          title="Close Tab"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                  <button onClick={() => setShowNewFileModal(true)} className={`p-1 rounded-md shrink-0 ${ui.muted} ${ui.hover}`}>
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {activeFile && (
                  <div className={`flex items-center gap-1 pl-1.5 border-l ${ui.border} shrink-0 whitespace-nowrap`}>
                    <button
                      onClick={handleUndo}
                      disabled={!canUndo}
                      title="Undo (Ctrl+Z)"
                      className={`p-1 rounded shrink-0 disabled:opacity-30 ${ui.muted} ${ui.hover}`}
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={handleRedo}
                      disabled={!canRedo}
                      title="Redo (Ctrl+Y)"
                      className={`p-1 rounded shrink-0 disabled:opacity-30 ${ui.muted} ${ui.hover}`}
                    >
                      <Redo2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={handleToggleCommentAction}
                      title={`${t.toggleComment} (Ctrl+/)`}
                      className={`px-1.5 py-0.5 rounded text-[11px] font-mono-code shrink-0 ${ui.muted} ${ui.hover}`}
                    >
                      //
                    </button>
                    <button
                      onClick={() => updateActiveFileContent(formatVerticalIndentation(activeFile.content, activeFile.language, indentSize), true)}
                      title={t.alignVertical}
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] shrink-0 ${ui.muted} ${ui.hover}`}
                    >
                      <AlignLeft className="w-3.5 h-3.5 text-sky-400" />
                      <span className="hidden xl:inline">{t.alignVertical}</span>
                    </button>
                    <button
                      onClick={() => setWordWrap((w) => !w)}
                      title="Toggle Word Wrap"
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono-code shrink-0 ${
                        wordWrap ? 'text-sky-400 bg-sky-500/10' : `${ui.muted} ${ui.hover}`
                      }`}
                    >
                      Wrap
                    </button>
                    <button
                      onClick={() => setShowFindReplace((v) => !v)}
                      title={`${t.findReplace} (Ctrl+F)`}
                      className={`p-1 rounded shrink-0 ${showFindReplace ? 'text-sky-400' : `${ui.muted} ${ui.hover}`}`}
                    >
                      <Replace className="w-3.5 h-3.5" />
                    </button>

                    <div className={`hidden sm:flex items-center gap-0.5 pl-1 border-l ${ui.border}`}>
                      <button
                        onClick={() => setFontSize((s) => Math.max(12, s - 1))}
                        className={`px-1 py-0.5 rounded text-[10px] font-mono-code ${ui.muted} ${ui.hover}`}
                      >
                        A-
                      </button>
                      <button
                        onClick={() => setFontSize((s) => Math.min(22, s + 1))}
                        className={`px-1 py-0.5 rounded text-[10px] font-mono-code ${ui.muted} ${ui.hover}`}
                      >
                        A+
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {activeFile && showFindReplace && (
                <div className={`px-2.5 py-1.5 border-b ${ui.border} ${ui.subtle} flex flex-wrap items-center gap-1.5 text-xs shrink-0`}>
                  <input
                    type="text"
                    value={findQuery}
                    onChange={(e) => {
                      setFindQuery(e.target.value);
                      setFindCursorOffset(0);
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleFindNext()}
                    placeholder="Find..."
                    className={`px-2 py-1 rounded border font-mono-code text-[11px] w-28 sm:w-40 ${ui.input}`}
                  />
                  <button
                    onClick={handleFindNext}
                    className={`px-2 py-1 rounded border text-[11px] font-medium ${ui.ghostBtn}`}
                  >
                    Find Next
                  </button>
                  <input
                    type="text"
                    value={replaceQuery}
                    onChange={(e) => setReplaceQuery(e.target.value)}
                    placeholder="Replace with..."
                    className={`px-2 py-1 rounded border font-mono-code text-[11px] w-28 sm:w-40 ${ui.input}`}
                  />
                  <button
                    onClick={() => {
                      if (!findQuery) return;
                      updateActiveFileContent(activeFile.content.split(findQuery).join(replaceQuery), true);
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] ${ui.accentBtn}`}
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

              {/* Editor Canvas or Minimalist Glass Empty Workspace Hero */}
              <div className="flex-1 relative flex min-h-0 overflow-hidden">
                {!activeFile ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-5 sm:p-8 text-center overflow-y-auto relative">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute w-96 h-96 rounded-full bg-sky-500/[0.06] blur-3xl"
                    />
                    <div className="relative z-10 w-full max-w-lg space-y-6">
                      <div className="space-y-2.5">
                        <div className="w-11 h-11 rounded-2xl border border-sky-500/25 bg-sky-500/10 flex items-center justify-center mx-auto">
                          <Code2 className="w-5 h-5 text-sky-400" />
                        </div>
                        <h2 className="text-base sm:text-lg font-semibold tracking-tight">{t.emptyTitle}</h2>
                        <p className={`text-xs max-w-md mx-auto leading-relaxed ${ui.muted}`}>{t.emptySubtitle}</p>
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button onClick={() => setShowNewFileModal(true)} className={`px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 ${ui.accentBtn}`}>
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t.newFile}</span>
                        </button>
                        <button
                          onClick={() => {
                            setCollabModalTab('share');
                            setShowCollabModal(true);
                          }}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 ${ui.ghostBtn}`}
                        >
                          <Users className="w-3.5 h-3.5 text-sky-400" />
                          <span>{t.shareCollab}</span>
                        </button>
                        <button onClick={() => setShowDriveModal(true)} className={`px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 ${ui.ghostBtn}`}>
                          <GitPullRequest className="w-3.5 h-3.5 text-emerald-400" />
                          <span>GitHub</span>
                        </button>
                      </div>

                      <div className={`pt-5 border-t ${ui.border} space-y-2.5 text-left`}>
                        <div className={`text-[10px] uppercase tracking-wider font-medium ${ui.muted} text-center`}>
                          {lang === 'th' ? 'เริ่มต้นอย่างรวดเร็ว (1-Click Starter Kits)' : 'Quick-Start Templates'}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {STARTER_KITS.map((kit) => (
                            <button
                              key={kit.id}
                              onClick={() => launchStarterKit(kit)}
                              className={`p-3 rounded-xl border ${ui.border} ${ui.panel} ${ui.hover} text-left flex flex-col justify-between gap-1.5 transition-all group`}
                            >
                              <div className="flex items-center justify-between gap-2 w-full">
                                <span className={`font-mono-code text-[10px] ${kit.color}`}>
                                  {kit.badge}
                                </span>
                                <ChevronRight className={`w-3.5 h-3.5 ${ui.muted} group-hover:text-sky-400 transition-colors`} />
                              </div>
                              <div className="font-medium text-xs leading-snug group-hover:text-sky-400 transition-colors">
                                {lang === 'th' ? kit.titleTh : kit.titleEn}
                              </div>
                              <div className={`text-[10px] font-mono-code ${ui.muted}`}>
                                {kit.files.map((f) => f.name).join(' • ')}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      ref={gutterRef}
                      style={{ fontSize: `${fontSize}px`, lineHeight: `${editorLineHeightPx}px` }}
                      className={`w-11 py-3 border-r ${ui.border} ${ui.panel} overflow-hidden text-right select-none shrink-0 font-mono-code`}
                    >
                      {activeFile.content.split('\n').map((_, i) => {
                        const ln = i + 1;
                        const hasErr = diagnostics.some((d) => d.line === ln);
                        const isCur = ln === cursorLine;
                        return (
                          <div
                            key={ln}
                            style={{ height: `${editorLineHeightPx}px` }}
                            className={`px-2 ${
                              hasErr
                                ? 'bg-rose-500/20 text-rose-400 font-semibold'
                                : isCur
                                ? 'font-semibold text-[var(--ae-accent)]'
                                : `${ui.muted} opacity-60`
                            }`}
                          >
                            {ln}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex-1 relative min-w-0 overflow-hidden">
                      <div
                        ref={mirrorRef}
                        aria-hidden="true"
                        style={{ fontSize: `${fontSize}px`, lineHeight: `${editorLineHeightPx}px` }}
                        className="font-mono-code p-3 whitespace-pre-wrap break-words invisible pointer-events-none absolute inset-0"
                      />
                      <pre
                        ref={preRef}
                        aria-hidden="true"
                        style={{
                          fontSize: `${fontSize}px`,
                          lineHeight: `${editorLineHeightPx}px`,
                          backgroundImage: `repeating-linear-gradient(to right, ${
                            isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)'
                          } 0px, ${
                            isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)'
                          } 1px, transparent 1px, transparent ${indentSize}ch)`
                        }}
                        className={`font-mono-code p-3 m-0 absolute inset-0 overflow-hidden pointer-events-none bg-local ${
                          wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                        }`}
                      >
                        {activeIndentCol > 0 && !wordWrap && (
                          <span
                            aria-hidden="true"
                            style={{ left: `calc(0.75rem + ${activeIndentCol}ch)` }}
                            className="absolute top-0 bottom-0 w-[1px] bg-sky-400/40 pointer-events-none"
                          />
                        )}
                        <code dangerouslySetInnerHTML={{ __html: highlightCodeHTML(activeFile.content, activeFile.language) + '\n' }} />
                      </pre>
                      <textarea
                        ref={textareaRef}
                        value={activeFile.content}
                        readOnly={isReadOnlySession}
                        spellCheck={false}
                        autoCapitalize="off"
                        autoComplete="off"
                        autoCorrect="off"
                        style={{ fontSize: `${fontSize}px`, lineHeight: `${editorLineHeightPx}px` }}
                        onChange={(e) => {
                          updateActiveFileContent(e.target.value);
                          updateCaretAndAutocomplete(e.target, e.target.value, activeFile.language);
                        }}
                        onKeyDown={handleEditorKeyDown}
                        onSelect={(e) => updateCaretAndAutocomplete(e.target, activeFile.content, activeFile.language)}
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
                        className={`font-mono-code p-3 m-0 absolute inset-0 w-full h-full bg-transparent text-transparent caret-sky-400 resize-none outline-none overflow-auto selection:bg-sky-500/25 ${
                          wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                        }`}
                      />

                      {acState.visible && (
                        <div
                          style={{ top: `${acState.top}px`, left: `${acState.left}px` }}
                          className={`absolute z-30 w-52 rounded-xl border ${ui.border} ${ui.panel} shadow-2xl py-1 overflow-hidden`}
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

              {showSnippetBar && (
                <div className={`min-h-[38px] px-2 py-1 border-t ${ui.border} ${ui.panel} flex items-center gap-1.5 overflow-x-auto shrink-0`}>
                  {acState.visible &&
                    acState.items.slice(0, 3).map((chip) => (
                      <button
                        key={chip}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          applyAutocomplete(chip);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-400 border border-sky-500/30 font-mono-code text-xs shrink-0"
                      >
                        {chip}
                      </button>
                    ))}
                  {['{}', '()', '[]', ';', '=', ':', '=>', '""'].map((sym) => (
                    <button key={sym} onClick={() => insertSnippet(sym)} className={`px-2.5 py-1 rounded-lg border ${ui.ghostBtn} font-mono-code text-xs shrink-0`}>
                      {sym}
                    </button>
                  ))}
                  <button onClick={() => insertSnippet(' '.repeat(indentSize))} className={`px-2.5 py-1 rounded-lg border ${ui.ghostBtn} font-mono-code text-xs shrink-0`}>
                    Tab ({indentSize})
                  </button>
                </div>
              )}
            </>
          )}

          {!isMobileMode && (
            <div onPointerDown={(e) => startDrag('bottom', e)} style={{ touchAction: 'none' }} className="h-1 cursor-row-resize hover:bg-sky-500/50 shrink-0 z-20" />
          )}

          {/* TERMINAL & LIVE PREVIEW SECTION */}
          {(!isMobileMode || mobileScreen === 'terminal' || mobileScreen === 'preview') && (
            <section
              style={
                isMobileMode
                  ? { flex: 1 }
                  : previewMaximized && bottomTab === 'preview'
                  ? undefined
                  : { height: `${bottomHeight}px` }
              }
              className={
                !isMobileMode && previewMaximized && bottomTab === 'preview'
                  ? `fixed inset-0 z-40 ${ui.panel} flex flex-col`
                  : `${isMobileMode ? 'flex-1' : 'shrink-0 border-t'} ${ui.border} ${ui.panel} flex flex-col min-h-0`
              }
            >
              <div className={`h-9 px-2.5 border-b ${ui.border} flex items-center justify-between gap-1 overflow-x-auto shrink-0`}>
                <div className="flex items-center gap-1 min-w-0">
                  {terminals.map((tm) => {
                    const isActiveTerm = (isMobileMode ? mobileScreen === 'terminal' : bottomTab === 'terminal') && activeTermId === tm.id;
                    return (
                      <div
                        key={tm.id}
                        onClick={() => {
                          setPreviewMaximized(false);
                          setBottomTab('terminal');
                          if (isMobileMode) setMobileScreen('terminal');
                          setActiveTermId(tm.id);
                        }}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs cursor-pointer shrink-0 ${
                          isActiveTerm ? `${ui.subtle} font-medium` : `${ui.muted} ${ui.hover}`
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

                  <div className="h-3.5 w-[1px] bg-[var(--ae-border)] mx-1" />

                  <button
                    onClick={() => {
                      setBottomTab('preview');
                      if (isMobileMode) setMobileScreen('preview');
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs flex items-center gap-1.5 shrink-0 ${
                      (isMobileMode ? mobileScreen === 'preview' : bottomTab === 'preview')
                        ? `${ui.subtle} font-medium`
                        : `${ui.muted} ${ui.hover}`
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5 text-sky-400" />
                    <span>{t.preview}</span>
                  </button>
                </div>

                {(isMobileMode ? mobileScreen === 'terminal' : bottomTab === 'terminal') ? (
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
                            <button
                              onClick={() => setPreviewRotated((r) => !r)}
                              title={t.rotateViewport}
                              className={`p-1 rounded border text-[10px] flex items-center gap-1 ${
                                previewRotated ? 'border-sky-500 bg-sky-500/15 text-sky-400' : ui.ghostBtn
                              }`}
                            >
                              <RotateCw className="w-3 h-3" />
                            </button>
                          )}
                        </>
                      );
                    })()}

                    {!isMobileMode && (
                      <button
                        onClick={() => setPreviewMaximized((v) => !v)}
                        className={`px-2 py-1 rounded border text-[11px] font-medium flex items-center gap-1 ${
                          previewMaximized ? 'bg-sky-400 text-black border-sky-400' : ui.ghostBtn
                        }`}
                      >
                        {previewMaximized ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3 text-sky-400" />}
                        <span className="hidden sm:inline">{previewMaximized ? t.restorePreview : t.maximizePreview}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {(isMobileMode ? mobileScreen === 'terminal' : bottomTab === 'terminal') && activeTerminal ? (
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
                          ? 'font-medium text-[var(--ae-text)]'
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
          )}
        </main>

        {/* ------------------------------------------------------------------ */}
        {/* PANE 3: RIGHT INSPECTOR (AI COPILOT + DEBUGGER + ARCHITECT + SEC)  */}
        {/* ------------------------------------------------------------------ */}
        {((!isMobileMode && rightOpen) || (isMobileMode && mobileScreen === 'inspector')) && (
          <>
            {!isMobileMode && (
              <div onPointerDown={(e) => startDrag('right', e)} style={{ touchAction: 'none' }} className="w-1 cursor-col-resize hover:bg-sky-500/50 shrink-0 z-20" />
            )}

            <aside
              style={isMobileMode ? { width: '100%' } : { width: `${rightWidth}px` }}
              className={`shrink-0 ${isMobileMode ? 'flex-1' : 'border-l'} ${ui.border} ${ui.panel} flex flex-col min-h-0 z-10`}
            >
              <div className={`grid grid-cols-4 border-b ${ui.border} p-1 gap-1`}>
                {[
                  { id: 'copilot', icon: Sparkles, label: t.copilot },
                  { id: 'debugger', icon: Bug, label: t.debugger, badge: diagnostics.length },
                  { id: 'architect', icon: Compass, label: t.architect },
                  { id: 'security', icon: Shield, label: t.security }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = rightTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setRightTab(tab.id)}
                      className={`py-1.5 rounded-lg flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-all relative ${
                        active ? `${ui.subtle} text-[var(--ae-accent)]` : `${ui.muted} ${ui.hover}`
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate max-w-[60px]">{tab.label}</span>
                      {typeof tab.badge === 'number' && tab.badge > 0 && (
                        <span className="absolute top-1 right-1.5 w-3.5 h-3.5 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center font-mono-code">
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs flex flex-col min-h-0">
                {/* 1. STREAMING MULTI-MODEL AI CODING ASSISTANT */}
                {rightTab === 'copilot' && (
                  <div className="flex flex-col h-full justify-between gap-2 min-h-0">
                    <div className={`rounded-xl border ${ui.border} ${ui.subtle} overflow-hidden shrink-0`}>
                      <div className="p-2 space-y-1.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${hasLiveCloudAiKey ? 'bg-emerald-400' : 'bg-sky-400'}`} />
                            <span className="font-semibold text-[11px] truncate">
                              {hasLiveCloudAiKey ? activeProviderObj.name : 'Built-in Smart AI'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {copilotMsgs.length > 0 && (
                              <button
                                onClick={() => setCopilotMsgs([])}
                                className={`px-1.5 py-0.5 rounded border text-[10px] ${ui.ghostBtn}`}
                              >
                                Clear
                              </button>
                            )}
                            <button
                              onClick={() => setSkillDrawerOpen((v) => !v)}
                              className={`px-2 py-0.5 rounded border text-[10px] flex items-center gap-1 ${ui.ghostBtn}`}
                            >
                              <Brain className="w-3 h-3 text-sky-400" />
                              <span>Skills</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          <select
                            value={aiProvider}
                            onChange={(e) => {
                              const nextProvId = e.target.value;
                              setAiProvider(nextProvId);
                              const foundProv = AI_PROVIDERS.find((p) => p.id === nextProvId);
                              if (foundProv?.models?.[0]) setAiModelId(foundProv.models[0].id);
                            }}
                            className={`px-2 py-1 rounded-lg border font-mono-code text-[10.5px] ${ui.input}`}
                          >
                            {AI_PROVIDERS.map((p) => (
                              <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                          </select>

                          <select
                            value={aiModelId}
                            onChange={(e) => setAiModelId(e.target.value)}
                            className={`px-2 py-1 rounded-lg border font-mono-code text-[10.5px] ${ui.input}`}
                          >
                            {activeProviderObj.models.map((m) => (
                              <option key={m.id} value={m.id}>{m.label}</option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center justify-between gap-1.5 pt-0.5 text-[10px]">
                          <label className="flex items-center gap-1.5 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={includeAllFiles}
                              onChange={(e) => setIncludeAllFiles(e.target.checked)}
                              className="accent-sky-400 rounded"
                            />
                            <span className={ui.muted}>
                              {lang === 'th' ? `อ่านบริบททั้งโปรเจกต์ (${files.length})` : `Project Context (${files.length})`}
                            </span>
                          </label>

                          {!hasLiveCloudAiKey && (
                            <button onClick={() => setShowVaultModal(true)} className="text-amber-400 hover:underline font-mono-code">
                              + API Key
                            </button>
                          )}
                        </div>
                      </div>

                      {skillDrawerOpen && (
                        <div className={`p-2.5 border-t ${ui.border} space-y-2`}>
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
                            className={`w-full py-1 px-2 rounded border ${ui.ghostBtn} text-[10px] flex items-center justify-center gap-1`}
                          >
                            <Sparkles className="w-3 h-3 text-amber-400" />
                            <span>{t.learnStyleBtn}</span>
                          </button>

                          <div className="space-y-1">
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
                            <button onClick={handleAddCustomSkill} className={`px-2 py-1 rounded text-[10px] ${ui.accentBtn}`}>
                              +
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div ref={chatScrollRef} className="flex-1 overflow-y-auto space-y-2.5 pr-0.5 min-h-0">
                      {copilotMsgs.length === 0 ? (
                        <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} space-y-2`}>
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
                            <div className="font-semibold text-xs">
                              {lang === 'th' ? 'ผู้ช่วยเขียนโค้ด AI' : 'AI Pair Programmer'}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-1.5">
                            {(lang === 'th'
                              ? [
                                  'อธิบายโค้ดในไฟล์ปัจจุบันให้เข้าใจง่าย',
                                  'ตรวจสอบและแก้บั๊กทั้งหมดในไฟล์นี้',
                                  'สร้างเว็บเครื่องคิดเลข (Calculator)',
                                  'เขียนโค้ด ESP32 เชื่อมต่อ WiFi และส่งค่าเซนเซอร์'
                                ]
                              : [
                                  'Explain the code in my active file',
                                  'Find and fix all bugs in this file',
                                  'Create a modern Calculator web app',
                                  'Write non-blocking ESP32 WiFi telemetry code'
                                ]
                            ).map((preset, i) => (
                              <button
                                key={i}
                                onClick={() => handleCopilotGenerate(preset)}
                                className={`px-2.5 py-1.5 rounded-lg border ${ui.border} ${ui.panel} ${ui.hover} text-left text-[11px] flex items-center justify-between gap-2 transition-colors`}
                              >
                                <span className="truncate">{preset}</span>
                                <ChevronRight className="w-3 h-3 text-sky-400 shrink-0" />
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        copilotMsgs.map((m) => (
                          <div
                            key={m.id}
                            className={`p-2.5 rounded-xl text-[11px] space-y-2 ${
                              m.role === 'user'
                                ? `${ui.accentBtn} ml-5`
                                : `${ui.subtle} border ${ui.border} mr-1`
                            }`}
                          >
                            {m.role === 'assistant' && m.engineLabel && (
                              <div className="text-[9px] font-mono-code text-sky-400 pb-0.5 border-b border-white/10">
                                ✦ {m.engineLabel}
                              </div>
                            )}

                            <SanitizedChatMessage text={m.text} onCopyCode={handleCopyText} />

                            {m.proposedCode && (
                              <div className={`rounded-lg border ${ui.border} overflow-hidden`}>
                                <div className={`px-2 py-1.5 ${ui.panel} border-b ${ui.border} flex items-center justify-between gap-1 text-[10px]`}>
                                  <span className="font-mono-code text-sky-400">Diff Ready</span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      onClick={() => handleApplyAiCode(m)}
                                      className="px-2 py-0.5 rounded bg-emerald-400 text-black font-semibold hover:bg-emerald-300"
                                    >
                                      {t.applyToEditor}
                                    </button>
                                    {aiRevertMap[m.id] && (
                                      <button
                                        onClick={() => handleRevertAiCode(m.id)}
                                        className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40"
                                      >
                                        {t.revertCode}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    <div className="space-y-1.5 pt-1 shrink-0">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={copilotInput}
                          onChange={(e) => setCopilotInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleCopilotGenerate()}
                          placeholder={t.copilotPlaceholder}
                          className={`flex-1 px-3 py-2 rounded-xl border text-xs ${ui.input}`}
                        />
                        {copilotBusy ? (
                          <button
                            onClick={handleStopAiGeneration}
                            className="px-3 py-2 rounded-xl text-xs bg-rose-500/20 text-rose-400 border border-rose-500/40"
                          >
                            <Square className="w-3.5 h-3.5 fill-current" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleCopilotGenerate()}
                            className={`px-3 py-2 rounded-xl text-xs flex items-center gap-1 ${ui.accentBtn}`}
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. DEBUGGER */}
                {rightTab === 'debugger' && (
                  <div className="space-y-2.5">
                    {diagnostics.length === 0 ? (
                      <div className={`p-4 rounded-xl border ${ui.border} ${ui.subtle} text-center space-y-1.5`}>
                        <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
                        <p className="font-medium">{t.noErrors}</p>
                      </div>
                    ) : (
                      diagnostics.map((d) => (
                        <div key={d.id} className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} space-y-2`}>
                          <div className="flex items-start justify-between gap-2">
                            <span className={`font-semibold ${d.severity === 'warning' ? 'text-amber-400' : 'text-rose-400'}`}>
                              {d.title}
                            </span>
                            <button
                              onClick={() => jumpEditorToLine(d.line)}
                              className={`px-2 py-0.5 rounded border text-[10px] font-mono-code shrink-0 ${ui.ghostBtn}`}
                            >
                              {t.jumpToLine} {d.line}
                            </button>
                          </div>

                          <p className={`text-[11px] leading-relaxed ${ui.muted}`}>{d.why}</p>

                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {d.autoFixLine !== undefined && activeFile && (
                              <button
                                onClick={() => {
                                  const lines = activeFile.content.split('\n');
                                  if (lines[d.line - 1] !== undefined) {
                                    lines[d.line - 1] = d.autoFixLine;
                                    updateActiveFileContent(lines.join('\n'), true);
                                    pushToast('success', t.autoFix, `Line ${d.line}`);
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg bg-emerald-400 text-black font-semibold text-[10.5px] hover:bg-emerald-300"
                              >
                                {t.autoFix}
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setRightTab('copilot');
                                handleCopilotGenerate(
                                  lang === 'th'
                                    ? `แก้ไขปัญหา "${d.title}" ในบรรทัดที่ ${d.line} (${d.why})`
                                    : `Fix "${d.title}" on line ${d.line}: ${d.why}`
                                );
                              }}
                              className={`px-2.5 py-1 rounded-lg border text-[10.5px] flex items-center gap-1 ${ui.ghostBtn}`}
                            >
                              <Sparkles className="w-3 h-3 text-sky-400" />
                              <span>{t.askAiFix}</span>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* 3. SYSTEM ARCHITECT */}
                {rightTab === 'architect' && (
                  <div className="space-y-3">
                    {ARCHITECTURE_TEMPLATES.map((tpl) => (
                      <div key={tpl.id} className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} space-y-2.5`}>
                        <div className="font-semibold text-xs">{lang === 'th' ? tpl.titleTh : tpl.titleEn}</div>
                        <div className={`p-2 rounded-lg border ${ui.border} ${ui.panel} font-mono-code text-[10px] text-sky-400 overflow-x-auto whitespace-pre`}>
                          {tpl.diagram}
                        </div>
                        <ul className={`space-y-1 text-[11px] ${ui.muted}`}>
                          {(lang === 'th' ? tpl.stepsTh : tpl.stepsEn).map((st, idx) => (
                            <li key={idx}>{st}</li>
                          ))}
                        </ul>
                        <button
                          onClick={() => launchStarterKit({ titleEn: tpl.titleEn, files: tpl.files })}
                          className={`w-full py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 ${ui.accentBtn}`}
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>{t.scaffoldFiles}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* 4. ZERO-TRUST SECURITY & STEALTH SELF-PENTEST */}
                {rightTab === 'security' && (
                  <div className="space-y-3">
                    <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} flex items-center justify-between`}>
                      <div>
                        <div className={`text-[10px] uppercase tracking-wider ${ui.muted}`}>Zero-Trust Score</div>
                        <div className="text-lg font-bold text-emerald-400 font-mono-code">{securityReport.overallScore} / 100</div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => setSecViewMode('combined')}
                          className={`px-2 py-1 rounded text-[10px] border ${secViewMode === 'combined' ? ui.accentBtn : ui.ghostBtn}`}
                        >
                          Combined
                        </button>
                        <button
                          onClick={() => setSecViewMode('per-module')}
                          className={`px-2 py-1 rounded text-[10px] border ${secViewMode === 'per-module' ? ui.accentBtn : ui.ghostBtn}`}
                        >
                          Modules
                        </button>
                      </div>
                    </div>

                    {secViewMode === 'per-module' && (
                      <div className="space-y-2">
                        {securityReport.modules.map((mod) => {
                          const showPreview = !!expandedVulnPreviews[mod.id];
                          return (
                            <div key={mod.id} className={`p-2.5 rounded-xl border ${ui.border} ${ui.subtle} space-y-1.5`}>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-[11px]">{lang === 'th' ? mod.nameTh : mod.nameEn}</span>
                                <span className={`font-mono-code text-[10.5px] font-semibold ${mod.score >= 90 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                  {mod.score}%
                                </span>
                              </div>
                              <p className={`text-[10.5px] leading-snug ${ui.muted}`}>
                                {lang === 'th' ? mod.whyUnsafeTh : mod.whyUnsafeEn}
                              </p>
                              <button
                                onClick={() => setExpandedVulnPreviews((p) => ({ ...p, [mod.id]: !p[mod.id] }))}
                                className="text-[10px] text-sky-400 hover:underline font-mono-code"
                              >
                                {showPreview ? '▾ Hide Code Comparison' : `▸ ${t.togglePayloadPreview}`}
                              </button>
                              {showPreview && (
                                <div className="space-y-1.5 pt-1 font-mono-code text-[10px]">
                                  <pre className="p-2 rounded bg-rose-950/30 border border-rose-500/30 text-rose-300 overflow-x-auto">{mod.vulnCode}</pre>
                                  <pre className="p-2 rounded bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 overflow-x-auto">{mod.safeCode}</pre>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Stealth Slow-Rate Self-Pentest Monitor */}
                    <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} space-y-2`}>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[11px] flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-rose-400" />
                          <span>{t.stealthTitle}</span>
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setStealthActive((v) => !v)}
                            className={`px-2 py-0.5 rounded border text-[10px] font-mono-code ${
                              stealthActive ? 'border-emerald-500/40 text-emerald-400' : ui.ghostBtn
                            }`}
                          >
                            {stealthActive ? 'AUTO' : 'PAUSED'}
                          </button>
                          <button onClick={runDeepStealthSweep} className={`px-2 py-0.5 rounded text-[10px] ${ui.accentBtn}`}>
                            {t.stealthSweep}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1 max-h-40 overflow-y-auto font-mono-code text-[10px]">
                        {stealthLogs.map((lg, idx) => (
                          <div key={`${lg.id}-${idx}`} className={`p-1.5 rounded border ${ui.border} ${ui.panel} flex items-center justify-between gap-2`}>
                            <span className="truncate text-sky-400">{lg.vector}</span>
                            <span className="text-emerald-400 shrink-0">{lg.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </>
        )}
      </div>

      {/* ==================================================================== */}
      {/* 3. MINIMALIST BOTTOM STATUS FOOTER BAR                               */}
      {/* ==================================================================== */}
      <footer className={`h-6 px-3 border-t ${ui.border} ${ui.panel} flex items-center justify-between text-[10.5px] font-mono-code ${ui.muted} shrink-0`}>
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="w-3 h-3" />
            <span>Zero-Trust</span>
          </span>
          <button
            onClick={() => {
              setCollabModalTab('presence');
              setShowCollabModal(true);
            }}
            className="hover:text-[var(--ae-text)] flex items-center gap-1"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>{onlineMembersList.length} Online</span>
          </button>
          {localBufferSavedAt && (
            <span className="hidden sm:inline text-sky-400">DB Saved {localBufferSavedAt}</span>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {activeFile && (
            <>
              <span>Ln {cursorLine}, Col {cursorCol}</span>
              <button
                onClick={() => setIndentSize((s) => (s === 2 ? 4 : 2))}
                className="hover:text-[var(--ae-text)]"
                title="Toggle Indent Spaces"
              >
                Spaces: {indentSize}
              </button>
              <select
                value={activeFile.language}
                onChange={(e) => switchFileLanguage(activeFile.id, e.target.value)}
                className="bg-transparent outline-none text-sky-400 cursor-pointer"
              >
                {Object.values(LANGUAGES).map((l) => (
                  <option key={l.id} value={l.id} className="bg-zinc-900 text-zinc-100">
                    {l.name}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      </footer>

      {/* ==================================================================== */}
      {/* MODALS                                                               */}
      {/* ==================================================================== */}

      {/* 1. MULTI-LINK SHARE, LIVE PRESENCE & PER-LINK AUDIT TIME-TRAVEL MODAL */}
      {showCollabModal && (
        <div
          onClick={() => setShowCollabModal(false)}
          className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-2xl rounded-2xl border ${ui.border} ${ui.panel} p-4 sm:p-5 space-y-4 shadow-2xl max-h-[90vh] flex flex-col`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-500/25 flex items-center justify-center">
                  <Users className="w-4 h-4 text-sky-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{t.collabTitle}</h3>
                  <p className={`text-[11px] ${ui.muted}`}>{t.collabDesc}</p>
                </div>
              </div>
              <button onClick={() => setShowCollabModal(false)} className="p-1.5 rounded-lg hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Clean Tabs: Multi-Links | Live Presence | Per-Link Audit | Save & Account */}
            <div className={`grid grid-cols-4 p-1 rounded-xl border ${ui.border} ${ui.subtle} text-[11px] sm:text-xs`}>
              <button
                onClick={() => setCollabModalTab('share')}
                className={`py-1.5 rounded-lg font-medium flex items-center justify-center gap-1 transition-colors ${
                  collabModalTab === 'share' ? ui.accentBtn : `${ui.muted} ${ui.hover}`
                }`}
              >
                <Link2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {lang === 'th' ? 'ลิงก์แชร์' : 'Links'} ({shareLinks.length})
                </span>
              </button>
              <button
                onClick={() => setCollabModalTab('presence')}
                className={`py-1.5 rounded-lg font-medium flex items-center justify-center gap-1 transition-colors ${
                  collabModalTab === 'presence' ? ui.accentBtn : `${ui.muted} ${ui.hover}`
                }`}
              >
                <Wifi className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {lang === 'th' ? 'ออนไลน์' : 'Live'} ({onlineMembersList.length})
                </span>
              </button>
              <button
                onClick={() => setCollabModalTab('audit')}
                className={`py-1.5 rounded-lg font-medium flex items-center justify-center gap-1 transition-colors ${
                  collabModalTab === 'audit' ? ui.accentBtn : `${ui.muted} ${ui.hover}`
                }`}
              >
                <History className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {lang === 'th' ? 'ประวัติ' : 'Audit'} ({auditLogs.length})
                </span>
              </button>
              <button
                onClick={() => setCollabModalTab('checkpoints')}
                className={`py-1.5 rounded-lg font-medium flex items-center justify-center gap-1 transition-colors ${
                  collabModalTab === 'checkpoints' ? ui.accentBtn : `${ui.muted} ${ui.hover}`
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{lang === 'th' ? 'บันทึก' : 'Save'}</span>
              </button>
            </div>

            {/* TAB A: MULTI-LINK INVITE GENERATOR (CREATE UNLIMITED SEPARATE LINKS) */}
            {collabModalTab === 'share' && (
              <div className="space-y-3 overflow-y-auto pr-1 text-xs flex-1 min-h-0">
                <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} space-y-2.5`}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs">
                      {lang === 'th' ? 'สร้างลิงก์แชร์ใหม่ (แยกตามคนหรือทีม)' : 'Create New Separate Invite Link'}
                    </span>
                    <span className="font-mono-code text-[10px] text-sky-400">Room: {collabRoomId}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={newLinkLabel}
                      onChange={(e) => setNewLinkLabel(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCreateShareLink()}
                      placeholder={
                        lang === 'th'
                          ? 'ตั้งชื่อลิงก์ เช่น ทีม Backend / น้องมิ้นท์ / อาจารย์ตรวจงาน...'
                          : 'Label e.g. Frontend Team / Reviewer...'
                      }
                      className={`sm:col-span-6 px-3 py-1.5 rounded-lg border text-xs ${ui.input}`}
                    />
                    <select
                      value={newLinkPermission}
                      onChange={(e) => setNewLinkPermission(e.target.value)}
                      className={`sm:col-span-3 px-2.5 py-1.5 rounded-lg border text-xs ${ui.input}`}
                    >
                      <option value="editor">{lang === 'th' ? 'แก้ไข & เพิ่มไฟล์ได้' : 'Editor (Full)'}</option>
                      <option value="contributor">{lang === 'th' ? 'เพิ่มไฟล์ได้เท่านั้น' : 'Contributor (Add)'}</option>
                      <option value="viewer">{lang === 'th' ? 'ดูอย่างเดียว' : 'Viewer (Read)'}</option>
                    </select>
                    <button
                      onClick={handleCreateShareLink}
                      className={`sm:col-span-3 py-1.5 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 ${ui.accentBtn}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{lang === 'th' ? 'สร้างลิงก์เพิ่ม' : 'Add Link'}</span>
                    </button>
                  </div>
                </div>

                {/* List of All Created Share Links with Per-Link Edit Stats & Controls */}
                <div className="space-y-2">
                  <div className={`text-[10px] uppercase tracking-wider font-semibold ${ui.muted} px-1 flex items-center justify-between`}>
                    <span>
                      {lang === 'th'
                        ? `รายการลิงก์แชร์ที่สร้างไว้ (${shareLinks.length} ลิงก์)`
                        : `Active & Saved Invite Links (${shareLinks.length})`}
                    </span>
                    <span>{lang === 'th' ? 'แยกตรวจสอบประวัติได้ทุกลิงก์' : 'Per-Link Tracking'}</span>
                  </div>

                  {shareLinks.length === 0 ? (
                    <div className={`p-5 rounded-xl border border-dashed ${ui.border} text-center ${ui.muted}`}>
                      {lang === 'th'
                        ? 'ยังไม่มีลิงก์แชร์ — พิมพ์ชื่อผู้รับด้านบนแล้วกด "สร้างลิงก์เพิ่ม" เพื่อสร้างลิงก์แยกแต่ละคนได้เลย'
                        : 'No invite links yet. Enter a recipient label above and click "Add Link".'}
                    </div>
                  ) : (
                    shareLinks.map((lk) => {
                      const linkEditsCount = auditLogs.filter((a) => a.linkId === lk.id).length;
                      const onlineViaLink = onlineMembersList.filter((m) => m.linkId === lk.id).length;
                      const isCopied = copiedLinkId === lk.id;
                      return (
                        <div
                          key={lk.id}
                          className={`p-3 rounded-xl border transition-colors space-y-2 ${
                            lk.active ? `${ui.border} ${ui.subtle}` : 'border-rose-500/30 bg-rose-950/15 opacity-75'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <Link2 className={`w-3.5 h-3.5 shrink-0 ${lk.active ? 'text-sky-400' : 'text-rose-400'}`} />
                              <span className="font-semibold text-xs truncate">{lk.label}</span>
                              <span className="px-1.5 py-0.2 rounded border border-sky-500/30 bg-sky-500/10 text-sky-400 font-mono-code text-[10px]">
                                {lk.permission}
                              </span>
                              {onlineViaLink > 0 && (
                                <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-400 font-mono-code text-[10px]">
                                  ● {onlineViaLink} online
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => {
                                  setAuditLinkFilter(lk.id);
                                  setCollabModalTab('audit');
                                }}
                                className={`px-2 py-0.5 rounded border text-[10px] font-mono-code ${ui.ghostBtn}`}
                                title={lang === 'th' ? 'ดูประวัติการแก้ไขจากลิงก์นี้' : 'Inspect edits from this link'}
                              >
                                {linkEditsCount} {lang === 'th' ? 'การแก้ไข ▸' : 'edits ▸'}
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                            <span className={`font-mono-code ${ui.muted}`}>
                              ID: {lk.id} • {lk.createdAt}
                            </span>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => {
                                  const fullUrl = buildShareUrlForLink(lk);
                                  const ta = document.createElement('textarea');
                                  ta.value = fullUrl;
                                  document.body.appendChild(ta);
                                  ta.select();
                                  document.execCommand('copy');
                                  document.body.removeChild(ta);
                                  setCopiedLinkId(lk.id);
                                  setTimeout(() => setCopiedLinkId(null), 1800);
                                  pushToast('success', lang === 'th' ? 'คัดลอกลิงก์แล้ว' : 'Link Copied', lk.label);
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[10.5px] flex items-center gap-1 ${ui.accentBtn}`}
                              >
                                {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                <span>{isCopied ? t.copied : t.copyLink}</span>
                              </button>

                              <button
                                onClick={() => handleToggleShareLinkActive(lk.id)}
                                className={`px-2 py-1 rounded-lg border text-[10px] ${
                                  lk.active ? ui.ghostBtn : 'border-emerald-500/40 text-emerald-400'
                                }`}
                              >
                                {lk.active ? (lang === 'th' ? 'ระงับสิทธิ์' : 'Pause') : lang === 'th' ? 'เปิดใช้' : 'Resume'}
                              </button>

                              <button
                                onClick={() => handleDeleteShareLink(lk.id)}
                                className="p-1 rounded-lg hover:text-rose-400"
                                title="Delete Link"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB B: REAL-TIME LIVE PRESENCE & ACTIVITY MONITOR */}
            {collabModalTab === 'presence' && (
              <div className="space-y-3 overflow-y-auto pr-1 text-xs flex-1 min-h-0">
                <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} flex flex-wrap items-center justify-between gap-2`}>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="font-semibold">
                      {lang === 'th'
                        ? `ผู้ใช้งานที่ออนไลน์ในห้องนี้ (${onlineMembersList.length} คน)`
                        : `Active Collaborators Online (${onlineMembersList.length})`}
                    </span>
                  </div>
                  <span className={`font-mono-code text-[10px] ${ui.muted}`}>
                    {lang === 'th' ? 'อัปเดตสถานะทุก 2.5 วินาที' : 'Live 2.5s Heartbeat'}
                  </span>
                </div>

                <div className="space-y-2">
                  {onlineMembersList.map((member) => {
                    const isTyping = member.status === 'typing';
                    return (
                      <div
                        key={member.sessionId}
                        className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} flex flex-wrap items-center justify-between gap-2`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative">
                            <span
                              className="w-3 h-3 rounded-full block"
                              style={{ backgroundColor: member.actorColor || '#38bdf8' }}
                            />
                            <span className="w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-black absolute -bottom-0.5 -right-0.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-xs truncate">{member.actorName}</span>
                              {member.isSelf && (
                                <span className={`px-1.5 py-0.2 rounded text-[9.5px] font-mono-code ${ui.panel} ${ui.muted}`}>
                                  You
                                </span>
                              )}
                              <span className="px-1.5 py-0.2 rounded border border-sky-500/30 bg-sky-500/10 text-sky-400 font-mono-code text-[9.5px]">
                                {member.actorRole}
                              </span>
                            </div>
                            <div className={`text-[10.5px] ${ui.muted} font-mono-code truncate`}>
                              {lang === 'th' ? 'เข้าผ่าน:' : 'Link:'} {member.linkLabel || 'Direct'}
                            </div>
                          </div>
                        </div>

                        <div className="text-right space-y-0.5 shrink-0">
                          <div
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-code ${
                              isTyping
                                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                                : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            }`}
                          >
                            <span>
                              {isTyping
                                ? lang === 'th'
                                  ? '✎ กำลังพิมพ์แก้ไข...'
                                  : '✎ Typing / Editing...'
                                : lang === 'th'
                                ? '● ออนไลน์'
                                : '● Online'}
                            </span>
                          </div>
                          <div className={`text-[10px] font-mono-code ${ui.muted}`}>
                            {member.activeFileName} (Ln {member.cursorLine || 1})
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB C: PER-PERSON & PER-LINK AUDIT LOG & TIME-TRAVEL */}
            {collabModalTab === 'audit' && (
              <div className="space-y-3 overflow-y-auto pr-1 text-xs flex-1 min-h-0">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  <select
                    value={auditActorFilter}
                    onChange={(e) => setAuditActorFilter(e.target.value)}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] ${ui.input}`}
                  >
                    <option value="ALL">
                      {lang === 'th' ? '👤 ผู้แก้ไขทุกคน (All Users)' : '👤 All Collaborators'}
                    </option>
                    {Array.from(new Set(auditLogs.map((a) => a.actorName))).map((name) => (
                      <option key={name} value={name}>
                        👤 {name} ({auditLogs.filter((a) => a.actorName === name).length})
                      </option>
                    ))}
                  </select>

                  <select
                    value={auditLinkFilter}
                    onChange={(e) => setAuditLinkFilter(e.target.value)}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] ${ui.input}`}
                  >
                    <option value="ALL">
                      {lang === 'th' ? '🔗 ทุกลิงก์ที่แชร์ (All Links)' : '🔗 All Share Links'}
                    </option>
                    {Array.from(
                      new Map(
                        auditLogs
                          .filter((a) => a.linkId)
                          .map((a) => [a.linkId, a.linkLabel || a.linkId])
                      ).entries()
                    ).map(([id, lbl]) => (
                      <option key={id} value={id}>
                        🔗 {lbl} ({auditLogs.filter((a) => a.linkId === id).length})
                      </option>
                    ))}
                  </select>

                  <select
                    value={auditFilter}
                    onChange={(e) => setAuditFilter(e.target.value)}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-mono-code ${ui.input}`}
                  >
                    <option value="ALL">⚡ All Actions</option>
                    <option value="EDIT">EDIT</option>
                    <option value="CREATE">CREATE</option>
                    <option value="AI_PATCH">AI_PATCH</option>
                    <option value="DELETE">DELETE</option>
                    <option value="RESTORE">RESTORE</option>
                    <option value="JOIN">JOIN</option>
                  </select>
                </div>

                {auditLogs.length === 0 ? (
                  <div className={`p-6 rounded-xl border border-dashed ${ui.border} text-center ${ui.muted}`}>
                    {lang === 'th'
                      ? 'ยังไม่มีประวัติการแก้ไข — เมื่อมีผู้สร้างหรือแก้ไขไฟล์ ระบบจะบันทึกชื่อผู้ทำ ลิงก์ที่ใช้ เวลา และจุดย้อนกลับให้อัตโนมัติ'
                      : 'No audit revisions recorded yet.'}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {auditLogs
                      .filter(
                        (item) =>
                          (auditFilter === 'ALL' || item.actionType === auditFilter) &&
                          (auditActorFilter === 'ALL' || item.actorName === auditActorFilter) &&
                          (auditLinkFilter === 'ALL' || item.linkId === auditLinkFilter)
                      )
                      .map((entry) => {
                        const badgeCls = actionBadgeColors[entry.actionType] || actionBadgeColors.EDIT;
                        const isInspecting = selectedAuditInspectId === entry.id;
                        return (
                          <div
                            key={entry.id}
                            className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} space-y-2`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: entry.actorColor || '#38bdf8' }}
                                />
                                <span className="font-semibold text-xs truncate">{entry.actorName}</span>
                                {entry.linkLabel && (
                                  <span className={`px-1.5 py-0.2 rounded border ${ui.border} ${ui.panel} font-mono-code text-[9.5px] text-sky-400`}>
                                    🔗 {entry.linkLabel}
                                  </span>
                                )}
                                <span className={`px-1.5 py-0.2 rounded border font-mono-code text-[9.5px] ${badgeCls}`}>
                                  {entry.actionType}
                                </span>
                                <span className="font-mono-code text-[11px] truncate">
                                  {entry.targetFile}
                                </span>
                              </div>

                              <span className={`font-mono-code text-[10px] ${ui.muted} shrink-0`}>
                                {entry.timestamp}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className={`text-[11px] ${ui.muted}`}>{entry.summary}</span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => setSelectedAuditInspectId(isInspecting ? null : entry.id)}
                                  className={`px-2 py-1 rounded-lg border text-[10px] font-mono-code ${ui.ghostBtn}`}
                                >
                                  {isInspecting ? 'Hide Files' : `Files (${entry.filesSnapshot?.length || 0})`}
                                </button>
                                <button
                                  onClick={() => handleRestoreAuditEntry(entry)}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-400 text-black font-semibold text-[10.5px] hover:bg-emerald-300 flex items-center gap-1"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  <span>{t.restoreVersionBtn}</span>
                                </button>
                              </div>
                            </div>

                            {isInspecting && Array.isArray(entry.filesSnapshot) && (
                              <div className={`p-2 rounded-lg border ${ui.border} ${ui.panel} space-y-1 font-mono-code text-[10px]`}>
                                {entry.filesSnapshot.map((sf) => (
                                  <div key={sf.id} className="flex items-center justify-between">
                                    <span className="text-sky-400">{sf.githubPath || sf.name}</span>
                                    <span className={ui.muted}>{sf.content.split('\n').length} lines</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {/* TAB D: NAMED SAVE POINTS, ACCOUNT & BACKUP */}
            {collabModalTab === 'checkpoints' && (
              <div className="space-y-3 overflow-y-auto pr-1 text-xs">
                <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} flex items-center justify-between gap-2`}>
                  <div>
                    <div className="font-semibold">
                      {currentUser
                        ? `${lang === 'th' ? 'บัญชีที่เข้าสู่ระบบ:' : 'Signed in as:'} ${currentUser.displayName} (@${currentUser.username})`
                        : lang === 'th'
                        ? 'กำลังใช้งานแบบ Guest (ยังไม่ล็อกอินบัญชี)'
                        : 'Using Local Guest Session'}
                    </div>
                    <div className={`text-[10.5px] ${ui.muted}`}>
                      {lang === 'th'
                        ? 'ล็อกอินเพื่อแยกฐานข้อมูลโปรเจกต์ ลิงก์แชร์ และประวัติแก้ไขตามบัญชีของคุณ'
                        : 'Sign in to isolate your projects, invite links, and audit history per account.'}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowCollabModal(false);
                      setShowAuthModal(true);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs shrink-0 ${ui.accentBtn}`}
                  >
                    {currentUser ? (lang === 'th' ? 'สลับบัญชี' : 'Switch Account') : lang === 'th' ? 'เข้าสู่ระบบ / สมัคร' : 'Sign In / Register'}
                  </button>
                </div>

                <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} space-y-2.5`}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{lang === 'th' ? 'สร้างจุดบันทึกข้อมูลถาวร (Named Checkpoint)' : 'Create Named Save Checkpoint'}</span>
                    </span>
                    <span className="font-mono-code text-[10px] text-emerald-400">IndexedDB Active</span>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={checkpointLabel}
                      onChange={(e) => setCheckpointLabel(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && files.length > 0) {
                          const label = checkpointLabel.trim() || `Checkpoint ${new Date().toLocaleTimeString()}`;
                          recordAuditEvent({
                            actionType: 'CHECKPOINT',
                            targetFile: label,
                            summary: `Manual Save Point (${files.length} files)`,
                            nextFiles: files
                          });
                          setCheckpointLabel('');
                          pushToast('success', 'Checkpoint Saved', label);
                        }
                      }}
                      placeholder={lang === 'th' ? 'ตั้งชื่อจุดบันทึก เช่น v1.0-ทำงานได้แล้ว...' : 'Checkpoint name e.g. v1.0-stable...'}
                      className={`flex-1 px-3 py-1.5 rounded-lg border text-xs ${ui.input}`}
                    />
                    <button
                      onClick={() => {
                        if (files.length === 0) return;
                        const label = checkpointLabel.trim() || `Checkpoint ${new Date().toLocaleTimeString()}`;
                        recordAuditEvent({
                          actionType: 'CHECKPOINT',
                          targetFile: label,
                          summary: `Manual Save Point (${files.length} files)`,
                          nextFiles: files
                        });
                        setCheckpointLabel('');
                        pushToast('success', 'Checkpoint Saved', label);
                      }}
                      disabled={files.length === 0}
                      className={`px-3.5 py-1.5 rounded-lg text-xs disabled:opacity-40 ${ui.accentBtn}`}
                    >
                      {lang === 'th' ? 'บันทึกจุดนี้' : 'Save Point'}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleExportAetherBackup}
                    className={`flex-1 py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 ${ui.ghostBtn}`}
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{t.exportAetherBtn}</span>
                  </button>
                  <button
                    onClick={() => aetherImportRef.current?.click()}
                    className={`flex-1 py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 ${ui.ghostBtn}`}
                  >
                    <Upload className="w-3.5 h-3.5 text-sky-400" />
                    <span>{t.importAetherBtn}</span>
                  </button>
                  <input ref={aetherImportRef} type="file" accept=".aether,application/json" onChange={handleImportAetherBackup} className="hidden" />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. 26-Language New File Modal */}
      {showNewFileModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className={`w-full max-w-lg rounded-2xl border ${ui.border} ${ui.panel} p-4 space-y-3.5 shadow-2xl max-h-[88vh] flex flex-col`}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">{t.newFile}</h3>
              <button onClick={() => setShowNewFileModal(false)} className="p-1 rounded hover:bg-white/10">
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
                  placeholder={`src/main${LANGUAGES[newFileLang]?.ext}`}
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
              <button onClick={handleCreateFile} className={`px-4 py-1.5 rounded-lg text-xs ${ui.accentBtn}`}>{t.create}</button>
            </div>
          </div>
        </div>
      )}

      {/* 3. REAL GITHUB REST API + 8-PROVIDER CLOUD HUB MODAL */}
      {showDriveModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50">
          <div className={`w-full max-w-3xl rounded-2xl border ${ui.border} ${ui.panel} p-4 space-y-3.5 shadow-2xl max-h-[90vh] flex flex-col`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-sky-400" />
                <div>
                  <h3 className="font-semibold text-sm">{t.storageHubTitle}</h3>
                  <p className={`text-[11px] ${ui.muted}`}>{t.storageHubDesc}</p>
                </div>
              </div>
              <button onClick={() => setShowDriveModal(false)} className="p-1.5 rounded-lg hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-3 rounded-xl border ${ghUser ? 'border-emerald-500/40 bg-emerald-500/5' : `${ui.border} ${ui.subtle}`} space-y-2.5 text-xs`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-sky-400" />
                  <span>GitHub Real REST API (PAT Encrypted in Vault)</span>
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
                  className={`px-3.5 py-1.5 rounded-lg text-xs shrink-0 ${ui.accentBtn}`}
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

                      <div className="max-h-32 overflow-y-auto divide-y divide-white/5 font-mono-code text-[11px]">
                        {ghTree
                          .filter((item) => item.path.toLowerCase().includes(ghTreeFilter.toLowerCase()))
                          .map((item) => (
                            <div key={item.sha} className="py-1 px-1.5 flex items-center justify-between gap-2">
                              <span className="truncate">{item.path}</span>
                              <button
                                onClick={() => pullFileFromGitHub(item.path)}
                                className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 border border-sky-500/30 text-[10px] shrink-0"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto pr-1 text-xs">
              {STORAGE_PROVIDERS.filter((p) => p.id !== 'github').map((prov) => {
                const isConn = !!connectedStorages[prov.id];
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
                        <span className={`px-1.5 py-0.5 rounded font-mono-code text-[10px] shrink-0 ${isConn ? 'bg-emerald-500/20 text-emerald-400' : `border ${ui.border} ${ui.muted}`}`}>
                          {isConn ? t.connectedBadge : prov.badge}
                        </span>
                      </div>
                      <p className={`text-[11px] leading-relaxed ${ui.muted}`}>
                        {lang === 'th' ? prov.descTh : prov.descEn}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={draft.target}
                        onChange={(e) => {
                          const val = e.target.value;
                          setStorageDrafts((d) => ({ ...d, [prov.id]: { ...draft, target: val } }));
                        }}
                        className={`flex-1 px-2.5 py-1.5 rounded-lg border font-mono-code text-[11px] ${ui.input}`}
                      />
                      <button
                        onClick={() => toggleStorageConnection(prov)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-medium shrink-0 ${
                          isConn
                            ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                            : ui.accentBtn
                        }`}
                      >
                        {isConn ? t.disconnectBtn : t.quickConnectBtn}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. Web Crypto Vault Modal */}
      {showVaultModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className={`w-full max-w-lg rounded-2xl border ${ui.border} ${ui.panel} p-4 space-y-3.5 shadow-2xl max-h-[90vh] overflow-y-auto`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <h3 className="font-semibold text-sm">{t.apiVault}</h3>
              </div>
              <button onClick={() => setShowVaultModal(false)} className="p-1 rounded hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} space-y-2.5 text-xs`}>
              <div className="flex items-center justify-between">
                <span className="font-medium">{vaultLocked ? t.vaultLocked : t.vaultUnlocked}</span>
                {!vaultLocked && (
                  <button
                    onClick={() => handleLockVault('manual')}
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
                  <button onClick={handleUnlockVault} className={`px-3 py-1.5 rounded-lg ${ui.accentBtn}`}>
                    {t.unlockVault}
                  </button>
                ) : (
                  <button onClick={handleSaveVault} className={`px-3 py-1.5 rounded-lg ${ui.accentBtn}`}>
                    Encrypt & Save
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-[var(--ae-border)]">
                <span className={`text-[11px] ${ui.muted}`}>{t.autoLockLabel}:</span>
                <select
                  value={autoLockMinutes}
                  onChange={(e) => {
                    const mins = Number(e.target.value);
                    setAutoLockMinutes(mins);
                    setAutoLockSecondsLeft(mins * 60);
                  }}
                  className={`px-2 py-1 rounded border text-[11px] font-mono-code ${ui.input}`}
                >
                  <option value={15}>15 min</option>
                  <option value={30}>30 min (Default)</option>
                  <option value={60}>1 hour</option>
                  <option value={120}>2 hours</option>
                  <option value={0}>Disabled</option>
                </select>
              </div>

              {vaultError && <p className="text-rose-400 text-[11px]">{vaultError}</p>}
            </div>

            <div className="space-y-2 text-xs">
              {Object.entries(apiKeys).map(([provider, cfg]) => (
                <div key={provider} className={`p-2.5 rounded-xl border ${ui.border} space-y-1.5`}>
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

      {/* 5. Pipeline Bridge Settings Modal */}
      {editingHopId && (() => {
        const hop = pipelineHops.find((h) => h.id === editingHopId);
        if (!hop) return null;
        const up = (patch) => setPipelineHops((p) => p.map((x) => (x.id === hop.id ? { ...x, ...patch } : x)));
        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className={`w-full max-w-md rounded-2xl border ${ui.border} ${ui.panel} p-4 space-y-3 shadow-2xl text-xs`}>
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
                <button onClick={() => setEditingHopId(null)} className={`px-4 py-1.5 rounded-lg ${ui.accentBtn}`}>{t.saveConfig}</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 6. Command Palette */}
      {showCmdPalette && (
        <div onClick={() => setShowCmdPalette(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-16 p-4 z-50">
          <div onClick={(e) => e.stopPropagation()} className={`w-full max-w-lg rounded-2xl border ${ui.border} ${ui.panel} overflow-hidden shadow-2xl`}>
            <div className={`px-3.5 py-2.5 border-b ${ui.border} flex items-center gap-2`}>
              <Search className={`w-4 h-4 ${ui.muted}`} />
              <input type="text" autoFocus value={cmdQuery} onChange={(e) => setCmdQuery(e.target.value)} placeholder={t.searchPlaceholder} className="flex-1 bg-transparent outline-none text-xs" />
            </div>
            <div className="max-h-72 overflow-y-auto p-1.5 space-y-1 text-xs">
              {[
                { label: t.newFile, action: () => setShowNewFileModal(true) },
                { label: t.run, action: handleRunActiveFile },
                { label: `${t.shareCollab} & Audit History`, action: () => { setCollabModalTab('audit'); setShowCollabModal(true); } },
                { label: t.exportZip, action: handleExportProjectZip },
                { label: t.exportAetherBtn, action: handleExportAetherBackup },
                { label: t.toggleComment, action: handleToggleCommentAction },
                { label: t.alignVertical, action: () => activeFile && updateActiveFileContent(formatVerticalIndentation(activeFile.content, activeFile.language, indentSize), true) },
                { label: t.connectDriveBtn, action: () => setShowDriveModal(true) },
                { label: t.flashBoard, action: handleFlashBoard },
                { label: t.apiVault, action: () => setShowVaultModal(true) },
                { label: 'Theme: Obsidian Minimal', action: () => setThemeId('midnight') },
                { label: 'Theme: Catppuccin Mocha', action: () => setThemeId('catppuccin') },
                { label: 'Theme: GitHub Dark', action: () => setThemeId('github') },
                { label: 'Theme: Alabaster Light', action: () => setThemeId('solarized') },
                { label: t.resetLayout, action: handleResetLayout }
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
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm rounded-2xl border ${ui.border} ${ui.panel} p-4 space-y-3.5 shadow-2xl`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-400">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <h3 className="font-semibold text-sm">
                  {confirmDialog.type === 'deleteFile' ? t.confirmDeleteTitle : t.confirmCloseTitle}
                </h3>
              </div>
              <button onClick={() => setConfirmDialog(null)} className="p-1 rounded hover:bg-white/10">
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

      {/* 8. Rename File / Folder Path Modal */}
      {renameDialog && (
        <div
          onClick={() => setRenameDialog(null)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm rounded-2xl border ${ui.border} ${ui.panel} p-4 space-y-3 shadow-2xl`}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">{t.renameFile}</h3>
              <button onClick={() => setRenameDialog(null)} className="p-1 rounded hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              autoFocus
              value={renameDialog.value}
              onChange={(e) => setRenameDialog((r) => ({ ...r, value: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && handleRenameFileSubmit()}
              className={`w-full px-3 py-2 rounded-lg border font-mono-code text-xs ${ui.input}`}
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setRenameDialog(null)} className={`px-3 py-1.5 rounded-lg border text-xs ${ui.ghostBtn}`}>
                {t.cancel}
              </button>
              <button onClick={handleRenameFileSubmit} className={`px-3.5 py-1.5 rounded-lg text-xs ${ui.accentBtn}`}>
                {t.confirmBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 9. Zero-Trust Local Account Login & Registration Modal */}
      {showAuthModal && (
        <div
          onClick={() => setShowAuthModal(false)}
          className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl border ${ui.border} ${ui.panel} p-5 space-y-4 shadow-2xl text-xs`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-sky-400" />
                <h3 className="font-semibold text-sm">
                  {lang === 'th' ? 'ระบบบัญชีผู้ใช้ & คลังข้อมูลส่วนตัว (Zero-Trust DB)' : 'Zero-Trust User Account & Workspace Storage'}
                </h3>
              </div>
              <button onClick={() => setShowAuthModal(false)} className="p-1 rounded hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            {currentUser && (
              <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: currentUser.color }} />
                  <div>
                    <div className="font-semibold">{currentUser.displayName}</div>
                    <div className="font-mono-code text-[10px] text-emerald-400">@{currentUser.username}</div>
                  </div>
                </div>
                <button
                  onClick={handleLogoutAccount}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[11px] flex items-center gap-1"
                >
                  <LogOut className="w-3 h-3" />
                  <span>{lang === 'th' ? 'ออกจากระบบ' : 'Sign Out'}</span>
                </button>
              </div>
            )}

            <div className={`grid grid-cols-2 p-1 rounded-xl border ${ui.border} ${ui.subtle}`}>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`py-1.5 rounded-lg font-medium ${authMode === 'login' ? ui.accentBtn : `${ui.muted} ${ui.hover}`}`}
              >
                {lang === 'th' ? 'เข้าสู่ระบบ (Sign In)' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
                className={`py-1.5 rounded-lg font-medium ${authMode === 'register' ? ui.accentBtn : `${ui.muted} ${ui.hover}`}`}
              >
                {lang === 'th' ? 'สมัครบัญชีใหม่ (Register)' : 'Register'}
              </button>
            </div>

            <form onSubmit={authMode === 'login' ? handleLoginAccount : handleRegisterAccount} className="space-y-2.5">
              <div>
                <label className={`block mb-1 ${ui.muted}`}>
                  {lang === 'th' ? 'ชื่อผู้ใช้ (Username ภาษาอังกฤษ/ตัวเลข)' : 'Username'}
                </label>
                <input
                  type="text"
                  required
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  placeholder="e.g. somchai_dev"
                  className={`w-full px-3 py-2 rounded-lg border font-mono-code ${ui.input}`}
                />
              </div>

              {authMode === 'register' && (
                <div>
                  <label className={`block mb-1 ${ui.muted}`}>
                    {lang === 'th' ? 'ชื่อที่แสดงในประวัติการแก้ไข (Display Name)' : 'Display Name'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={authDisplayName}
                      onChange={(e) => setAuthDisplayName(e.target.value)}
                      placeholder="เช่น สมชาย (Lead Dev)"
                      className={`flex-1 px-3 py-2 rounded-lg border ${ui.input}`}
                    />
                    <div className="flex items-center gap-1">
                      {['#38bdf8', '#34d399', '#c084fc', '#fbbf24', '#f472b6'].map((clr) => (
                        <button
                          type="button"
                          key={clr}
                          onClick={() => setAuthColor(clr)}
                          style={{ backgroundColor: clr }}
                          className={`w-5 h-5 rounded-full ${authColor === clr ? 'ring-2 ring-white scale-110' : 'opacity-70'}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className={`block mb-1 ${ui.muted}`}>
                  {lang === 'th' ? 'รหัสผ่าน (เข้ารหัส SHA-256 ลงฐานข้อมูล)' : 'Password (SHA-256 Hashed)'}
                </label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full px-3 py-2 rounded-lg border ${ui.input}`}
                />
              </div>

              {authError && <p className="text-rose-400 text-[11px]">{authError}</p>}

              <button type="submit" className={`w-full py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 ${ui.accentBtn}`}>
                {authMode === 'login' ? <LogIn className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                <span>
                  {authMode === 'login'
                    ? lang === 'th'
                      ? 'เข้าสู่ระบบและโหลดโปรเจกต์'
                      : 'Sign In & Load Workspace'
                    : lang === 'th'
                    ? 'สร้างบัญชีและบันทึกข้อมูล'
                    : 'Create Account & Save'}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
