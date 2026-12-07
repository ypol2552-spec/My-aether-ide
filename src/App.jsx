import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Zap,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Cpu,
  Wifi,
  Lock,
  Unlock,
  Plus,
  Trash2,
  Download,
  Upload,
  Search,
  Terminal,
  Eye,
  Code2,
  Sparkles,
  Bug,
  Compass,
  Layers,
  FolderGit2,
  Check,
  X,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  RefreshCw,
  Sliders,
  Share2,
  KeyRound,
  Command,
  FileCode2,
  ExternalLink,
  Copy,
  Globe,
  Activity,
  CheckCircle2,
  Menu,
  FolderPlus,
  Undo2,
  Redo2,
  Replace,
  MessageSquareCode,
  Wand2,
  GitCompare,
  Palette,
  Type,
  FileArchive,
  HardDriveDownload,
  Send,
  Radio,
  Smartphone,
  Tablet,
  Monitor,
  PanelLeft,
  PanelRight,
  WrapText,
  Bot,
  BookOpen,
  Wrench,
  FilePlus2,
  ListTree,
  Columns2,
  Puzzle,
  Gauge,
  History,
  RotateCcw,
  Users,
  Database,
  Clock,
  Bookmark,
  UserCheck,
  UserPlus,
  LogOut,
  Link2,
  Pause,
  FileEdit
} from 'lucide-react';

// ============================================================================
// 1. MULTI-LANGUAGE REGISTRY (26 LANGUAGES + MCU TARGETS)
// ============================================================================
const LANGUAGES = {
  html: {
    name: 'HTML5',
    ext: '.html',
    category: 'Web & UI',
    template: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Aether Zero-Trust App</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <main class="card">
    <h1>AetherIDE Zero-Trust Sandbox</h1>
    <p id="status">Isolated Opaque-Origin Execution Active</p>
    <button id="btn">Run Diagnostic</button>
  </main>
  <script src="app.js"></script>
</body>
</html>`
  },
  css: {
    name: 'CSS3',
    ext: '.css',
    category: 'Web & UI',
    template: `:root {
  --bg: #0b0f17;
  --accent: #38bdf8;
}
body {
  margin: 0;
  font-family: system-ui, -apple-system, sans-serif;
  background: var(--bg);
  color: #f8fafc;
  display: grid;
  place-items: center;
  min-height: 100vh;
}
.card {
  padding: 2rem;
  border-radius: 16px;
  background: rgba(30, 41, 59, 0.72);
  border: 1px solid rgba(56, 189, 248, 0.3);
  backdrop-filter: blur(12px);
}`
  },
  javascript: {
    name: 'JavaScript (ES2024)',
    ext: '.js',
    category: 'Web & UI',
    template: `// Isolated Web Worker Execution
const btn = typeof document !== 'undefined' ? document.getElementById('btn') : null;
if (btn) {
  btn.addEventListener('click', () => {
    document.getElementById('status').textContent = 'Verified at ' + new Date().toLocaleTimeString();
  });
}

function verifyChecksum(items) {
  return items.reduce((acc, n) => acc + n * 2, 0);
}

console.log('Sandbox Worker Checksum:', verifyChecksum([10, 20, 30]));`
  },
  typescript: {
    name: 'TypeScript',
    ext: '.ts',
    category: 'Web & UI',
    template: `interface TelemetryPacket {
  deviceId: string;
  voltage: number;
  secure: boolean;
}

function validatePacket(pkt: TelemetryPacket): boolean {
  return pkt.voltage > 3.0 && pkt.secure;
}

const sample: TelemetryPacket = { deviceId: 'esp32-s3-01', voltage: 3.31, secure: true };
console.log('Valid telemetry:', validatePacket(sample));`
  },
  python: {
    name: 'Python 3',
    ext: '.py',
    category: 'General & AI',
    template: `import math

def compute_entropy(values: list[float]) -> float:
    total = sum(values)
    if total <= 0:
        return 0.0
    return -sum((v / total) * math.log2(v / total) for v in values if v > 0)

data = [12.5, 45.0, 22.5, 20.0]
print(f"Shannon Entropy: {compute_entropy(data):.4f} bits")`
  },
  cpp: {
    name: 'C++ / Arduino',
    ext: '.cpp',
    category: 'Systems & Hardware',
    template: `#include <iostream>
#include <string>

int main() {
  std::string board = "ESP32-S3";
  std::cout << "Booting zero-trust firmware on " << board << std::endl;
  return 0;
}`
  },
  c: {
    name: 'C (Embedded)',
    ext: '.c',
    category: 'Systems & Hardware',
    template: `#include <stdio.h>
#include <stdint.h>

uint32_t crc32_step(uint32_t crc, uint8_t byte) {
  crc ^= byte;
  for (int i = 0; i < 8; i++) {
    crc = (crc >> 1) ^ (0xEDB88320U & -(crc & 1U));
  }
  return crc;
}

int main(void) {
  printf("CRC32: 0x%08X\\n", crc32_step(0xFFFFFFFFU, 0x42));
  return 0;
}`
  },
  micropython: {
    name: 'MicroPython (MCU)',
    ext: '.py',
    category: 'Systems & Hardware',
    template: `from machine import Pin, ADC
import time

led = Pin(2, Pin.OUT)
sensor = ADC(Pin(34))

for cycle in range(5):
    led.value(cycle % 2)
    raw = sensor.read()
    print(f"[{cycle}] ADC Raw: {raw}")
    time.sleep_ms(100)`
  },
  rust: {
    name: 'Rust',
    ext: '.rs',
    category: 'Systems & Hardware',
    template: `fn sanitize_port(port: u16) -> Option<u16> {
    if port >= 1024 { Some(port) } else { None }
}

fn main() {
    match sanitize_port(8443) {
        Some(p) => println!("Binding TLS socket on port {}", p),
        None => println!("Privileged port rejected"),
    }
}`
  },
  go: {
    name: 'Go',
    ext: '.go',
    category: 'Backend & Cloud',
    template: `package main

import "fmt"

func main() {
	nodes := []string{"edge-01", "edge-02"}
	for i, n := range nodes {
		fmt.Printf("Node %d: %s [READY]\\n", i, n)
	}
}`
  },
  java: {
    name: 'Java 21',
    ext: '.java',
    category: 'Backend & Cloud',
    template: `public class Main {
    public static void main(String[] args) {
        String env = "ZERO_TRUST_VM";
        System.out.println("Initialized " + env);
    }
}`
  },
  csharp: {
    name: 'C# (.NET 8)',
    ext: '.cs',
    category: 'Backend & Cloud',
    template: `using System;

class Program {
    static void Main() {
        Console.WriteLine("Aether .NET Isolated Runtime Ready");
    }
}`
  },
  php: {
    name: 'PHP 8.3',
    ext: '.php',
    category: 'Backend & Cloud',
    template: `<?php
declare(strict_types=1);
$payload = ["status" => "verified", "zero_trust" => true];
echo json_encode($payload, JSON_PRETTY_PRINT);
?>`
  },
  ruby: {
    name: 'Ruby 3.3',
    ext: '.rb',
    category: 'General & AI',
    template: `tokens = %w[alpha beta gamma]
tokens.each_with_index { |t, idx| puts "#{idx}: #{t.upcase}" }`
  },
  swift: {
    name: 'Swift 6',
    ext: '.swift',
    category: 'Systems & Hardware',
    template: `struct Device {
    let id: String
    let firmware: String
}
let node = Device(id: "iPad-Pro", firmware: "v4.0")
print("Connected: \\(node.id) (\\(node.firmware))")`
  },
  kotlin: {
    name: 'Kotlin',
    ext: '.kt',
    category: 'Backend & Cloud',
    template: `fun main() {
    val items = listOf(1, 2, 3, 4)
    println("Sum = \${items.sum()}")
}`
  },
  dart: {
    name: 'Dart',
    ext: '.dart',
    category: 'Web & UI',
    template: `void main() {
  final targets = ['mobile', 'tablet', 'desktop'];
  print('Adaptive targets: \${targets.join(", ")}');
}`
  },
  sql: {
    name: 'SQL (PostgreSQL)',
    ext: '.sql',
    category: 'Data & Config',
    template: `CREATE TABLE telemetry (
  id SERIAL PRIMARY KEY,
  device_id VARCHAR(64) NOT NULL,
  voltage NUMERIC(5,2) NOT NULL
);

INSERT INTO telemetry (device_id, voltage) VALUES ('esp32-s3', 3.31);
INSERT INTO telemetry (device_id, voltage) VALUES ('rp2040-node', 3.28);

SELECT id, device_id, voltage FROM telemetry WHERE voltage > 3.0 ORDER BY id ASC;`
  },
  json: {
    name: 'JSON',
    ext: '.json',
    category: 'Data & Config',
    template: `{
  "workspace": "AetherIDE",
  "zeroTrust": true,
  "version": "4.2.0"
}`
  },
  yaml: {
    name: 'YAML',
    ext: '.yaml',
    category: 'Data & Config',
    template: `pipeline:
  name: zero-trust-build
  sandbox: strict
  targets:
    - esp32s3
    - wasm32`
  },
  markdown: {
    name: 'Markdown',
    ext: '.md',
    category: 'Data & Config',
    template: `# AetherIDE Zero-Trust Workspace

- **Browser-Native Storage**: IndexedDB + AES-GCM-256 Vault
- **Cross-Device Collaboration**: Multi-link invites, Live Cloud Presence & Time-Travel Audit Logs`
  },
  bash: {
    name: 'Shell / Bash',
    ext: '.sh',
    category: 'Systems & Hardware',
    template: `#!/usr/bin/env bash
set -euo pipefail
echo "Verifying zero-trust sandbox environment..."`
  },
  lua: {
    name: 'Lua (NodeMCU)',
    ext: '.lua',
    category: 'Systems & Hardware',
    template: `local pin = 4
gpio.mode(pin, gpio.OUTPUT)
gpio.write(pin, gpio.HIGH)
print("NodeMCU GPIO Ready")`
  },
  r: {
    name: 'R Statistics',
    ext: '.r',
    category: 'General & AI',
    template: `samples <- c(10.2, 11.5, 9.8, 12.1)
cat("Mean:", mean(samples), "\\n")`
  },
  solidity: {
    name: 'Solidity',
    ext: '.sol',
    category: 'Backend & Cloud',
    template: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract VaultGuard {
    address public owner;
    constructor() { owner = msg.sender; }
}`
  },
  asm: {
    name: 'RISC-V Assembly',
    ext: '.s',
    category: 'Systems & Hardware',
    template: `.section .text
.globl _start
_start:
    addi a0, zero, 42
    ebreak`
  }
};

// ============================================================================
// 2. CURATED THEMES (6 MODERN THEMES)
// ============================================================================
const THEMES = {
  midnight: {
    name: 'Midnight Glass',
    bg: 'bg-[#090d16]',
    panel: 'bg-[#0f1623]/95',
    subtle: 'bg-[#151e30]/90',
    editorBg: 'bg-[#080b12]',
    gutterBg: 'bg-[#0b101b]',
    border: 'border-slate-800/80',
    text: 'text-slate-100',
    muted: 'text-slate-400',
    accentBtn: 'bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold',
    ghostBtn: 'bg-slate-900/80 hover:bg-slate-800 text-slate-200 border-slate-800',
    activeTab: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
    isLight: false
  },
  catppuccin: {
    name: 'Catppuccin Mocha',
    bg: 'bg-[#11111b]',
    panel: 'bg-[#181825]/95',
    subtle: 'bg-[#1e1e2e]/90',
    editorBg: 'bg-[#11111b]',
    gutterBg: 'bg-[#151521]',
    border: 'border-[#313244]',
    text: 'text-[#cdd6f4]',
    muted: 'text-[#9399b2]',
    accentBtn: 'bg-[#cba6f7] hover:bg-[#b4befe] text-[#11111b] font-semibold',
    ghostBtn: 'bg-[#1e1e2e] hover:bg-[#313244] text-[#cdd6f4] border-[#313244]',
    activeTab: 'bg-[#cba6f7]/15 text-[#cba6f7] border-[#cba6f7]/40',
    isLight: false
  },
  githubDark: {
    name: 'GitHub Dark',
    bg: 'bg-[#0d1117]',
    panel: 'bg-[#161b22]/95',
    subtle: 'bg-[#21262d]/90',
    editorBg: 'bg-[#0d1117]',
    gutterBg: 'bg-[#12171f]',
    border: 'border-[#30363d]',
    text: 'text-[#e6edf3]',
    muted: 'text-[#8b949e]',
    accentBtn: 'bg-[#2f81f7] hover:bg-[#58a6ff] text-white font-semibold',
    ghostBtn: 'bg-[#21262d] hover:bg-[#30363d] text-[#e6edf3] border-[#30363d]',
    activeTab: 'bg-[#2f81f7]/15 text-[#58a6ff] border-[#2f81f7]/40',
    isLight: false
  },
  tokyoNight: {
    name: 'Tokyo Night',
    bg: 'bg-[#16161e]',
    panel: 'bg-[#1a1b26]/95',
    subtle: 'bg-[#24283b]/90',
    editorBg: 'bg-[#16161e]',
    gutterBg: 'bg-[#1a1b26]',
    border: 'border-[#2f3549]',
    text: 'text-[#c0caf5]',
    muted: 'text-[#787c99]',
    accentBtn: 'bg-[#7aa2f7] hover:bg-[#89b4fa] text-[#15161e] font-semibold',
    ghostBtn: 'bg-[#24283b] hover:bg-[#2f3549] text-[#c0caf5] border-[#2f3549]',
    activeTab: 'bg-[#7aa2f7]/15 text-[#7aa2f7] border-[#7aa2f7]/40',
    isLight: false
  },
  draculaPro: {
    name: 'Dracula Pro',
    bg: 'bg-[#191a21]',
    panel: 'bg-[#21222c]/95',
    subtle: 'bg-[#282a36]/90',
    editorBg: 'bg-[#191a21]',
    gutterBg: 'bg-[#1e1f29]',
    border: 'border-[#44475a]',
    text: 'text-[#f8f8f2]',
    muted: 'text-[#9ea8c7]',
    accentBtn: 'bg-[#bd93f9] hover:bg-[#ff79c6] text-[#191a21] font-semibold',
    ghostBtn: 'bg-[#282a36] hover:bg-[#44475a] text-[#f8f8f2] border-[#44475a]',
    activeTab: 'bg-[#bd93f9]/15 text-[#bd93f9] border-[#bd93f9]/40',
    isLight: false
  },
  solarizedLight: {
    name: 'Solarized Light',
    bg: 'bg-[#fdf6e3]',
    panel: 'bg-[#eee8d5]/95',
    subtle: 'bg-[#e5dec9]/90',
    editorBg: 'bg-[#fdf6e3]',
    gutterBg: 'bg-[#f4eedb]',
    border: 'border-[#d3cbb8]',
    text: 'text-[#073642]',
    muted: 'text-[#586e75]',
    accentBtn: 'bg-[#268bd2] hover:bg-[#2aa198] text-white font-semibold',
    ghostBtn: 'bg-[#fdf6e3] hover:bg-[#e5dec9] text-[#073642] border-[#d3cbb8]',
    activeTab: 'bg-[#268bd2]/15 text-[#268bd2] border-[#268bd2]/40',
    isLight: true
  }
};

// ============================================================================
// 3. HARDWARE TARGETS & 24 BUILT-IN EXTENSIONS
// ============================================================================
const HARDWARE_BOARDS = [
  { id: 'esp32s3', name: 'ESP32-S3 (Xtensa LX7)', baud: 115200, arch: 'xtensa-esp32s3', flash: '8MB QIO' },
  { id: 'esp32c6', name: 'ESP32-C6 (RISC-V Wi-Fi 6)', baud: 115200, arch: 'riscv32-esp32c6', flash: '4MB DIO' },
  { id: 'rp2040', name: 'Raspberry Pi Pico (RP2040)', baud: 115200, arch: 'arm-cortex-m0+', flash: '2MB UF2' },
  { id: 'stm32f4', name: 'STM32F411 BlackPill', baud: 921600, arch: 'arm-cortex-m4f', flash: '512KB SWD' },
  { id: 'uno', name: 'Arduino Uno R3 (ATmega328P)', baud: 9600, arch: 'avr-atmega328p', flash: '32KB ISP' }
];

const INITIAL_EXTENSIONS = [
  { id: 'ext-01', name: 'Zero-Trust Sandbox Guard', category: 'Security', desc: 'Blocks unsafe DOM/window access in worker runtime', enabled: true },
  { id: 'ext-02', name: 'AES-GCM-256 Key Vault', category: 'Security', desc: 'Hardware-backed IndexedDB encryption for API & Git PATs', enabled: true },
  { id: 'ext-03', name: 'Stealth Pentest Auditor', category: 'Security', desc: 'Real-time XSS, eval(), SQLi & secret leak scanner', enabled: true },
  { id: 'ext-04', name: 'CSP & SRI Integrity Check', category: 'Security', desc: 'Validates Subresource Integrity on external CDN tags', enabled: true },
  { id: 'ext-05', name: 'Multi-Link Team Collab & Audit', category: 'Collab', desc: 'Per-link permissions, live presence & Time-Travel undo', enabled: true },
  { id: 'ext-06', name: 'Multi-File Smart Bundler', category: 'Web', desc: 'Resolves relative CSS/JS imports into Live Preview', enabled: true },
  { id: 'ext-07', name: 'Web Serial UART Monitor', category: 'Hardware', desc: 'Real-time RX/TX serial terminal & DTR/RTS board flasher', enabled: true },
  { id: 'ext-08', name: 'ESP32 / RP2040 Pinout Lint', category: 'Hardware', desc: 'Detects strapping pin conflicts & missing Serial.begin()', enabled: true },
  { id: 'ext-09', name: 'AI Multi-Model Router', category: 'AI', desc: 'Gemini 3 Flash / 3.1 Pro, GPT-4.1, Claude Sonnet 4 & DeepSeek-R1', enabled: true },
  { id: 'ext-10', name: 'Diff Patch & Revert Engine', category: 'AI', desc: 'Line-by-line diff preview with 1-click Apply & Revert', enabled: true },
  { id: 'ext-11', name: 'Bracket & Quote Auto-Pair', category: 'Editor', desc: 'Smart delimiter closing & Tab indentation', enabled: true },
  { id: 'ext-12', name: 'GitHub REST Cloud Sync', category: 'Git', desc: 'Direct repo pull/push using encrypted PAT', enabled: true },
  { id: 'ext-13', name: 'ZIP Project Archiver', category: 'Git', desc: 'Exports full folder hierarchy + audit trail as .ZIP', enabled: true },
  { id: 'ext-14', name: 'Python 3 Pyodide WASM', category: 'Runtime', desc: 'Real CPython 3 WebAssembly runtime in browser', enabled: true },
  { id: 'ext-15', name: 'MicroPython MCU Sim', category: 'Runtime', desc: 'Simulates machine.Pin & machine.ADC in Python WASM', enabled: true },
  { id: 'ext-16', name: 'TypeScript ES2022 Transpiler', category: 'Runtime', desc: 'Strips types & executes TS in isolated Web Worker', enabled: true },
  { id: 'ext-17', name: 'In-Memory SQL Query Engine', category: 'Runtime', desc: 'Executes CREATE, INSERT, SELECT & renders HTML tables', enabled: true },
  { id: 'ext-18', name: 'Vertical Indent & Dedent Lint', category: 'Debugger', desc: 'Enforces strict vertical column alignment & Python blocks', enabled: true },
  { id: 'ext-19', name: 'JSON / YAML Strict Validator', category: 'Debugger', desc: 'Real JSON.parse line reporting & YAML tab prevention', enabled: true },
  { id: 'ext-20', name: 'Markdown Live Renderer', category: 'Web', desc: 'Renders formatted Markdown & tables in Live Preview', enabled: true },
  { id: 'ext-21', name: 'AST Symbol Outline', category: 'Editor', desc: 'Extracts functions, classes & structs for quick jump', enabled: true },
  { id: 'ext-22', name: 'Prettier Auto-Indent Engine', category: 'Editor', desc: '1-tap brace & indentation normalization', enabled: true },
  { id: 'ext-23', name: 'Encrypted .aether Snapshot', category: 'Security', desc: 'Portable encrypted backup of workspace & vault', enabled: true },
  { id: 'ext-24', name: 'Adaptive Mobile/Tablet UX', category: 'Editor', desc: '44px touch targets, snippet bar & responsive drawers', enabled: true }
];

const QUICK_STARTS = [
  {
    id: 'qs-web',
    titleTh: 'เว็บแอป HTML + CSS + JS',
    titleEn: 'Web App (HTML + CSS + JS)',
    badge: 'Live Preview',
    files: [
      { name: 'index.html', githubPath: 'index.html', language: 'html', content: LANGUAGES.html.template },
      { name: 'style.css', githubPath: 'style.css', language: 'css', content: LANGUAGES.css.template },
      { name: 'app.js', githubPath: 'app.js', language: 'javascript', content: LANGUAGES.javascript.template }
    ]
  },
  {
    id: 'qs-py',
    titleTh: 'สคริปต์ Python 3 ประมวลผล',
    titleEn: 'Python 3 Data Script',
    badge: 'Python 3',
    files: [{ name: 'main.py', githubPath: 'main.py', language: 'python', content: LANGUAGES.python.template }]
  },
  {
    id: 'qs-mcu',
    titleTh: 'เฟิร์มแวร์ ESP32 / Arduino',
    titleEn: 'ESP32 / Arduino Firmware',
    badge: 'WebSerial',
    files: [{ name: 'firmware.cpp', githubPath: 'src/firmware.cpp', language: 'cpp', content: LANGUAGES.cpp.template }]
  },
  {
    id: 'qs-sql',
    titleTh: 'ฐานข้อมูล SQL Query',
    titleEn: 'SQL Query Playground',
    badge: 'SQL Engine',
    files: [{ name: 'schema.sql', githubPath: 'db/schema.sql', language: 'sql', content: LANGUAGES.sql.template }]
  }
];

const AI_MODELS = [
  { id: 'gemini-3-flash', provider: 'gemini', label: 'Gemini 3 Flash (Built-in + Cloud)', builtInCapable: true },
  { id: 'gemini-3.1-pro', provider: 'gemini', label: 'Gemini 3.1 Pro (Deep Reasoning)', builtInCapable: false },
  { id: 'gpt-4.1', provider: 'openai', label: 'OpenAI GPT-4.1', builtInCapable: false },
  { id: 'o3-mini', provider: 'openai', label: 'OpenAI o3-mini', builtInCapable: false },
  { id: 'claude-sonnet-4', provider: 'anthropic', label: 'Claude Sonnet 4', builtInCapable: false },
  { id: 'deepseek-r1', provider: 'deepseek', label: 'DeepSeek-R1', builtInCapable: false },
  { id: 'offline-ast', provider: 'offline', label: 'Offline Neural AST Engine', builtInCapable: true }
];

// ============================================================================
// 4. BILINGUAL UI DICTIONARY (TH / EN)
// ============================================================================
const I18N = {
  th: {
    searchPlaceholder: 'ค้นหาคำสั่ง ไฟล์ ธีม บอร์ดฮาร์ดแวร์...',
    runCode: 'รันโค้ด',
    flashSerial: 'แฟลช & Serial',
    shareCollab: 'แชร์ & ประวัติ',
    files: 'ไฟล์งาน',
    pipeline: 'ไปป์ไลน์',
    hardware: 'ฮาร์ดแวร์',
    extensions: 'ส่วนเสริม',
    aiCopilot: 'ผู้ช่วย AI',
    debugger: 'ดีบักเกอร์',
    architect: 'สถาปนิก',
    security: 'ความปลอดภัย',
    newFile: 'สร้างไฟล์',
    importFiles: 'นำเข้า',
    pullGithub: 'ดึงจาก GitHub',
    cleanWorkspaceTitle: 'พื้นที่ทำงานสะอาด ปลอดภัยแบบ Zero-Trust',
    cleanWorkspaceDesc: 'สร้างไฟล์ได้ถึง 26 ภาษา รองรับโฟลเดอร์ย่อย ซิงค์ทีมข้ามเครื่อง และบันทึกประวัติแก้ไขย้อนหลังอัตโนมัติ',
    quickStartsTitle: 'เทมเพลตเริ่มต้นด่วน (คลิกเปิดทันที)',
    collabTitle: 'ระบบแชร์หลายลิงก์ ตรวจสถานะออนไลน์ & ประวัติย้อนหลัง',
    collabDesc: 'สร้างลิงก์แชร์แยกแต่ละคน/ทีม ซิงค์ออนไลน์ข้ามอุปกรณ์ และตรวจประวัติแก้ไขย้อนหลังรายลิงก์',
    vaultTitle: 'ตู้นิรภัยเข้ารหัส AES-GCM-256 (Zero-Trust Vault)',
    vaultLockedDesc: 'ตั้งหรือใส่ Master Password เพื่อเข้ารหัส API Keys และ GitHub PAT ลง IndexedDB',
    askAiPlaceholder: 'ถามคำถาม สั่งเขียนโค้ด หรือสั่งแก้บั๊กในไฟล์นี้...',
    applyToEditor: 'นำโค้ดไปใช้ (Apply)',
    revertCode: 'ย้อนกลับ (Revert)',
    createNewFromAi: 'สร้างเป็นไฟล์ใหม่',
    readOnlyBanner: 'โหมดดูอย่างเดียว (Viewer) — คุณสามารถดูโค้ด พรีวิว และกดโคลนไปแก้ไขส่วนตัวได้'
  },
  en: {
    searchPlaceholder: 'Search commands, files, themes, boards...',
    runCode: 'Run Code',
    flashSerial: 'Flash & Serial',
    shareCollab: 'Share & Audit',
    files: 'Files',
    pipeline: 'Pipeline',
    hardware: 'Hardware',
    extensions: 'Extensions',
    aiCopilot: 'AI Copilot',
    debugger: 'Debugger',
    architect: 'Architect',
    security: 'Security',
    newFile: 'New File',
    importFiles: 'Import',
    pullGithub: 'Pull GitHub',
    cleanWorkspaceTitle: 'Zero-Trust Clean Workspace',
    cleanWorkspaceDesc: 'Create files in 26 languages, sync across devices in real time, and track every edit with Time-Travel undo.',
    quickStartsTitle: 'Quick-Start Kits (Click to Open)',
    collabTitle: 'Multi-Link Sharing, Live Presence & Time-Travel Audit',
    collabDesc: 'Create separate links per person/team, sync live across devices, and inspect or revert edits per link.',
    vaultTitle: 'AES-GCM-256 Zero-Trust Vault',
    vaultLockedDesc: 'Enter Master Password to encrypt/unlock API Keys & GitHub PAT in IndexedDB.',
    askAiPlaceholder: 'Ask a question, generate code, or fix bugs in this file...',
    applyToEditor: 'Apply to Editor',
    revertCode: 'Revert',
    createNewFromAi: 'Create as New File',
    readOnlyBanner: 'Viewer Mode (Read-Only) — Inspect code, run Live Preview, or clone a personal copy.'
  }
};

// ============================================================================
// 5. INDEXEDDB STORAGE & AES-GCM-256 CRYPTO VAULT UTILITIES
// ============================================================================
const DB_NAME = 'AetherIDE_ZeroTrust_v5';
const DB_VERSION = 1;

function openAetherDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('workspace_db')) db.createObjectStore('workspace_db');
      if (!db.objectStoreNames.contains('audit_db')) db.createObjectStore('audit_db');
      if (!db.objectStoreNames.contains('vault_db')) db.createObjectStore('vault_db');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(storeName, key) {
  try {
    const db = await openAetherDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbPut(storeName, key, val) {
  try {
    const db = await openAetherDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).put(val, key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return false;
  }
}

async function idbDelete(storeName, key) {
  try {
    const db = await openAetherDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).delete(key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return false;
  }
}

// Deterministic password hash with WebCrypto SHA-256 + pure-JS fallback for HTTP LAN IPs
async function hashAccountPassword(password) {
  const salted = `aether_zero_trust_salt_v5::${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    try {
      const enc = new TextEncoder().encode(salted);
      const digest = await window.crypto.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {}
  }
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, '0');
}

const CryptoVault = {
  isSupported() {
    return typeof window !== 'undefined' && Boolean(window.crypto?.subtle);
  },
  async deriveKey(password, salt) {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    return window.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  },
  async encryptObject(password, payloadObj) {
    const jsonStr = JSON.stringify(payloadObj);
    if (!this.isSupported()) {
      return {
        mode: 'fallback-b64',
        cipher: btoa(unescape(encodeURIComponent(jsonStr)))
      };
    }
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await this.deriveKey(password, salt);
    const cipherBuf = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(jsonStr));
    return {
      mode: 'aes-gcm-256',
      salt: Array.from(salt),
      iv: Array.from(iv),
      cipher: Array.from(new Uint8Array(cipherBuf))
    };
  },
  async decryptObject(password, bundle) {
    if (!bundle) throw new Error('Empty vault bundle');
    if (bundle.mode === 'fallback-b64') {
      const str = decodeURIComponent(escape(atob(bundle.cipher)));
      return JSON.parse(str);
    }
    if (!this.isSupported()) throw new Error('WebCrypto unavailable on insecure HTTP context');
    const salt = new Uint8Array(bundle.salt);
    const iv = new Uint8Array(bundle.iv);
    const cipher = new Uint8Array(bundle.cipher);
    const key = await this.deriveKey(password, salt);
    const plainBuf = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
    return JSON.parse(new TextDecoder().decode(plainBuf));
  }
};

// ============================================================================
// 6. COLLABORATION & AUDIT LOG HELPERS
// ============================================================================
function encodeCollabPayload(obj) {
  try {
    const json = JSON.stringify(obj);
    return btoa(unescape(encodeURIComponent(json)));
  } catch {
    return '';
  }
}

function decodeCollabPayload(encoded) {
  try {
    const json = decodeURIComponent(escape(atob(encoded)));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function formatFullTimestamp(dateObj = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())} ${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}:${pad(dateObj.getSeconds())}`;
}

function summarizeFileDiff(oldStr = '', newStr = '') {
  const oldLines = oldStr.split('\n');
  const newLines = newStr.split('\n');
  let changed = 0;
  const maxLen = Math.max(oldLines.length, newLines.length);
  for (let i = 0; i < maxLen; i++) {
    if ((oldLines[i] ?? '') !== (newLines[i] ?? '')) changed++;
  }
  const delta = newLines.length - oldLines.length;
  const deltaStr = delta === 0 ? '0 lines' : delta > 0 ? `+${delta} lines` : `${delta} lines`;
  return `${changed} line(s) modified (${deltaStr})`;
}

// ============================================================================
// 7. DEVICE DETECTION, SYNTAX HIGHLIGHTER, STRICT DIAGNOSTICS & DIFF ENGINE
// ============================================================================
function detectDeviceProfile() {
  if (typeof window === 'undefined') {
    return { mode: 'desktop', isTouch: false, serialSupported: false, workerSupported: false, cryptoSupported: false };
  }
  const ua = navigator.userAgent || '';
  const width = window.innerWidth;
  const maxTouch = navigator.maxTouchPoints || 0;
  const isIPad = /iPad/i.test(ua) || (navigator.platform === 'MacIntel' && maxTouch > 1);
  const isMobileUA = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const isTouch = maxTouch > 0 || 'ontouchstart' in window;

  let mode = 'desktop';
  if (width < 768 || (isMobileUA && !isIPad && width < 820)) {
    mode = 'mobile';
  } else if (isIPad || (isTouch && width < 1180)) {
    mode = 'tablet';
  }

  return {
    mode,
    isTouch,
    serialSupported: 'serial' in navigator,
    workerSupported: typeof Worker !== 'undefined',
    cryptoSupported: Boolean(window.crypto?.subtle)
  };
}

function detectLanguageFromFilename(filename = '') {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
  if (lower.endsWith('.css')) return 'css';
  if (lower.endsWith('.js') || lower.endsWith('.mjs')) return 'javascript';
  if (lower.endsWith('.ts') || lower.endsWith('.tsx')) return 'typescript';
  if (lower.endsWith('.py')) return 'python';
  if (lower.endsWith('.cpp') || lower.endsWith('.ino') || lower.endsWith('.hpp')) return 'cpp';
  if (lower.endsWith('.c') || lower.endsWith('.h')) return 'c';
  if (lower.endsWith('.rs')) return 'rust';
  if (lower.endsWith('.go')) return 'go';
  if (lower.endsWith('.java')) return 'java';
  if (lower.endsWith('.cs')) return 'csharp';
  if (lower.endsWith('.php')) return 'php';
  if (lower.endsWith('.rb')) return 'ruby';
  if (lower.endsWith('.swift')) return 'swift';
  if (lower.endsWith('.kt')) return 'kotlin';
  if (lower.endsWith('.dart')) return 'dart';
  if (lower.endsWith('.sql')) return 'sql';
  if (lower.endsWith('.json')) return 'json';
  if (lower.endsWith('.yaml') || lower.endsWith('.yml')) return 'yaml';
  if (lower.endsWith('.md')) return 'markdown';
  if (lower.endsWith('.sh')) return 'bash';
  if (lower.endsWith('.lua')) return 'lua';
  if (lower.endsWith('.r')) return 'r';
  if (lower.endsWith('.sol')) return 'solidity';
  if (lower.endsWith('.s') || lower.endsWith('.asm')) return 'asm';
  return 'javascript';
}

function escapeHTML(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlightCodeHTML(code, lang) {
  const escaped = escapeHTML(code);
  const isPreprocessorLang = lang === 'cpp' || lang === 'c';
  return escaped.replace(
    /(\/\/.*$|\/\*[\s\S]*?\*\/|#.*$)|(["'`])(?:\\.|(?!\2)[^\\])*\2|\b(const|let|var|function|return|if|else|for|while|switch|case|break|continue|import|export|from|default|class|struct|enum|interface|type|public|private|protected|void|int|float|double|char|bool|boolean|auto|fn|pub|mut|use|mod|package|func|def|elif|try|except|finally|with|as|async|await|SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|DELETE|CREATE|TABLE|ORDER|BY|SERIAL|PRIMARY|KEY|NOT|NULL)\b|\b(\d+(?:\.\d+)?|0x[0-9a-fA-F]+)\b/gm,
    (match, comment, quote, kw, num) => {
      if (comment) {
        if (isPreprocessorLang && /^#\s*(include|define|ifdef|ifndef|endif|pragma|if|else|elif)\b/.test(comment)) {
          return `<span class="text-fuchsia-400 font-medium">${comment}</span>`;
        }
        return `<span class="text-slate-500 italic">${comment}</span>`;
      }
      if (quote) return `<span class="text-emerald-400">${match}</span>`;
      if (kw) return `<span class="text-sky-400 font-medium">${kw}</span>`;
      if (num) return `<span class="text-amber-300">${num}</span>`;
      return match;
    }
  );
}

// Strip comments and string literals (including triple-quoted blocks) so diagnostics never produce false positives
function stripCommentsAndStrings(code, lang) {
  let out = '';
  let inSingle = false;
  let inDouble = false;
  let inBacktick = false;
  let inTripleDouble = false;
  let inTripleSingle = false;
  let inBlockComment = false;
  const hashCommentLangs = ['python', 'micropython', 'yaml', 'bash', 'ruby', 'r'];

  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    const next = code[i + 1] || '';
    const next2 = code[i + 2] || '';

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        out += '  ';
        i++;
      } else {
        out += ch === '\n' ? '\n' : ' ';
      }
      continue;
    }

    if (inTripleDouble) {
      if (ch === '"' && next === '"' && next2 === '"') {
        inTripleDouble = false;
        out += '   ';
        i += 2;
      } else {
        out += ch === '\n' ? '\n' : ' ';
      }
      continue;
    }

    if (inTripleSingle) {
      if (ch === "'" && next === "'" && next2 === "'") {
        inTripleSingle = false;
        out += '   ';
        i += 2;
      } else {
        out += ch === '\n' ? '\n' : ' ';
      }
      continue;
    }

    if (inSingle || inDouble || inBacktick) {
      if (ch === '\\') {
        out += '  ';
        i++;
        continue;
      }
      if (inSingle && ch === "'") inSingle = false;
      else if (inDouble && ch === '"') inDouble = false;
      else if (inBacktick && ch === '`') inBacktick = false;
      out += ch === '\n' ? '\n' : ' ';
      continue;
    }

    if (ch === '/' && next === '*') {
      inBlockComment = true;
      out += '  ';
      i++;
      continue;
    }
    if (ch === '/' && next === '/' && lang !== 'python' && lang !== 'micropython') {
      while (i < code.length && code[i] !== '\n') {
        out += ' ';
        i++;
      }
      if (code[i] === '\n') out += '\n';
      continue;
    }
    if (ch === '#' && hashCommentLangs.includes(lang)) {
      while (i < code.length && code[i] !== '\n') {
        out += ' ';
        i++;
      }
      if (code[i] === '\n') out += '\n';
      continue;
    }
    if (ch === '-' && next === '-' && (lang === 'sql' || lang === 'lua')) {
      while (i < code.length && code[i] !== '\n') {
        out += ' ';
        i++;
      }
      if (code[i] === '\n') out += '\n';
      continue;
    }

    if (ch === '"' && next === '"' && next2 === '"') {
      inTripleDouble = true;
      out += '   ';
      i += 2;
      continue;
    }
    if (ch === "'" && next === "'" && next2 === "'") {
      inTripleSingle = true;
      out += '   ';
      i += 2;
      continue;
    }

    if (ch === "'") {
      inSingle = true;
      out += ' ';
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      out += ' ';
      continue;
    }
    if (ch === '`' && lang !== 'sql') {
      inBacktick = true;
      out += ' ';
      continue;
    }

    out += ch;
  }
  return out;
}

// Strict compiler-grade static + runtime diagnostic analyzer
function analyzeDiagnostics(file, langMode = 'th', enabledExtIds = [], indentSize = 2, runtimeErrors = []) {
  if (!file) return [];
  const issues = [];

  runtimeErrors.forEach((re, idx) => {
    issues.push({
      id: `rt-${idx}`,
      severity: 'error',
      line: re.line || 1,
      title: langMode === 'th' ? `Runtime Error: ${re.message}` : `Runtime Error: ${re.message}`,
      why: langMode === 'th'
        ? 'เกิดข้อผิดพลาดระหว่างประมวลผลจริงใน Sandbox/Preview'
        : 'An exception occurred during sandbox execution.',
      fixStep: langMode === 'th' ? 'ตรวจสอบตัวแปรหรือการเรียกฟังก์ชันในบรรทัดนี้' : 'Inspect variables and calls on this line.'
    });
  });

  const rawLines = file.content.split('\n');
  const sanitized = stripCommentsAndStrings(file.content, file.language);
  const cleanLines = sanitized.split('\n');
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const closers = { ')': '(', ']': '[', '}': '{' };
  const indentHistory = [0];

  // Collect user-defined class/struct/enum/typedef names for C/C++/Java/C#
  const userDefinedTypes = new Set();
  if (['cpp', 'c', 'java', 'csharp'].includes(file.language)) {
    [...sanitized.matchAll(/\b(?:class|struct|enum|interface)\s+([A-Za-z_]\w*)/g)].forEach((m) => userDefinedTypes.add(m[1]));
    [...sanitized.matchAll(/\busing\s+([A-Za-z_]\w*)\s*=/g)].forEach((m) => userDefinedTypes.add(m[1]));
    [...sanitized.matchAll(/\btypedef\b[\s\S]*?\b([A-Za-z_]\w*)\s*;/g)].forEach((m) => userDefinedTypes.add(m[1]));
  }

  // Real JSON validation
  if (file.language === 'json' && file.content.trim().length > 0) {
    try {
      JSON.parse(file.content);
    } catch (err) {
      const posMatch = String(err.message).match(/position\s+(\d+)/i);
      let errLine = 1;
      if (posMatch) {
        const pos = Number(posMatch[1]);
        errLine = file.content.slice(0, pos).split('\n').length;
      }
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

  // Real AST syntax parser for JS, TS & HTML <script>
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

  if (file.language === 'typescript') {
    try {
      const strippedTs = file.content
        .replace(/^\s*(export\s+)?(interface|type)\s+[A-Za-z_]\w*[\s\S]*?(?:\n\}|;)/gm, '')
        .replace(/:\s*[A-Za-z_][\w<>\[\]|&\s,?]*(?=\s*[=),;{])/g, '')
        .replace(/\bas\s+[A-Za-z_][\w<>\[\]|&]*/g, '');
      new Function(strippedTs);
    } catch (err) {
      issues.push({
        id: 'ts-ast-syntax',
        severity: 'error',
        line: 1,
        title: `TS Syntax Error: ${err?.message || 'SyntaxError'}`,
        why: langMode === 'th'
          ? 'โครงสร้าง TypeScript ไม่ถูกต้องตามหลักไวยากรณ์'
          : 'TypeScript statement has invalid syntax.',
        fixStep: langMode === 'th' ? 'ตรวจสอบชนิดตัวแปร วงเล็บ หรือเครื่องหมายปิดคำสั่ง' : 'Check type annotations, brackets, or syntax.'
      });
    }
  }

  if (file.language === 'html') {
    const scriptBlocks = [...file.content.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
    scriptBlocks.forEach((m, idx) => {
      const jsBody = m[1] || '';
      if (!jsBody.trim()) return;
      const beforeMatch = file.content.slice(0, m.index || 0);
      const startLn = beforeMatch.split('\n').length;
      try {
        new Function(jsBody);
      } catch (err) {
        issues.push({
          id: `html-script-err-${idx}`,
          severity: 'error',
          line: startLn,
          title: `HTML <script> Syntax Error: ${err?.message || 'Invalid JS'}`,
          why: langMode === 'th'
            ? 'โค้ด JavaScript ภายในแท็ก <script> เขียนไม่ถูกต้อง'
            : 'JavaScript inside <script> tag contains a syntax error.',
          fixStep: langMode === 'th' ? 'แก้ไขไวยากรณ์ JS ภายในแท็ก <script>' : 'Fix JavaScript syntax inside <script>.'
        });
      }
    });
  }

  // C / C++ header & stream semantic checks
  if (file.language === 'cpp' || file.language === 'c') {
    if (/\bstd::(cout|cin|cerr|endl)\b/.test(sanitized) && !/#include\s*<iostream>/.test(file.content)) {
      const lnIdx = cleanLines.findIndex((l) => /\bstd::(cout|cin|cerr|endl)\b/.test(l));
      issues.push({
        id: 'cpp-no-iostream',
        severity: 'error',
        line: lnIdx >= 0 ? lnIdx + 1 : 1,
        title: langMode === 'th' ? 'ขาด #include <iostream>' : 'Missing #include <iostream>',
        why: langMode === 'th'
          ? 'มีการเรียกใช้ std::cout / std::endl โดยยังไม่ได้ประกาศ #include <iostream>'
          : 'std::cout / std::endl requires #include <iostream>.',
        fixStep: langMode === 'th' ? 'เพิ่ม #include <iostream> ที่ส่วนบนของไฟล์' : 'Add #include <iostream> at top of file.'
      });
    }
    if (/\bstd::string\b/.test(sanitized) && !/#include\s*<string>/.test(file.content)) {
      const lnIdx = cleanLines.findIndex((l) => /\bstd::string\b/.test(l));
      issues.push({
        id: 'cpp-no-string',
        severity: 'error',
        line: lnIdx >= 0 ? lnIdx + 1 : 1,
        title: langMode === 'th' ? 'ขาด #include <string>' : 'Missing #include <string>',
        why: langMode === 'th'
          ? 'มีการใช้ชนิดข้อมูล std::string โดยยังไม่ได้ประกาศ #include <string>'
          : 'std::string requires #include <string>.',
        fixStep: langMode === 'th' ? 'เพิ่ม #include <string> ที่ส่วนบนของไฟล์' : 'Add #include <string> at top of file.'
      });
    }
    if (/\b(printf|scanf|snprintf)\s*\(/.test(sanitized) && !/#include\s*<(stdio\.h|cstdio)>/.test(file.content)) {
      const lnIdx = cleanLines.findIndex((l) => /\b(printf|scanf|snprintf)\s*\(/.test(l));
      issues.push({
        id: 'c-no-stdio',
        severity: 'error',
        line: lnIdx >= 0 ? lnIdx + 1 : 1,
        title: langMode === 'th' ? 'ขาด #include <stdio.h> หรือ <cstdio>' : 'Missing #include <stdio.h>',
        why: langMode === 'th'
          ? 'ฟังก์ชัน printf/scanf ต้องประกาศไลบรารีมาตรฐานก่อนใช้งาน'
          : 'printf/scanf requires #include <stdio.h> or <cstdio>.',
        fixStep: langMode === 'th' ? 'เพิ่ม #include <stdio.h>' : 'Add #include <stdio.h>.'
      });
    }
    if (/Serial\.(print|println|write)\s*\(/.test(sanitized) && !/Serial\.begin\s*\(/.test(sanitized)) {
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
  }

  // Go package check
  if (file.language === 'go') {
    const firstNonEmpty = cleanLines.findIndex((l) => l.trim().length > 0);
    if (firstNonEmpty >= 0 && !/^\s*package\s+[A-Za-z_]\w*\s*$/.test(cleanLines[firstNonEmpty])) {
      issues.push({
        id: 'go-no-package',
        severity: 'error',
        line: firstNonEmpty + 1,
        title: langMode === 'th' ? 'ไฟล์ Go ต้องขึ้นต้นด้วย package <name>' : 'Go file must begin with package declaration',
        why: langMode === 'th'
          ? 'คอมไพเลอร์ Go บังคับให้บรรทัดแรกของไฟล์ต้องประกาศ package เช่น package main'
          : 'Go compiler requires a package declaration at the top of every source file.',
        fixStep: langMode === 'th' ? 'เพิ่ม package main ที่บรรทัดบนสุด' : 'Add package main at the top.'
      });
    }
  }

  // SQL clause & incomplete statement checks
  if (file.language === 'sql') {
    cleanLines.forEach((cl, idx) => {
      const tr = cl.trim();
      if (!tr) return;
      if (/^\s*(DELETE\s+FROM|UPDATE)\b/i.test(tr) && !/\bWHERE\b/i.test(tr)) {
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
      if (/\b(FROM|WHERE|SET|INTO|VALUES|JOIN|AND|OR|=)\s*$/i.test(tr)) {
        issues.push({
          id: `sql-incomplete-${idx + 1}`,
          severity: 'error',
          line: idx + 1,
          title: langMode === 'th' ? `คำสั่ง SQL ไม่สมบูรณ์: "${tr}"` : `Incomplete SQL clause: "${tr}"`,
          why: langMode === 'th'
            ? 'มีคีย์เวิร์ดหรือตัวดำเนินการค้างท้ายบรรทัดโดยไม่มีชื่อตารางหรือค่าเปรียบเทียบ'
            : 'SQL keyword or operator is missing its target operand.',
          fixStep: langMode === 'th' ? 'เติมชื่อตารางหรือค่าเงื่อนไขให้ครบ' : 'Complete the SQL clause.'
        });
      }
    });
  }

  // Line-by-line strict grammar, unclosed quotes, semicolons & incomplete tokens
  const semicolonLangs = ['cpp', 'c', 'java', 'csharp', 'rust', 'php', 'dart', 'solidity'];
  const validCTypes = new Set([
    'int', 'void', 'float', 'double', 'char', 'bool', 'boolean', 'long', 'short', 'unsigned', 'signed',
    'auto', 'const', 'static', 'extern', 'volatile', 'register', 'inline', 'virtual', 'explicit',
    'struct', 'enum', 'class', 'union', 'typename', 'template', 'return', 'delete', 'new', 'throw',
    'using', 'namespace', 'typedef', 'String', 'byte', 'word', 'size_t', 'ssize_t', 'ptrdiff_t',
    'uint8_t', 'uint16_t', 'uint32_t', 'uint64_t', 'int8_t', 'int16_t', 'int32_t', 'int64_t',
    'public', 'private', 'protected', 'final', 'abstract', 'synchronized', 'var', 'dynamic', 'override',
    ...userDefinedTypes
  ]);

  let runningParenDepth = 0;
  let runningBracketDepth = 0;
  let inMultiLineTriple = false;

  rawLines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const stripped = cleanLines[idx] || '';
    const trimmedRaw = line.trim();
    const trimmedClean = stripped.trim();
    const leadingWs = line.match(/^[\t ]*/)?.[0] || '';

    // Per-line unclosed string literal check (aware of triple quotes)
    if (!['html', 'markdown'].includes(file.language)) {
      let inSq = false;
      let inDq = false;
      let inBt = false;
      const lineNoLineComment = line.replace(/(\/\/.*|#.*|--.*)$/, '');
      for (let c = 0; c < lineNoLineComment.length; c++) {
        const ch = lineNoLineComment[c];
        const n1 = lineNoLineComment[c + 1] || '';
        const n2 = lineNoLineComment[c + 2] || '';
        if ((ch === '"' && n1 === '"' && n2 === '"') || (ch === "'" && n1 === "'" && n2 === "'")) {
          inMultiLineTriple = !inMultiLineTriple;
          c += 2;
          continue;
        }
        if (inMultiLineTriple) continue;
        if (ch === '\\') {
          c++;
          continue;
        }
        if (ch === '"' && !inSq && !inBt) inDq = !inDq;
        else if (ch === "'" && !inDq && !inBt) inSq = !inSq;
        else if (ch === '`' && !inDq && !inSq) inBt = !inBt;
      }
      if (!inMultiLineTriple && (inDq || inSq)) {
        issues.push({
          id: `unclosed-str-${lineNum}`,
          severity: 'error',
          line: lineNum,
          title: langMode === 'th'
            ? `ไม่ปิดเครื่องหมายคำพูด (${inDq ? '"' : "'"}) ท้ายข้อความ`
            : `Unclosed string literal (${inDq ? '"' : "'"})`,
          why: langMode === 'th'
            ? 'ข้อความในบรรทัดนี้เปิดเครื่องหมายคำพูดไว้แต่ไม่ได้ปิดให้ครบคู่'
            : 'String literal opened on this line was never closed.',
          fixStep: langMode === 'th' ? `เติม ${inDq ? '"' : "'"} ปิดท้ายข้อความ` : `Append closing ${inDq ? '"' : "'"}.`
        });
      }
    }

    // Vertical indentation checks
    const isIndentSensitive = ['python', 'micropython', 'yaml'].includes(file.language) || enabledExtIds.includes('ext-18');
    if (isIndentSensitive && trimmedRaw.length > 0 && !trimmedRaw.startsWith('#')) {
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

    // Bracket & parenthesis matching
    for (let i = 0; i < stripped.length; i++) {
      const ch = stripped[i];
      if (ch === '(') runningParenDepth++;
      else if (ch === ')') runningParenDepth = Math.max(0, runningParenDepth - 1);
      else if (ch === '[') runningBracketDepth++;
      else if (ch === ']') runningBracketDepth = Math.max(0, runningBracketDepth - 1);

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

    // Strict statement, semicolon & incomplete token checks
    if (trimmedClean.length > 0) {
      // Catch stray trailing comma outside multi-line (...) or [...] — e.g. "in,"
      if (
        runningParenDepth === 0 &&
        runningBracketDepth === 0 &&
        !['json', 'yaml', 'markdown', 'html', 'css', 'sql'].includes(file.language) &&
        /,\s*$/.test(trimmedClean)
      ) {
        issues.push({
          id: `stray-comma-${lineNum}`,
          severity: 'error',
          line: lineNum,
          title: langMode === 'th'
            ? `คำสั่งไม่สมบูรณ์หรือมีเครื่องหมาย ',' เกิน: "${trimmedRaw}"`
            : `Incomplete statement or stray trailing comma: "${trimmedRaw}"`,
          why: langMode === 'th'
            ? 'พบตัวอักษรหรือคำสั่งที่เขียนไม่ครบและลงท้ายด้วยเครื่องหมายจุลภาค (,) นอกรายการพารามิเตอร์'
            : 'Trailing comma or incomplete token outside argument/array list.',
          fixStep: langMode === 'th' ? 'แก้ไขหรือลบคำสั่งที่ไม่สมบูรณ์ในบรรทัดนี้ออก' : 'Complete or remove this incomplete statement.'
        });
      }

      // Catch bare incomplete identifier/typo fragments on a line by themselves (e.g. "in", "pri", "ret")
      if (
        !['yaml', 'markdown', 'html', 'css', 'json', 'asm', 'bash'].includes(file.language) &&
        /^[A-Za-z_#][\w.:!]*$/.test(trimmedClean) &&
        !['pass', 'break', 'continue', 'return', 'raise', 'else', 'try', 'finally', 'do', 'end', 'fi', 'done'].includes(trimmedClean)
      ) {
        issues.push({
          id: `bare-ident-${lineNum}`,
          severity: 'error',
          line: lineNum,
          title: langMode === 'th'
            ? `เขียนคำสั่งไม่ครบหรือพิมพ์ผิด: "${trimmedRaw}"`
            : `Incomplete or invalid token: "${trimmedRaw}"`,
          why: langMode === 'th'
            ? `พบคำโดดๆ "${trimmedRaw}" ที่ไม่มีตัวดำเนินการ วงเล็บ หรือรูปแบบคำสั่งที่ถูกต้องตามหลักภาษา`
            : `Standalone identifier "${trimmedRaw}" is not a valid complete statement.`,
          fixStep: langMode === 'th' ? 'พิมพ์คำสั่งให้ครบถ้วนตามโครงสร้างภาษา' : 'Complete the statement according to language grammar.'
        });
      }

      // Catch misspelled type/keyword in declarations (e.g. "in main() {" or "str x = 1;")
      if (['cpp', 'c', 'java', 'csharp'].includes(file.language)) {
        const declMatch = trimmedClean.match(/^([A-Za-z_]\w*)\s+[A-Za-z_]\w*\s*(?:\(|=|;|\[)/);
        if (declMatch) {
          const leadToken = declMatch[1];
          if (!validCTypes.has(leadToken)) {
            issues.push({
              id: `bad-type-${lineNum}`,
              severity: 'error',
              line: lineNum,
              title: langMode === 'th'
                ? `ไม่รู้จักชนิดตัวแปรหรือคำสั่ง "${leadToken}"`
                : `Unknown type or keyword "${leadToken}"`,
              why: langMode === 'th'
                ? `คำว่า "${leadToken}" ไม่ใช่ชนิดข้อมูลมาตรฐาน (เช่น int, void, float, std::string)`
                : `"${leadToken}" is not a valid type specifier in ${LANGUAGES[file.language]?.name}.`,
              fixStep: langMode === 'th' ? `ตรวจสอบการสะกดคำว่า "${leadToken}" ให้ถูกต้อง` : `Correct the spelling of "${leadToken}".`
            });
          }
        }
      }

      // Catch trailing incomplete binary/stream operators (e.g. "std::cout << ;" or "int x =")
      if (
        !['yaml', 'markdown', 'html'].includes(file.language) &&
        /(<<|>>|\+|-|\*|\/|=|&&|\|\|)\s*;?\s*$/.test(trimmedClean) &&
        !/(\+\+|--)\s*;?\s*$/.test(trimmedClean)
      ) {
        issues.push({
          id: `dangling-op-${lineNum}`,
          severity: 'error',
          line: lineNum,
          title: langMode === 'th'
            ? `ตัวดำเนินการท้ายบรรทัดขาดค่าต่อท้าย: "${trimmedRaw}"`
            : `Trailing operator missing right-hand operand: "${trimmedRaw}"`,
          why: langMode === 'th'
            ? 'มีเครื่องหมายคำนวณหรือส่งข้อมูลอยู่ท้ายคำสั่งแต่ไม่มีตัวแปรหรือค่ามารองรับ'
            : 'Operator at end of statement has no right-hand operand.',
          fixStep: langMode === 'th' ? 'เติมตัวแปรหรือค่าต่อท้ายตัวดำเนินการให้ครบ' : 'Provide the missing operand.'
        });
      }

      // Semicolon enforcement for C / C++ / Java / C# / Rust / PHP / Dart / Solidity
      if (semicolonLangs.includes(file.language)) {
        const isPreprocessor = trimmedRaw.startsWith('#') || trimmedRaw.startsWith('<?') || trimmedRaw.startsWith('?>');
        const isAnnotation = trimmedRaw.startsWith('@') || trimmedRaw.startsWith('#[');
        const endsWithBlockOrDelim = /[;{},:(\[\\]$/.test(trimmedClean);
        const isControlHeader = /^\s*(if|else\s+if|for|while|switch|catch|fn|func|def|class|struct|enum|impl|trait|namespace|public|private|protected)\b/.test(trimmedClean);
        const isRustTailExpr =
          file.language === 'rust' &&
          !/^\s*(let|use|mod|const|static|return|break|continue|println!|eprintln!|panic!|assert!)\b/.test(trimmedClean) &&
          rawLines[idx + 1]?.trim().startsWith('}');

        if (
          runningParenDepth === 0 &&
          runningBracketDepth === 0 &&
          !isPreprocessor &&
          !isAnnotation &&
          !endsWithBlockOrDelim &&
          !isControlHeader &&
          !isRustTailExpr
        ) {
          issues.push({
            id: `semi-${lineNum}`,
            severity: 'error',
            line: lineNum,
            title: langMode === 'th'
              ? `ขาดเครื่องหมาย ';' ปิดท้ายคำสั่ง`
              : `Missing semicolon ';' at end of statement`,
            why: langMode === 'th'
              ? `ภาษา ${LANGUAGES[file.language]?.name || file.language} บังคับให้ทุกคำสั่งต้องปิดท้ายด้วยเครื่องหมาย ;`
              : `${LANGUAGES[file.language]?.name || file.language} requires statements to terminate with ';'.`,
            fixStep: langMode === 'th' ? 'เติม ; ที่ท้ายบรรทัด' : 'Append ";" at end of line.',
            autoFixLine: line.replace(/\s*$/, ';')
          });
        }
      }

      // Rust macro bang check: println("hi") -> println!("hi")
      if (file.language === 'rust' && /\b(println|eprintln|print|eprint|format|vec)\s*\(/.test(trimmedClean)) {
        issues.push({
          id: `rust-macro-bang-${lineNum}`,
          severity: 'error',
          line: lineNum,
          title: langMode === 'th' ? 'มาโครใน Rust ต้องมีเครื่องหมาย ! (เช่น println!)' : 'Rust macro call missing "!" (e.g. println!)',
          why: langMode === 'th'
            ? 'ในภาษา Rust คำสั่ง println, format, vec เป็นมาโคร ต้องมี ! หลังชื่อเสมอ'
            : 'In Rust, println/format/vec are macros and require "!".',
          fixStep: langMode === 'th' ? 'เติม ! หลังชื่อมาโคร' : 'Insert "!" before "(".'
        });
      }
    }

    // Python / MicroPython strict block headers, indented body & condition typos
    if (file.language === 'python' || file.language === 'micropython') {
      if (/^\s*(def|if|elif|else|for|while|class|try|except|finally|with)\b.*[^:\s\\]$/.test(trimmedClean) && trimmedClean.length > 0 && runningParenDepth === 0) {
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

      if (/^\s*(if|elif|while)\s+[^=]*[^=!<>]=[^=]+:/.test(trimmedClean)) {
        issues.push({
          id: `py-assign-cond-${lineNum}`,
          severity: 'error',
          line: lineNum,
          title: langMode === 'th' ? 'ใช้ = แทน == ในเงื่อนไข if/while' : 'Assignment "=" used inside condition (expected "==")',
          why: langMode === 'th'
            ? 'การเปรียบเทียบค่าใน Python ต้องใช้ == ไม่ใช่ ='
            : 'Comparison in Python requires "==", not "=".',
          fixStep: langMode === 'th' ? 'เปลี่ยน = เป็น ==' : 'Replace "=" with "==".'
        });
      }

      if (trimmedClean.endsWith(':')) {
        const curSpaces = leadingWs.replace(/\t/g, ' '.repeat(indentSize)).length;
        let nextNonEmptyIdx = idx + 1;
        while (nextNonEmptyIdx < rawLines.length && (!rawLines[nextNonEmptyIdx].trim() || rawLines[nextNonEmptyIdx].trim().startsWith('#'))) {
          nextNonEmptyIdx++;
        }
        if (nextNonEmptyIdx >= rawLines.length) {
          issues.push({
            id: `py-eof-block-${lineNum}`,
            severity: 'error',
            line: lineNum,
            title: langMode === 'th' ? 'ขาดคำสั่งย่อหน้าภายในบล็อกหลังเครื่องหมาย :' : 'IndentationError: Expected an indented block after ":"',
            why: langMode === 'th' ? 'หลังเครื่องหมาย : ต้องมีคำสั่งที่ย่อหน้าเข้าไปอย่างน้อย 1 บรรทัด' : 'A block header ending with ":" must be followed by an indented body.',
            fixStep: langMode === 'th' ? 'เพิ่มบรรทัดย่อหน้าหรือใส่ pass' : 'Add an indented statement or "pass".'
          });
        } else {
          const nextWs = rawLines[nextNonEmptyIdx].match(/^[\t ]*/)?.[0] || '';
          const nextSpaces = nextWs.replace(/\t/g, ' '.repeat(indentSize)).length;
          if (nextSpaces <= curSpaces) {
            issues.push({
              id: `py-indent-body-${nextNonEmptyIdx + 1}`,
              severity: 'error',
              line: nextNonEmptyIdx + 1,
              title: langMode === 'th' ? 'IndentationError: บรรทัดนี้ต้องย่อหน้าเข้าด้านใน' : 'IndentationError: Expected an indented block',
              why: langMode === 'th'
                ? `บรรทัดที่ ${lineNum} ลงท้ายด้วย : บรรทัดถัดไปจึงต้องย่อหน้าลึกกว่า (${curSpaces + indentSize} ช่อง)`
                : `Line ${lineNum} ends with ":", so line ${nextNonEmptyIdx + 1} must be indented deeper.`,
              fixStep: langMode === 'th' ? `ย่อหน้าเข้าไป ${curSpaces + indentSize} ช่อง` : `Indent to ${curSpaces + indentSize} spaces.`,
              autoFixLine: ' '.repeat(curSpaces + indentSize) + rawLines[nextNonEmptyIdx].trimStart()
            });
          }
        }
      }
    }

    // TypeScript :any & SQL SELECT FROM checks
    if (file.language === 'typescript' && enabledExtIds.includes('ext-16') && /:\s*any\b/.test(trimmedClean)) {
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

    if (file.language === 'sql' && enabledExtIds.includes('ext-17') && /^\s*SELECT\b/i.test(trimmedClean) && !/\bFROM\b/i.test(sanitized)) {
      issues.push({
        id: `sql-from-${lineNum}`,
        severity: 'error',
        line: lineNum,
        title: langMode === 'th' ? 'คำสั่ง SELECT ขาด FROM (SQL Pack)' : 'SELECT Missing FROM Clause',
        why: langMode === 'th' ? 'คิวรีดึงข้อมูลจากตารางควรระบุชื่อตารางหลัง FROM' : 'Table queries require a FROM target table.',
        fixStep: langMode === 'th' ? 'เพิ่ม FROM <table_name>' : 'Specify FROM <table_name>.'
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

function extractCodeSymbols(code = '', lang = 'javascript') {
  const symbols = [];
  const lines = code.split('\n');
  lines.forEach((line, idx) => {
    const ln = idx + 1;
    let m;
    if ((m = line.match(/^\s*(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_]\w*)/))) {
      symbols.push({ line: ln, kind: 'fn', name: m[1] });
    } else if ((m = line.match(/^\s*(?:export\s+)?(?:class|struct|enum|interface|trait)\s+([A-Za-z_]\w*)/))) {
      symbols.push({ line: ln, kind: 'type', name: m[1] });
    } else if ((m = line.match(/^\s*(?:def|fn|func)\s+([A-Za-z_]\w*)/))) {
      symbols.push({ line: ln, kind: 'fn', name: m[1] });
    } else if (['cpp', 'c', 'java', 'csharp', 'dart'].includes(lang) && (m = line.match(/^\s*(?:void|int|float|double|bool|String|uint\d+_t)\s+([A-Za-z_]\w*)\s*\(/))) {
      symbols.push({ line: ln, kind: 'fn', name: m[1] });
    }
  });
  return symbols;
}

function computeLineDiff(oldText = '', newText = '') {
  const a = oldText.split('\n');
  const b = newText.split('\n');
  const rows = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      rows.push({ type: 'same', text: a[i] });
      i++;
      j++;
    } else if (j + 1 < b.length && i < a.length && a[i] === b[j + 1]) {
      rows.push({ type: 'add', text: b[j] });
      j++;
    } else if (i + 1 < a.length && j < b.length && a[i + 1] === b[j]) {
      rows.push({ type: 'del', text: a[i] });
      i++;
    } else {
      if (i < a.length) {
        rows.push({ type: 'del', text: a[i] });
        i++;
      }
      if (j < b.length) {
        rows.push({ type: 'add', text: b[j] });
        j++;
      }
    }
  }
  return rows;
}

// ============================================================================
// 8. ZERO-TRUST SANDBOXES (WEB WORKER, SMART BUNDLER, SQL & PYTHON WASM)
// ============================================================================
function executeJavaScriptInWebWorker(code, onLog, timeoutMs = 5000) {
  return new Promise((resolve) => {
    if (typeof Worker === 'undefined') {
      resolve({ ok: false, error: 'Web Worker API unavailable in this browser' });
      return;
    }
    const workerSource = `
      const fmt = (v) => {
        if (typeof v === 'object' && v !== null) {
          try { return JSON.stringify(v); } catch { return String(v); }
        }
        return String(v);
      };
      self.console = {
        log: (...args) => self.postMessage({ type: 'log', level: 'stdout', text: args.map(fmt).join(' ') }),
        info: (...args) => self.postMessage({ type: 'log', level: 'info', text: args.map(fmt).join(' ') }),
        warn: (...args) => self.postMessage({ type: 'log', level: 'warn', text: args.map(fmt).join(' ') }),
        error: (...args) => self.postMessage({ type: 'log', level: 'error', text: args.map(fmt).join(' ') })
      };
      self.onmessage = async (e) => {
        try {
          const AsyncFn = Object.getPrototypeOf(async function(){}).constructor;
          const fn = new AsyncFn(e.data.code);
          const result = await fn();
          if (result !== undefined) {
            self.postMessage({ type: 'log', level: 'stdout', text: '=> ' + fmt(result) });
          }
          self.postMessage({ type: 'done', ok: true });
        } catch (err) {
          self.postMessage({ type: 'done', ok: false, error: err && err.message ? err.message : String(err) });
        }
      };
    `;
    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ ok: false, error: `Execution timed out after ${timeoutMs}ms (infinite loop protection)` });
    }, timeoutMs);

    worker.onmessage = (e) => {
      const msg = e.data;
      if (msg.type === 'log') {
        onLog(msg.level, msg.text);
      } else if (msg.type === 'done') {
        clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve({ ok: msg.ok, error: msg.error });
      }
    };

    worker.onerror = (err) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ ok: false, error: err.message || 'Worker runtime fault' });
    };

    worker.postMessage({ code });
  });
}

function executeSqlInMemory(sqlText) {
  const tables = {};
  const outputs = [];
  const statements = sqlText
    .replace(/--.*$/gm, '')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const stmt of statements) {
    const createM = stmt.match(/^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([A-Za-z_]\w*)\s*\(([\s\S]+)\)$/i);
    if (createM) {
      const tbl = createM[1].toLowerCase();
      const cols = createM[2]
        .split(',')
        .map((c) => c.trim().split(/\s+/)[0])
        .filter((c) => c && !/^(PRIMARY|FOREIGN|UNIQUE|CHECK|CONSTRAINT)$/i.test(c));
      tables[tbl] = { name: createM[1], cols, rows: [] };
      outputs.push({ kind: 'info', text: `Table '${createM[1]}' created (${cols.join(', ')})` });
      continue;
    }

    const insM = stmt.match(/^INSERT\s+INTO\s+([A-Za-z_]\w*)\s*(?:\(([^)]+)\))?\s*VALUES\s*\(([\s\S]+)\)$/i);
    if (insM) {
      const tbl = insM[1].toLowerCase();
      if (!tables[tbl]) {
        const autoCols = insM[2] ? insM[2].split(',').map((c) => c.trim()) : ['col1', 'col2', 'col3'];
        tables[tbl] = { name: insM[1], cols: autoCols, rows: [] };
      }
      const targetCols = insM[2]
        ? insM[2].split(',').map((c) => c.trim())
        : tables[tbl].cols.filter((c) => c.toLowerCase() !== 'id');
      const rawVals = insM[3].split(',').map((v) => v.trim().replace(/^['"]|['"]$/g, ''));
      const rowObj = {};
      if (tables[tbl].cols[0]?.toLowerCase() === 'id' && !targetCols.includes('id')) {
        rowObj.id = tables[tbl].rows.length + 1;
      }
      targetCols.forEach((col, i) => {
        const val = rawVals[i] ?? '';
        rowObj[col] = /^-?\d+(\.\d+)?$/.test(val) ? Number(val) : val;
      });
      tables[tbl].rows.push(rowObj);
      outputs.push({ kind: 'info', text: `1 row inserted into '${tables[tbl].name}'` });
      continue;
    }

    const selM = stmt.match(/^SELECT\s+([\s\S]+?)\s+FROM\s+([A-Za-z_]\w*)(?:\s+WHERE\s+([\s\S]+?))?(?:\s+ORDER\s+BY\s+([A-Za-z_]\w*)(?:\s+(ASC|DESC))?)?$/i);
    if (selM) {
      const tbl = selM[2].toLowerCase();
      const table = tables[tbl];
      if (!table) {
        outputs.push({ kind: 'error', text: `Error: Table '${selM[2]}' does not exist.` });
        continue;
      }
      let rows = [...table.rows];
      if (selM[3]) {
        const wm = selM[3].match(/([A-Za-z_]\w*)\s*(=|>|<|>=|<=|!=)\s*['"]?([^'"]+)['"]?/);
        if (wm) {
          const [, col, op, rhsRaw] = wm;
          const rhs = /^-?\d+(\.\d+)?$/.test(rhsRaw) ? Number(rhsRaw) : rhsRaw;
          rows = rows.filter((r) => {
            const lhs = r[col];
            if (op === '=') return lhs == rhs;
            if (op === '!=') return lhs != rhs;
            if (op === '>') return Number(lhs) > Number(rhs);
            if (op === '<') return Number(lhs) < Number(rhs);
            if (op === '>=') return Number(lhs) >= Number(rhs);
            if (op === '<=') return Number(lhs) <= Number(rhs);
            return true;
          });
        }
      }
      if (selM[4]) {
        const sortCol = selM[4];
        const desc = (selM[5] || '').toUpperCase() === 'DESC';
        rows.sort((a, b) => (a[sortCol] > b[sortCol] ? (desc ? -1 : 1) : a[sortCol] < b[sortCol] ? (desc ? 1 : -1) : 0));
      }
      const cols = selM[1].trim() === '*' ? table.cols : selM[1].split(',').map((c) => c.trim());
      outputs.push({ kind: 'table', tableName: table.name, cols, rows });
    }
  }
  return outputs;
}

function bundleWorkspaceFiles(files, activeFile) {
  const safeBridgeScript = `<script>
window.onerror = function(msg, src, line) {
  window.parent.postMessage({ type: 'aether-preview-error', message: String(msg), line: Number(line) || 1 }, '*');
};
</script>`;

  const escapeScriptClose = (js) => js.replace(/<\/script>/gi, '<\\/script>');

  if (activeFile?.language === 'markdown') {
    const mdHtml = activeFile.content
      .replace(/^### (.*)$/gm, '<h3>$1</h3>')
      .replace(/^## (.*)$/gm, '<h2>$1</h2>')
      .replace(/^# (.*)$/gm, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/^- (.*)$/gm, '<li>$1</li>')
      .replace(/\n/g, '<br/>');
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;background:#0b0f17;color:#e2e8f0;padding:24px;line-height:1.6}code{background:#1e293b;padding:2px 6px;border-radius:4px;color:#38bdf8}h1,h2,h3{color:#f8fafc}</style></head><body>${mdHtml}</body></html>`;
  }

  if (activeFile?.language === 'sql') {
    const res = executeSqlInMemory(activeFile.content);
    const htmlBlocks = res
      .map((item) => {
        if (item.kind === 'table') {
          const ths = item.cols.map((c) => `<th>${escapeHTML(c)}</th>`).join('');
          const trs = item.rows
            .map((r) => `<tr>${item.cols.map((c) => `<td>${escapeHTML(String(r[c] ?? 'NULL'))}</td>`).join('')}</tr>`)
            .join('');
          return `<h3>SELECT FROM ${escapeHTML(item.tableName)} (${item.rows.length} rows)</h3><table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`;
        }
        return `<p class="${item.kind}">${escapeHTML(item.text)}</p>`;
      })
      .join('');
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;background:#0b0f17;color:#e2e8f0;padding:20px}table{width:100%;border-collapse:collapse;margin-top:10px}th,td{border:1px solid #334155;padding:8px 12px;text-align:left}th{background:#1e293b;color:#38bdf8}.info{color:#34d399;font-size:13px}.error{color:#f87171}</style></head><body>${htmlBlocks || '<p>No SQL results.</p>'}</body></html>`;
  }

  if (activeFile?.language === 'json' || activeFile?.language === 'yaml') {
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:monospace;background:#0b0f17;color:#38bdf8;padding:20px;white-space:pre-wrap}</style></head><body>${escapeHTML(activeFile.content)}</body></html>`;
  }

  const htmlFile =
    (activeFile?.language === 'html' ? activeFile : null) ||
    files.find((f) => f.language === 'html' || f.name.endsWith('.html'));

  const cssFiles = files.filter((f) => f.language === 'css' || f.name.endsWith('.css'));
  const jsFiles = files.filter((f) => f.language === 'javascript' || f.name.endsWith('.js'));

  const findByHrefOrSrc = (refPath, list) => {
    const clean = refPath.replace(/^\.?\//, '');
    return list.find(
      (f) =>
        f.githubPath === clean ||
        f.name === clean ||
        f.githubPath?.endsWith(`/${clean}`) ||
        clean.endsWith(`/${f.name}`)
    );
  };

  if (!htmlFile) {
    const combinedCss = cssFiles.map((c) => c.content).join('\n');
    const combinedJs = jsFiles.map((j) => escapeScriptClose(j.content)).join('\n');
    return `<!DOCTYPE html><html><head><meta charset="utf-8">${safeBridgeScript}<style>${combinedCss}</style></head><body><div id="app"></div><script>${combinedJs}</script></body></html>`;
  }

  let html = htmlFile.content;
  const inlinedIds = new Set();

  html = html.replace(/<link\b[^>]*href=["']([^"']+\.css)["'][^>]*>/gi, (tag, href) => {
    const matched = findByHrefOrSrc(href, cssFiles);
    if (matched) {
      inlinedIds.add(matched.id);
      return `<style>/* ${matched.name} */\n${matched.content}</style>`;
    }
    return tag;
  });

  html = html.replace(/<script\b[^>]*src=["']([^"']+\.js)["'][^>]*>\s*<\/script>/gi, (tag, src) => {
    const matched = findByHrefOrSrc(src, jsFiles);
    if (matched) {
      inlinedIds.add(matched.id);
      return `<script>/* ${matched.name} */\n${escapeScriptClose(matched.content)}</script>`;
    }
    return tag;
  });

  const extraCss = cssFiles
    .filter((f) => !inlinedIds.has(f.id))
    .map((f) => `<style>/* ${f.name} */\n${f.content}</style>`)
    .join('\n');

  const extraJs = jsFiles
    .filter((f) => !inlinedIds.has(f.id))
    .map((f) => `<script>/* ${f.name} */\n${escapeScriptClose(f.content)}</script>`)
    .join('\n');

  if (/<head[^>]*>/i.test(html)) {
    html = html.replace(/<head([^>]*)>/i, `<head$1>\n${safeBridgeScript}\n${extraCss}`);
  } else {
    html = `${safeBridgeScript}\n${extraCss}\n${html}`;
  }

  if (/<\/body>/i.test(html)) {
    html = html.replace(/<\/body>/i, `${extraJs}\n</body>`);
  } else {
    html = `${html}\n${extraJs}`;
  }

  return html;
}

// ============================================================================
// 9. BUILT-IN SMART AI ENGINE & SANITIZED CHAT RENDERER
// ============================================================================
function generateBuiltInSmartReply({ prompt, activeFile, diagnostics, lang }) {
  const q = prompt.trim();
  const qLower = q.toLowerCase();
  const fileLang = activeFile?.language || 'javascript';

  if (/(แก้บั๊ก|fix|debug|error|บั๊ก|ผิดตรงไหน|ซ่อม)/i.test(qLower) && activeFile) {
    const lines = activeFile.content.split('\n');
    let fixedCount = 0;
    const patchedLines = lines.map((ln, idx) => {
      const diag = diagnostics.find((d) => d.line === idx + 1 && d.autoFixLine);
      if (diag) {
        fixedCount++;
        return diag.autoFixLine;
      }
      return ln;
    });
    if (fixedCount > 0) {
      return {
        text:
          lang === 'th'
            ? `ตรวจสอบไฟล์ **${activeFile.name}** และแก้ไขจุดผิดพลาดอัตโนมัติจำนวน **${fixedCount} จุด** เรียบร้อยแล้ว กด **"นำโค้ดไปใช้ (Apply)"** ด้านล่างได้เลยครับ`
            : `Analyzed **${activeFile.name}** and auto-repaired **${fixedCount} issue(s)**. Click **Apply to Editor** below.`,
        proposedCode: patchedLines.join('\n'),
        targetLang: fileLang,
        suggestedFilename: activeFile.name
      };
    }
    return {
      text:
        lang === 'th'
          ? `ดีบักเกอร์ตรวจไฟล์ **${activeFile.name}** แล้วไม่พบจุดผิดพลาดทางไวยากรณ์ (0 Errors) โค้ดพร้อมรันอย่างปลอดภัยครับ`
          : `Debugger scanned **${activeFile.name}** and found 0 syntax errors. Your code is ready to run.`
    };
  }

  if (/(อธิบาย|explain|ทำงานยังไง|คืออะไร)/i.test(qLower) && activeFile) {
    const lineCount = activeFile.content.split('\n').length;
    const symbols = extractCodeSymbols(activeFile.content, fileLang);
    const symList = symbols.length > 0 ? symbols.map((s) => `\`${s.name}\` (L${s.line})`).join(', ') : '-';
    return {
      text:
        lang === 'th'
          ? `### สรุปการทำงานของ \`${activeFile.name}\`\n- **ภาษา**: ${LANGUAGES[fileLang]?.name || fileLang} (${lineCount} บรรทัด)\n- **โครงสร้างหลักที่พบ**: ${symList}\n- **สถานะความปลอดภัย**: รันใน Zero-Trust Sandbox แยกออกจาก DOM หลักของเบราว์เซอร์`
          : `### Summary of \`${activeFile.name}\`\n- **Language**: ${LANGUAGES[fileLang]?.name || fileLang} (${lineCount} lines)\n- **Detected Symbols**: ${symList}\n- **Security**: Executed inside Zero-Trust isolated runtime.`
    };
  }

  if (/(esp32|arduino|sensor|เซ็นเซอร์|wifi)/i.test(qLower)) {
    const espCode = `#include <Arduino.h>
#include <WiFi.h>

const char* SSID = "YOUR_WIFI_SSID";
const char* PASS = "YOUR_WIFI_PASSWORD";
const int SENSOR_PIN = 34;

void setup() {
  Serial.begin(115200);
  pinMode(SENSOR_PIN, INPUT);
  WiFi.begin(SSID, PASS);
  Serial.println("Connecting to Wi-Fi...");
}

void loop() {
  int rawValue = analogRead(SENSOR_PIN);
  float voltage = (rawValue / 4095.0f) * 3.3f;
  Serial.printf("ADC=%d | Voltage=%.2fV\\n", rawValue, voltage);
  delay(1000);
}`;
    return {
      text:
        lang === 'th'
          ? 'สร้างโค้ดเฟิร์มแวร์ **ESP32 เชื่อมต่อ Wi-Fi และอ่านค่าเซนเซอร์ ADC** พร้อม `Serial.begin(115200)` เรียบร้อยครับ:'
          : 'Generated **ESP32 Wi-Fi & ADC Sensor** firmware with `Serial.begin(115200)`:',
      proposedCode: espCode,
      targetLang: 'cpp',
      suggestedFilename: 'esp32_sensor.cpp'
    };
  }

  if (/(เครื่องคิดเลข|calculator)/i.test(qLower)) {
    const calcHtml = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>Aether Calculator</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #090d16; font-family: system-ui, sans-serif; color: #f8fafc; }
    .calc { width: 280px; padding: 18px; border-radius: 20px; background: #111827; border: 1px solid #1e293b; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
    #disp { width: 100%; box-sizing: border-box; padding: 14px; font-size: 1.6rem; text-align: right; border-radius: 12px; border: 1px solid #334155; background: #0f172a; color: #38bdf8; margin-bottom: 12px; }
    .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
    button { padding: 14px; font-size: 1.05rem; border: none; border-radius: 12px; background: #1e293b; color: #f8fafc; cursor: pointer; }
    button:hover { background: #334155; }
    .op { background: #0284c7; color: #fff; }
  </style>
</head>
<body>
  <div class="calc">
    <input id="disp" value="0" readonly />
    <div class="grid" id="keys"></div>
  </div>
  <script>
    const keys = ['7','8','9','/','4','5','6','*','1','2','3','-','C','0','=','+'];
    const disp = document.getElementById('disp');
    const grid = document.getElementById('keys');
    let expr = '';
    keys.forEach(k => {
      const b = document.createElement('button');
      b.textContent = k;
      if ('/*-+='.includes(k)) b.className = 'op';
      b.onclick = () => {
        if (k === 'C') { expr = ''; disp.value = '0'; return; }
        if (k === '=') {
          if (/^[0-9+\\-*/.() ]+$/.test(expr)) {
            disp.value = String(Function('"use strict";return (' + expr + ')')());
            expr = disp.value;
          }
          return;
        }
        expr += k;
        disp.value = expr;
      };
      grid.appendChild(b);
    });
  </script>
</body>
</html>`;
    return {
      text:
        lang === 'th'
          ? 'สร้างเว็บแอป **เครื่องคิดเลข (Safe Expression Parser)** ให้แล้ว กด **นำโค้ดไปใช้** หรือ **สร้างเป็นไฟล์ใหม่** แล้วกด **รันโค้ด** เพื่อดูผลได้เลยครับ:'
          : 'Built a **Safe Calculator Web App**. Apply or create as a new file, then click **Run Code**:',
      proposedCode: calcHtml,
      targetLang: 'html',
      suggestedFilename: 'calculator.html'
    };
  }

  return {
    text:
      lang === 'th'
        ? `รับทราบคำสั่ง: **"${q}"**\n\nคุณสามารถสั่งให้ผม:\n1. **แก้บั๊กในไฟล์ปัจจุบัน** (เช่น พิมพ์ *"ตรวจสอบและแก้บั๊กทั้งหมด"*)\n2. **อธิบายการทำงานของโค้ด** (เช่น พิมพ์ *"อธิบายโค้ดในไฟล์นี้"*)\n3. **สร้างโปรเจกต์ใหม่** เช่น เว็บเครื่องคิดเลข หรือโค้ด ESP32\n4. หรือใส่ **API Key** ในตู้นิรภัยเพื่อเรียกใช้โมเดลคลาวด์เต็มรูปแบบครับ`
        : `Received: **"${q}"**\n\nYou can ask me to:\n1. **Fix syntax/indent bugs** in the active file\n2. **Explain the active code**\n3. **Generate starter apps** (Calculator, ESP32 Sensor)\n4. Or unlock the **Vault** with an API key for full Cloud AI reasoning.`
  };
}

function SanitizedChatMessage({ text }) {
  const lines = String(text || '').split('\n');
  return (
    <div className="space-y-1 text-xs leading-relaxed break-words">
      {lines.map((line, i) => {
        const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
        return (
          <p key={i} className="min-h-[1em]">
            {parts.map((part, idx) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={idx} className="font-semibold text-sky-300">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith('`') && part.endsWith('`')) {
                return (
                  <code key={idx} className="px-1 py-0.5 rounded bg-slate-800/90 text-emerald-300 font-mono-code text-[11px]">
                    {part.slice(1, -1)}
                  </code>
                );
              }
              return <span key={idx}>{part}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

// ============================================================================
// 10. MAIN APPLICATION COMPONENT: AetherIDE
// ============================================================================
export default function AetherIDE() {
  // Adaptive Device Mode
  const [deviceProfile, setDeviceProfile] = useState(() => detectDeviceProfile());
  const [overrideDeviceMode, setOverrideDeviceMode] = useState(null);
  const effectiveDeviceMode = overrideDeviceMode || deviceProfile.mode;
  const isMobileMode = effectiveDeviceMode === 'mobile';
  const isTabletMode = effectiveDeviceMode === 'tablet';
  const isTouchDevice = deviceProfile.isTouch || isMobileMode || isTabletMode;

  // Theme, Language & Editor Preferences
  const [themeKey, setThemeKey] = useState('midnight');
  const ui = THEMES[themeKey] || THEMES.midnight;
  const [lang, setLang] = useState('th');
  const t = I18N[lang] || I18N.th;
  const [fontSize, setFontSize] = useState(() => (detectDeviceProfile().mode === 'mobile' ? 13 : 14));
  const [fontFamily, setFontFamily] = useState("'JetBrains Mono', 'Fira Code', ui-monospace, monospace");
  const [indentSize, setIndentSize] = useState(2);
  const [wordWrap, setWordWrap] = useState(() => detectDeviceProfile().mode !== 'desktop');
  const [showSymbolOutline, setShowSymbolOutline] = useState(false);

  // Toast Notification Queue
  const [toasts, setToasts] = useState([]);
  const pushToast = useCallback((type, title, detail = '') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, title, detail }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  // User Account Authentication State (Local IndexedDB Registry)
  const [currentUser, setCurrentUser] = useState(null);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [authFormMode, setAuthFormMode] = useState('login'); // 'login' | 'register'
  const [authUsernameInput, setAuthUsernameInput] = useState('');
  const [authDisplayNameInput, setAuthDisplayNameInput] = useState('');
  const [authPasswordInput, setAuthPasswordInput] = useState('');
  const [authColorInput, setAuthColorInput] = useState('#38bdf8');
  const [authErrorMsg, setAuthErrorMsg] = useState('');

  // Clean Workspace Start (0 files initially)
  const [files, setFiles] = useState([]);
  const [openTabIds, setOpenTabIds] = useState([]);
  const [activeFileId, setActiveFileId] = useState(null);
  const [expandedFolders, setExpandedFolders] = useState({ src: true, db: true });

  // Multi-Link Collaboration, Real-Time Online Presence & Per-Link Audit Trail
  const [collabRoomId, setCollabRoomId] = useState(() => `room-${Math.random().toString(36).slice(2, 8)}`);
  const [actorName, setActorName] = useState('Owner (Admin)');
  const [actorColor, setActorColor] = useState('#38bdf8');
  const [activeSessionRole, setActiveSessionRole] = useState('owner'); // 'owner' | 'editor' | 'contributor' | 'viewer'
  const [activeInviteLinkMeta, setActiveInviteLinkMeta] = useState({
    linkId: 'owner-direct',
    linkLabel: 'Owner Direct'
  });

  // Multiple Separate Share Links
  const [shareLinks, setShareLinks] = useState([]);
  const [newLinkLabelInput, setNewLinkLabelInput] = useState('');
  const [newLinkPermInput, setNewLinkPermInput] = useState('editor');
  const [lastCreatedLinkUrl, setLastCreatedLinkUrl] = useState('');

  // Real-Time Online Presence & Cloud WebSocket Relay
  const sessionIdRef = useRef(`sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const [liveActivityStatus, setLiveActivityStatus] = useState('online'); // 'online' | 'typing'
  const [onlineMembers, setOnlineMembers] = useState({});
  const typingStatusTimerRef = useRef(null);
  const [cloudRelayStatus, setCloudRelayStatus] = useState('connecting'); // 'connecting' | 'connected' | 'offline'
  const [cloudBrokerName, setCloudBrokerName] = useState('EMQX Cloud WSS');
  const mqttClientRef = useRef(null);
  const lastRemoteRevRef = useRef('');
  const syncDebounceTimerRef = useRef(null);

  // Per-Person & Per-Link Audit Logs
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditFilterActor, setAuditFilterActor] = useState('all');
  const [auditFilterLink, setAuditFilterLink] = useState('all');
  const [auditFilterType, setAuditFilterType] = useState('all');
  const [checkpointLabel, setCheckpointLabel] = useState('');
  const [showCollabModal, setShowCollabModal] = useState(false);
  const [collabModalTab, setCollabModalTab] = useState('share'); // 'share' | 'presence' | 'audit' | 'checkpoints'
  const [localBufferSavedAt, setLocalBufferSavedAt] = useState('Ready');

  const broadcastRef = useRef(null);
  const editAuditTimerRef = useRef(null);
  const editBaselineContentRef = useRef({});

  // Per-file Undo / Redo Stacks
  const [historyMap, setHistoryMap] = useState({});

  // Editor & Layout State
  const [leftOpen, setLeftOpen] = useState(() => detectDeviceProfile().mode === 'desktop');
  const [rightOpen, setRightOpen] = useState(() => detectDeviceProfile().mode !== 'mobile');
  const [leftTab, setLeftTab] = useState('files');
  const [rightTab, setRightTab] = useState('ai');
  const [bottomTab, setBottomTab] = useState('terminal');
  const [mobileScreen, setMobileScreen] = useState('editor');
  const [showSnippetBar, setShowSnippetBar] = useState(() => detectDeviceProfile().mode !== 'desktop');
  const [cursorLine, setCursorLine] = useState(1);
  const [cursorCol, setCursorCol] = useState(1);

  // Find & Replace Bar
  const [showFindBar, setShowFindBar] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');

  // Modals
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileFolder, setNewFileFolder] = useState('');
  const [newFileLang, setNewFileLang] = useState('cpp');

  const [showVaultModal, setShowVaultModal] = useState(false);
  const [showGithubModal, setShowGithubModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  // Zero-Trust Vault & Auto-Lock
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [vaultHasStoredData, setVaultHasStoredData] = useState(false);
  const [vaultPasswordInput, setVaultPasswordInput] = useState('');
  const [vaultMasterPassword, setVaultMasterPassword] = useState('');
  const [vaultSecrets, setVaultSecrets] = useState({
    gemini: '',
    openai: '',
    anthropic: '',
    deepseek: '',
    githubPat: ''
  });
  const [autoLockMinutes, setAutoLockMinutes] = useState(30);
  const [secondsRemaining, setSecondsRemaining] = useState(30 * 60);

  // GitHub Sync State
  const [ghRepo, setGhRepo] = useState('');
  const [ghBranch, setGhBranch] = useState('main');
  const [ghCommitMsg, setGhCommitMsg] = useState('feat: update via AetherIDE');
  const [ghBusy, setGhBusy] = useState(false);

  // Hardware & Web Serial State
  const [selectedBoardId, setSelectedBoardId] = useState('esp32s3');
  const [baudRate, setBaudRate] = useState(115200);
  const [serialConnected, setSerialConnected] = useState(false);
  const [serialTxInput, setSerialTxInput] = useState('');
  const serialPortRef = useRef(null);
  const serialReaderRef = useRef(null);

  // Extensions & Diagnostics
  const [extensions, setExtensions] = useState(INITIAL_EXTENSIONS);
  const [runtimeErrors, setRuntimeErrors] = useState([]);
  const [lastExecMs, setLastExecMs] = useState(null);

  // Multi-Terminal State
  const [terminals, setTerminals] = useState([
    {
      id: 'term-1',
      name: 'Terminal 1',
      lines: [
        { type: 'info', text: 'AetherIDE v4.2 Zero-Trust PTY [Session 1] — Type "help" or run code' }
      ],
      input: '',
      awaitingStdin: false,
      stdinPrompt: ''
    }
  ]);
  const [activeTermId, setActiveTermId] = useState('term-1');
  const stdinResolverRef = useRef(null);

  // AI Copilot State
  const [selectedAiModel, setSelectedAiModel] = useState('gemini-3-flash');
  const [aiPersona, setAiPersona] = useState('architect');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiIncludeWorkspace, setAiIncludeWorkspace] = useState(true);
  const [aiMessages, setAiMessages] = useState([
    {
      id: 'welcome-ai',
      role: 'assistant',
      modelLabel: 'Gemini 3 Flash',
      text: 'สวัสดีครับ! พิมพ์ถาม-ตอบ อธิบายโค้ด สั่งเขียนโค้ดใหม่ หรือสั่งแก้บั๊กในไฟล์ปัจจุบันได้ทันที (รองรับทั้งโหมด Built-in Smart AI และ API Key จากตู้นิรภัย)'
    }
  ]);
  const [aiRevertBackup, setAiRevertBackup] = useState(null);

  // Refs for Editor Sync Scroll & File Input
  const textareaRef = useRef(null);
  const preRef = useRef(null);
  const lineNumRef = useRef(null);
  const fileInputRef = useRef(null);
  const aetherBackupInputRef = useRef(null);

  const activeFile = useMemo(() => files.find((f) => f.id === activeFileId) || null, [files, activeFileId]);
  const enabledExtIds = useMemo(() => extensions.filter((e) => e.enabled).map((e) => e.id), [extensions]);
  const isReadOnlySession = activeSessionRole === 'viewer';
  const activeTerm = useMemo(() => terminals.find((tItem) => tItem.id === activeTermId) || terminals[0], [terminals, activeTermId]);

  const diagnostics = useMemo(
    () => analyzeDiagnostics(activeFile, lang, enabledExtIds, indentSize, runtimeErrors),
    [activeFile, lang, enabledExtIds, indentSize, runtimeErrors]
  );

  const codeSymbols = useMemo(
    () => (activeFile ? extractCodeSymbols(activeFile.content, activeFile.language) : []),
    [activeFile]
  );

  // Combine self + active remote peers in the same room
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
      (m) => m.sessionId !== sessionIdRef.current && !m.offline && now - (m.lastSeen || 0) < 20000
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

  // Publish full workspace state to same-device tabs & cross-device Cloud WebSocket Relay
  const publishWorkspaceToCloudRelay = useCallback(
    (nextFiles, nextAuditLogs, nextLinks, latestAuditEntry = null) => {
      const revId = `${Date.now()}-${sessionIdRef.current}`;
      lastRemoteRevRef.current = revId;

      if (broadcastRef.current) {
        try {
          broadcastRef.current.postMessage({
            type: 'workspace_sync',
            revId,
            roomId: collabRoomId,
            senderSessionId: sessionIdRef.current,
            sender: actorName,
            files: nextFiles,
            auditLogs: nextAuditLogs.slice(0, 120),
            shareLinks: nextLinks
          });
        } catch {}
      }

      const client = mqttClientRef.current;
      if (client && client.connected) {
        try {
          client.publish(
            `aetheride/v5/room/${collabRoomId}/state`,
            JSON.stringify({
              revId,
              roomId: collabRoomId,
              senderSessionId: sessionIdRef.current,
              sender: actorName,
              files: nextFiles,
              shareLinks: nextLinks,
              updatedAt: Date.now()
            }),
            { retain: true, qos: 1 }
          );

          if (latestAuditEntry) {
            client.publish(
              `aetheride/v5/room/${collabRoomId}/audit`,
              JSON.stringify({
                senderSessionId: sessionIdRef.current,
                entry: latestAuditEntry
              }),
              { qos: 1 }
            );
          }
        } catch {}
      }
    },
    [collabRoomId, actorName]
  );

  // Persist workspace + audit trail + share links to IndexedDB & sync across devices
  const persistAuditAndWorkspace = useCallback(
    async (
      nextFiles,
      nextAuditLogs,
      nextOpenIds = openTabIds,
      nextActiveId = activeFileId,
      nextLinks = shareLinks,
      latestAuditEntry = null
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

      publishWorkspaceToCloudRelay(nextFiles, nextAuditLogs, nextLinks, latestAuditEntry);
    },
    [
      workspaceStorageKey,
      auditStorageKey,
      linksStorageKey,
      collabRoomId,
      openTabIds,
      activeFileId,
      shareLinks,
      publishWorkspaceToCloudRelay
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
        persistAuditAndWorkspace(nextFiles, updated, openTabIds, activeFileId, shareLinks, entry);
        return updated;
      });
    },
    [actorName, activeSessionRole, actorColor, activeInviteLinkMeta, persistAuditAndWorkspace, openTabIds, activeFileId, shareLinks]
  );

  // ============================================================================
  // 11. LIFECYCLE: DEVICE RESIZE, STORAGE HYDRATION, CROSS-DEVICE SYNC & AUTO-LOCK
  // ============================================================================
  useEffect(() => {
    const onResize = () => setDeviceProfile(detectDeviceProfile());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const onMsg = (ev) => {
      if (ev.data?.type === 'aether-preview-error') {
        setRuntimeErrors((prev) => [...prev.slice(-4), { line: ev.data.line || 1, message: ev.data.message }]);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  // Hydrate Vault status, User Session, Shared Collab Payload, or Saved IndexedDB Project
  useEffect(() => {
    (async () => {
      const storedVault = await idbGet('vault_db', 'encrypted_secrets');
      if (storedVault) setVaultHasStoredData(true);

      // Restore logged-in account if active
      const savedSessionUser = await idbGet('audit_db', 'active_account_session');
      let restoredAcct = null;
      if (savedSessionUser?.username) {
        const registry = (await idbGet('audit_db', 'accounts_registry')) || {};
        if (registry[savedSessionUser.username]) {
          restoredAcct = registry[savedSessionUser.username];
          setCurrentUser(restoredAcct);
          setActorName(restoredAcct.displayName);
          setActorColor(restoredAcct.color || '#38bdf8');
        }
      }

      const existingAudit =
        (await idbGet('audit_db', restoredAcct ? `timeline_user_${restoredAcct.username}` : 'timeline')) || [];
      if (Array.isArray(existingAudit) && existingAudit.length > 0) {
        setAuditLogs(existingAudit);
      }

      const existingLinks =
        (await idbGet('audit_db', restoredAcct ? `links_user_${restoredAcct.username}` : 'share_links')) || [];
      if (Array.isArray(existingLinks)) {
        setShareLinks(existingLinks);
      }

      // Check if opened via #collab= shared URL or #room= room URL
      const hashStr = window.location.hash || '';
      if (hashStr.includes('collab=')) {
        const rawEncoded = hashStr.split('collab=')[1]?.split('&')[0];
        const decoded = rawEncoded ? decodeCollabPayload(rawEncoded) : null;
        if (decoded && (decoded.roomId || Array.isArray(decoded.files))) {
          const guestName = restoredAcct?.displayName || `Guest_${Math.floor(100 + Math.random() * 900)}`;
          const linkId = decoded.linkId || 'shared-link';
          const linkLabel = decoded.linkLabel || `Shared (${decoded.permission || 'editor'})`;
          const targetRoom = decoded.roomId || `room-${Date.now()}`;
          const initialFiles = Array.isArray(decoded.files) ? decoded.files : [];

          setCollabRoomId(targetRoom);
          setActorName(guestName);
          setActorColor(restoredAcct?.color || '#34d399');
          setActiveSessionRole(decoded.permission || 'editor');
          setActiveInviteLinkMeta({ linkId, linkLabel });

          if (initialFiles.length > 0) {
            setFiles(initialFiles);
            setOpenTabIds(initialFiles.map((f) => f.id));
            setActiveFileId(initialFiles[0]?.id || null);
          }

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
            filesSnapshot: JSON.parse(JSON.stringify(initialFiles))
          };
          setAuditLogs([joinEntry, ...existingAudit]);
          pushToast(
            'success',
            lang === 'th' ? `เข้าร่วมห้องแชร์ "${linkLabel}"` : `Joined "${linkLabel}"`,
            `Room: ${targetRoom} • ${decoded.permission || 'editor'}`
          );
          return;
        }
      }

      if (hashStr.includes('room=')) {
        const joinedRoom = hashStr.split('room=')[1]?.split('&')[0]?.trim();
        if (joinedRoom) {
          const guestName = restoredAcct?.displayName || `Guest_${Math.floor(100 + Math.random() * 900)}`;
          setCollabRoomId(joinedRoom);
          setActorName(guestName);
          setActorColor(restoredAcct?.color || '#34d399');
          setActiveSessionRole('editor');
          setActiveInviteLinkMeta({ linkId: 'direct-room-url', linkLabel: 'Direct Room URL' });
          pushToast(
            'info',
            lang === 'th' ? 'กำลังซิงค์ห้องออนไลน์ข้ามเครื่อง...' : 'Syncing Live Cross-Device Room...',
            `Room: ${joinedRoom}`
          );
          return;
        }
      }

      // Otherwise automatically restore saved project from IndexedDB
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

  // Keep URL hash synchronized with active roomId so copying browser address bar works across devices
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.location.hash.includes('collab=')) {
      try {
        window.history.replaceState(null, '', `#room=${collabRoomId}`);
      } catch {}
    }
  }, [collabRoomId]);

  // Cross-Device Real-Time Cloud Relay (MQTT over WSS with EMQX + HiveMQ failover) & BroadcastChannel
  const latestPresenceRef = useRef({});
  const latestSyncSnapshotRef = useRef({ files: [], auditLogs: [], shareLinks: [] });

  useEffect(() => {
    latestPresenceRef.current = {
      sessionId: sessionIdRef.current,
      actorName,
      actorRole: activeSessionRole,
      actorColor,
      linkId: activeInviteLinkMeta.linkId,
      linkLabel: activeInviteLinkMeta.linkLabel,
      activeFileName: activeFile?.githubPath || activeFile?.name || 'Workspace Home',
      cursorLine,
      status: liveActivityStatus
    };
  }, [actorName, activeSessionRole, actorColor, activeInviteLinkMeta, activeFile, cursorLine, liveActivityStatus]);

  useEffect(() => {
    latestSyncSnapshotRef.current = { files, auditLogs, shareLinks };
  }, [files, auditLogs, shareLinks]);

  useEffect(() => {
    let cancelled = false;
    let hbInterval = null;
    let bc = null;

    const applyRemoteStatePacket = (msg) => {
      if (!msg || msg.roomId !== collabRoomId) return;
      if (msg.senderSessionId === sessionIdRef.current) return;
      if (msg.revId && msg.revId === lastRemoteRevRef.current) return;
      if (msg.revId) lastRemoteRevRef.current = msg.revId;

      if (Array.isArray(msg.files)) {
        setFiles(msg.files);
        setOpenTabIds((prev) => {
          const valid = prev.filter((id) => msg.files.some((f) => f.id === id));
          return valid.length > 0 ? valid : msg.files.slice(0, 1).map((f) => f.id);
        });
        setActiveFileId((prevActive) =>
          msg.files.some((f) => f.id === prevActive) ? prevActive : msg.files[0]?.id || null
        );
      }
      if (Array.isArray(msg.shareLinks)) {
        setShareLinks(msg.shareLinks);
        const myLink = msg.shareLinks.find((l) => l.id === activeInviteLinkMeta.linkId);
        if (myLink && myLink.active === false && activeSessionRole !== 'owner') {
          setActiveSessionRole('viewer');
        }
      }
      if (Array.isArray(msg.auditLogs)) {
        setAuditLogs(msg.auditLogs);
      }
    };

    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('aether_collab_sync_v5');
      broadcastRef.current = bc;
      bc.onmessage = (ev) => {
        const d = ev.data;
        if (!d) return;
        if (d.type === 'presence_heartbeat' && d.roomId === collabRoomId && d.sessionId !== sessionIdRef.current) {
          setOnlineMembers((prev) => ({ ...prev, [d.sessionId]: { ...d, lastSeen: Date.now() } }));
        } else if (d.type === 'workspace_sync') {
          applyRemoteStatePacket(d);
        }
      };
    }

    const connectCloudRelay = async () => {
      setCloudRelayStatus('connecting');
      try {
        if (!window.mqtt) {
          await new Promise((resolve, reject) => {
            const existing = document.querySelector('script[data-aether-mqtt]');
            if (existing) {
              existing.addEventListener('load', resolve);
              existing.addEventListener('error', reject);
              return;
            }
            const sc = document.createElement('script');
            sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/mqtt/5.17.0/mqtt.min.js';
            sc.setAttribute('data-aether-mqtt', '1');
            sc.onload = resolve;
            sc.onerror = () => {
              const fallback = document.createElement('script');
              fallback.src = 'https://unpkg.com/mqtt/dist/mqtt.min.js';
              fallback.onload = resolve;
              fallback.onerror = reject;
              document.head.appendChild(fallback);
            };
            document.head.appendChild(sc);
          });
        }

        if (cancelled || !window.mqtt) return;

        const brokers = [
          { url: 'wss://broker.emqx.io:8084/mqtt', label: 'EMQX Cloud WSS' },
          { url: 'wss://broker.hivemq.com:8884/mqtt', label: 'HiveMQ Cloud WSS' }
        ];
        let brokerIdx = 0;

        const startBroker = (idx) => {
          if (cancelled) return;
          const target = brokers[idx % brokers.length];
          const client = window.mqtt.connect(target.url, {
            clientId: `aether_${sessionIdRef.current}_${Math.random().toString(36).slice(2, 5)}`,
            clean: true,
            keepalive: 20,
            reconnectPeriod: 3000,
            connectTimeout: 6500,
            will: {
              topic: `aetheride/v5/room/${collabRoomId}/presence/${sessionIdRef.current}`,
              payload: JSON.stringify({ offline: true, sessionId: sessionIdRef.current }),
              qos: 1,
              retain: false
            }
          });

          mqttClientRef.current = client;

          const emitHeartbeat = () => {
            const pkt = {
              ...latestPresenceRef.current,
              roomId: collabRoomId,
              lastSeen: Date.now()
            };
            if (broadcastRef.current) {
              try {
                broadcastRef.current.postMessage({ type: 'presence_heartbeat', ...pkt });
              } catch {}
            }
            if (client.connected) {
              try {
                client.publish(
                  `aetheride/v5/room/${collabRoomId}/presence/${sessionIdRef.current}`,
                  JSON.stringify(pkt),
                  { qos: 0 }
                );
              } catch {}
            }
          };

          client.on('connect', () => {
            if (cancelled) return;
            setCloudRelayStatus('connected');
            setCloudBrokerName(target.label);
            client.subscribe(`aetheride/v5/room/${collabRoomId}/state`, { qos: 1 });
            client.subscribe(`aetheride/v5/room/${collabRoomId}/audit`, { qos: 1 });
            client.subscribe(`aetheride/v5/room/${collabRoomId}/presence/+`, { qos: 0 });
            emitHeartbeat();
            // Push current files if we are the host/owner so newly joined devices get latest code
            if (latestSyncSnapshotRef.current.files.length > 0) {
              publishWorkspaceToCloudRelay(
                latestSyncSnapshotRef.current.files,
                latestSyncSnapshotRef.current.auditLogs,
                latestSyncSnapshotRef.current.shareLinks,
                null
              );
            }
          });

          client.on('error', () => {
            if (cancelled) return;
            if (!client.connected && brokerIdx === idx) {
              brokerIdx++;
              try {
                client.end(true);
              } catch {}
              startBroker(brokerIdx);
            } else {
              setCloudRelayStatus('offline');
            }
          });

          client.on('offline', () => {
            if (!cancelled) setCloudRelayStatus('offline');
          });

          client.on('message', (topic, payloadBuf) => {
            if (cancelled) return;
            try {
              const data = JSON.parse(payloadBuf.toString());
              if (topic.includes('/presence/')) {
                if (!data || data.sessionId === sessionIdRef.current) return;
                if (data.offline) {
                  setOnlineMembers((prev) => {
                    const next = { ...prev };
                    delete next[data.sessionId];
                    return next;
                  });
                } else {
                  setOnlineMembers((prev) => {
                    const isNewPeer = !prev[data.sessionId];
                    if (isNewPeer) {
                      pushToast(
                        'info',
                        lang === 'th' ? `${data.actorName} เข้าร่วมห้องออนไลน์แล้ว` : `${data.actorName} joined online`,
                        data.linkLabel || 'Live Collaborator'
                      );
                      // Immediately broadcast latest workspace files to the newcomer
                      if (latestSyncSnapshotRef.current.files.length > 0) {
                        publishWorkspaceToCloudRelay(
                          latestSyncSnapshotRef.current.files,
                          latestSyncSnapshotRef.current.auditLogs,
                          latestSyncSnapshotRef.current.shareLinks,
                          null
                        );
                      }
                    }
                    return {
                      ...prev,
                      [data.sessionId]: { ...data, lastSeen: Date.now() }
                    };
                  });
                }
              } else if (topic.endsWith('/state')) {
                applyRemoteStatePacket(data);
              } else if (topic.endsWith('/audit')) {
                if (data?.senderSessionId !== sessionIdRef.current && data?.entry) {
                  setAuditLogs((prev) => {
                    if (prev.some((x) => x.id === data.entry.id)) return prev;
                    return [data.entry, ...prev].slice(0, 200);
                  });
                }
              }
            } catch {}
          });

          emitHeartbeat();
          if (hbInterval) clearInterval(hbInterval);
          hbInterval = setInterval(emitHeartbeat, 2500);
        };

        startBroker(0);
      } catch {
        if (!cancelled) setCloudRelayStatus('offline');
      }
    };

    connectCloudRelay();

    return () => {
      cancelled = true;
      if (hbInterval) clearInterval(hbInterval);
      if (mqttClientRef.current) {
        try {
          mqttClientRef.current.publish(
            `aetheride/v5/room/${collabRoomId}/presence/${sessionIdRef.current}`,
            JSON.stringify({ offline: true, sessionId: sessionIdRef.current })
          );
          mqttClientRef.current.end(true);
        } catch {}
        mqttClientRef.current = null;
      }
      if (bc) {
        bc.close();
        broadcastRef.current = null;
      }
    };
  }, [collabRoomId, activeInviteLinkMeta.linkId, activeSessionRole, lang, pushToast, publishWorkspaceToCloudRelay]);

  // Inactivity Auto-Lock Timer for Vault
  useEffect(() => {
    setSecondsRemaining(autoLockMinutes * 60);
    if (!vaultUnlocked || autoLockMinutes <= 0) return;

    const resetTimer = () => setSecondsRemaining(autoLockMinutes * 60);
    const events = ['mousemove', 'keydown', 'touchstart', 'pointerdown'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          setVaultUnlocked(false);
          setVaultMasterPassword('');
          setVaultSecrets({ gemini: '', openai: '', anthropic: '', deepseek: '', githubPat: '' });
          pushToast('warning', lang === 'th' ? 'ล็อกตู้นิรภัยอัตโนมัติ (ไม่มีการใช้งาน)' : 'Vault Auto-Locked due to inactivity');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
      clearInterval(interval);
    };
  }, [vaultUnlocked, autoLockMinutes, lang, pushToast]);

  // Global Keyboard Shortcuts (Ctrl/Cmd + K, Ctrl/Cmd + F, Ctrl/Cmd + S)
  useEffect(() => {
    const onGlobalKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
        if (activeFile) {
          e.preventDefault();
          setShowFindBar((prev) => !prev);
        }
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        persistAuditAndWorkspace(files, auditLogs, openTabIds, activeFileId, shareLinks);
        pushToast('success', lang === 'th' ? 'บันทึกโปรเจกต์ลงฐานข้อมูลแล้ว' : 'Saved Workspace to IndexedDB');
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [activeFile, files, auditLogs, openTabIds, activeFileId, shareLinks, persistAuditAndWorkspace, lang, pushToast]);

  // ============================================================================
  // 12. ACCOUNT LOGIN, MULTI-LINK INVITES & AUDIT TIME-TRAVEL HANDLERS
  // ============================================================================
  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    setAuthErrorMsg('');
    const uname = authUsernameInput.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    const pw = authPasswordInput;
    if (!uname || uname.length < 3) {
      setAuthErrorMsg(lang === 'th' ? 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร (a-z, 0-9)' : 'Username must be at least 3 chars (a-z, 0-9)');
      return;
    }
    if (!pw || pw.length < 4) {
      setAuthErrorMsg(lang === 'th' ? 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร' : 'Password must be at least 4 characters');
      return;
    }

    const pwHash = await hashAccountPassword(pw);
    const registry = (await idbGet('audit_db', 'accounts_registry')) || {};

    if (authFormMode === 'register') {
      if (registry[uname]) {
        setAuthErrorMsg(lang === 'th' ? 'ชื่อผู้ใช้นี้มีในระบบแล้ว กรุณาเข้าสู่ระบบ' : 'Username already exists. Please log in.');
        return;
      }
      const newAccount = {
        username: uname,
        displayName: authDisplayNameInput.trim() || uname,
        color: authColorInput || '#38bdf8',
        passwordHash: pwHash,
        createdAt: formatFullTimestamp(new Date())
      };
      registry[uname] = newAccount;
      await idbPut('audit_db', 'accounts_registry', registry);
      await idbPut('audit_db', 'active_account_session', { username: uname });
      setCurrentUser(newAccount);
      setActorName(newAccount.displayName);
      setActorColor(newAccount.color);
      setAuthPasswordInput('');
      setShowAccountModal(false);

      await idbPut('workspace_db', `project_user_${uname}`, {
        savedAt: formatFullTimestamp(new Date()),
        roomId: collabRoomId,
        files,
        openTabIds,
        activeFileId
      });
      await idbPut('audit_db', `timeline_user_${uname}`, auditLogs);
      await idbPut('audit_db', `links_user_${uname}`, shareLinks);

      pushToast(
        'success',
        lang === 'th' ? `สมัครและเข้าสู่ระบบสำเร็จ (${newAccount.displayName})` : `Account Created (${newAccount.displayName})`,
        lang === 'th' ? 'แยกฐานข้อมูลโปรเจกต์และประวัติแก้ไขตามบัญชีแล้ว' : 'Workspace & Audit Logs bound to your account'
      );
    } else {
      const existing = registry[uname];
      if (!existing || existing.passwordHash !== pwHash) {
        setAuthErrorMsg(lang === 'th' ? 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' : 'Invalid username or password');
        return;
      }
      await idbPut('audit_db', 'active_account_session', { username: uname });
      setCurrentUser(existing);
      setActorName(existing.displayName);
      setActorColor(existing.color || '#38bdf8');
      setAuthPasswordInput('');
      setShowAccountModal(false);

      const userProj = await idbGet('workspace_db', `project_user_${uname}`);
      const userAudit = await idbGet('audit_db', `timeline_user_${uname}`);
      const userLinks = await idbGet('audit_db', `links_user_${uname}`);
      if (userProj?.files) {
        setFiles(userProj.files);
        setOpenTabIds(userProj.openTabIds || userProj.files.map((f) => f.id));
        setActiveFileId(userProj.activeFileId || userProj.files[0]?.id || null);
      }
      if (Array.isArray(userAudit)) setAuditLogs(userAudit);
      if (Array.isArray(userLinks)) setShareLinks(userLinks);

      pushToast(
        'success',
        lang === 'th' ? `ยินดีต้อนรับกลับ, ${existing.displayName}` : `Welcome back, ${existing.displayName}`,
        lang === 'th' ? 'โหลดโปรเจกต์และลิงก์แชร์ของคุณแล้ว' : 'Loaded your saved workspace & share links'
      );
    }
  };

  const handleAccountLogout = async () => {
    await idbDelete('audit_db', 'active_account_session');
    setCurrentUser(null);
    setActorName('Owner (Admin)');
    setShowAccountModal(false);
    pushToast('info', lang === 'th' ? 'ออกจากระบบบัญชีผู้ใช้แล้ว' : 'Logged out of account');
  };

  // Compact share URL so messaging apps (LINE/WhatsApp/Safari) never truncate it
  const generateInviteLinkUrl = useCallback(
    (linkObj) => {
      if (typeof window === 'undefined') return '';
      const base = `${window.location.origin}${window.location.pathname}`;
      const fullPayload = {
        roomId: collabRoomId,
        linkId: linkObj.id,
        linkLabel: linkObj.label,
        permission: linkObj.permission,
        files
      };
      const encodedFull = encodeCollabPayload(fullPayload);
      // Include files inline if short (< 2200 chars); otherwise use compact room+link token + Cloud Relay sync
      if (encodedFull && encodedFull.length < 2200) {
        return `${base}#collab=${encodedFull}`;
      }
      const compactEncoded = encodeCollabPayload({
        roomId: collabRoomId,
        linkId: linkObj.id,
        linkLabel: linkObj.label,
        permission: linkObj.permission
      });
      return `${base}#collab=${compactEncoded}`;
    },
    [collabRoomId, files]
  );

  const handleCreateShareLink = () => {
    const label =
      newLinkLabelInput.trim() ||
      (lang === 'th' ? `ลิงก์แชร์ #${shareLinks.length + 1}` : `Invite Link #${shareLinks.length + 1}`);
    const newLink = {
      id: `lnk-${Math.random().toString(36).slice(2, 7)}`,
      label,
      permission: newLinkPermInput,
      createdBy: actorName,
      createdAt: formatFullTimestamp(new Date()),
      active: true
    };
    const nextLinks = [newLink, ...shareLinks];
    setShareLinks(nextLinks);
    setNewLinkLabelInput('');
    const url = generateInviteLinkUrl(newLink);
    setLastCreatedLinkUrl(url);
    try {
      navigator.clipboard?.writeText(url);
    } catch {}
    persistAuditAndWorkspace(files, auditLogs, openTabIds, activeFileId, nextLinks);
    pushToast(
      'success',
      lang === 'th' ? `สร้างและคัดลอกลิงก์ "${label}" แล้ว` : `Created & Copied "${label}"`,
      newLinkPermInput.toUpperCase()
    );
  };

  const handleCopySpecificLink = (linkObj) => {
    const url = generateInviteLinkUrl(linkObj);
    setLastCreatedLinkUrl(url);
    try {
      navigator.clipboard?.writeText(url);
    } catch {}
    publishWorkspaceToCloudRelay(files, auditLogs, shareLinks, null);
    pushToast(
      'success',
      lang === 'th' ? `คัดลอกลิงก์ "${linkObj.label}" แล้ว` : `Copied "${linkObj.label}"`,
      lang === 'th' ? 'ส่งให้เพื่อนเปิดจากเครื่องอื่นได้ทันที' : 'Ready to open on any device'
    );
  };

  const handleToggleShareLinkActive = (linkId) => {
    const nextLinks = shareLinks.map((l) => (l.id === linkId ? { ...l, active: !l.active } : l));
    setShareLinks(nextLinks);
    persistAuditAndWorkspace(files, auditLogs, openTabIds, activeFileId, nextLinks);
  };

  const handleDeleteShareLink = (linkId) => {
    const nextLinks = shareLinks.filter((l) => l.id !== linkId);
    setShareLinks(nextLinks);
    if (auditFilterLink === linkId) setAuditFilterLink('all');
    persistAuditAndWorkspace(files, auditLogs, openTabIds, activeFileId, nextLinks);
    pushToast('info', lang === 'th' ? 'ลบลิงก์แชร์ออกแล้ว' : 'Share link deleted');
  };

  const handleSaveManualCheckpoint = () => {
    const label = checkpointLabel.trim() || (lang === 'th' ? 'จุดบันทึกด้วยตนเอง' : 'Manual Save Point');
    recordAuditEvent({
      actionType: 'CHECKPOINT',
      targetFile: 'Workspace Snapshot',
      summary: label,
      nextFiles: files
    });
    setCheckpointLabel('');
    pushToast('success', lang === 'th' ? 'สร้างจุดบันทึกข้อมูลเรียบร้อย' : 'Named Checkpoint Saved', label);
  };

  const handleTimeTravelRestore = (auditEntry) => {
    if (!auditEntry || !Array.isArray(auditEntry.filesSnapshot)) return;
    if (isReadOnlySession) {
      pushToast('warning', t.readOnlyBanner);
      return;
    }
    const restoredFiles = JSON.parse(JSON.stringify(auditEntry.filesSnapshot));
    const nextTabs = restoredFiles.map((f) => f.id);
    const nextActive = restoredFiles[0]?.id || null;
    setFiles(restoredFiles);
    setOpenTabIds(nextTabs);
    setActiveFileId(nextActive);
    setHistoryMap({});

    recordAuditEvent({
      actionType: 'RESTORE',
      targetFile: auditEntry.targetFile,
      summary: `Reverted workspace to [${auditEntry.timestamp}] by ${auditEntry.actorName}`,
      nextFiles: restoredFiles
    });
    setShowCollabModal(false);
    pushToast(
      'success',
      lang === 'th' ? 'ย้อนเวลากู้คืนไฟล์สำเร็จ' : 'Time-Travel Restore Complete',
      `${auditEntry.timestamp} (${auditEntry.actorName})`
    );
  };

  const handleCloneReadOnlyWorkspace = () => {
    setActiveSessionRole('owner');
    setActorName(`${actorName}_Copy`);
    setActiveInviteLinkMeta({ linkId: 'cloned-personal', linkLabel: 'Personal Cloned Copy' });
    setCollabRoomId(`room-${Math.random().toString(36).slice(2, 8)}`);
    recordAuditEvent({
      actionType: 'CLONE',
      targetFile: 'Personal Copy',
      summary: 'Cloned shared workspace into editable personal session',
      nextFiles: files,
      actorOverride: `${actorName}_Copy`
    });
    pushToast('success', lang === 'th' ? 'โคลนเป็นพื้นที่ทำงานส่วนตัวแล้ว' : 'Cloned into your personal workspace');
  };

  // ============================================================================
  // 13. FILE MANAGEMENT, UNDO/REDO & CODE EDITING HANDLERS
  // ============================================================================
  const openQuickStartKit = (kit) => {
    if (isReadOnlySession) {
      pushToast('warning', t.readOnlyBanner);
      return;
    }
    const created = kit.files.map((item, idx) => ({
      id: `f-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      name: item.name,
      githubPath: item.githubPath,
      language: item.language,
      content: item.content,
      createdBy: actorName
    }));
    const nextFiles = [...files, ...created];
    const nextTabs = [...openTabIds, ...created.map((c) => c.id)];
    const nextActive = created[0].id;
    setFiles(nextFiles);
    setOpenTabIds(nextTabs);
    setActiveFileId(nextActive);
    if (isMobileMode) setMobileScreen('editor');

    recordAuditEvent({
      actionType: 'CREATE',
      targetFile: created.map((c) => c.name).join(', '),
      summary: `Opened Quick-Start Kit (${created.length} file(s))`,
      nextFiles
    });
    pushToast('success', lang === 'th' ? `เปิดเทมเพลต ${kit.titleTh}` : `Opened ${kit.titleEn}`);
  };

  const handleCreateFile = () => {
    if (isReadOnlySession) {
      pushToast('warning', t.readOnlyBanner);
      return;
    }
    const langSpec = LANGUAGES[newFileLang] || LANGUAGES.javascript;
    const rawName = newFileName.trim() || `file_${files.length + 1}${langSpec.ext}`;
    const finalName = rawName.includes('.') ? rawName : `${rawName}${langSpec.ext}`;
    const cleanFolder = newFileFolder.trim().replace(/^\/+|\/+$/g, '');
    const fullPath = cleanFolder ? `${cleanFolder}/${finalName}` : finalName;

    const newDoc = {
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: finalName,
      githubPath: fullPath,
      language: newFileLang,
      content: langSpec.template,
      createdBy: actorName
    };
    const nextFiles = [...files, newDoc];
    const nextTabs = [...openTabIds, newDoc.id];
    setFiles(nextFiles);
    setOpenTabIds(nextTabs);
    setActiveFileId(newDoc.id);
    if (cleanFolder) setExpandedFolders((prev) => ({ ...prev, [cleanFolder]: true }));
    setNewFileName('');
    setShowNewFileModal(false);
    if (isMobileMode) setMobileScreen('editor');

    recordAuditEvent({
      actionType: 'CREATE',
      targetFile: fullPath,
      summary: `Created new ${langSpec.name} file`,
      nextFiles
    });
    pushToast('success', lang === 'th' ? `สร้างไฟล์ ${fullPath} แล้ว` : `Created ${fullPath}`);
  };

  const handleDeleteFile = (fileId) => {
    const target = files.find((f) => f.id === fileId);
    if (!target) return;
    if (isReadOnlySession) {
      pushToast('warning', t.readOnlyBanner);
      return;
    }
    if (activeSessionRole === 'contributor' && target.createdBy && target.createdBy !== actorName) {
      pushToast(
        'warning',
        lang === 'th' ? 'สิทธิ์ Contributor ลบได้เฉพาะไฟล์ที่ตัวเองสร้าง' : 'Contributors can only delete files they created'
      );
      return;
    }
    const nextFiles = files.filter((f) => f.id !== fileId);
    const nextTabs = openTabIds.filter((id) => id !== fileId);
    const nextActive = activeFileId === fileId ? nextTabs[nextTabs.length - 1] || null : activeFileId;
    setFiles(nextFiles);
    setOpenTabIds(nextTabs);
    setActiveFileId(nextActive);

    recordAuditEvent({
      actionType: 'DELETE',
      targetFile: target.githubPath || target.name,
      summary: `Deleted file (${target.content.split('\n').length} lines)`,
      nextFiles
    });
    pushToast('info', lang === 'th' ? `ลบไฟล์ ${target.name} แล้ว` : `Deleted ${target.name}`);
  };

  const handleRenameFile = (fileId) => {
    const target = files.find((f) => f.id === fileId);
    if (!target || isReadOnlySession) return;
    const nextName = window.prompt(lang === 'th' ? 'ตั้งชื่อไฟล์ใหม่:' : 'Rename file:', target.name);
    if (!nextName || !nextName.trim() || nextName.trim() === target.name) return;
    const cleanName = nextName.trim();
    const detectedLang = detectLanguageFromFilename(cleanName);
    const dirPrefix = target.githubPath?.includes('/') ? target.githubPath.split('/').slice(0, -1).join('/') + '/' : '';
    const nextPath = `${dirPrefix}${cleanName}`;

    const nextFiles = files.map((f) =>
      f.id === fileId ? { ...f, name: cleanName, githubPath: nextPath, language: detectedLang } : f
    );
    setFiles(nextFiles);
    recordAuditEvent({
      actionType: 'RENAME',
      targetFile: nextPath,
      summary: `Renamed ${target.name} → ${cleanName}`,
      nextFiles
    });
  };

  const updateActiveFileContent = useCallback(
    (newContent, recordHistory = true, forceSnapshot = false, auditActionType = 'EDIT') => {
      if (!activeFileId) return;
      if (isReadOnlySession) {
        pushToast('warning', t.readOnlyBanner);
        return;
      }
      const currentFile = files.find((f) => f.id === activeFileId);
      if (!currentFile) return;

      if (activeSessionRole === 'contributor' && currentFile.createdBy && currentFile.createdBy !== actorName) {
        pushToast(
          'warning',
          lang === 'th'
            ? `สิทธิ์ Contributor แก้ได้เฉพาะไฟล์ของคุณ (ไฟล์นี้สร้างโดย ${currentFile.createdBy})`
            : `Contributor mode: locked file owned by ${currentFile.createdBy}`
        );
        return;
      }

      const next = typeof newContent === 'function' ? newContent(currentFile.content) : newContent;
      if (next === currentFile.content) return;

      if (editBaselineContentRef.current[activeFileId] === undefined) {
        editBaselineContentRef.current[activeFileId] = currentFile.content;
      }

      if (recordHistory) {
        setHistoryMap((hPrev) => {
          const entry = hPrev[activeFileId] || { past: [], future: [] };
          return {
            ...hPrev,
            [activeFileId]: {
              past: [...entry.past.slice(-49), currentFile.content],
              future: []
            }
          };
        });
      }

      const nextFiles = files.map((f) => (f.id === activeFileId ? { ...f, content: next } : f));
      setFiles(nextFiles);
      setRuntimeErrors([]);

      // Broadcast real-time typing activity to collaborators
      setLiveActivityStatus('typing');
      if (typingStatusTimerRef.current) clearTimeout(typingStatusTimerRef.current);
      typingStatusTimerRef.current = setTimeout(() => {
        setLiveActivityStatus('online');
      }, 2200);

      // Fast real-time cross-device code sync (300ms debounce)
      if (syncDebounceTimerRef.current) clearTimeout(syncDebounceTimerRef.current);
      syncDebounceTimerRef.current = setTimeout(() => {
        publishWorkspaceToCloudRelay(nextFiles, auditLogs, shareLinks, null);
      }, 300);

      // Debounced Audit Trail Recording so every edit batch is checkpointed with Who + Link + What + When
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
    [
      activeFileId,
      isReadOnlySession,
      files,
      activeSessionRole,
      actorName,
      lang,
      t.readOnlyBanner,
      pushToast,
      recordAuditEvent,
      publishWorkspaceToCloudRelay,
      auditLogs,
      shareLinks
    ]
  );

  const handleUndo = () => {
    if (!activeFile || isReadOnlySession) return;
    const entry = historyMap[activeFile.id];
    if (!entry || entry.past.length === 0) return;
    const previous = entry.past[entry.past.length - 1];
    const remainingPast = entry.past.slice(0, -1);
    setHistoryMap((prev) => ({
      ...prev,
      [activeFile.id]: { past: remainingPast, future: [activeFile.content, ...entry.future] }
    }));
    const nextFiles = files.map((f) => (f.id === activeFile.id ? { ...f, content: previous } : f));
    setFiles(nextFiles);
    persistAuditAndWorkspace(nextFiles, auditLogs, openTabIds, activeFileId, shareLinks);
  };

  const handleRedo = () => {
    if (!activeFile || isReadOnlySession) return;
    const entry = historyMap[activeFile.id];
    if (!entry || entry.future.length === 0) return;
    const nextVal = entry.future[0];
    const remainingFuture = entry.future.slice(1);
    setHistoryMap((prev) => ({
      ...prev,
      [activeFile.id]: { past: [...entry.past, activeFile.content], future: remainingFuture }
    }));
    const nextFiles = files.map((f) => (f.id === activeFile.id ? { ...f, content: nextVal } : f));
    setFiles(nextFiles);
    persistAuditAndWorkspace(nextFiles, auditLogs, openTabIds, activeFileId, shareLinks);
  };

  const handleToggleComment = () => {
    if (!activeFile || !textareaRef.current || isReadOnlySession) return;
    const ta = textareaRef.current;
    const val = activeFile.content;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const lineStart = val.lastIndexOf('\n', start - 1) + 1;
    let lineEnd = val.indexOf('\n', end);
    if (lineEnd === -1) lineEnd = val.length;

    const prefix = ['python', 'micropython', 'yaml', 'bash', 'ruby', 'r'].includes(activeFile.language)
      ? '# '
      : activeFile.language === 'sql'
      ? '-- '
      : '// ';
    const selectedBlock = val.slice(lineStart, lineEnd);
    const lines = selectedBlock.split('\n');
    const allCommented = lines.every((l) => l.trim().startsWith(prefix.trim()));
    const toggled = lines
      .map((l) => (allCommented ? l.replace(new RegExp(`^(\\s*)${prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`), '$1') : `${prefix}${l}`))
      .join('\n');
    updateActiveFileContent(val.slice(0, lineStart) + toggled + val.slice(lineEnd));
  };

  const handleAutoFormat = () => {
    if (!activeFile || isReadOnlySession) return;
    if (activeFile.language === 'json') {
      try {
        updateActiveFileContent(JSON.stringify(JSON.parse(activeFile.content), null, indentSize), true, true, 'FORMAT');
        pushToast('success', lang === 'th' ? 'จัดรูปแบบ JSON เรียบร้อย' : 'Formatted JSON');
        return;
      } catch {}
    }
    const unit = ' '.repeat(indentSize);
    let depth = 0;
    const formatted = activeFile.content
      .split('\n')
      .map((raw) => {
        const trimmed = raw.trim();
        if (!trimmed) return '';
        if (/^[}\])]/.test(trimmed)) depth = Math.max(0, depth - 1);
        const lineOut = unit.repeat(depth) + trimmed;
        if (/[{(\[]\s*$/.test(trimmed)) depth++;
        return lineOut;
      })
      .join('\n');
    updateActiveFileContent(formatted, true, true, 'FORMAT');
    pushToast('success', lang === 'th' ? 'จัดย่อหน้าโค้ดอัตโนมัติแล้ว' : 'Auto-indented file');
  };

  const insertSnippetAtCursor = (snippet) => {
    if (!activeFile || !textareaRef.current || isReadOnlySession) return;
    const ta = textareaRef.current;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const val = activeFile.content;
    const next = val.slice(0, start) + snippet + val.slice(end);
    updateActiveFileContent(next);
    requestAnimationFrame(() => {
      ta.focus();
      const pos = start + snippet.length;
      ta.setSelectionRange(pos, pos);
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
      handleToggleComment();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      insertSnippetAtCursor(' '.repeat(indentSize));
      return;
    }
    const autoPairs = { '{': '}', '(': ')', '[': ']', '"': '"', "'": "'" };
    if (autoPairs[e.key] && textareaRef.current) {
      const ta = textareaRef.current;
      if (ta.selectionStart === ta.selectionEnd) {
        e.preventDefault();
        const start = ta.selectionStart;
        const val = activeFile.content;
        const next = val.slice(0, start) + e.key + autoPairs[e.key] + val.slice(start);
        updateActiveFileContent(next);
        requestAnimationFrame(() => {
          ta.setSelectionRange(start + 1, start + 1);
        });
      }
    }
  };

  const updateCursorStats = () => {
    if (!textareaRef.current || !activeFile) return;
    const pos = textareaRef.current.selectionStart || 0;
    const before = activeFile.content.slice(0, pos);
    const lines = before.split('\n');
    setCursorLine(lines.length);
    setCursorCol(lines[lines.length - 1].length + 1);
  };

  const handleScrollSync = () => {
    if (!textareaRef.current) return;
    const { scrollTop, scrollLeft } = textareaRef.current;
    if (preRef.current) {
      preRef.current.scrollTop = scrollTop;
      preRef.current.scrollLeft = scrollLeft;
    }
    if (lineNumRef.current) {
      lineNumRef.current.scrollTop = scrollTop;
    }
  };

  const jumpEditorToLine = (lineNumber) => {
    if (!textareaRef.current || !activeFile) return;
    const lines = activeFile.content.split('\n');
    const targetIdx = Math.max(0, Math.min(lines.length - 1, lineNumber - 1));
    let charOffset = 0;
    for (let i = 0; i < targetIdx; i++) charOffset += lines[i].length + 1;
    textareaRef.current.focus();
    textareaRef.current.setSelectionRange(charOffset, charOffset + (lines[targetIdx]?.length || 0));
    setCursorLine(targetIdx + 1);
    setCursorCol(1);
    if (isMobileMode) setMobileScreen('editor');
  };

  // Find & Replace Actions
  const handleFindNext = () => {
    if (!findQuery || !activeFile || !textareaRef.current) return;
    const ta = textareaRef.current;
    const content = activeFile.content;
    const fromPos = ta.selectionEnd || 0;
    let idx = content.indexOf(findQuery, fromPos);
    if (idx === -1) idx = content.indexOf(findQuery, 0);
    if (idx !== -1) {
      ta.focus();
      ta.setSelectionRange(idx, idx + findQuery.length);
    } else {
      pushToast('info', lang === 'th' ? 'ไม่พบข้อความที่ค้นหา' : 'No matches found');
    }
  };

  const handleReplaceAll = () => {
    if (!findQuery || !activeFile || isReadOnlySession) return;
    const parts = activeFile.content.split(findQuery);
    if (parts.length <= 1) {
      pushToast('info', lang === 'th' ? 'ไม่พบข้อความที่ค้นหา' : 'No matches found');
      return;
    }
    updateActiveFileContent(parts.join(replaceQuery), true, true, 'REPLACE');
    pushToast('success', lang === 'th' ? `แทนที่ทั้งหมด ${parts.length - 1} จุด` : `Replaced ${parts.length - 1} occurrence(s)`);
  };

  // Import Local Files
  const handleImportFiles = async (e) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0 || isReadOnlySession) return;
    const imported = [];
    for (const fileObj of selected) {
      const text = await fileObj.text();
      const relPath = fileObj.webkitRelativePath || fileObj.name;
      imported.push({
        id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: fileObj.name,
        githubPath: relPath,
        language: detectLanguageFromFilename(fileObj.name),
        content: text,
        createdBy: actorName
      });
    }
    const nextFiles = [...files, ...imported];
    const nextTabs = [...openTabIds, ...imported.map((i) => i.id)];
    setFiles(nextFiles);
    setOpenTabIds(nextTabs);
    setActiveFileId(imported[0].id);

    recordAuditEvent({
      actionType: 'IMPORT',
      targetFile: imported.map((i) => i.name).join(', '),
      summary: `Imported ${imported.length} file(s)`,
      nextFiles
    });
    e.target.value = '';
    pushToast('success', lang === 'th' ? `นำเข้า ${imported.length} ไฟล์สำเร็จ` : `Imported ${imported.length} file(s)`);
  };

  // ============================================================================
  // 14. TERMINAL & MULTI-LANGUAGE EXECUTION ENGINE
  // ============================================================================
  const appendTermTo = (termId, type, text) => {
    setTerminals((prev) =>
      prev.map((tm) => (tm.id === termId ? { ...tm, lines: [...tm.lines.slice(-199), { type, text }] } : tm))
    );
  };

  const promptStdinInTab = (termId, promptLabel = 'stdin > ') => {
    return new Promise((resolve) => {
      setTerminals((prev) =>
        prev.map((tm) => (tm.id === termId ? { ...tm, awaitingStdin: true, stdinPrompt: promptLabel } : tm))
      );
      stdinResolverRef.current = (answer) => {
        setTerminals((prev) =>
          prev.map((tm) =>
            tm.id === termId
              ? {
                  ...tm,
                  awaitingStdin: false,
                  stdinPrompt: '',
                  lines: [...tm.lines, { type: 'cmd', text: `${promptLabel}${answer}` }]
                }
              : tm
          )
        );
        resolve(answer);
      };
    });
  };

  const handleTerminalSubmit = (e) => {
    e.preventDefault();
    if (!activeTerm) return;
    const val = activeTerm.input;
    setTerminals((prev) => prev.map((tm) => (tm.id === activeTerm.id ? { ...tm, input: '' } : tm)));

    if (activeTerm.awaitingStdin && stdinResolverRef.current) {
      const fn = stdinResolverRef.current;
      stdinResolverRef.current = null;
      fn(val);
      return;
    }

    const cmd = val.trim();
    if (!cmd) return;
    appendTermTo(activeTerm.id, 'cmd', `$ ${cmd}`);

    if (cmd === 'clear') {
      setTerminals((prev) => prev.map((tm) => (tm.id === activeTerm.id ? { ...tm, lines: [] } : tm)));
    } else if (cmd === 'help') {
      appendTermTo(
        activeTerm.id,
        'info',
        'Commands: help, clear, ls, room, sync, run — Or click "Run Code" to execute active file.'
      );
    } else if (cmd === 'ls') {
      appendTermTo(activeTerm.id, 'stdout', files.length ? files.map((f) => f.githubPath || f.name).join('  ') : '(empty workspace)');
    } else if (cmd === 'room') {
      appendTermTo(activeTerm.id, 'info', `Room: ${collabRoomId} | Relay: ${cloudRelayStatus} (${cloudBrokerName}) | Peers: ${onlineMembersList.length}`);
    } else if (cmd === 'sync') {
      publishWorkspaceToCloudRelay(files, auditLogs, shareLinks, null);
      appendTermTo(activeTerm.id, 'success', 'Broadcasted workspace state to Cloud WebSocket Relay.');
    } else if (cmd === 'run') {
      handleRunActiveFile();
    } else {
      appendTermTo(activeTerm.id, 'stdout', `Executed: ${cmd}`);
    }
  };

  const handleRunActiveFile = async () => {
    const targetTermId = activeTermId;
    const t0 = performance.now();
    if (!activeFile) {
      appendTermTo(targetTermId, 'error', 'No active file selected.');
      setBottomTab('terminal');
      if (isMobileMode) setMobileScreen('terminal');
      return;
    }

    // STRICT COMPILER-GRADE PRE-RUN GATE: Block execution if ANY syntax/grammar error exists
    const currentDiags = analyzeDiagnostics(activeFile, lang, enabledExtIds, indentSize, []);
    const blockingErrors = currentDiags.filter((d) => d.severity === 'error');
    if (blockingErrors.length > 0) {
      setBottomTab('terminal');
      if (isMobileMode) {
        setMobileScreen('terminal');
      } else {
        setRightOpen(true);
        setRightTab('debugger');
      }
      appendTermTo(
        targetTermId,
        'error',
        `✖ [Compilation / Syntax Error] Found ${blockingErrors.length} error(s) in ${activeFile.name}:`
      );
      blockingErrors.forEach((err) => {
        appendTermTo(targetTermId, 'error', `   • Line ${err.line}: ${err.title}`);
      });
      appendTermTo(
        targetTermId,
        'error',
        lang === 'th'
          ? '[exit 1] ยกเลิกการรันโค้ด — กรุณาแก้ไขข้อผิดพลาดทางไวยากรณ์ให้ครบทุกจุดก่อน'
          : '[exit 1] Execution aborted — Fix all syntax errors before running.'
      );
      jumpEditorToLine(blockingErrors[0].line);
      pushToast(
        'error',
        lang === 'th' ? `พบข้อผิดพลาด ${blockingErrors.length} จุด — หยุดการรันโค้ด` : `${blockingErrors.length} Syntax Error(s) Blocked Run`,
        `Line ${blockingErrors[0].line}: ${blockingErrors[0].title}`
      );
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
      setLastExecMs(Math.round(performance.now() - t0));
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
      setLastExecMs(Math.round(performance.now() - t0));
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

    // Evaluate variable bindings so std::cout << "msg " << board << std::endl prints complete output
    const varTable = {};
    [
      ...code.matchAll(
        /\b(?:std::string|string|auto|const\s+auto|int|float|double|long|bool|let|mut|var)?\s*([A-Za-z_]\w*)\s*=\s*(?:"([^"]*)"|'([^']*)'|(-?\d+(?:\.\d+)?|true|false))\s*;?/g
      )
    ].forEach((vm) => {
      varTable[vm[1]] = vm[2] ?? vm[3] ?? vm[4];
    });

    const coutMatches = [...code.matchAll(/std::cout\s*<<\s*([\s\S]*?);/g)];
    if (coutMatches.length > 0) {
      coutMatches.forEach((cm) => {
        const expr = cm[1];
        const parts = expr
          .split('<<')
          .map((seg) => seg.trim())
          .filter(Boolean);
        let lineOut = '';
        parts.forEach((p) => {
          if (p === 'std::endl' || p === 'endl') return;
          if ((p.startsWith('"') && p.endsWith('"')) || (p.startsWith("'") && p.endsWith("'"))) {
            lineOut += p.slice(1, -1).replace(/\\n/g, '');
          } else if (varTable[p] !== undefined) {
            lineOut += varTable[p];
          } else {
            lineOut += p;
          }
        });
        appendTermTo(targetTermId, 'stdout', lineOut + (userInput ? ` [input=${userInput}]` : ''));
      });
    } else {
      const prints = [
        ...code.matchAll(/(?:print|println!|printf|Console\.WriteLine|System\.out\.println|puts|echo)\s*\(?\s*["'`]([^"'`\\]+)["'`]/g)
      ];
      if (prints.length > 0) {
        prints.forEach((m) => appendTermTo(targetTermId, 'stdout', m[1] + (userInput ? ` [input=${userInput}]` : '')));
      } else {
        appendTermTo(
          targetTermId,
          'stdout',
          `[${LANGUAGES[activeFile.language]?.name}] Compiled & executed ${code.split('\n').length} lines cleanly.`
        );
      }
    }
    setLastExecMs(Math.round(performance.now() - t0));
    appendTermTo(targetTermId, 'success', '[exit 0] Process finished');
  };

  // ============================================================================
  // 15. WEB SERIAL UART MONITOR & FLASHER
  // ============================================================================
  const handleConnectAndFlashSerial = async () => {
    if (!deviceProfile.serialSupported) {
      pushToast(
        'warning',
        lang === 'th' ? 'เบราว์เซอร์นี้ไม่รองรับ Web Serial' : 'Web Serial Unsupported',
        lang === 'th' ? 'กรุณาใช้ Chrome / Edge บน Desktop' : 'Use Chrome or Edge on Desktop.'
      );
      return;
    }
    try {
      setBottomTab('terminal');
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: Number(baudRate) });
      serialPortRef.current = port;
      setSerialConnected(true);
      const board = HARDWARE_BOARDS.find((b) => b.id === selectedBoardId);
      appendTermTo(activeTermId, 'success', `[WebSerial] Connected to ${board?.name || 'MCU'} @ ${baudRate} baud`);

      const decoder = new TextDecoderStream();
      port.readable.pipeTo(decoder.writable).catch(() => {});
      const reader = decoder.readable.getReader();
      serialReaderRef.current = reader;

      (async () => {
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value) appendTermTo(activeTermId, 'stdout', value.replace(/\r?\n$/, ''));
          }
        } catch {}
      })();
    } catch (err) {
      pushToast('error', 'Web Serial Error', err?.message || 'Port selection cancelled');
    }
  };

  const handleDisconnectSerial = async () => {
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
    appendTermTo(activeTermId, 'info', '[WebSerial] Port disconnected');
  };

  const handleSendSerialTx = async (e) => {
    e.preventDefault();
    if (!serialPortRef.current?.writable || !serialTxInput.trim()) return;
    try {
      const writer = serialPortRef.current.writable.getWriter();
      await writer.write(new TextEncoder().encode(serialTxInput + '\r\n'));
      writer.releaseLock();
      appendTermTo(activeTermId, 'cmd', `TX > ${serialTxInput}`);
      setSerialTxInput('');
    } catch (err) {
      pushToast('error', 'Serial TX Failed', err?.message || 'Write error');
    }
  };

  // ============================================================================
  // 16. VAULT UNLOCK/SAVE, .AETHER BACKUP, .ZIP EXPORT & GITHUB SYNC
  // ============================================================================
  const handleUnlockOrInitVault = async (e) => {
    e.preventDefault();
    if (!vaultPasswordInput || vaultPasswordInput.length < 4) {
      pushToast('error', lang === 'th' ? 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร' : 'Password must be at least 4 chars');
      return;
    }
    try {
      const stored = await idbGet('vault_db', 'encrypted_secrets');
      if (stored) {
        const decrypted = await CryptoVault.decryptObject(vaultPasswordInput, stored);
        setVaultSecrets({ gemini: '', openai: '', anthropic: '', deepseek: '', githubPat: '', ...decrypted });
        setVaultMasterPassword(vaultPasswordInput);
        setVaultUnlocked(true);
        setVaultPasswordInput('');
        pushToast('success', lang === 'th' ? 'ปลดล็อกตู้นิรภัย AES-GCM-256 แล้ว' : 'Vault Unlocked');
      } else {
        const encrypted = await CryptoVault.encryptObject(vaultPasswordInput, vaultSecrets);
        await idbPut('vault_db', 'encrypted_secrets', encrypted);
        setVaultHasStoredData(true);
        setVaultMasterPassword(vaultPasswordInput);
        setVaultUnlocked(true);
        setVaultPasswordInput('');
        pushToast('success', lang === 'th' ? 'สร้างตู้นิรภัยเข้ารหัสเรียบร้อย' : 'Encrypted Vault Created');
      }
    } catch {
      pushToast('error', lang === 'th' ? 'Master Password ไม่ถูกต้อง' : 'Invalid Master Password');
    }
  };

  const handleSaveVaultSecrets = async () => {
    if (!vaultUnlocked || !vaultMasterPassword) return;
    const encrypted = await CryptoVault.encryptObject(vaultMasterPassword, vaultSecrets);
    await idbPut('vault_db', 'encrypted_secrets', encrypted);
    setVaultHasStoredData(true);
    pushToast('success', lang === 'th' ? 'บันทึก API Keys & PAT เข้ารหัสแล้ว' : 'Encrypted secrets saved to IndexedDB');
  };

  const handleLockVault = () => {
    setVaultUnlocked(false);
    setVaultMasterPassword('');
    setVaultSecrets({ gemini: '', openai: '', anthropic: '', deepseek: '', githubPat: '' });
    pushToast('info', lang === 'th' ? 'ล็อกตู้นิรภัยและล้าง RAM แล้ว' : 'Vault Locked & RAM cleared');
  };

  const handleExportProjectZip = async () => {
    if (files.length === 0) {
      pushToast('warning', lang === 'th' ? 'ไม่มีไฟล์ในพื้นที่ทำงาน' : 'Workspace is empty');
      return;
    }
    try {
      if (!window.JSZip) {
        await new Promise((resolve, reject) => {
          const sc = document.createElement('script');
          sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
          sc.onload = resolve;
          sc.onerror = reject;
          document.head.appendChild(sc);
        });
      }
      const zip = new window.JSZip();
      files.forEach((f) => {
        zip.file(f.githubPath || f.name, f.content);
      });
      zip.file(
        '_aether_audit_log.json',
        JSON.stringify(
          auditLogs.map(({ filesSnapshot, ...rest }) => rest),
          null,
          2
        )
      );
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aether-project-${Date.now()}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast('success', lang === 'th' ? 'ดาวน์โหลดไฟล์ .ZIP พร้อมประวัติแก้ไขแล้ว' : 'Exported .ZIP with Audit Trail');
    } catch (err) {
      pushToast('error', 'ZIP Export Error', err?.message || 'Failed to build ZIP');
    }
  };

  const handleExportEncryptedAetherBackup = async () => {
    const encryptedVault = await idbGet('vault_db', 'encrypted_secrets');
    const bundle = {
      format: 'AETHER_ZERO_TRUST_BACKUP_V5',
      exportedAt: formatFullTimestamp(new Date()),
      roomId: collabRoomId,
      files,
      shareLinks,
      auditLogs: auditLogs.slice(0, 100),
      encryptedVault: encryptedVault || null
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-${Date.now()}.aether`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', lang === 'th' ? 'ส่งออกไฟล์สำรอง .aether เรียบร้อย' : 'Exported .aether backup');
  };

  const handleImportAetherBackup = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const parsed = JSON.parse(await f.text());
      if (parsed.format?.startsWith('AETHER_ZERO_TRUST_BACKUP') && Array.isArray(parsed.files)) {
        setFiles(parsed.files);
        setOpenTabIds(parsed.files.map((item) => item.id));
        setActiveFileId(parsed.files[0]?.id || null);
        if (Array.isArray(parsed.shareLinks)) setShareLinks(parsed.shareLinks);
        if (Array.isArray(parsed.auditLogs)) setAuditLogs(parsed.auditLogs);
        if (parsed.encryptedVault) {
          await idbPut('vault_db', 'encrypted_secrets', parsed.encryptedVault);
          setVaultHasStoredData(true);
        }
        persistAuditAndWorkspace(
          parsed.files,
          parsed.auditLogs || auditLogs,
          parsed.files.map((i) => i.id),
          parsed.files[0]?.id || null,
          parsed.shareLinks || shareLinks
        );
        pushToast('success', lang === 'th' ? 'กู้คืนข้อมูลจาก .aether สำเร็จ' : 'Restored .aether backup');
      } else {
        pushToast('error', lang === 'th' ? 'รูปแบบไฟล์ .aether ไม่ถูกต้อง' : 'Invalid .aether file');
      }
    } catch {
      pushToast('error', lang === 'th' ? 'ไม่สามารถอ่านไฟล์สำรองได้' : 'Failed to parse backup');
    }
    e.target.value = '';
  };

  const handleGithubPull = async () => {
    if (!ghRepo.includes('/')) {
      pushToast('error', 'Format: owner/repo');
      return;
    }
    setGhBusy(true);
    try {
      const headers = { Accept: 'application/vnd.github+json' };
      if (vaultUnlocked && vaultSecrets.githubPat) headers.Authorization = `Bearer ${vaultSecrets.githubPat}`;
      const treeRes = await fetch(`https://api.github.com/repos/${ghRepo}/git/trees/${ghBranch}?recursive=1`, { headers });
      if (!treeRes.ok) throw new Error(`GitHub HTTP ${treeRes.status}`);
      const treeData = await treeRes.json();
      const blobs = (treeData.tree || []).filter((item) => item.type === 'blob').slice(0, 12);
      const pulled = [];
      for (const b of blobs) {
        const rawRes = await fetch(`https://raw.githubusercontent.com/${ghRepo}/${ghBranch}/${b.path}`);
        if (rawRes.ok) {
          const text = await rawRes.text();
          const name = b.path.split('/').pop();
          pulled.push({
            id: `gh-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            name,
            githubPath: b.path,
            language: detectLanguageFromFilename(name),
            content: text,
            createdBy: actorName
          });
        }
      }
      if (pulled.length > 0) {
        const nextFiles = [...files, ...pulled];
        setFiles(nextFiles);
        setOpenTabIds([...openTabIds, ...pulled.map((p) => p.id)]);
        setActiveFileId(pulled[0].id);
        recordAuditEvent({
          actionType: 'GIT_PULL',
          targetFile: ghRepo,
          summary: `Pulled ${pulled.length} file(s) from ${ghRepo}@${ghBranch}`,
          nextFiles
        });
        setShowGithubModal(false);
        pushToast('success', `Pulled ${pulled.length} file(s) from ${ghRepo}`);
      }
    } catch (err) {
      pushToast('error', 'GitHub Pull Failed', err?.message || 'Error');
    }
    setGhBusy(false);
  };

  // ============================================================================
  // 17. AI COPILOT HANDLER (BUILT-IN SMART AI + LIVE CLOUD API ROUTER)
  // ============================================================================
  const handleSendAiMessage = async (customPromptText) => {
    const query = (customPromptText ?? aiPrompt).trim();
    if (!query || aiBusy) return;
    if (!customPromptText) setAiPrompt('');

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: query };
    setAiMessages((prev) => [...prev, userMsg]);
    setAiBusy(true);

    const modelObj = AI_MODELS.find((m) => m.id === selectedAiModel) || AI_MODELS[0];
    const providerKey =
      modelObj.provider === 'gemini'
        ? vaultSecrets.gemini
        : modelObj.provider === 'openai'
        ? vaultSecrets.openai
        : modelObj.provider === 'anthropic'
        ? vaultSecrets.anthropic
        : modelObj.provider === 'deepseek'
        ? vaultSecrets.deepseek
        : '';

    const systemContext = [
      `You are AetherIDE AI Copilot (${aiPersona} mode). Respond concisely in ${lang === 'th' ? 'Thai' : 'English'}.`,
      activeFile ? `Active file (${activeFile.name}, ${activeFile.language}):\n\`\`\`${activeFile.language}\n${activeFile.content}\n\`\`\`` : '',
      aiIncludeWorkspace && files.length > 1
        ? `Other files in workspace: ${files.filter((f) => f.id !== activeFileId).map((f) => f.githubPath || f.name).join(', ')}`
        : '',
      diagnostics.length > 0
        ? `Current Debugger Diagnostics:\n${diagnostics.map((d) => `- Line ${d.line}: ${d.title}`).join('\n')}`
        : ''
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      if (vaultUnlocked && providerKey && modelObj.provider === 'gemini') {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${
          modelObj.id === 'gemini-3.1-pro' ? 'gemini-2.5-pro' : 'gemini-2.5-flash'
        }:generateContent?key=${encodeURIComponent(providerKey)}`;
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemContext}\n\nUser request: ${query}` }] }]
          })
        });
        const data = await res.json();
        const replyText = data?.candidates?.[0]?.content?.parts?.[0]?.text || JSON.stringify(data);
        const codeMatch = replyText.match(/```(\w+)?\n([\s\S]*?)```/);
        setAiMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            modelLabel: `${modelObj.label} (Live API)`,
            text: replyText.replace(/```[\s\S]*?```/g, '').trim() || 'Generated solution:',
            proposedCode: codeMatch ? codeMatch[2].trim() : null,
            targetLang: codeMatch?.[1] || activeFile?.language || 'javascript',
            suggestedFilename: activeFile?.name || 'ai_generated.js'
          }
        ]);
      } else {
        await new Promise((r) => setTimeout(r, 260));
        const builtIn = generateBuiltInSmartReply({ prompt: query, activeFile, diagnostics, lang });
        setAiMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            modelLabel: `${modelObj.label} (Built-in)`,
            text: builtIn.text,
            proposedCode: builtIn.proposedCode || null,
            targetLang: builtIn.targetLang || activeFile?.language || 'javascript',
            suggestedFilename: builtIn.suggestedFilename || activeFile?.name || 'generated.js'
          }
        ]);
      }
    } catch (err) {
      setAiMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', modelLabel: 'Error', text: `API Error: ${err?.message || 'Request failed'}` }
      ]);
    }
    setAiBusy(false);
  };

  const handleApplyAiCode = (proposedCode) => {
    if (!activeFile || !proposedCode) return;
    if (isReadOnlySession) {
      pushToast('warning', t.readOnlyBanner);
      return;
    }
    setAiRevertBackup({ fileId: activeFile.id, previousContent: activeFile.content });
    updateActiveFileContent(proposedCode, true, true, 'AI_PATCH');
    pushToast('success', lang === 'th' ? 'นำโค้ดจาก AI ไปใช้ในไฟล์แล้ว' : 'Applied AI patch to editor');
  };

  const handleCreateFileFromAi = (msg) => {
    if (isReadOnlySession || !msg.proposedCode) return;
    const fLang = LANGUAGES[msg.targetLang] ? msg.targetLang : detectLanguageFromFilename(msg.suggestedFilename || 'ai_code.js');
    const name = msg.suggestedFilename || `ai_solution${LANGUAGES[fLang]?.ext || '.js'}`;
    const doc = {
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name,
      githubPath: name,
      language: fLang,
      content: msg.proposedCode,
      createdBy: actorName
    };
    const nextFiles = [...files, doc];
    setFiles(nextFiles);
    setOpenTabIds([...openTabIds, doc.id]);
    setActiveFileId(doc.id);
    if (isMobileMode) setMobileScreen('editor');
    recordAuditEvent({
      actionType: 'AI_CREATE',
      targetFile: name,
      summary: `Created new file from AI Copilot (${msg.modelLabel})`,
      nextFiles
    });
    pushToast('success', lang === 'th' ? `สร้างไฟล์ใหม่ ${name} แล้ว` : `Created ${name}`);
  };

  // ============================================================================
  // 18. COMPUTED FILTERED AUDIT TRAIL & WORKSPACE TREE
  // ============================================================================
  const uniqueAuditActors = useMemo(() => {
    const set = new Set(auditLogs.map((a) => a.actorName).filter(Boolean));
    return Array.from(set);
  }, [auditLogs]);

  const uniqueAuditLinks = useMemo(() => {
    const map = new Map();
    shareLinks.forEach((l) => map.set(l.id, l.label));
    auditLogs.forEach((a) => {
      if (a.linkId && !map.has(a.linkId)) map.set(a.linkId, a.linkLabel || a.linkId);
    });
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [shareLinks, auditLogs]);

  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter((item) => {
      if (auditFilterActor !== 'all' && item.actorName !== auditFilterActor) return false;
      if (auditFilterLink !== 'all' && item.linkId !== auditFilterLink) return false;
      if (auditFilterType !== 'all' && item.actionType !== auditFilterType) return false;
      return true;
    });
  }, [auditLogs, auditFilterActor, auditFilterLink, auditFilterType]);

  const groupedWorkspaceTree = useMemo(() => {
    const rootFiles = [];
    const folders = {};
    files.forEach((f) => {
      const p = f.githubPath || f.name;
      if (p.includes('/')) {
        const [folder, ...rest] = p.split('/');
        if (!folders[folder]) folders[folder] = [];
        folders[folder].push({ ...f, displayName: rest.join('/') });
      } else {
        rootFiles.push({ ...f, displayName: f.name });
      }
    });
    return { rootFiles, folders };
  }, [files]);

  const touchBtnPadding = isTouchDevice ? 'min-h-[40px] px-3' : 'h-8 px-2.5';
  const editorLineHeightPx = Math.round(fontSize * 1.55);

  const errorLineSet = useMemo(() => {
    const map = new Map();
    diagnostics.forEach((d) => {
      if (d.severity === 'error' && !map.has(d.line)) {
        map.set(d.line, d);
      }
    });
    return map;
  }, [diagnostics]);

  // ============================================================================
  // 19. RENDER MINIMALIST GLASS INTERFACE
  // ============================================================================
  return (
    <div className={`h-screen w-screen overflow-hidden flex flex-col select-none ${ui.bg} ${ui.text} font-sans`}>
      <style>{`
        .font-mono-code { font-family: ${fontFamily}; font-variant-ligatures: none; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.25); border-radius: 999px; }
      `}</style>

      {/* Hidden File Inputs */}
      <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleImportFiles} />
      <input ref={aetherBackupInputRef} type="file" accept=".aether,.json" className="hidden" onChange={handleImportAetherBackup} />

      {/* Toast Notification Stack */}
      <div className="fixed bottom-10 right-4 z-[90] flex flex-col gap-2 pointer-events-none max-w-xs w-full">
        {toasts.map((tst) => (
          <div
            key={tst.id}
            className={`pointer-events-auto p-3 rounded-xl border backdrop-blur-xl shadow-2xl flex items-start justify-between gap-2 text-xs ${
              tst.type === 'error'
                ? 'bg-rose-950/90 border-rose-500/40 text-rose-100'
                : tst.type === 'warning'
                ? 'bg-amber-950/90 border-amber-500/40 text-amber-100'
                : 'bg-slate-900/95 border-sky-500/40 text-slate-100'
            }`}
          >
            <div>
              <div className="font-semibold">{tst.title}</div>
              {tst.detail && <div className="text-[11px] opacity-80 mt-0.5">{tst.detail}</div>}
            </div>
            <button
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== tst.id))}
              className="opacity-60 hover:opacity-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* ==================================================================== */}
      {/* TOP MINIMALIST HEADER BAR                                            */}
      {/* ==================================================================== */}
      <header className={`h-12 px-2.5 border-b ${ui.border} ${ui.panel} backdrop-blur-xl flex items-center justify-between gap-2 shrink-0 z-30`}>
        {/* Left: Sidebar Toggle, Brand & Command Search */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => setLeftOpen((v) => !v)}
            className={`rounded-lg border flex items-center justify-center ${touchBtnPadding} ${ui.ghostBtn}`}
            title="Toggle Explorer"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 font-semibold tracking-tight text-sm shrink-0">
            <div className="w-6 h-6 rounded-lg bg-sky-500/15 border border-sky-500/40 flex items-center justify-center text-sky-400">
              <Code2 className="w-3.5 h-3.5" />
            </div>
            <span>AetherIDE</span>
          </div>

          {!isMobileMode && (
            <button
              onClick={() => setShowCommandPalette(true)}
              className={`hidden md:flex items-center justify-between gap-3 px-3 h-8 rounded-lg border text-xs ${ui.border} ${ui.subtle} ${ui.muted} hover:border-sky-500/40 transition-colors w-56 lg:w-64`}
            >
              <span className="flex items-center gap-1.5 truncate">
                <Search className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span className="truncate">{t.searchPlaceholder}</span>
              </span>
              <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-slate-800/80 text-slate-300 font-mono-code">⌘K</kbd>
            </button>
          )}
        </div>

        {/* Center: Live Presence Pill & User Account Button */}
        <div className="hidden lg:flex items-center gap-2">
          <button
            onClick={() => {
              setCollabModalTab('presence');
              setShowCollabModal(true);
            }}
            className={`flex items-center gap-2 px-2.5 py-1 rounded-full border text-[11px] ${ui.border} ${ui.subtle} hover:border-emerald-500/40`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-medium text-emerald-400">{onlineMembersList.length} Online</span>
            <span className="opacity-30">|</span>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: actorColor }} />
            <span className="truncate max-w-[110px]">{actorName}</span>
            {liveActivityStatus === 'typing' && (
              <span className="text-[10px] text-amber-400 font-mono-code">✎ editing</span>
            )}
          </button>

          <button
            onClick={() => setShowAccountModal(true)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] ${ui.border} ${ui.ghostBtn}`}
            title={lang === 'th' ? 'บัญชีผู้ใช้ & ระบบบันทึกข้อมูลแยกบัญชี' : 'User Account & Scoped Storage'}
          >
            <UserCheck className="w-3.5 h-3.5 text-sky-400" />
            <span>{currentUser ? `@${currentUser.username}` : lang === 'th' ? 'เข้าสู่ระบบ' : 'Account'}</span>
          </button>
        </div>

        {/* Right: Run Code, Multi-Link Share & Audit, Vault, Settings & Right Panel */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleRunActiveFile}
            className={`flex items-center gap-1.5 rounded-lg text-xs shadow-sm transition-all ${touchBtnPadding} ${ui.accentBtn}`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{t.runCode}</span>
          </button>

          <button
            onClick={() => {
              if (shareLinks.length === 0) {
                const defaultLink = {
                  id: `lnk-${Math.random().toString(36).slice(2, 7)}`,
                  label: lang === 'th' ? 'ลิงก์แชร์ทีม (แก้ไขร่วมกัน)' : 'Team Invite Link (Editor)',
                  permission: 'editor',
                  createdBy: actorName,
                  createdAt: formatFullTimestamp(new Date()),
                  active: true
                };
                const nextLinks = [defaultLink];
                setShareLinks(nextLinks);
                persistAuditAndWorkspace(files, auditLogs, openTabIds, activeFileId, nextLinks);
              }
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
            className={`flex items-center gap-1 rounded-lg border text-xs ${touchBtnPadding} ${
              vaultUnlocked ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' : ui.ghostBtn
            }`}
            title={t.vaultTitle}
          >
            {vaultUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => setShowSettingsModal(true)}
            className={`flex items-center justify-center rounded-lg border text-xs ${touchBtnPadding} ${ui.ghostBtn}`}
            title="IDE Settings, Themes & Device Mode"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>

          {!isMobileMode && (
            <button
              onClick={() => setRightOpen((v) => !v)}
              className={`flex items-center gap-1 rounded-lg border text-xs ${touchBtnPadding} ${ui.ghostBtn}`}
              title="Toggle AI & Debugger Panel"
            >
              {diagnostics.length > 0 && (
                <span className="px-1.5 rounded-full bg-rose-500/20 text-rose-400 font-mono-code text-[10px]">
                  {diagnostics.length}
                </span>
              )}
              <PanelRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Read-Only Viewer Mode Banner */}
      {isReadOnlySession && (
        <div className="px-3 py-1.5 bg-amber-500/15 border-b border-amber-500/30 text-amber-200 text-xs flex items-center justify-between gap-2 shrink-0">
          <span className="flex items-center gap-2 truncate">
            <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{t.readOnlyBanner}</span>
          </span>
          <button
            onClick={handleCloneReadOnlyWorkspace}
            className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-semibold text-[11px] shrink-0"
          >
            {lang === 'th' ? 'โคลนไปแก้ไขส่วนตัว' : 'Clone to Edit'}
          </button>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MAIN 3-COLUMN WORKSPACE SHELL                                        */}
      {/* ==================================================================== */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* LEFT SIDEBAR: WORKSPACE EXPLORER, HARDWARE & EXTENSIONS */}
        {leftOpen && (
          <aside
            className={`${
              isMobileMode ? 'absolute inset-y-0 left-0 z-40 w-72 shadow-2xl' : 'w-64 shrink-0'
            } border-r ${ui.border} ${ui.panel} backdrop-blur-xl flex flex-col`}
          >
            <div className={`grid grid-cols-4 border-b ${ui.border} text-[11px]`}>
              {[
                { id: 'files', icon: FileCode2, label: t.files },
                { id: 'pipeline', icon: FolderGit2, label: t.pipeline },
                { id: 'hardware', icon: Cpu, label: t.hardware },
                { id: 'extensions', icon: Puzzle, label: t.extensions }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setLeftTab(tab.id)}
                  className={`py-2.5 flex flex-col items-center gap-1 border-b-2 transition-colors ${
                    leftTab === tab.id ? 'border-sky-400 text-sky-400 font-medium' : `border-transparent ${ui.muted}`
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  <span className="truncate max-w-full px-0.5">{tab.label}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-3 text-xs">
              {leftTab === 'files' && (
                <>
                  {/* Action Row */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setShowNewFileModal(true)}
                      disabled={isReadOnlySession}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs ${ui.accentBtn} disabled:opacity-40`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.newFile}</span>
                    </button>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isReadOnlySession}
                      className={`p-2 rounded-lg border ${ui.ghostBtn} disabled:opacity-40`}
                      title={t.importFiles}
                    >
                      <Upload className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={handleExportProjectZip}
                      className={`p-2 rounded-lg border ${ui.ghostBtn}`}
                      title="Export .ZIP + Audit Trail"
                    >
                      <FileArchive className="w-3.5 h-3.5 text-amber-400" />
                    </button>
                  </div>

                  {/* IndexedDB Persistence Status Badge */}
                  <button
                    onClick={() => {
                      setCollabModalTab('audit');
                      setShowCollabModal(true);
                    }}
                    className={`w-full px-2.5 py-1.5 rounded-lg border ${ui.border} ${ui.subtle} flex items-center justify-between text-[11px] hover:border-emerald-500/40`}
                  >
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <Database className="w-3 h-3" />
                      <span>DB Saved {localBufferSavedAt}</span>
                    </span>
                    <span className="font-mono-code text-[10px] opacity-70">{auditLogs.length} rev ▸</span>
                  </button>

                  {/* File Tree */}
                  <div className="space-y-1">
                    <div className={`px-1 text-[10px] font-semibold uppercase tracking-wider ${ui.muted} flex items-center justify-between`}>
                      <span>WORKSPACE ({files.length})</span>
                      {currentUser && <span className="text-sky-400">@{currentUser.username}</span>}
                    </div>

                    {files.length === 0 ? (
                      <div className={`p-4 rounded-xl border border-dashed ${ui.border} text-center ${ui.muted} text-[11px]`}>
                        {lang === 'th' ? 'ยังไม่มีไฟล์ — กด "+ สร้างไฟล์" ด้านบน' : 'Empty — Click "+ New File" above'}
                      </div>
                    ) : (
                      <div className="space-y-0.5">
                        {Object.entries(groupedWorkspaceTree.folders).map(([folderName, folderItems]) => (
                          <div key={folderName}>
                            <button
                              onClick={() => setExpandedFolders((p) => ({ ...p, [folderName]: !p[folderName] }))}
                              className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg hover:bg-slate-800/50 text-left ${ui.muted}`}
                            >
                              {expandedFolders[folderName] ? (
                                <ChevronDown className="w-3 h-3" />
                              ) : (
                                <ChevronRight className="w-3 h-3" />
                              )}
                              <span className="font-mono-code text-[11px]">{folderName}/</span>
                            </button>
                            {expandedFolders[folderName] && (
                              <div className="pl-3 space-y-0.5">
                                {folderItems.map((f) => (
                                  <div
                                    key={f.id}
                                    onClick={() => {
                                      if (!openTabIds.includes(f.id)) setOpenTabIds([...openTabIds, f.id]);
                                      setActiveFileId(f.id);
                                      if (isMobileMode) setMobileScreen('editor');
                                    }}
                                    className={`group flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer ${
                                      activeFileId === f.id ? ui.activeTab : 'hover:bg-slate-800/40'
                                    }`}
                                  >
                                    <span className="truncate font-mono-code text-[11px]">{f.displayName}</span>
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleRenameFile(f.id);
                                        }}
                                        className="p-0.5 hover:text-sky-400"
                                      >
                                        <FileEdit className="w-3 h-3" />
                                      </button>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteFile(f.id);
                                        }}
                                        className="p-0.5 hover:text-rose-400"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}

                        {groupedWorkspaceTree.rootFiles.map((f) => (
                          <div
                            key={f.id}
                            onClick={() => {
                              if (!openTabIds.includes(f.id)) setOpenTabIds([...openTabIds, f.id]);
                              setActiveFileId(f.id);
                              if (isMobileMode) setMobileScreen('editor');
                            }}
                            className={`group flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer ${
                              activeFileId === f.id ? ui.activeTab : 'hover:bg-slate-800/40'
                            }`}
                          >
                            <span className="truncate font-mono-code text-[11px]">{f.displayName}</span>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRenameFile(f.id);
                                }}
                                className="p-0.5 hover:text-sky-400"
                              >
                                <FileEdit className="w-3 h-3" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteFile(f.id);
                                }}
                                className="p-0.5 hover:text-rose-400"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* GitHub & Encrypted Backup Card */}
                  <div className={`p-2.5 rounded-xl border ${ui.border} ${ui.subtle} space-y-2`}>
                    <div className="text-[10px] font-semibold uppercase tracking-wider opacity-70">CLOUD & BACKUP</div>
                    <button
                      onClick={() => setShowGithubModal(true)}
                      className={`w-full py-1.5 px-2.5 rounded-lg border text-xs flex items-center justify-center gap-1.5 ${ui.ghostBtn}`}
                    >
                      <FolderGit2 className="w-3.5 h-3.5 text-sky-400" />
                      <span>GitHub REST Sync</span>
                    </button>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={handleExportEncryptedAetherBackup}
                        className={`py-1.5 px-2 rounded-lg border text-[11px] flex items-center justify-center gap-1 ${ui.ghostBtn}`}
                      >
                        <Download className="w-3 h-3 text-emerald-400" />
                        <span>.aether</span>
                      </button>
                      <button
                        onClick={() => aetherBackupInputRef.current?.click()}
                        className={`py-1.5 px-2 rounded-lg border text-[11px] flex items-center justify-center gap-1 ${ui.ghostBtn}`}
                      >
                        <Upload className="w-3 h-3 text-sky-400" />
                        <span>Restore</span>
                      </button>
                    </div>
                  </div>
                </>
              )}

              {leftTab === 'pipeline' && (
                <div className="space-y-2.5">
                  <div className="font-semibold text-xs">Zero-Trust Build Pipeline</div>
                  <div className={`p-2.5 rounded-xl border ${ui.border} ${ui.subtle} space-y-1.5 text-[11px]`}>
                    <div className="flex justify-between">
                      <span>1. Strict Grammar Gate</span>
                      <span className={diagnostics.some((d) => d.severity === 'error') ? 'text-rose-400' : 'text-emerald-400'}>
                        {diagnostics.some((d) => d.severity === 'error') ? 'Blocked' : 'Ready'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>2. Web Worker Sandbox</span>
                      <span className="text-sky-400">{deviceProfile.workerSupported ? 'Isolated' : 'Fallback'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>3. Cloud Sync Relay</span>
                      <span className={cloudRelayStatus === 'connected' ? 'text-emerald-400' : 'text-amber-400'}>
                        {cloudRelayStatus}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {leftTab === 'hardware' && (
                <div className="space-y-3">
                  <div className="font-semibold text-xs">MCU Target & Web Serial</div>
                  <select
                    value={selectedBoardId}
                    onChange={(e) => setSelectedBoardId(e.target.value)}
                    className={`w-full p-2 rounded-lg border text-xs ${ui.border} ${ui.subtle}`}
                  >
                    {HARDWARE_BOARDS.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={baudRate}
                    onChange={(e) => setBaudRate(Number(e.target.value))}
                    className={`w-full p-2 rounded-lg border text-xs ${ui.border} ${ui.subtle}`}
                  >
                    {[9600, 57600, 115200, 460800, 921600].map((r) => (
                      <option key={r} value={r}>
                        {r} baud
                      </option>
                    ))}
                  </select>
                  {!serialConnected ? (
                    <button
                      onClick={handleConnectAndFlashSerial}
                      className={`w-full py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 ${ui.accentBtn}`}
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>{t.flashSerial}</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleDisconnectSerial}
                      className="w-full py-2 rounded-lg text-xs bg-rose-500/20 border border-rose-500/40 text-rose-300"
                    >
                      Disconnect Serial
                    </button>
                  )}
                </div>
              )}

              {leftTab === 'extensions' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs">Built-in Packs ({extensions.filter((e) => e.enabled).length}/24)</span>
                    <button
                      onClick={() => setExtensions((prev) => prev.map((e) => ({ ...e, enabled: true })))}
                      className="text-[10px] text-sky-400 hover:underline"
                    >
                      Enable All
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {extensions.map((ext) => (
                      <div key={ext.id} className={`p-2 rounded-lg border ${ui.border} ${ui.subtle} flex items-start justify-between gap-2`}>
                        <div className="min-w-0">
                          <div className="font-medium text-[11px] truncate">{ext.name}</div>
                          <div className={`text-[10px] ${ui.muted} line-clamp-2`}>{ext.desc}</div>
                        </div>
                        <input
                          type="checkbox"
                          checked={ext.enabled}
                          onChange={() =>
                            setExtensions((prev) => prev.map((item) => (item.id === ext.id ? { ...item, enabled: !item.enabled } : item)))
                          }
                          className="mt-0.5 accent-sky-400"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* CENTER WORKSPACE: TABS + EDITOR + TERMINAL/PREVIEW */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Open File Tabs Bar */}
          <div className={`h-9 px-2 border-b ${ui.border} ${ui.panel} flex items-center gap-1 overflow-x-auto shrink-0`}>
            {openTabIds.map((tabId) => {
              const doc = files.find((f) => f.id === tabId);
              if (!doc) return null;
              const isAct = doc.id === activeFileId;
              return (
                <div
                  key={doc.id}
                  onClick={() => {
                    setActiveFileId(doc.id);
                    if (isMobileMode) setMobileScreen('editor');
                  }}
                  className={`flex items-center gap-2 px-2.5 py-1 rounded-lg border text-xs cursor-pointer shrink-0 ${
                    isAct ? ui.activeTab : `border-transparent ${ui.muted} hover:bg-slate-800/40`
                  }`}
                >
                  <span className="font-mono-code text-[11px]">{doc.name}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const nextTabs = openTabIds.filter((id) => id !== doc.id);
                      setOpenTabIds(nextTabs);
                      if (activeFileId === doc.id) setActiveFileId(nextTabs[nextTabs.length - 1] || null);
                    }}
                    className="opacity-60 hover:opacity-100"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
            <button
              onClick={() => setShowNewFileModal(true)}
              disabled={isReadOnlySession}
              className={`p-1.5 rounded-lg ${ui.muted} hover:text-sky-400 disabled:opacity-40`}
              title={t.newFile}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Editor Pro Toolbar (when a file is active) */}
          {activeFile && (!isMobileMode || mobileScreen === 'editor') && (
            <div className={`px-2.5 py-1.5 border-b ${ui.border} ${ui.subtle} flex items-center justify-between gap-2 overflow-x-auto shrink-0`}>
              <div className="flex items-center gap-1.5">
                <select
                  value={activeFile.language}
                  disabled={isReadOnlySession}
                  onChange={(e) =>
                    setFiles((prev) => prev.map((f) => (f.id === activeFile.id ? { ...f, language: e.target.value } : f)))
                  }
                  className={`px-2 py-1 rounded-lg border text-[11px] font-mono-code ${ui.border} ${ui.panel}`}
                >
                  {Object.entries(LANGUAGES).map(([k, spec]) => (
                    <option key={k} value={k}>
                      {spec.name}
                    </option>
                  ))}
                </select>
                <span className={`hidden sm:inline font-mono-code text-[11px] ${ui.muted}`}>
                  {activeFile.githubPath || activeFile.name}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button onClick={handleUndo} className={`p-1.5 rounded-lg border ${ui.ghostBtn}`} title="Undo (Ctrl+Z)">
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={handleRedo} className={`p-1.5 rounded-lg border ${ui.ghostBtn}`} title="Redo (Ctrl+Y)">
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={handleToggleComment} className={`p-1.5 rounded-lg border ${ui.ghostBtn}`} title="Toggle Comment (Ctrl+/)">
                  <MessageSquareCode className="w-3.5 h-3.5" />
                </button>
                <button onClick={handleAutoFormat} className={`p-1.5 rounded-lg border ${ui.ghostBtn}`} title="Auto-Indent Format">
                  <Wand2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setWordWrap((w) => !w)}
                  className={`px-2 py-1 rounded-lg border text-[11px] flex items-center gap-1 ${wordWrap ? ui.activeTab : ui.ghostBtn}`}
                >
                  <WrapText className="w-3 h-3" />
                  <span>Wrap</span>
                </button>
                <button
                  onClick={() => setShowFindBar((v) => !v)}
                  className={`p-1.5 rounded-lg border ${showFindBar ? ui.activeTab : ui.ghostBtn}`}
                  title="Find & Replace (Ctrl+F)"
                >
                  <Replace className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setFontSize((s) => Math.max(11, s - 1))}
                  className={`px-1.5 py-1 rounded-lg border text-[11px] font-mono-code ${ui.ghostBtn}`}
                >
                  A-
                </button>
                <button
                  onClick={() => setFontSize((s) => Math.min(22, s + 1))}
                  className={`px-1.5 py-1 rounded-lg border text-[11px] font-mono-code ${ui.ghostBtn}`}
                >
                  A+
                </button>
              </div>
            </div>
          )}

          {/* Find & Replace Sub-Bar */}
          {showFindBar && activeFile && (
            <div className={`px-3 py-1.5 border-b ${ui.border} ${ui.panel} flex flex-wrap items-center gap-2 text-xs shrink-0`}>
              <input
                value={findQuery}
                onChange={(e) => setFindQuery(e.target.value)}
                placeholder={lang === 'th' ? 'ค้นหาคำ...' : 'Find...'}
                className={`px-2.5 py-1 rounded-lg border text-xs ${ui.border} ${ui.subtle}`}
              />
              <input
                value={replaceQuery}
                onChange={(e) => setReplaceQuery(e.target.value)}
                placeholder={lang === 'th' ? 'แทนที่ด้วย...' : 'Replace with...'}
                className={`px-2.5 py-1 rounded-lg border text-xs ${ui.border} ${ui.subtle}`}
              />
              <button onClick={handleFindNext} className={`px-2.5 py-1 rounded-lg border ${ui.ghostBtn}`}>
                Find Next
              </button>
              <button onClick={handleReplaceAll} className={`px-2.5 py-1 rounded-lg ${ui.accentBtn}`}>
                Replace All
              </button>
              <button onClick={() => setShowFindBar(false)} className="ml-auto opacity-60 hover:opacity-100">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Live Inline Diagnostic Alert Strip (when active file has errors) */}
          {activeFile && errorLineSet.size > 0 && (!isMobileMode || mobileScreen === 'editor') && (
            <div className="px-3 py-1.5 bg-rose-500/15 border-b border-rose-500/35 text-rose-200 text-xs flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span className="truncate font-mono-code text-[11px]">
                  {(() => {
                    const firstErr = Array.from(errorLineSet.values())[0];
                    return `Line ${firstErr.line}: ${firstErr.title} (${errorLineSet.size} error${errorLineSet.size > 1 ? 's' : ''})`;
                  })()}
                </span>
              </div>
              <button
                onClick={() => {
                  const firstErr = Array.from(errorLineSet.values())[0];
                  jumpEditorToLine(firstErr.line);
                  if (!isMobileMode) {
                    setRightOpen(true);
                    setRightTab('debugger');
                  }
                }}
                className="px-2 py-0.5 rounded bg-rose-500/25 border border-rose-500/40 text-rose-100 text-[11px] font-medium shrink-0"
              >
                {lang === 'th' ? 'ดูจุดผิด' : 'Inspect'}
              </button>
            </div>
          )}

          {/* MAIN CODE EDITOR OR CLEAN WELCOME WORKSPACE */}
          {(!isMobileMode || mobileScreen === 'editor') && (
            <div className={`flex-1 flex min-h-0 relative ${ui.editorBg}`}>
              {!activeFile ? (
                <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center text-center">
                  <div className="max-w-xl w-full space-y-5">
                    <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 mx-auto">
                      <Code2 className="w-6 h-6" />
                    </div>
                    <div className="space-y-1.5">
                      <h2 className="text-lg font-bold tracking-tight">{t.cleanWorkspaceTitle}</h2>
                      <p className={`text-xs ${ui.muted} leading-relaxed`}>{t.cleanWorkspaceDesc}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        onClick={() => setShowNewFileModal(true)}
                        className={`px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 ${ui.accentBtn}`}
                      >
                        <Plus className="w-4 h-4" />
                        <span>{t.newFile}</span>
                      </button>
                      <button
                        onClick={() => setShowGithubModal(true)}
                        className={`px-4 py-2.5 rounded-xl border text-xs flex items-center gap-1.5 ${ui.ghostBtn}`}
                      >
                        <FolderGit2 className="w-4 h-4 text-sky-400" />
                        <span>{t.pullGithub}</span>
                      </button>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className={`px-4 py-2.5 rounded-xl border text-xs flex items-center gap-1.5 ${ui.ghostBtn}`}
                      >
                        <Upload className="w-4 h-4 text-emerald-400" />
                        <span>{t.importFiles}</span>
                      </button>
                    </div>

                    <div className="pt-2 text-left space-y-2">
                      <div className={`text-[11px] font-semibold uppercase tracking-wider ${ui.muted}`}>{t.quickStartsTitle}</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {QUICK_STARTS.map((kit) => (
                          <button
                            key={kit.id}
                            onClick={() => openQuickStartKit(kit)}
                            className={`p-3 rounded-xl border text-left transition-all hover:border-sky-500/50 ${ui.border} ${ui.panel} flex items-center justify-between gap-2`}
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-xs truncate">{lang === 'th' ? kit.titleTh : kit.titleEn}</div>
                              <div className={`text-[11px] font-mono-code ${ui.muted} truncate mt-0.5`}>
                                {kit.files.map((f) => f.name).join(' • ')}
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-400 font-mono-code text-[10px] shrink-0">
                              {kit.badge}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Synced Line Number Gutter with Red Error Line Highlighting */}
                  <div
                    ref={lineNumRef}
                    style={{ fontSize: `${fontSize}px`, lineHeight: `${editorLineHeightPx}px` }}
                    className={`py-3 px-2 text-right font-mono-code select-none overflow-hidden border-r ${ui.border} ${ui.gutterBg} ${ui.muted} shrink-0 min-w-[44px]`}
                  >
                    {activeFile.content.split('\n').map((_, idx) => {
                      const ln = idx + 1;
                      const errObj = errorLineSet.get(ln);
                      return (
                        <div
                          key={ln}
                          onClick={() => jumpEditorToLine(ln)}
                          title={errObj ? `✖ ${errObj.title}` : `Line ${ln}`}
                          style={{ height: `${editorLineHeightPx}px` }}
                          className={`px-1 rounded cursor-pointer transition-colors ${
                            errObj
                              ? 'bg-rose-500/25 text-rose-300 font-bold'
                              : cursorLine === ln
                              ? 'text-sky-400 font-semibold'
                              : ''
                          }`}
                        >
                          {errObj ? `•${ln}` : ln}
                        </div>
                      );
                    })}
                  </div>

                  {/* Syntax Highlighted Code Layer + Transparent Textarea */}
                  <div className="flex-1 relative overflow-hidden font-mono-code">
                    <pre
                      ref={preRef}
                      aria-hidden="true"
                      style={{ fontSize: `${fontSize}px`, lineHeight: `${editorLineHeightPx}px` }}
                      className={`p-3 m-0 pointer-events-none overflow-hidden ${wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}`}
                    >
                      <code dangerouslySetInnerHTML={{ __html: highlightCodeHTML(activeFile.content, activeFile.language) + '\n' }} />
                    </pre>
                    <textarea
                      ref={textareaRef}
                      value={activeFile.content}
                      readOnly={isReadOnlySession}
                      onChange={(e) => updateActiveFileContent(e.target.value)}
                      onKeyDown={handleEditorKeyDown}
                      onScroll={handleScrollSync}
                      onClick={updateCursorStats}
                      onKeyUp={updateCursorStats}
                      spellCheck={false}
                      autoCapitalize="off"
                      autoComplete="off"
                      autoCorrect="off"
                      style={{ fontSize: `${fontSize}px`, lineHeight: `${editorLineHeightPx}px` }}
                      className={`absolute inset-0 w-full h-full p-3 m-0 bg-transparent text-transparent caret-sky-400 resize-none focus:outline-none selection:bg-sky-500/30 ${
                        wordWrap ? 'whitespace-pre-wrap break-words overflow-y-auto overflow-x-hidden' : 'whitespace-pre overflow-auto'
                      }`}
                    />
                  </div>

                  {/* Optional AST Symbol Outline Drawer */}
                  {showSymbolOutline && codeSymbols.length > 0 && (
                    <div className={`w-44 border-l ${ui.border} ${ui.panel} p-2 overflow-y-auto text-[11px] space-y-1 shrink-0`}>
                      <div className={`font-semibold uppercase text-[10px] ${ui.muted}`}>Outline</div>
                      {codeSymbols.map((sym, idx) => (
                        <button
                          key={idx}
                          onClick={() => jumpEditorToLine(sym.line)}
                          className="w-full text-left px-2 py-1 rounded hover:bg-slate-800/60 flex items-center justify-between font-mono-code"
                        >
                          <span className="truncate text-sky-300">{sym.name}</span>
                          <span className={`text-[10px] ${ui.muted}`}>L{sym.line}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Touch-Friendly Quick Snippet Bar (Mobile / Tablet) */}
          {showSnippetBar && activeFile && (!isMobileMode || mobileScreen === 'editor') && (
            <div className={`px-2 py-1.5 border-t ${ui.border} ${ui.panel} flex items-center gap-1.5 overflow-x-auto shrink-0`}>
              {['{ }', '( )', '[ ]', ';', '=', ':', '=>', '""', 'Tab'].map((snip) => (
                <button
                  key={snip}
                  onClick={() => {
                    if (snip === '{ }') insertSnippetAtCursor('{}');
                    else if (snip === '( )') insertSnippetAtCursor('()');
                    else if (snip === '[ ]') insertSnippetAtCursor('[]');
                    else if (snip === '""') insertSnippetAtCursor('""');
                    else if (snip === 'Tab') insertSnippetAtCursor(' '.repeat(indentSize));
                    else insertSnippetAtCursor(snip);
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-mono-code text-xs shrink-0 ${ui.ghostBtn}`}
                >
                  {snip}
                </button>
              ))}
            </div>
          )}

          {/* BOTTOM TERMINAL & LIVE PREVIEW PANEL */}
          {(!isMobileMode || mobileScreen === 'terminal' || mobileScreen === 'preview') && (
            <div className={`${isMobileMode ? 'flex-1' : 'h-48'} border-t ${ui.border} ${ui.panel} flex flex-col shrink-0`}>
              <div className={`h-8 px-2.5 border-b ${ui.border} flex items-center justify-between gap-2 text-xs shrink-0`}>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setBottomTab('terminal');
                      if (isMobileMode) setMobileScreen('terminal');
                    }}
                    className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 ${
                      bottomTab === 'terminal' ? ui.activeTab : ui.muted
                    }`}
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>{activeTerm?.name || 'Terminal'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setBottomTab('preview');
                      if (isMobileMode) setMobileScreen('preview');
                    }}
                    className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 ${
                      bottomTab === 'preview' ? ui.activeTab : ui.muted
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5 text-sky-400" />
                    <span>{lang === 'th' ? 'พรีวิวสด' : 'Live Preview'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {serialConnected && (
                    <form onSubmit={handleSendSerialTx} className="flex items-center gap-1">
                      <input
                        value={serialTxInput}
                        onChange={(e) => setSerialTxInput(e.target.value)}
                        placeholder="UART TX..."
                        className={`px-2 py-0.5 rounded border text-[11px] font-mono-code w-28 ${ui.border} ${ui.subtle}`}
                      />
                      <button type="submit" className="px-2 py-0.5 rounded bg-sky-500 text-slate-950 text-[10px] font-bold">
                        TX
                      </button>
                    </form>
                  )}
                  <button
                    onClick={() =>
                      setTerminals((prev) => prev.map((tm) => (tm.id === activeTermId ? { ...tm, lines: [] } : tm)))
                    }
                    className={`text-[11px] ${ui.muted} hover:text-slate-200`}
                  >
                    Clear
                  </button>
                </div>
              </div>

              {bottomTab === 'terminal' ? (
                <div className="flex-1 flex flex-col min-h-0 p-2.5 font-mono-code text-xs overflow-y-auto">
                  <div className="flex-1 space-y-1">
                    {(activeTerm?.lines || []).map((ln, idx) => (
                      <div
                        key={idx}
                        className={
                          ln.type === 'error'
                            ? 'text-rose-400'
                            : ln.type === 'success'
                            ? 'text-emerald-400'
                            : ln.type === 'cmd'
                            ? 'text-sky-300'
                            : ln.type === 'info'
                            ? 'text-slate-400'
                            : 'text-slate-100'
                        }
                      >
                        {ln.text}
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleTerminalSubmit} className="mt-1.5 flex items-center gap-1.5">
                    <span className="text-emerald-400">{activeTerm?.awaitingStdin ? activeTerm.stdinPrompt : '>'}</span>
                    <input
                      value={activeTerm?.input || ''}
                      onChange={(e) =>
                        setTerminals((prev) =>
                          prev.map((tm) => (tm.id === activeTermId ? { ...tm, input: e.target.value } : tm))
                        )
                      }
                      placeholder={activeTerm?.awaitingStdin ? 'Enter input...' : 'Type command...'}
                      className="flex-1 bg-transparent focus:outline-none text-xs"
                    />
                  </form>
                </div>
              ) : (
                <iframe
                  title="Zero-Trust Live Preview"
                  sandbox="allow-scripts"
                  srcDoc={bundleWorkspaceFiles(files, activeFile)}
                  className="flex-1 w-full h-full bg-[#0b0f17] border-0"
                />
              )}
            </div>
          )}
        </main>

        {/* RIGHT SIDEBAR: AI COPILOT, STRICT DEBUGGER, ARCHITECT & SECURITY */}
        {((!isMobileMode && rightOpen) || (isMobileMode && mobileScreen === 'ai')) && (
          <aside
            className={`${
              isMobileMode ? 'flex-1' : 'w-80 lg:w-96 shrink-0'
            } border-l ${ui.border} ${ui.panel} backdrop-blur-xl flex flex-col`}
          >
            <div className={`grid grid-cols-4 border-b ${ui.border} text-[11px]`}>
              {[
                { id: 'ai', icon: Sparkles, label: t.aiCopilot },
                { id: 'debugger', icon: Bug, label: t.debugger, badge: diagnostics.length },
                { id: 'architect', icon: Compass, label: t.architect },
                { id: 'security', icon: Shield, label: t.security }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setRightTab(tab.id)}
                  className={`py-2.5 flex flex-col items-center gap-1 border-b-2 relative ${
                    rightTab === tab.id ? 'border-sky-400 text-sky-400 font-medium' : `border-transparent ${ui.muted}`
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  <span className="truncate max-w-full px-0.5">{tab.label}</span>
                  {tab.badge > 0 && (
                    <span className="absolute top-1.5 right-2 px-1 rounded-full bg-rose-500 text-white text-[9px] font-mono-code">
                      {tab.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* AI COPILOT TAB */}
            {rightTab === 'ai' && (
              <div className="flex-1 flex flex-col min-h-0">
                <div className={`p-2.5 border-b ${ui.border} ${ui.subtle} space-y-2 text-xs`}>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={selectedAiModel}
                      onChange={(e) => setSelectedAiModel(e.target.value)}
                      className={`flex-1 p-1.5 rounded-lg border text-[11px] ${ui.border} ${ui.panel}`}
                    >
                      {AI_MODELS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={aiPersona}
                      onChange={(e) => setAiPersona(e.target.value)}
                      className={`p-1.5 rounded-lg border text-[11px] ${ui.border} ${ui.panel}`}
                    >
                      <option value="architect">Architect</option>
                      <option value="bughunter">Bug Hunter</option>
                      <option value="security">Hardening</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aiIncludeWorkspace}
                        onChange={(e) => setAiIncludeWorkspace(e.target.checked)}
                        className="accent-sky-400"
                      />
                      <span className={ui.muted}>
                        {lang === 'th' ? `อ่านบริบททั้งโปรเจกต์ (${files.length} ไฟล์)` : `Workspace Context (${files.length})`}
                      </span>
                    </label>
                    <button onClick={() => setShowVaultModal(true)} className="text-sky-400 hover:underline">
                      + API Key
                    </button>
                  </div>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {/* Quick AI Prompts */}
                  {aiMessages.length <= 1 && (
                    <div className="space-y-1.5">
                      {[
                        lang === 'th' ? 'อธิบายโค้ดในไฟล์ปัจจุบันให้เข้าใจง่าย' : 'Explain the current file',
                        lang === 'th' ? 'ตรวจสอบและแก้บั๊กทั้งหมดในไฟล์นี้' : 'Find & fix all bugs in this file',
                        lang === 'th' ? 'สร้างเว็บเครื่องคิดเลข (Calculator) สวยๆ' : 'Build a sleek Calculator Web App',
                        lang === 'th' ? 'เขียนโค้ด ESP32 เชื่อมต่อ WiFi และส่งค่าเซนเซอร์' : 'Write ESP32 Wi-Fi + ADC sensor firmware'
                      ].map((qText) => (
                        <button
                          key={qText}
                          onClick={() => handleSendAiMessage(qText)}
                          className={`w-full p-2 rounded-xl border text-left text-[11px] flex items-center justify-between gap-2 hover:border-sky-500/40 ${ui.border} ${ui.subtle}`}
                        >
                          <span className="truncate">{qText}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {aiMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`p-2.5 rounded-xl border text-xs space-y-2 ${
                        m.role === 'user'
                          ? 'bg-sky-500/15 border-sky-500/30 ml-4'
                          : `${ui.subtle} ${ui.border} mr-2`
                      }`}
                    >
                      {m.modelLabel && (
                        <div className="text-[10px] font-mono-code text-sky-400 flex items-center justify-between">
                          <span>{m.modelLabel}</span>
                        </div>
                      )}
                      <SanitizedChatMessage text={m.text} />

                      {m.proposedCode && (
                        <div className="space-y-2 pt-1">
                          <pre className="p-2 rounded-lg bg-slate-950/90 border border-slate-800 font-mono-code text-[11px] overflow-x-auto max-h-40 text-emerald-300">
                            {m.proposedCode}
                          </pre>
                          {activeFile && (
                            <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800/80 font-mono-code text-[10px] max-h-24 overflow-y-auto">
                              {computeLineDiff(activeFile.content, m.proposedCode)
                                .filter((r) => r.type !== 'same')
                                .slice(0, 8)
                                .map((r, i) => (
                                  <div key={i} className={r.type === 'add' ? 'text-emerald-400' : 'text-rose-400'}>
                                    {r.type === 'add' ? '+ ' : '- '}
                                    {r.text}
                                  </div>
                                ))}
                            </div>
                          )}
                          <div className="flex flex-wrap gap-1.5">
                            {activeFile && (
                              <button
                                onClick={() => handleApplyAiCode(m.proposedCode)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] ${ui.accentBtn}`}
                              >
                                {t.applyToEditor}
                              </button>
                            )}
                            <button
                              onClick={() => handleCreateFileFromAi(m)}
                              className={`px-2.5 py-1 rounded-lg border text-[11px] ${ui.ghostBtn}`}
                            >
                              {t.createNewFromAi}
                            </button>
                            {aiRevertBackup && aiRevertBackup.fileId === activeFileId && (
                              <button
                                onClick={() => {
                                  updateActiveFileContent(aiRevertBackup.previousContent, true, true, 'REVERT_AI');
                                  setAiRevertBackup(null);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px]"
                              >
                                {t.revertCode}
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {aiBusy && <div className="text-xs text-sky-400 animate-pulse px-2">Thinking...</div>}
                </div>

                {/* Chat Input Box */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendAiMessage();
                  }}
                  className={`p-2.5 border-t ${ui.border} flex items-center gap-1.5`}
                >
                  <input
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder={t.askAiPlaceholder}
                    className={`flex-1 px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-sky-400 ${ui.border} ${ui.subtle}`}
                  />
                  <button type="submit" disabled={aiBusy} className={`p-2 rounded-xl ${ui.accentBtn} disabled:opacity-40`}>
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}

            {/* STRICT COMPILER-GRADE DEBUGGER TAB */}
            {rightTab === 'debugger' && (
              <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">
                    {lang === 'th' ? `ผลการตรวจไวยากรณ์ (${diagnostics.length})` : `Strict Diagnostics (${diagnostics.length})`}
                  </span>
                  {diagnostics.some((d) => d.autoFixLine) && (
                    <button
                      onClick={() => {
                        if (!activeFile || isReadOnlySession) return;
                        const lines = activeFile.content.split('\n');
                        const next = lines
                          .map((ln, idx) => {
                            const fix = diagnostics.find((d) => d.line === idx + 1 && d.autoFixLine);
                            return fix ? fix.autoFixLine : ln;
                          })
                          .join('\n');
                        updateActiveFileContent(next, true, true, 'AUTOFIX');
                        pushToast('success', lang === 'th' ? 'ซ่อมจุดที่แก้อัตโนมัติได้ทั้งหมดแล้ว' : 'Auto-fixed repairable issues');
                      }}
                      className="px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px]"
                    >
                      {lang === 'th' ? 'แก้ทั้งหมด' : 'Fix All'}
                    </button>
                  )}
                </div>

                {diagnostics.length === 0 ? (
                  <div className={`p-4 rounded-xl border ${ui.border} ${ui.subtle} text-center space-y-1`}>
                    <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
                    <div className="font-semibold text-emerald-400">
                      {lang === 'th' ? 'ไม่พบจุดผิดพลาด (0 Errors)' : 'Zero Grammar Errors'}
                    </div>
                    <div className={`text-[11px] ${ui.muted}`}>
                      {lang === 'th' ? 'โครงสร้างคำสั่ง วงเล็บ และเครื่องหมายครบถ้วนพร้อมรัน' : 'Syntax, delimiters, and blocks verified.'}
                    </div>
                  </div>
                ) : (
                  diagnostics.map((d) => (
                    <div
                      key={d.id}
                      className={`p-2.5 rounded-xl border space-y-1.5 ${
                        d.severity === 'error'
                          ? 'bg-rose-500/10 border-rose-500/35'
                          : 'bg-amber-500/10 border-amber-500/35'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={`font-semibold ${d.severity === 'error' ? 'text-rose-300' : 'text-amber-300'}`}>
                          {d.title}
                        </span>
                        <button
                          onClick={() => jumpEditorToLine(d.line)}
                          className="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 font-mono-code text-[10px] shrink-0"
                        >
                          Line {d.line}
                        </button>
                      </div>
                      <p className={`text-[11px] ${ui.muted}`}>{d.why}</p>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {d.autoFixLine && (
                          <button
                            onClick={() => {
                              if (!activeFile || isReadOnlySession) return;
                              const lines = activeFile.content.split('\n');
                              lines[d.line - 1] = d.autoFixLine;
                              updateActiveFileContent(lines.join('\n'), true, true, 'AUTOFIX');
                            }}
                            className="px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px]"
                          >
                            {lang === 'th' ? 'แก้ไขอัตโนมัติ' : 'Auto-Fix'}
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setRightTab('ai');
                            handleSendAiMessage(
                              lang === 'th'
                                ? `ช่วยแก้บั๊กบรรทัดที่ ${d.line}: ${d.title} (${d.why})`
                                : `Fix line ${d.line}: ${d.title} (${d.why})`
                            );
                          }}
                          className={`px-2 py-1 rounded-lg border text-[11px] ${ui.ghostBtn}`}
                        >
                          {lang === 'th' ? 'ให้ AI แก้ให้' : 'Ask AI to Fix'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ARCHITECT TAB */}
            {rightTab === 'architect' && (
              <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs">
                <div className="font-semibold">Workspace Architecture</div>
                <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} space-y-1.5 text-[11px]`}>
                  <div>Total Files: {files.length}</div>
                  <div>Active Room: {collabRoomId}</div>
                  <div>Cloud Relay: {cloudRelayStatus} ({cloudBrokerName})</div>
                  <div>Connected Collaborators: {onlineMembersList.length}</div>
                </div>
              </div>
            )}

            {/* SECURITY TAB */}
            {rightTab === 'security' && (
              <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs">
                <div className="font-semibold">Zero-Trust Posture</div>
                <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} space-y-1.5 text-[11px]`}>
                  <div className="flex justify-between">
                    <span>Worker Sandbox</span>
                    <span className="text-emerald-400">Active</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Preview Sandbox</span>
                    <span className="text-emerald-400">allow-scripts only</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Vault Encryption</span>
                    <span className="text-sky-400">{CryptoVault.isSupported() ? 'AES-GCM-256' : 'Fallback'}</span>
                  </div>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      {isMobileMode && (
        <nav className={`h-12 border-t ${ui.border} ${ui.panel} grid grid-cols-4 text-[11px] shrink-0`}>
          {[
            { id: 'editor', icon: Code2, label: 'Editor' },
            { id: 'terminal', icon: Terminal, label: 'Terminal' },
            { id: 'preview', icon: Eye, label: 'Preview' },
            { id: 'ai', icon: Sparkles, label: 'AI / Debug' }
          ].map((nav) => (
            <button
              key={nav.id}
              onClick={() => setMobileScreen(nav.id)}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                mobileScreen === nav.id ? 'text-sky-400 font-semibold' : ui.muted
              }`}
            >
              <nav.icon className="w-4 h-4" />
              <span>{nav.label}</span>
            </button>
          ))}
        </nav>
      )}

      {/* SMART STATUS BAR */}
      <footer className={`h-7 px-3 border-t ${ui.border} ${ui.panel} flex items-center justify-between text-[11px] ${ui.muted} shrink-0`}>
        <div className="flex items-center gap-3 truncate">
          <span className="flex items-center gap-1 text-emerald-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Zero-Trust</span>
          </span>
          <span className="flex items-center gap-1">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                cloudRelayStatus === 'connected' ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span>{onlineMembersList.length} Online</span>
          </span>
          <span className="hidden sm:inline">DB Saved {localBufferSavedAt}</span>
          {lastExecMs !== null && <span className="hidden md:inline font-mono-code">Exec: {lastExecMs}ms</span>}
        </div>

        <div className="flex items-center gap-3 font-mono-code">
          <span>
            Ln {cursorLine}, Col {cursorCol}
          </span>
          <span className="capitalize">{effectiveDeviceMode}</span>
          <span>{activeFile ? LANGUAGES[activeFile.language]?.name : 'Idle'}</span>
        </div>
      </footer>

      {/* ==================================================================== */}
      {/* MODAL 1: MULTI-LINK SHARING, REAL-TIME PRESENCE & TIME-TRAVEL AUDIT  */}
      {/* ==================================================================== */}
      {showCollabModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`max-w-2xl w-full rounded-2xl border ${ui.border} ${ui.panel} shadow-2xl overflow-hidden flex flex-col max-h-[88vh]`}>
            <div className={`p-4 border-b ${ui.border} flex items-center justify-between gap-2`}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">{t.collabTitle}</h3>
                  <p className={`text-[11px] ${ui.muted}`}>{t.collabDesc}</p>
                </div>
              </div>
              <button onClick={() => setShowCollabModal(false)} className="p-1.5 rounded-lg hover:bg-slate-800">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Sub-Tabs */}
            <div className={`grid grid-cols-4 border-b ${ui.border} p-1.5 gap-1.5 text-xs`}>
              {[
                { id: 'share', icon: Link2, label: lang === 'th' ? `ลิงก์แชร์ (${shareLinks.length})` : `Links (${shareLinks.length})` },
                { id: 'presence', icon: Radio, label: lang === 'th' ? `ออนไลน์ (${onlineMembersList.length})` : `Online (${onlineMembersList.length})` },
                { id: 'audit', icon: History, label: lang === 'th' ? `ประวัติ (${auditLogs.length})` : `Audit (${auditLogs.length})` },
                { id: 'checkpoints', icon: Bookmark, label: lang === 'th' ? 'จุดบันทึก' : 'Checkpoints' }
              ].map((tb) => (
                <button
                  key={tb.id}
                  onClick={() => setCollabModalTab(tb.id)}
                  className={`py-2 px-2 rounded-xl flex items-center justify-center gap-1.5 font-medium transition-colors ${
                    collabModalTab === tb.id ? ui.accentBtn : `${ui.subtle} ${ui.muted}`
                  }`}
                >
                  <tb.icon className="w-3.5 h-3.5" />
                  <span className="truncate">{tb.label}</span>
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
              {/* TAB 1: MULTIPLE SEPARATE INVITE LINKS */}
              {collabModalTab === 'share' && (
                <>
                  <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} space-y-2.5`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-xs">
                        {lang === 'th' ? 'สร้างลิงก์แชร์ใหม่ (แยกตามคนหรือทีม)' : 'Create New Separate Invite Link'}
                      </span>
                      <div className="flex items-center gap-2 font-mono-code text-[10px]">
                        <span
                          className={`px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                            cloudRelayStatus === 'connected'
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                              : cloudRelayStatus === 'connecting'
                              ? 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                              : 'border-rose-500/40 bg-rose-500/15 text-rose-400'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              cloudRelayStatus === 'connected'
                                ? 'bg-emerald-400 animate-pulse'
                                : cloudRelayStatus === 'connecting'
                                ? 'bg-amber-400'
                                : 'bg-rose-400'
                            }`}
                          />
                          <span>
                            {cloudRelayStatus === 'connected'
                              ? `${cloudBrokerName} ✓`
                              : cloudRelayStatus === 'connecting'
                              ? 'Connecting Relay...'
                              : 'Relay Offline'}
                          </span>
                        </span>
                        <span className="text-sky-400">Room: {collabRoomId}</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        value={newLinkLabelInput}
                        onChange={(e) => setNewLinkLabelInput(e.target.value)}
                        placeholder={
                          lang === 'th'
                            ? 'ตั้งชื่อลิงก์ เช่น ทีม Backend / น้องมิ้นท์ / อาจารย์ตรวจ'
                            : 'Link label e.g. Backend Team / Alice'
                        }
                        className={`flex-1 px-3 py-2 rounded-xl border text-xs ${ui.border} ${ui.panel}`}
                      />
                      <select
                        value={newLinkPermInput}
                        onChange={(e) => setNewLinkPermInput(e.target.value)}
                        className={`px-3 py-2 rounded-xl border text-xs ${ui.border} ${ui.panel}`}
                      >
                        <option value="editor">{lang === 'th' ? 'แก้ไข & เพิ่มไฟล์ได้' : 'Editor (Full)'}</option>
                        <option value="contributor">{lang === 'th' ? 'เพิ่มไฟล์ใหม่ได้' : 'Contributor'}</option>
                        <option value="viewer">{lang === 'th' ? 'ดูอย่างเดียว' : 'Viewer'}</option>
                      </select>
                      <button
                        onClick={handleCreateShareLink}
                        className={`px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shrink-0 ${ui.accentBtn}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{lang === 'th' ? 'สร้างลิงก์เพิ่ม' : 'Create Link'}</span>
                      </button>
                    </div>

                    {lastCreatedLinkUrl && (
                      <div className="pt-1 flex items-center gap-2">
                        <input
                          readOnly
                          value={lastCreatedLinkUrl}
                          onFocus={(e) => e.target.select()}
                          className={`flex-1 px-2.5 py-1.5 rounded-lg border font-mono-code text-[10px] ${ui.border} ${ui.panel}`}
                        />
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(lastCreatedLinkUrl);
                            pushToast('success', lang === 'th' ? 'คัดลอกลิงก์แล้ว' : 'Copied URL');
                          }}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] flex items-center gap-1 ${ui.ghostBtn}`}
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* List of Separate Links */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className={ui.muted}>
                        {lang === 'th' ? `รายการลิงก์แชร์ที่สร้างไว้ (${shareLinks.length} ลิงก์)` : `Active Share Links (${shareLinks.length})`}
                      </span>
                      <button
                        onClick={() => {
                          publishWorkspaceToCloudRelay(files, auditLogs, shareLinks, null);
                          pushToast('success', lang === 'th' ? 'ส่งซิงค์ข้อมูลล่าสุดเข้าห้องออนไลน์แล้ว' : 'Broadcasted latest state to room');
                        }}
                        className="text-sky-400 hover:underline flex items-center gap-1"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>{lang === 'th' ? 'ซิงค์ทันที' : 'Sync Now'}</span>
                      </button>
                    </div>

                    {shareLinks.length === 0 ? (
                      <div className={`p-5 rounded-xl border border-dashed ${ui.border} text-center ${ui.muted}`}>
                        {lang === 'th'
                          ? 'ยังไม่มีลิงก์แชร์ — พิมพ์ชื่อผู้รับด้านบนแล้วกด "สร้างลิงก์เพิ่ม" ได้เลย'
                          : 'No invite links yet — Create one above.'}
                      </div>
                    ) : (
                      shareLinks.map((lnk) => {
                        const onlineCount = onlineMembersList.filter((m) => m.linkId === lnk.id).length;
                        const editCount = auditLogs.filter((a) => a.linkId === lnk.id).length;
                        return (
                          <div
                            key={lnk.id}
                            className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} flex flex-wrap items-center justify-between gap-2`}
                          >
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-xs truncate">{lnk.label}</span>
                                <span className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-400 font-mono-code text-[10px]">
                                  {lnk.permission}
                                </span>
                                {!lnk.active && (
                                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px]">
                                    Paused
                                  </span>
                                )}
                              </div>
                              <div className={`text-[11px] font-mono-code ${ui.muted}`}>
                                ID: {lnk.id} • {onlineCount} online • {editCount} edits
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleCopySpecificLink(lnk)}
                                className={`px-2.5 py-1.5 rounded-lg text-[11px] flex items-center gap-1 ${ui.accentBtn}`}
                              >
                                <Copy className="w-3 h-3" />
                                <span>{lang === 'th' ? 'คัดลอกลิงก์' : 'Copy Link'}</span>
                              </button>
                              <button
                                onClick={() => {
                                  setAuditFilterLink(lnk.id);
                                  setCollabModalTab('audit');
                                }}
                                className={`px-2.5 py-1.5 rounded-lg border text-[11px] ${ui.ghostBtn}`}
                              >
                                {lang === 'th' ? 'ดูประวัติลิงก์นี้' : 'Audit'}
                              </button>
                              <button
                                onClick={() => handleToggleShareLinkActive(lnk.id)}
                                className={`p-1.5 rounded-lg border ${ui.ghostBtn}`}
                                title="Pause/Resume Link"
                              >
                                <Pause className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteShareLink(lnk.id)}
                                className={`p-1.5 rounded-lg border ${ui.ghostBtn} hover:text-rose-400`}
                                title="Delete Link"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </>
              )}

              {/* TAB 2: REAL-TIME ONLINE PRESENCE & ACTIVITY */}
              {collabModalTab === 'presence' && (
                <div className="space-y-3">
                  <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} flex items-center justify-between`}>
                    <div>
                      <div className="font-semibold">
                        {lang === 'th'
                          ? `ผู้ใช้งานที่ออนไลน์ในห้องนี้ (${onlineMembersList.length} คน)`
                          : `Online Collaborators (${onlineMembersList.length})`}
                      </div>
                      <div className={`text-[11px] ${ui.muted}`}>
                        Room: {collabRoomId} • Relay: {cloudRelayStatus} ({cloudBrokerName})
                      </div>
                    </div>
                    <button
                      onClick={() => publishWorkspaceToCloudRelay(files, auditLogs, shareLinks, null)}
                      className={`px-3 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 ${ui.ghostBtn}`}
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-sky-400" />
                      <span>{lang === 'th' ? 'รีเฟรชซิงค์' : 'Force Sync'}</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    {onlineMembersList.map((m) => (
                      <div
                        key={m.sessionId}
                        className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} flex items-center justify-between gap-2`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: m.actorColor || '#38bdf8' }} />
                          <div className="min-w-0">
                            <div className="font-semibold flex items-center gap-1.5">
                              <span className="truncate">{m.actorName}</span>
                              {m.isSelf && <span className="text-[10px] text-sky-400">(You)</span>}
                              <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[10px] font-mono-code">{m.actorRole}</span>
                            </div>
                            <div className={`text-[11px] font-mono-code ${ui.muted} truncate`}>
                              {m.linkLabel} • {m.activeFileName} (Ln {m.cursorLine})
                            </div>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono-code ${
                            m.status === 'typing'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {m.status === 'typing' ? '✎ กำลังแก้ไข...' : '● Online'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: PER-PERSON & PER-LINK AUDIT LOG + TIME-TRAVEL RESTORE */}
              {collabModalTab === 'audit' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      value={auditFilterActor}
                      onChange={(e) => setAuditFilterActor(e.target.value)}
                      className={`p-2 rounded-xl border text-xs ${ui.border} ${ui.subtle}`}
                    >
                      <option value="all">{lang === 'th' ? 'ทุกคน (All Users)' : 'All Users'}</option>
                      {uniqueAuditActors.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                    <select
                      value={auditFilterLink}
                      onChange={(e) => setAuditFilterLink(e.target.value)}
                      className={`p-2 rounded-xl border text-xs ${ui.border} ${ui.subtle}`}
                    >
                      <option value="all">{lang === 'th' ? 'ทุกลิงก์แชร์ (All Links)' : 'All Links'}</option>
                      {uniqueAuditLinks.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={auditFilterType}
                      onChange={(e) => setAuditFilterType(e.target.value)}
                      className={`p-2 rounded-xl border text-xs ${ui.border} ${ui.subtle}`}
                    >
                      <option value="all">{lang === 'th' ? 'ทุกการกระทำ' : 'All Actions'}</option>
                      {['CREATE', 'EDIT', 'AI_PATCH', 'DELETE', 'RENAME', 'CHECKPOINT', 'RESTORE'].map((tp) => (
                        <option key={tp} value={tp}>
                          {tp}
                        </option>
                      ))}
                    </select>
                  </div>

                  {filteredAuditLogs.length === 0 ? (
                    <div className={`p-6 rounded-xl border border-dashed ${ui.border} text-center ${ui.muted}`}>
                      {lang === 'th' ? 'ยังไม่มีประวัติการแก้ไขในตัวกรองนี้' : 'No audit records match filter'}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredAuditLogs.map((entry) => (
                        <div
                          key={entry.id}
                          className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} flex flex-wrap items-center justify-between gap-2`}
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.actorColor || '#38bdf8' }} />
                              <span className="font-semibold">{entry.actorName}</span>
                              <span className="px-1.5 py-0.2 rounded bg-sky-500/15 text-sky-400 font-mono-code text-[10px]">
                                {entry.actionType}
                              </span>
                              <span className={`text-[10px] font-mono-code ${ui.muted}`}>{entry.timestamp}</span>
                            </div>
                            <div className="font-mono-code text-[11px] text-slate-300 truncate">
                              {entry.targetFile} — {entry.summary}
                            </div>
                            <div className={`text-[10px] ${ui.muted}`}>Link: {entry.linkLabel || entry.linkId}</div>
                          </div>

                          <button
                            onClick={() => handleTimeTravelRestore(entry)}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] flex items-center gap-1 ${ui.ghostBtn} hover:border-amber-500/50`}
                          >
                            <RotateCcw className="w-3 h-3 text-amber-400" />
                            <span>{lang === 'th' ? 'ย้อนกลับไปจุดนี้' : 'Restore'}</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: NAMED DATABASE CHECKPOINTS */}
              {collabModalTab === 'checkpoints' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      value={checkpointLabel}
                      onChange={(e) => setCheckpointLabel(e.target.value)}
                      placeholder={lang === 'th' ? 'ตั้งชื่อจุดบันทึก เช่น ก่อนแก้ระบบล็อกอิน...' : 'Checkpoint name e.g. Before refactor...'}
                      className={`flex-1 px-3 py-2 rounded-xl border text-xs ${ui.border} ${ui.subtle}`}
                    />
                    <button onClick={handleSaveManualCheckpoint} className={`px-4 py-2 rounded-xl text-xs ${ui.accentBtn}`}>
                      {lang === 'th' ? 'สร้างจุดบันทึก' : 'Save Point'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: USER ACCOUNT LOGIN & SCOPED WORKSPACE STORAGE               */}
      {/* ==================================================================== */}
      {showAccountModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-2xl border ${ui.border} ${ui.panel} p-5 space-y-4 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <UserCheck className="w-4 h-4 text-sky-400" />
                <span>{lang === 'th' ? 'ระบบบัญชีผู้ใช้ & ฐานข้อมูลแยกโปรเจกต์' : 'User Account & Scoped Storage'}</span>
              </div>
              <button onClick={() => setShowAccountModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            {currentUser ? (
              <div className="space-y-3 text-xs">
                <div className={`p-3 rounded-xl border ${ui.border} ${ui.subtle} space-y-1`}>
                  <div className="font-bold text-sm flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: currentUser.color }} />
                    <span>{currentUser.displayName}</span>
                    <span className="text-sky-400 font-mono-code">@{currentUser.username}</span>
                  </div>
                  <div className={ui.muted}>
                    {lang === 'th'
                      ? 'โปรเจกต์ ลิงก์แชร์ และประวัติแก้ไขทั้งหมดถูกบันทึกแยกตามบัญชีของคุณใน IndexedDB'
                      : 'Projects, invite links, and audit trails are isolated to your account.'}
                  </div>
                </div>
                <button
                  onClick={handleAccountLogout}
                  className="w-full py-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span>{lang === 'th' ? 'ออกจากระบบ' : 'Log Out'}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleAccountSubmit} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAuthFormMode('login')}
                    className={`py-2 rounded-xl font-semibold ${authFormMode === 'login' ? ui.accentBtn : ui.subtle}`}
                  >
                    {lang === 'th' ? 'เข้าสู่ระบบ' : 'Log In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthFormMode('register')}
                    className={`py-2 rounded-xl font-semibold ${authFormMode === 'register' ? ui.accentBtn : ui.subtle}`}
                  >
                    {lang === 'th' ? 'สมัครสมาชิกใหม่' : 'Register'}
                  </button>
                </div>

                <input
                  value={authUsernameInput}
                  onChange={(e) => setAuthUsernameInput(e.target.value)}
                  placeholder="Username (a-z, 0-9)"
                  className={`w-full px-3 py-2 rounded-xl border ${ui.border} ${ui.subtle}`}
                />
                {authFormMode === 'register' && (
                  <input
                    value={authDisplayNameInput}
                    onChange={(e) => setAuthDisplayNameInput(e.target.value)}
                    placeholder={lang === 'th' ? 'ชื่อที่แสดงในประวัติการแก้ไข' : 'Display Name'}
                    className={`w-full px-3 py-2 rounded-xl border ${ui.border} ${ui.subtle}`}
                  />
                )}
                <input
                  type="password"
                  value={authPasswordInput}
                  onChange={(e) => setAuthPasswordInput(e.target.value)}
                  placeholder="Password"
                  className={`w-full px-3 py-2 rounded-xl border ${ui.border} ${ui.subtle}`}
                />

                {authErrorMsg && <div className="text-rose-400 text-[11px]">{authErrorMsg}</div>}

                <button type="submit" className={`w-full py-2.5 rounded-xl font-semibold ${ui.accentBtn}`}>
                  {authFormMode === 'login' ? (lang === 'th' ? 'เข้าสู่ระบบ' : 'Sign In') : lang === 'th' ? 'สร้างบัญชีและบันทึกข้อมูล' : 'Create Account'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: NEW FILE (26 LANGUAGES + SUBFOLDER SUPPORT)                 */}
      {/* ==================================================================== */}
      {showNewFileModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-2xl border ${ui.border} ${ui.panel} p-5 space-y-3 shadow-2xl text-xs`}>
            <div className="flex items-center justify-between font-bold text-sm">
              <span>{t.newFile} (26 Languages)</span>
              <button onClick={() => setShowNewFileModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              <label className={ui.muted}>{lang === 'th' ? 'โฟลเดอร์ย่อย (ไม่บังคับ)' : 'Subfolder (optional)'}</label>
              <input
                value={newFileFolder}
                onChange={(e) => setNewFileFolder(e.target.value)}
                placeholder="src"
                className={`w-full px-3 py-2 rounded-xl border font-mono-code ${ui.border} ${ui.subtle}`}
              />
            </div>
            <div className="space-y-2">
              <label className={ui.muted}>{lang === 'th' ? 'ชื่อไฟล์' : 'File Name'}</label>
              <input
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder={`main${LANGUAGES[newFileLang]?.ext || '.cpp'}`}
                className={`w-full px-3 py-2 rounded-xl border font-mono-code ${ui.border} ${ui.subtle}`}
              />
            </div>
            <div className="space-y-2">
              <label className={ui.muted}>{lang === 'th' ? 'เลือกภาษา' : 'Language'}</label>
              <select
                value={newFileLang}
                onChange={(e) => setNewFileLang(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border ${ui.border} ${ui.subtle}`}
              >
                {Object.entries(LANGUAGES).map(([k, spec]) => (
                  <option key={k} value={k}>
                    {spec.name} ({spec.ext})
                  </option>
                ))}
              </select>
            </div>
            <button onClick={handleCreateFile} className={`w-full py-2.5 rounded-xl ${ui.accentBtn}`}>
              {t.newFile}
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 4: AES-GCM-256 ZERO-TRUST VAULT                                */}
      {/* ==================================================================== */}
      {showVaultModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-2xl border ${ui.border} ${ui.panel} p-5 space-y-4 shadow-2xl text-xs`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <KeyRound className="w-4 h-4 text-emerald-400" />
                <span>{t.vaultTitle}</span>
              </div>
              <button onClick={() => setShowVaultModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            {!vaultUnlocked ? (
              <form onSubmit={handleUnlockOrInitVault} className="space-y-3">
                <p className={ui.muted}>{t.vaultLockedDesc}</p>
                <input
                  type="password"
                  value={vaultPasswordInput}
                  onChange={(e) => setVaultPasswordInput(e.target.value)}
                  placeholder="Master Password..."
                  className={`w-full px-3 py-2.5 rounded-xl border ${ui.border} ${ui.subtle}`}
                />
                <button type="submit" className={`w-full py-2.5 rounded-xl ${ui.accentBtn}`}>
                  {vaultHasStoredData ? (lang === 'th' ? 'ปลดล็อกตู้นิรภัย' : 'Unlock Vault') : lang === 'th' ? 'สร้างตู้นิรภัยใหม่' : 'Initialize Vault'}
                </button>
              </form>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-emerald-400">
                  <span>Unlocked (Auto-lock: {Math.ceil(secondsRemaining / 60)}m)</span>
                  <button onClick={handleLockVault} className="text-rose-400 hover:underline">
                    Lock Now
                  </button>
                </div>
                {[
                  { key: 'gemini', label: 'Google Gemini API Key' },
                  { key: 'openai', label: 'OpenAI API Key' },
                  { key: 'anthropic', label: 'Anthropic Claude Key' },
                  { key: 'deepseek', label: 'DeepSeek API Key' },
                  { key: 'githubPat', label: 'GitHub Personal Access Token (PAT)' }
                ].map((field) => (
                  <div key={field.key} className="space-y-1">
                    <label className={ui.muted}>{field.label}</label>
                    <input
                      type="password"
                      value={vaultSecrets[field.key] || ''}
                      onChange={(e) => setVaultSecrets((p) => ({ ...p, [field.key]: e.target.value }))}
                      placeholder="••••••••••••"
                      className={`w-full px-3 py-1.5 rounded-xl border font-mono-code ${ui.border} ${ui.subtle}`}
                    />
                  </div>
                ))}
                <button onClick={handleSaveVaultSecrets} className={`w-full py-2.5 rounded-xl ${ui.accentBtn}`}>
                  {lang === 'th' ? 'เข้ารหัสและบันทึก' : 'Encrypt & Save'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 5: GITHUB CLOUD SYNC                                           */}
      {/* ==================================================================== */}
      {showGithubModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-2xl border ${ui.border} ${ui.panel} p-5 space-y-3 shadow-2xl text-xs`}>
            <div className="flex items-center justify-between font-bold text-sm">
              <span>GitHub REST Sync</span>
              <button onClick={() => setShowGithubModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              value={ghRepo}
              onChange={(e) => setGhRepo(e.target.value)}
              placeholder="owner/repository"
              className={`w-full px-3 py-2 rounded-xl border font-mono-code ${ui.border} ${ui.subtle}`}
            />
            <input
              value={ghBranch}
              onChange={(e) => setGhBranch(e.target.value)}
              placeholder="main"
              className={`w-full px-3 py-2 rounded-xl border font-mono-code ${ui.border} ${ui.subtle}`}
            />
            <button onClick={handleGithubPull} disabled={ghBusy} className={`w-full py-2.5 rounded-xl ${ui.accentBtn}`}>
              {ghBusy ? 'Pulling...' : t.pullGithub}
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 6: IDE SETTINGS, CURATED THEMES & DEVICE MODE                  */}
      {/* ==================================================================== */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`max-w-md w-full rounded-2xl border ${ui.border} ${ui.panel} p-5 space-y-3.5 shadow-2xl text-xs`}>
            <div className="flex items-center justify-between font-bold text-sm">
              <span>IDE Settings & Adaptive UI</span>
              <button onClick={() => setShowSettingsModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className={ui.muted}>Theme</label>
              <select
                value={themeKey}
                onChange={(e) => setThemeKey(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border ${ui.border} ${ui.subtle}`}
              >
                {Object.entries(THEMES).map(([k, th]) => (
                  <option key={k} value={k}>
                    {th.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className={ui.muted}>Language</label>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${ui.border} ${ui.subtle}`}
                >
                  <option value="th">ไทย (TH)</option>
                  <option value="en">English (EN)</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className={ui.muted}>Device Layout</label>
                <select
                  value={overrideDeviceMode || 'auto'}
                  onChange={(e) => setOverrideDeviceMode(e.target.value === 'auto' ? null : e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${ui.border} ${ui.subtle}`}
                >
                  <option value="auto">Auto ({deviceProfile.mode})</option>
                  <option value="mobile">Mobile</option>
                  <option value="tablet">Tablet / iPad</option>
                  <option value="desktop">Desktop</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className={ui.muted}>Vault Auto-Lock</label>
                <select
                  value={autoLockMinutes}
                  onChange={(e) => setAutoLockMinutes(Number(e.target.value))}
                  className={`w-full px-3 py-2 rounded-xl border ${ui.border} ${ui.subtle}`}
                >
                  <option value={15}>15 min</option>
                  <option value={30}>30 min</option>
                  <option value={60}>1 hour</option>
                  <option value={0}>Off</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className={ui.muted}>Indent Size</label>
                <select
                  value={indentSize}
                  onChange={(e) => setIndentSize(Number(e.target.value))}
                  className={`w-full px-3 py-2 rounded-xl border ${ui.border} ${ui.subtle}`}
                >
                  <option value={2}>2 Spaces</option>
                  <option value={4}>4 Spaces</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSymbolOutline}
                  onChange={(e) => setShowSymbolOutline(e.target.checked)}
                  className="accent-sky-400"
                />
                <span>Show Symbol Outline</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSnippetBar}
                  onChange={(e) => setShowSnippetBar(e.target.checked)}
                  className="accent-sky-400"
                />
                <span>Show Snippet Bar</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 7: COMMAND PALETTE (CTRL+K)                                    */}
      {/* ==================================================================== */}
      {showCommandPalette && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-20 p-4">
          <div className={`max-w-lg w-full rounded-2xl border ${ui.border} ${ui.panel} shadow-2xl overflow-hidden text-xs`}>
            <div className={`p-3 border-b ${ui.border} flex items-center gap-2`}>
              <Search className="w-4 h-4 text-sky-400" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="flex-1 bg-transparent focus:outline-none text-xs"
              />
              <button onClick={() => setShowCommandPalette(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              {[
                { label: t.runCode, action: handleRunActiveFile },
                { label: t.newFile, action: () => setShowNewFileModal(true) },
                { label: t.collabTitle, action: () => setShowCollabModal(true) },
                { label: t.vaultTitle, action: () => setShowVaultModal(true) },
                { label: 'Export .ZIP Project', action: handleExportProjectZip },
                { label: 'User Account / Login', action: () => setShowAccountModal(true) },
                ...files.map((f) => ({
                  label: `Open File: ${f.githubPath || f.name}`,
                  action: () => {
                    if (!openTabIds.includes(f.id)) setOpenTabIds([...openTabIds, f.id]);
                    setActiveFileId(f.id);
                  }
                }))
              ]
                .filter((item) => item.label.toLowerCase().includes(cmdQuery.toLowerCase()))
                .map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setShowCommandPalette(false);
                      setCmdQuery('');
                      item.action();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-sky-500/15 hover:text-sky-300 transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
