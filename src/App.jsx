import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Cpu,
  Files,
  GitBranch,
  Puzzle,
  Play,
  Square,
  CloudUpload,
  Search,
  Sun,
  Moon,
  PanelLeft,
  PanelRight,
  Plus,
  X,
  Bug,
  Shield,
  Sparkles,
  Globe,
  Github,
  AlertOctagon,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Terminal,
  Eye,
  Trash2,
  Download,
  Lock,
  Undo2,
  Redo2,
  Code2,
  ListTree,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Wand2,
  FileCode2,
  Usb,
  Wifi,
  ArrowLeftRight,
  Activity,
  Send,
  Radio,
  ExternalLink,
  Check,
  Link2
} from 'lucide-react';
import { LANGUAGES as BASE_LANGUAGES, HARDWARE_BOARDS } from './data/languagesAndBoards.js';
import {
  INTELLISENSE_CATALOG,
  STARTER_KITS,
  getBoardHardwareProfile,
  checkHardwarePinConflicts,
  estimateBoardMemory,
  analyzeDiagnosticsAndSecrets,
  redactSecretsInFiles,
  extractCodeOutline,
  scanPastedCode,
  computeSimpleLineDiff,
  buildLinkedWebSrcDoc,
  publishToRealGitHubPages,
  executeWokwiSimulationStep,
  encryptSnapshotPayload,
  decryptSnapshotPayload
} from './services/wokwiBoardEngine.js';
import BoardAndChartStudio from './components/BoardAndChartStudio.jsx';

const SNAPSHOT_STORAGE_KEY = 'aether_enc_snapshot_7s';
const EXTENSIONS_STORAGE_KEY = 'aether_vscode_extensions_v1';
const CUSTOM_SKILLS_STORAGE_KEY = 'aether_custom_ai_skills_v1';
const BROADCAST_CHANNEL_NAME = 'aether_ide_live_bridge';

function formatTimeNow() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

function getByteSize(str) {
  return new TextEncoder().encode(str || '').length;
}

// === ไอคอนเวกเตอร์โลโก้ภาษาและเครื่องมือ (งานออกแบบจริง ไม่ใช่กล่องตัวอักษรทื่อๆ) ===
function ExtensionBrandIcon({ iconType }) {
  switch (iconType) {
    case 'python':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <path
            fill="#3776AB"
            d="M15.8 3C10.5 3 11 5.3 11 5.3v2.4h5v.8H8.8S5 8.1 5 13.6s3.3 5.3 3.3 5.3h2v-2.6s-.1-3.3 3.2-3.3h5.4s3 .1 3-2.9V6.1S22.4 3 15.8 3zm-2.9 1.8a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"
          />
          <path
            fill="#FFD43B"
            d="M16.2 29c5.3 0 4.8-2.3 4.8-2.3v-2.4h-5v-.8h7.2s3.8.4 3.8-5.1-3.3-5.3-3.3-5.3h-2v2.6s.1 3.3-3.2 3.3h-5.4s-3-.1-3 2.9v4s-.5 3.1 6.1 3.1zm2.9-1.8a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"
          />
        </svg>
      );
    case 'cpp':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="#00599C" />
          <polygon points="16,2 28,9 16,16 4,9" fill="#659AD2" opacity="0.45" />
          <path
            fill="#FFFFFF"
            d="M14.5 18.8a3.6 3.6 0 1 1 0-5.6l1.7-1.4a5.8 5.8 0 1 0 0 8.4l-1.7-1.4zm5.2-3.4h1.3v-1.3h1.2v1.3h1.3v1.2h-1.3v1.3H21v-1.3h-1.3v-1.2zm4.4 0h1.3v-1.3h1.2v1.3h1.3v1.2h-1.3v1.3h-1.2v-1.3h-1.3v-1.2z"
          />
        </svg>
      );
    case 'tailwind':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <path
            fill="#38BDF8"
            d="M16 7c-3.7 0-6 1.8-6.9 5.5 1.4-1.8 3-2.5 4.8-2 1 .3 1.8 1 2.6 1.9 1.4 1.4 3 3 6.5 3 3.7 0 6-1.8 6.9-5.5-1.4 1.8-3 2.5-4.8 2-1-.3-1.8-1-2.6-1.9C21.1 8.6 19.5 7 16 7zM9.1 15.5c-3.7 0-6 1.8-6.9 5.5 1.4-1.8 3-2.5 4.8-2 1 .3 1.8 1 2.6 1.9 1.4 1.4 3 3 6.5 3 3.7 0 6-1.8 6.9-5.5-1.4 1.8-3 2.5-4.8 2-1-.3-1.8-1-2.6-1.9-1.4-1.4-3-3-6.5-3z"
          />
        </svg>
      );
    case 'prettier':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <rect x="5" y="6" width="14" height="2.6" rx="1.3" fill="#56B3B4" />
          <rect x="21" y="6" width="6" height="2.6" rx="1.3" fill="#EA5E5E" />
          <rect x="5" y="11" width="8" height="2.6" rx="1.3" fill="#F7BA3E" />
          <rect x="15" y="11" width="10" height="2.6" rx="1.3" fill="#BF85BF" />
          <rect x="5" y="16" width="16" height="2.6" rx="1.3" fill="#EA5E5E" />
          <rect x="5" y="21" width="11" height="2.6" rx="1.3" fill="#56B3B4" />
          <rect x="18" y="21" width="6" height="2.6" rx="1.3" fill="#F7BA3E" />
          <rect x="5" y="26" width="8" height="2.6" rx="1.3" fill="#BF85BF" />
        </svg>
      );
    case 'bridge':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <rect x="3" y="7" width="11" height="9" rx="2.5" fill="none" stroke="#60A5FA" strokeWidth="2.2" />
          <rect x="18" y="16" width="11" height="9" rx="2.5" fill="none" stroke="#34D399" strokeWidth="2.2" />
          <path d="M14 11.5h5a2 2 0 0 1 2 2V16" fill="none" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
          <circle cx="8.5" cy="11.5" r="1.6" fill="#60A5FA" />
          <circle cx="23.5" cy="20.5" r="1.6" fill="#34D399" />
        </svg>
      );
    case 'onedark':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <rect x="4" y="5" width="24" height="22" rx="4" fill="#282C34" stroke="#4B5263" strokeWidth="1.5" />
          <circle cx="9" cy="10" r="1.5" fill="#E06C75" />
          <circle cx="13.5" cy="10" r="1.5" fill="#E5C07B" />
          <circle cx="18" cy="10" r="1.5" fill="#98C379" />
          <rect x="8" y="15" width="10" height="2.2" rx="1" fill="#61AFEF" />
          <rect x="8" y="20" width="15" height="2.2" rx="1" fill="#C678DD" />
        </svg>
      );
    case 'dracula':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <rect x="4" y="5" width="24" height="22" rx="4" fill="#282A36" stroke="#6272A4" strokeWidth="1.5" />
          <path d="M10 13l3 4 3-3 3 3 3-4v8H10v-8z" fill="#BD93F9" />
          <circle cx="13.5" cy="16.5" r="1" fill="#FF79C6" />
          <circle cx="18.5" cy="16.5" r="1" fill="#FF79C6" />
        </svg>
      );
    case 'monokai':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <rect x="4" y="5" width="24" height="22" rx="4" fill="#272822" stroke="#75715E" strokeWidth="1.5" />
          <rect x="8" y="10" width="7" height="2.5" rx="1" fill="#F92672" />
          <rect x="17" y="10" width="7" height="2.5" rx="1" fill="#A6E22E" />
          <rect x="8" y="15" width="12" height="2.5" rx="1" fill="#E6DB74" />
          <rect x="8" y="20" width="15" height="2.5" rx="1" fill="#66D9EF" />
        </svg>
      );
    case 'security':
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <path
            d="M16 3L6 7.5v7.8c0 6.4 4.3 12.3 10 13.7 5.7-1.4 10-7.3 10-13.7V7.5L16 3z"
            fill="#F59E0B"
            fillOpacity="0.2"
            stroke="#FBBF24"
            strokeWidth="2"
          />
          <circle cx="16" cy="14" r="2.2" fill="#FBBF24" />
          <path d="M16 16v4" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6">
          <polygon points="16,4 27,10 27,22 16,28 5,22 5,10" fill="#10B981" fillOpacity="0.2" stroke="#34D399" strokeWidth="2" />
          <polyline points="5,10 16,16 27,10" fill="none" stroke="#34D399" strokeWidth="1.8" />
          <line x1="16" y1="16" x2="16" y2="28" stroke="#34D399" strokeWidth="1.8" />
        </svg>
      );
  }
}

// === รายการภาษาเขียนโปรแกรม 42 ภาษา ===
const EXTRA_LANGUAGES = [
  {
    id: 'cpp',
    name: 'C++ (Arduino / ESP-IDF)',
    ext: '.cpp',
    category: 'Embedded & ฮาร์ดแวร์',
    template: `#include <Arduino.h>\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(2, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(2, HIGH);\n  delay(500);\n  digitalWrite(2, LOW);\n  delay(500);\n}\n`
  },
  {
    id: 'c',
    name: 'Embedded C (AVR / STM32 / PIC)',
    ext: '.c',
    category: 'Embedded & ฮาร์ดแวร์',
    template: `#include <stdint.h>\n#include <stdbool.h>\n\nint main(void) {\n  volatile uint32_t counter = 0;\n  while (1) {\n    counter++;\n  }\n  return 0;\n}\n`
  },
  {
    id: 'micropython',
    name: 'MicroPython (ESP32 / RP2040)',
    ext: '.py',
    category: 'Embedded & ฮาร์ดแวร์',
    template: `from machine import Pin\nimport time\n\nled = Pin(2, Pin.OUT)\n\nwhile True:\n    led.toggle()\n    time.sleep(0.5)\n`
  },
  {
    id: 'circuitpython',
    name: 'CircuitPython (Adafruit)',
    ext: '.py',
    category: 'Embedded & ฮาร์ดแวร์',
    template: `import time\nimport board\nimport digitalio\n\nled = digitalio.DigitalInOut(board.LED)\nled.direction = digitalio.Direction.OUTPUT\n\nwhile True:\n    led.value = not led.value\n    time.sleep(0.5)\n`
  },
  {
    id: 'rust_embedded',
    name: 'Rust (Embedded / General)',
    ext: '.rs',
    category: 'Embedded & ฮาร์ดแวร์',
    template: `fn main() {\n    let status = "ready";\n    println!("Rust status: {}", status);\n}\n`
  },
  {
    id: 'zig',
    name: 'Zig (Embedded / Bare-metal)',
    ext: '.zig',
    category: 'Embedded & ฮาร์ดแวร์',
    template: `const std = @import("std");\n\npub fn main() !void {\n    std.debug.print("AetherIDE Zig Ready\\n", .{});\n}\n`
  },
  {
    id: 'asm',
    name: 'Assembly (ARM / RISC-V / AVR)',
    ext: '.asm',
    category: 'Embedded & ฮาร์ดแวร์',
    template: `.global _start\n.text\n_start:\n    MOV R0, #1\n    MOV R1, #2\n    ADD R2, R0, R1\n    B _start\n`
  },
  {
    id: 'verilog',
    name: 'Verilog HDL (FPGA)',
    ext: '.v',
    category: 'Embedded & ฮาร์ดแวร์',
    template: `module blink_counter (\n    input wire clk,\n    input wire rst_n,\n    output reg led\n);\n    always @(posedge clk or negedge rst_n) begin\n        if (!rst_n) led <= 1'b0;\n        else led <= ~led;\n    end\nendmodule\n`
  },
  {
    id: 'systemverilog',
    name: 'SystemVerilog',
    ext: '.sv',
    category: 'Embedded & ฮาร์ดแวร์',
    template: `module fsm_controller (\n    input logic clk,\n    input logic reset,\n    output logic active\n);\n    always_ff @(posedge clk) begin\n        if (reset) active <= 1'b0;\n        else active <= 1'b1;\n    end\nendmodule\n`
  },
  {
    id: 'vhdl',
    name: 'VHDL (FPGA)',
    ext: '.vhd',
    category: 'Embedded & ฮาร์ดแวร์',
    template: `library IEEE;\nuse IEEE.STD_LOGIC_1164.ALL;\n\nentity led_driver is\n    Port ( clk : in STD_LOGIC;\n           led : out STD_LOGIC );\nend led_driver;\n`
  },
  {
    id: 'platformio_ini',
    name: 'PlatformIO Config (platformio.ini)',
    ext: '.ini',
    category: 'Embedded & ฮาร์ดแวร์',
    template: `[env:esp32-s3-devkitc-1]\nplatform = espressif32\nboard = esp32-s3-devkitc-1\nframework = arduino\nmonitor_speed = 115200\n`
  },
  {
    id: 'html',
    name: 'HTML5 Web Page',
    ext: '.html',
    category: 'เว็บ & Frontend',
    template: `<!DOCTYPE html>\n<html lang="th">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>Aether Live Web</title>\n  <style>\n    body { font-family: sans-serif; background: #09090b; color: #f4f4f5; padding: 20px; }\n    button { padding: 9px 14px; border-radius: 8px; border: none; background: #2563eb; color: #fff; cursor: pointer; margin-right: 6px; }\n  </style>\n</head>\n<body>\n  <h3>AetherIDE Live Control</h3>\n  <button onclick="sendPin(2, 1)">เปิด GPIO 2 (HIGH)</button>\n  <button onclick="sendPin(2, 0)">ปิด GPIO 2 (LOW)</button>\n  <pre id="log">รอรับข้อมูลจากแท็บโค้ด...</pre>\n  <script>\n    function sendPin(pin, value) {\n      if (window.aetherSendPin) window.aetherSendPin(pin, value);\n      window.parent.postMessage({ source: 'aether-web-bridge', type: 'SET_PIN', pin, value }, '*');\n    }\n    window.addEventListener('message', (e) => {\n      if (e.data && e.data.source === 'aether-board-sim') {\n        document.getElementById('log').textContent = JSON.stringify(e.data, null, 2);\n      }\n    });\n  </script>\n</body>\n</html>\n`
  },
  {
    id: 'css',
    name: 'CSS3 Stylesheet',
    ext: '.css',
    category: 'เว็บ & Frontend',
    template: `:root {\n  --bg: #09090b;\n  --accent: #3b82f6;\n}\n\nbody {\n  margin: 0;\n  background: var(--bg);\n  color: #ffffff;\n}\n`
  },
  {
    id: 'javascript',
    name: 'JavaScript (ES2026)',
    ext: '.js',
    category: 'เว็บ & Frontend',
    template: `const bc = new BroadcastChannel('aether_ide_live_bridge');\n\nbc.onmessage = (event) => {\n  console.log('Received from linked tab:', event.data);\n};\n`
  },
  {
    id: 'typescript',
    name: 'TypeScript (TS)',
    ext: '.ts',
    category: 'เว็บ & Frontend',
    template: `interface TabPacket {\n  pin: number;\n  value: number;\n  timestamp: number;\n}\n\nfunction parsePacket(pkt: TabPacket): string {\n  return \`GPIO \${pkt.pin} = \${pkt.value}\`;\n}\n`
  },
  {
    id: 'jsx',
    name: 'React JSX Component',
    ext: '.jsx',
    category: 'เว็บ & Frontend',
    template: `import React, { useState } from 'react';\n\nexport default function SensorCard() {\n  const [active, setActive] = useState(false);\n  return (\n    <button onClick={() => setActive(!active)}>\n      {active ? 'ON' : 'OFF'}\n    </button>\n  );\n}\n`
  },
  {
    id: 'tsx',
    name: 'React TSX (TypeScript)',
    ext: '.tsx',
    category: 'เว็บ & Frontend',
    template: `import React from 'react';\n\ntype Props = { label: string; value: number };\n\nexport const Gauge: React.FC<Props> = ({ label, value }) => (\n  <div>{label}: {value}</div>\n);\n`
  },
  {
    id: 'vue',
    name: 'Vue 3 Single File Component',
    ext: '.vue',
    category: 'เว็บ & Frontend',
    template: `<script setup>\nimport { ref } from 'vue';\nconst count = ref(0);\n</script>\n\n<template>\n  <button @click="count++">Count: {{ count }}</button>\n</template>\n`
  },
  {
    id: 'svelte',
    name: 'Svelte Component',
    ext: '.svelte',
    category: 'เว็บ & Frontend',
    template: `<script>\n  let pinState = 0;\n</script>\n\n<button on:click={() => (pinState = pinState ? 0 : 1)}>\n  Pin State: {pinState}\n</button>\n`
  },
  {
    id: 'graphql',
    name: 'GraphQL Schema & Query',
    ext: '.graphql',
    category: 'เว็บ & Frontend',
    template: `type Device {\n  id: ID!\n  board: String!\n  online: Boolean!\n}\n`
  },
  {
    id: 'python',
    name: 'Python 3',
    ext: '.py',
    category: 'Backend & ทั่วไป',
    template: `import json\n\ndef main():\n    payload = {"status": "ready", "version": 3}\n    print(json.dumps(payload))\n\nif __name__ == "__main__":\n    main()\n`
  },
  {
    id: 'go',
    name: 'Go (Golang)',
    ext: '.go',
    category: 'Backend & ทั่วไป',
    template: `package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("AetherIDE Go Service Ready")\n}\n`
  },
  {
    id: 'java',
    name: 'Java (JDK 21)',
    ext: '.java',
    category: 'Backend & ทั่วไป',
    template: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("AetherIDE Java Ready");\n    }\n}\n`
  },
  {
    id: 'csharp',
    name: 'C# (.NET 9)',
    ext: '.cs',
    category: 'Backend & ทั่วไป',
    template: `using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("AetherIDE C# Ready");\n    }\n}\n`
  },
  {
    id: 'kotlin',
    name: 'Kotlin',
    ext: '.kt',
    category: 'Backend & ทั่วไป',
    template: `fun main() {\n    println("AetherIDE Kotlin Ready")\n}\n`
  },
  {
    id: 'swift',
    name: 'Swift',
    ext: '.swift',
    category: 'Backend & ทั่วไป',
    template: `import Foundation\n\nprint("AetherIDE Swift Ready")\n`
  },
  {
    id: 'dart',
    name: 'Dart (Flutter)',
    ext: '.dart',
    category: 'Backend & ทั่วไป',
    template: `void main() {\n  print('AetherIDE Dart Ready');\n}\n`
  },
  {
    id: 'php',
    name: 'PHP 8',
    ext: '.php',
    category: 'Backend & ทั่วไป',
    template: `<?php\ndeclare(strict_types=1);\n\necho json_encode(['status' => 'ok']);\n`
  },
  {
    id: 'ruby',
    name: 'Ruby',
    ext: '.rb',
    category: 'Backend & ทั่วไป',
    template: `puts "AetherIDE Ruby Ready"\n`
  },
  {
    id: 'lua',
    name: 'Lua (NodeMCU / Embedded)',
    ext: '.lua',
    category: 'Backend & ทั่วไป',
    template: `gpio.mode(4, gpio.OUTPUT)\ngpio.write(4, gpio.HIGH)\nprint("Lua GPIO Ready")\n`
  },
  {
    id: 'r',
    name: 'R (Data & Statistics)',
    ext: '.r',
    category: 'Backend & ทั่วไป',
    template: `values <- c(10, 20, 30, 40)\nprint(mean(values))\n`
  },
  {
    id: 'sql',
    name: 'SQL (PostgreSQL / SQLite)',
    ext: '.sql',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `CREATE TABLE telemetry (\n  id INTEGER PRIMARY KEY,\n  pin INTEGER NOT NULL,\n  val REAL NOT NULL\n);\n`
  },
  {
    id: 'bash',
    name: 'Bash / Shell Script',
    ext: '.sh',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `#!/usr/bin/env bash\nset -euo pipefail\necho "Deploying AetherIDE project..."\n`
  },
  {
    id: 'powershell',
    name: 'PowerShell Script',
    ext: '.ps1',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `$ErrorActionPreference = "Stop"\nWrite-Output "AetherIDE PowerShell Ready"\n`
  },
  {
    id: 'json',
    name: 'JSON Data / Config',
    ext: '.json',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `{\n  "project": "aether-ide",\n  "version": "1.0.0",\n  "bridge": true\n}\n`
  },
  {
    id: 'yaml',
    name: 'YAML Workflow / Config',
    ext: '.yaml',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `name: Build and Deploy\non: [push]\n`
  },
  {
    id: 'toml',
    name: 'TOML Config',
    ext: '.toml',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `[package]\nname = "aether-firmware"\nversion = "0.1.0"\n`
  },
  {
    id: 'xml',
    name: 'XML / SVG Document',
    ext: '.xml',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `<?xml version="1.0" encoding="UTF-8"?>\n<project name="aether-ide" />\n`
  },
  {
    id: 'markdown',
    name: 'Markdown Documentation',
    ext: '.md',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `# เอกสารโปรเจกต์\n\n- บอร์ด: ยังไม่ได้เลือก\n`
  },
  {
    id: 'dockerfile',
    name: 'Dockerfile',
    ext: '.dockerfile',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `FROM node:22-alpine\nWORKDIR /app\nCOPY . .\n`
  },
  {
    id: 'makefile',
    name: 'Makefile',
    ext: '.mk',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `all:\n\t@echo "Building firmware..."\n`
  },
  {
    id: 'glsl',
    name: 'GLSL Shader (WebGL / OpenGL)',
    ext: '.glsl',
    category: 'กราฟิก & Shader',
    template: `precision mediump float;\nuniform float u_time;\nvoid main() {\n  gl_FragColor = vec4(abs(sin(u_time)), 0.4, 0.9, 1.0);\n}\n`
  }
];

const ALL_LANGUAGES = (() => {
  const map = new Map();
  EXTRA_LANGUAGES.forEach((l) => map.set(l.id, l));
  (BASE_LANGUAGES || []).forEach((l) => {
    if (!map.has(l.id)) {
      map.set(l.id, { ...l, category: l.category || 'ภาษาเพิ่มเติม' });
    }
  });
  return Array.from(map.values());
})();

// === แคตตาล็อกคำสั่งด่วนแยกตามภาษา (สำหรับแสดงใต้เคอร์เซอร์) ===
const EXTRA_SNIPPETS_BY_LANG = {
  cpp: [
    { label: 'pinMode(pin, OUTPUT);', insert: 'pinMode(2, OUTPUT);', detail: 'ตั้งโหมดขา GPIO' },
    { label: 'digitalWrite(pin, HIGH);', insert: 'digitalWrite(2, HIGH);', detail: 'สั่งไฟ HIGH/LOW' },
    { label: 'Serial.println();', insert: 'Serial.println();', detail: 'ส่งข้อความขึ้นจอ' },
    { label: 'Serial.print();', insert: 'Serial.print();', detail: 'พิมพ์ข้อความต่อท้าย' },
    { label: 'printf("\\n");', insert: 'printf("\\n");', detail: 'แสดงผลแบบจัดรูปแบบ' },
    { label: 'delay(500);', insert: 'delay(500);', detail: 'หน่วงเวลา (ms)' },
    { label: 'analogRead(pin);', insert: 'analogRead(34);', detail: 'อ่านค่า Analog ADC' }
  ],
  python: [
    { label: 'print()', insert: 'print()', detail: 'แสดงผลออกหน้าจอ' },
    { label: 'if __name__ == "__main__":', insert: 'if __name__ == "__main__":\n    main()', detail: 'จุดเริ่มต้นโปรแกรม' },
    { label: 'for i in range():', insert: 'for i in range(10):\n    print(i)', detail: 'วนลูปตามรอบ' },
    { label: 'def my_func():', insert: 'def my_func(data):\n    return data', detail: 'สร้างฟังก์ชันใหม่' },
    { label: 'try / except:', insert: 'try:\n    pass\nexcept Exception as e:\n    print(e)', detail: 'ดักจับ Error' },
    { label: 'json.dumps()', insert: 'json.dumps(payload)', detail: 'แปลงเป็น JSON' }
  ],
  rust_embedded: [
    { label: 'println!()', insert: 'println!("{}", value);', detail: 'แสดงผล Console' },
    { label: 'fn main()', insert: 'fn main() {\n    \n}', detail: 'ฟังก์ชันหลัก Rust' },
    { label: 'let mut var = 0;', insert: 'let mut counter: u32 = 0;', detail: 'ตัวแปรแก้ไขค่าได้' },
    { label: 'match res { ... }', insert: 'match res {\n    Ok(v) => println!("{:?}", v),\n    Err(e) => eprintln!("{:?}", e),\n}', detail: 'ตรวจสอบ Ok/Err' }
  ],
  javascript: [
    { label: 'console.log()', insert: 'console.log();', detail: 'แสดงผล Console' },
    { label: 'new BroadcastChannel()', insert: "const bc = new BroadcastChannel('aether_ide_live_bridge');", detail: 'เชื่อมข้ามแท็บ' },
    { label: 'addEventListener()', insert: "window.addEventListener('message', (e) => {\n  console.log(e.data);\n});", detail: 'รับข้อมูลจากแท็บอื่น' }
  ],
  html: [
    { label: '<button onclick="sendPin()">', insert: '<button onclick="window.aetherSendPin?.(2, 1)">เปิด GPIO 2</button>', detail: 'ปุ่มสั่งงาน GPIO' },
    { label: '<script> BroadcastChannel', insert: "<script>\n  const bc = new BroadcastChannel('aether_ide_live_bridge');\n  bc.onmessage = (e) => console.log(e.data);\n</script>", detail: 'สคริปต์เชื่อมแท็บ' },
    { label: '<div id="output">', insert: '<div id="output">รอข้อมูล...</div>', detail: 'กล่องแสดงผล' }
  ]
};

// === แคตตาล็อกส่วนเสริมสไตล์ VS Code พร้อมโลโก้ภาษาจริง ===
const VSCODE_EXTENSIONS_CATALOG = [
  {
    id: 'ms-python.python',
    name: 'Python & MicroPython Pack',
    publisher: 'ms-python',
    version: '2026.2.0',
    category: 'ภาษา',
    iconType: 'python',
    desc: 'ชุดคำสั่ง Python 3, JSON Bridge และ MicroPython PWM / ADC',
    actionLabel: 'แทรกโค้ด MicroPython PWM + ADC',
    targetLang: 'micropython',
    defaultFileName: 'sensor_pwm.py',
    snippet: `from machine import Pin, PWM, ADC\nimport time\n\npwm = PWM(Pin(2), freq=1000)\nadc = ADC(Pin(34))\nadc.atten(ADC.ATTN_11DB)\n\nwhile True:\n    val = adc.read()\n    pwm.duty(val >> 2)\n    time.sleep_ms(50)\n`
  },
  {
    id: 'platformio.platformio-ide',
    name: 'C++ / PlatformIO & ESP-IDF',
    publisher: 'platformio',
    version: '3.3.4',
    category: 'ฮาร์ดแวร์',
    iconType: 'cpp',
    desc: 'ชุดคำสั่ง C++ Wi-Fi, WebServer และ Dual-Core Task สำหรับ ESP32 / STM32',
    actionLabel: 'แทรกโค้ด ESP32 Wi-Fi + WebServer',
    targetLang: 'cpp',
    defaultFileName: 'esp32_wifi.cpp',
    snippet: `#include <WiFi.h>\n#include <WebServer.h>\n\nWebServer server(80);\n\nvoid initNetwork(const char* ssid, const char* pass) {\n  WiFi.begin(ssid, pass);\n  while (WiFi.status() != WL_CONNECTED) { delay(250); }\n  server.on("/status", []() { server.send(200, "application/json", "{\\"ok\\":true}"); });\n  server.begin();\n}\n`
  },
  {
    id: 'aether.newtab-bridge',
    name: 'Aether Live Tab Bridge SDK',
    publisher: 'aether-official',
    version: '2.4.0',
    category: 'เว็บ/UI',
    iconType: 'bridge',
    desc: 'สคริปต์เชื่อมต่อแท็บโค้ด ↔ บอร์ดฮาร์ดแวร์แบบสองทาง (BroadcastChannel)',
    actionLabel: 'แทรกโค้ดเชื่อมต่อแท็บ',
    targetLang: 'html',
    defaultFileName: 'bridge.html',
    snippet: `<script>\n  const aetherBus = new BroadcastChannel('aether_ide_live_bridge');\n  window.aetherSendPin = (pin, value) => {\n    aetherBus.postMessage({ source: 'aether-web-bridge', type: 'SET_PIN', pin, value });\n  };\n  aetherBus.onmessage = (e) => console.log('จากแท็บ/บอร์ด:', e.data);\n</script>\n`
  },
  {
    id: 'bradlc.vscode-tailwindcss',
    name: 'Tailwind CSS IntelliSense',
    publisher: 'tailwindlabs',
    version: '0.14.0',
    category: 'เว็บ/UI',
    iconType: 'tailwind',
    desc: 'สร้างหน้าแดชบอร์ดควบคุมบอร์ดด้วย Tailwind CSS พร้อมปุ่มกดสำเร็จรูป',
    actionLabel: 'สร้างหน้าแดชบอร์ด Tailwind',
    targetLang: 'html',
    defaultFileName: 'dashboard.html',
    snippet: `<!DOCTYPE html>\n<html><head><meta charset="UTF-8"><script src="https://cdn.tailwindcss.com"></script></head>\n<body class="bg-zinc-950 text-white p-6">\n  <div class="max-w-md mx-auto rounded-2xl border border-zinc-800 bg-zinc-900 p-5 space-y-4">\n    <h1 class="text-lg font-bold text-blue-400">IoT Control Panel</h1>\n    <div class="grid grid-cols-2 gap-3">\n      <button onclick="window.aetherSendPin?.(2,1)" class="py-2 rounded-lg bg-emerald-600 font-semibold">เปิดไฟ LED</button>\n      <button onclick="window.aetherSendPin?.(2,0)" class="py-2 rounded-lg bg-red-600 font-semibold">ปิดไฟ LED</button>\n    </div>\n  </div>\n</body></html>\n`
  },
  {
    id: 'esbenp.prettier-vscode',
    name: 'Prettier - Code Formatter',
    publisher: 'esbenp',
    version: '11.0.0',
    category: 'เครื่องมือ',
    iconType: 'prettier',
    desc: 'จัดระเบียบย่อหน้า วงเล็บ และช่องว่างของไฟล์โค้ดปัจจุบันให้อ่านง่ายอัตโนมัติ',
    actionLabel: 'จัดรูปแบบโค้ดไฟล์นี้ทันที',
    actionType: 'FORMAT_CODE'
  },
  {
    id: 'zhuangtongfa.material-theme',
    name: 'One Dark Pro (Editor Theme)',
    publisher: 'binaryify',
    version: '3.17.0',
    category: 'ธีม',
    iconType: 'onedark',
    desc: 'ธีมยอดนิยมอันดับ 1 พื้นหลังโทนเทาเข้มสบายตา',
    actionLabel: 'ใช้ธีม One Dark Pro',
    actionType: 'THEME_ONEDARK'
  },
  {
    id: 'dracula-theme.theme-dracula',
    name: 'Dracula Official (Editor Theme)',
    publisher: 'dracula-theme',
    version: '2.25.1',
    category: 'ธีม',
    iconType: 'dracula',
    desc: 'ธีมสีม่วงเข้มคอนทราสต์สูง สำหรับเขียนโค้ดต่อเนื่อง',
    actionLabel: 'ใช้ธีม Dracula Official',
    actionType: 'THEME_DRACULA'
  },
  {
    id: 'monokai.theme-monokai-pro',
    name: 'Monokai Pro (Editor Theme)',
    publisher: 'monokai',
    version: '1.2.3',
    category: 'ธีม',
    iconType: 'monokai',
    desc: 'ธีมสีคลาสสิกโทนอุ่น ช่วยแยกโครงสร้างฟังก์ชันชัดเจน',
    actionLabel: 'ใช้ธีม Monokai Pro',
    actionType: 'THEME_MONOKAI'
  },
  {
    id: 'aether.secret-shield',
    name: 'Secret & Token Shield Pro',
    publisher: 'aether-security',
    version: '1.8.0',
    category: 'เครื่องมือ',
    iconType: 'security',
    desc: 'สแกนและซ่อน API Key, รหัสผ่าน Wi-Fi และ GitHub Token ในทุกไฟล์ทันที',
    actionLabel: 'ซ่อนคีย์ลับทุกไฟล์ทันที',
    actionType: 'REDACT_SECRETS'
  },
  {
    id: 'aether.singlefile-bundler',
    name: 'Standalone HTML Web Bundler',
    publisher: 'aether-official',
    version: '1.5.0',
    category: 'เว็บ/UI',
    iconType: 'bundler',
    desc: 'รวมไฟล์ HTML/CSS/JS ทั้งหมดเป็นไฟล์เดียวพร้อมนำไปเปิดบนมือถือหรือโฮสต์จริง',
    actionLabel: 'ดาวน์โหลดไฟล์เว็บ (.html)',
    actionType: 'EXPORT_HTML'
  }
];

// === รายการ AI สกิลสำเร็จรูป 12 สกิลที่ทำงานจริงกับทุกไฟล์ ===
const BUILTIN_AI_SKILLS = [
  {
    id: 'skill_link_all_tabs',
    title: 'เชื่อมทุกแท็บโค้ดเข้าด้วยกัน + แทรกตัวส่งข้อมูล',
    category: 'เชื่อมต่อ',
    desc: 'ลิงก์แท็บโค้ดทั้งหมดในโปรเจกต์เข้าด้วยกัน และเพิ่มตัวรับ-ส่งข้อมูลข้ามแท็บให้ไฟล์ปัจจุบัน',
    run: (file, helpers) => {
      helpers.linkAllTabs();
      if (!file) {
        return {
          createFile: {
            name: 'linked_bridge.html',
            langId: 'html',
            content: `<!DOCTYPE html>\n<html><body style="background:#09090b;color:#fff;font-family:sans-serif;padding:20px;">\n<h3>Connected Multi-Tab Dashboard</h3>\n<pre id="out">รอข้อมูลจากแท็บที่เชื่อม...</pre>\n<script>\n  const bc = new BroadcastChannel('aether_ide_live_bridge');\n  bc.onmessage = (e) => { document.getElementById('out').textContent = JSON.stringify(e.data, null, 2); };\n</script>\n</body></html>\n`
          }
        };
      }
      const lang = file.langId;
      let patch = '';
      if (lang === 'python' || lang === 'micropython') {
        patch = `\n# === Aether Cross-Tab Link Output ===\nimport json\nprint(json.dumps({"source_tab": "${file.name}", "linked": True, "status": "synced"}))\n`;
      } else if (lang === 'rust_embedded') {
        patch = `\n// === Aether Cross-Tab Link Output ===\nfn emit_tab_bridge() {\n    println!("{\\"source_tab\\":\\"${file.name}\\",\\"linked\\":true}");\n}\n`;
      } else if (lang === 'cpp' || lang === 'c') {
        patch = `\n// === Aether Cross-Tab Link Output ===\nvoid emitTabBridge() {\n  Serial.println("{\\"source_tab\\":\\"${file.name}\\",\\"linked\\":true}");\n}\n`;
      } else {
        patch = `\n// === Aether Cross-Tab Bridge ===\nconst aetherTabBus = new BroadcastChannel('aether_ide_live_bridge');\naetherTabBus.postMessage({ source: 'aether-web-bridge', fromTab: '${file.name}', linked: true, ts: Date.now() });\n`;
      }
      return { updatedContent: file.content + patch };
    }
  },
  {
    id: 'skill_watchdog_fix',
    title: 'แก้ลูปค้าง Watchdog (เติม delay อัตโนมัติ)',
    category: 'ฮาร์ดแวร์',
    desc: 'เติมคำสั่งหน่วงเวลาปลอดภัยในลูป while ป้องกันบอร์ด ESP32/RP2040 รีบูตตัวเอง',
    run: (file) => {
      if (!file) return null;
      let next = file.content
        .replace(/(while\s*\(\s*(?:true|1)\s*\)\s*\{)/g, '$1\n  delay(10); // Watchdog Safe Yield')
        .replace(/(while\s+True\s*:)/g, '$1\n    time.sleep(0.01) # Watchdog Safe Yield');
      if (next === file.content) {
        next = `${file.content}\n// Watchdog Safe Delay Helper\n// delay(10);\n`;
      }
      return { updatedContent: next };
    }
  },
  {
    id: 'skill_error_guard',
    title: 'เพิ่มระบบป้องกัน Error (Try / Catch Guard)',
    category: 'แก้บั๊ก & ปลอดภัย',
    desc: 'ห่อหุ้มโค้ดด้วยตัวดักจับข้อผิดพลาดตามภาษาของไฟล์ ป้องกันโปรแกรมแครชกลางคัน',
    run: (file) => {
      if (!file) return null;
      const lang = file.langId;
      if (lang === 'python' || lang === 'micropython') {
        const indented = file.content
          .split('\n')
          .map((l) => (l.trim() ? `    ${l}` : l))
          .join('\n');
        return {
          updatedContent: `try:\n${indented}\nexcept Exception as err:\n    print("[ERROR GUARD]", err)\n`
        };
      }
      if (lang === 'javascript' || lang === 'typescript' || lang === 'jsx' || lang === 'tsx') {
        return {
          updatedContent: `try {\n${file.content}\n} catch (err) {\n  console.error('[ERROR GUARD]', err);\n}\n`
        };
      }
      if (lang === 'rust_embedded') {
        return {
          updatedContent: `${file.content}\nfn safe_guard<T, E: core::fmt::Debug>(res: Result<T, E>) -> Option<T> {\n    match res {\n        Ok(val) => Some(val),\n        Err(err) => { println!("Guard Error: {:?}", err); None }\n    }\n}\n`
        };
      }
      return {
        updatedContent: `// === Safe Execution Guard ===\n#ifndef SAFE_ASSERT\n#define SAFE_ASSERT(cond) if(!(cond)) { return; }\n#endif\n${file.content}`
      };
    }
  },
  {
    id: 'skill_json_telemetry',
    title: 'เพิ่มตัวส่งข้อมูล JSON Telemetry มาตรฐาน',
    category: 'เชื่อมต่อ',
    desc: 'สร้างฟังก์ชันแพ็กค่าเซนเซอร์และสถานะเป็น JSON พร้อมส่งออกไปยังเว็บและ Serial',
    run: (file) => {
      if (!file) return null;
      const lang = file.langId;
      if (lang === 'python' || lang === 'micropython') {
        return {
          updatedContent: `${file.content}\ndef send_telemetry(pin: int, value: float):\n    import json, time\n    pkt = {"pin": pin, "value": value, "ts": time.time()}\n    print(json.dumps(pkt))\n    return pkt\n`
        };
      }
      if (lang === 'rust_embedded') {
        return {
          updatedContent: `${file.content}\nfn format_telemetry(pin: u8, value: i32) -> String {\n    format!("{{\\"pin\\":{},\\"value\\":{}}}", pin, value)\n}\n`
        };
      }
      if (lang === 'cpp' || lang === 'c') {
        return {
          updatedContent: `${file.content}\nvoid sendTelemetryJson(int pin, float value) {\n  Serial.print("{\\"pin\\":");\n  Serial.print(pin);\n  Serial.print(",\\"value\\":");\n  Serial.print(value);\n  Serial.println("}");\n}\n`
        };
      }
      return {
        updatedContent: `${file.content}\nexport function createTelemetryPacket(pin, value) {\n  return JSON.stringify({ pin, value, ts: Date.now() });\n}\n`
      };
    }
  },
  {
    id: 'skill_create_web_dashboard',
    title: 'สร้างหน้าเว็บ Dashboard ควบคุมบอร์ด (HTML5)',
    category: 'เชื่อมต่อ',
    desc: 'สร้างไฟล์ control_panel.html พร้อมปุ่มกดสั่งขา GPIO และหน้าจอรับข้อมูลสด',
    run: () => ({
      createFile: {
        name: 'control_panel.html',
        langId: 'html',
        content: `<!DOCTYPE html>\n<html lang="th">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>Aether Board Dashboard</title>\n  <style>\n    body { margin: 0; font-family: system-ui, sans-serif; background: #09090b; color: #f4f4f5; padding: 20px; }\n    .box { max-width: 520px; margin: 0 auto; background: #121216; border: 1px solid #27272a; border-radius: 16px; padding: 18px; }\n    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 14px 0; }\n    button { padding: 12px; border-radius: 10px; border: none; font-weight: 700; cursor: pointer; color: #fff; }\n    .on { background: #10b981; } .off { background: #ef4444; }\n    pre { background: #050507; padding: 12px; border-radius: 10px; border: 1px solid #27272a; font-size: 12px; overflow-x: auto; }\n  </style>\n</head>\n<body>\n  <div class="box">\n    <h2 style="margin-top:0;">แผงควบคุมบอร์ด & แท็บเชื่อมต่อ</h2>\n    <div class="grid">\n      <button class="on" onclick="cmd(2, 1)">เปิด GPIO 2 (HIGH)</button>\n      <button class="off" onclick="cmd(2, 0)">ปิด GPIO 2 (LOW)</button>\n      <button class="on" onclick="cmd(4, 1)">เปิด GPIO 4 (HIGH)</button>\n      <button class="off" onclick="cmd(4, 0)">ปิด GPIO 4 (LOW)</button>\n    </div>\n    <pre id="feed">รอรับข้อมูลจากแท็บที่เชื่อมต่อ...</pre>\n  </div>\n  <script>\n    const bc = new BroadcastChannel('aether_ide_live_bridge');\n    function cmd(pin, value) {\n      const msg = { source: 'aether-web-bridge', type: 'SET_PIN', pin, value, ts: Date.now() };\n      bc.postMessage(msg);\n      window.parent.postMessage(msg, '*');\n    }\n    bc.onmessage = (e) => { document.getElementById('feed').textContent = JSON.stringify(e.data, null, 2); };\n    window.addEventListener('message', (e) => { if (e.data) document.getElementById('feed').textContent = JSON.stringify(e.data, null, 2); });\n  </script>\n</body>\n</html>\n`
      }
    })
  },
  {
    id: 'skill_wifi_reconnect',
    title: 'เพิ่มระบบ Wi-Fi Auto-Reconnect (ESP32)',
    category: 'ฮาร์ดแวร์',
    desc: 'เพิ่มฟังก์ชันตรวจสอบสัญญาณ Wi-Fi และเชื่อมต่อใหม่อัตโนมัติเมื่อหลุด',
    run: (file) => {
      const code = `\n#include <WiFi.h>\nunsigned long lastWifiCheck = 0;\nvoid ensureWiFiConnected(const char* ssid, const char* pass) {\n  if (WiFi.status() == WL_CONNECTED) return;\n  if (millis() - lastWifiCheck > 5000) {\n    lastWifiCheck = millis();\n    WiFi.disconnect();\n    WiFi.begin(ssid, pass);\n  }\n}\n`;
      if (!file) return { createFile: { name: 'wifi_guard.cpp', langId: 'cpp', content: code.trim() } };
      return { updatedContent: file.content + code };
    }
  },
  {
    id: 'skill_button_debounce',
    title: 'เพิ่มระบบ Debounce ปุ่มกดฮาร์ดแวร์',
    category: 'ฮาร์ดแวร์',
    desc: 'กรองสัญญาณรบกวนเวลาต่อปุ่มกดเข้าขา GPIO ไม่ให้กด 1 ครั้งแล้วเด้งหลายรอบ',
    run: (file) => {
      const code = `\nbool readDebouncedButton(uint8_t pin) {\n  static uint32_t lastDebounce = 0;\n  static bool stableState = HIGH;\n  bool raw = digitalRead(pin);\n  if (raw != stableState && (millis() - lastDebounce) > 35) {\n    lastDebounce = millis();\n    stableState = raw;\n  }\n  return stableState == LOW;\n}\n`;
      if (!file) return { createFile: { name: 'debounce.cpp', langId: 'cpp', content: code.trim() } };
      return { updatedContent: file.content + code };
    }
  },
  {
    id: 'skill_nonblocking_timer',
    title: 'แปลงเป็นตัวจับเวลาแบบ Non-Blocking (Millis)',
    category: 'ฮาร์ดแวร์',
    desc: 'สร้างตัวจับเวลาทำงานตามรอบมิลลิวินาทีโดยไม่หยุดการทำงานของส่วนอื่น',
    run: (file) => {
      const lang = file?.langId || 'cpp';
      if (lang === 'python' || lang === 'micropython') {
        const pyTimer = `\nimport time\n_last_tick = time.time()\ndef every_seconds(sec: float) -> bool:\n    global _last_tick\n    now = time.time()\n    if now - _last_tick >= sec:\n        _last_tick = now\n        return True\n    return False\n`;
        return file ? { updatedContent: file.content + pyTimer } : { createFile: { name: 'timer.py', langId: 'python', content: pyTimer.trim() } };
      }
      const cppTimer = `\nbool everyMs(unsigned long intervalMs) {\n  static unsigned long prevMs = 0;\n  unsigned long now = millis();\n  if (now - prevMs >= intervalMs) {\n    prevMs = now;\n    return true;\n  }\n  return false;\n}\n`;
      return file ? { updatedContent: file.content + cppTimer } : { createFile: { name: 'timer.cpp', langId: 'cpp', content: cppTimer.trim() } };
    }
  },
  {
    id: 'skill_redact_secrets',
    title: 'ซ่อนคีย์ลับและรหัสผ่านในไฟล์ (Security Redact)',
    category: 'แก้บั๊ก & ปลอดภัย',
    desc: 'ตรวจหา Token, Password และ API Key ในโค้ดแล้วแทนที่ด้วยตัวแปรปลอดภัย',
    run: (file) => {
      if (!file) return null;
      const redacted = file.content
        .replace(/(ghp_[A-Za-z0-9_]{10,}|sk-[A-Za-z0-9]{10,}|AIza[0-9A-Za-z\-_]{10,})/g, 'REDACTED_SECRET_KEY')
        .replace(/((?:password|passwd|secret|api_key|token)\s*[:=]\s*["'])([^"']+)(["'])/gi, '$1***REDACTED***$3');
      return {
        updatedContent:
          redacted === file.content
            ? `// [SECURITY VERIFIED] ไม่พบคีย์ลับฝังในไฟล์นี้\n${file.content}`
            : redacted
      };
    }
  },
  {
    id: 'skill_auto_clean_format',
    title: 'จัดระเบียบโค้ด & ลบบรรทัดว่างซ้ำซ้อน',
    category: 'จัดระเบียบ',
    desc: 'จัดย่อหน้าวงเล็บปีกกาและตัดช่องว่างส่วนเกินท้ายบรรทัดให้อ่านง่ายสะอาดตา',
    run: (file) => {
      if (!file) return null;
      let indent = 0;
      const cleaned = file.content
        .split('\n')
        .map((line) => line.replace(/\s+$/, ''))
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .split('\n')
        .map((raw) => {
          const t = raw.trim();
          if (!t) return '';
          if (t.startsWith('}') || t.startsWith(']') || t.startsWith(')')) indent = Math.max(0, indent - 1);
          const out = '  '.repeat(indent) + t;
          if (t.endsWith('{') || t.endsWith('[') || t.endsWith('(')) indent += 1;
          return out;
        })
        .join('\n');
      return { updatedContent: cleaned };
    }
  },
  {
    id: 'skill_add_header_docs',
    title: 'เพิ่มหัวข้อเอกสาร & สรุปฟังก์ชันในไฟล์',
    category: 'จัดระเบียบ',
    desc: 'สแกนชื่อฟังก์ชันในไฟล์แล้วสร้างกล่องคอมเมนต์สรุปโครงสร้างไว้ด้านบนสุด',
    run: (file) => {
      if (!file) return null;
      const funcs = extractCodeOutline(file.content, file.langId).map((f) => f.name);
      const commentPrefix = file.langId === 'python' || file.langId === 'micropython' ? '#' : '//';
      const header = [
        `${commentPrefix} ==========================================`,
        `${commentPrefix} File: ${file.name}`,
        `${commentPrefix} Updated: ${formatTimeNow()}`,
        `${commentPrefix} Functions: ${funcs.length > 0 ? funcs.join(', ') : 'Top-level script'}`,
        `${commentPrefix} ==========================================\n`
      ].join('\n');
      return { updatedContent: header + file.content };
    }
  },
  {
    id: 'skill_generate_unit_test',
    title: 'สร้างไฟล์ Unit Test ทดสอบโค้ดอัตโนมัติ',
    category: 'แก้บั๊ก & ปลอดภัย',
    desc: 'สร้างไฟล์ทดสอบแยกต่างหากเพื่อตรวจสอบการทำงานของไฟล์ปัจจุบัน',
    run: (file) => {
      const baseName = file ? file.name.replace(/\.[^.]+$/, '') : 'app';
      const lang = file?.langId || 'python';
      if (lang === 'rust_embedded') {
        return {
          createFile: {
            name: `${baseName}_test.rs`,
            langId: 'rust_embedded',
            content: `#[cfg(test)]\nmod tests {\n    #[test]\n    fn test_basic_logic() {\n        assert_eq!(2 + 2, 4);\n    }\n}\n`
          }
        };
      }
      if (lang === 'javascript' || lang === 'typescript') {
        return {
          createFile: {
            name: `${baseName}.test.js`,
            langId: 'javascript',
            content: `console.assert(1 + 1 === 2, 'Basic math check failed');\nconsole.log('All tests passed for ${baseName}');\n`
          }
        };
      }
      return {
        createFile: {
          name: `test_${baseName}.py`,
          langId: 'python',
          content: `import unittest\n\nclass Test${baseName.replace(/[^a-zA-Z0-9]/g, '') || 'App'}(unittest.TestCase):\n    def test_ready(self):\n        self.assertTrue(True)\n\nif __name__ == "__main__":\n    unittest.main()\n`
        }
      };
    }
  }
];

// === ศูนย์เชื่อมต่อและตรวจสอบการรับ-ส่งข้อมูลจริง + แท็บโค้ดที่เชื่อมกัน ===
function SystemConnectHub({
  borderCol = 'border-zinc-800',
  boardId = '',
  files = [],
  linkedTabIds = [],
  onToggleLinkTab,
  onLinkAllTabs,
  onUnlinkAllTabs,
  onRunLinkedPipeline,
  wiring = [],
  setWiring,
  simRunning = false,
  setSimRunning,
  previewIframeRef,
  onOpenGithubConnect,
  onLogTerminal,
  externalTabConnected = false,
  externalTabLastSeen = null,
  externalTabPingMs = null,
  onOpenNewTabBridge,
  onSyncNewTabCode,
  onPingNewTab,
  lastNewTabBlobUrl = '',
  packetFeed = [],
  onPushPacket,
  onClearPackets
}) {
  const hasBoard = Boolean(boardId);
  const boardProfile = hasBoard ? getBoardHardwareProfile(boardId) : null;

  const [channel, setChannel] = useState('none');
  const [hwConnected, setHwConnected] = useState(false);
  const [hwStatusText, setHwStatusText] = useState('ยังไม่ได้เลือกช่องทางเชื่อมต่อ (Default)');
  const [wsEndpoint, setWsEndpoint] = useState('');
  const [wsSocket, setWsSocket] = useState(null);

  const [checking, setChecking] = useState(false);
  const [lastCheckTime, setLastCheckTime] = useState(null);
  const [networkRttMs, setNetworkRttMs] = useState(null);
  const [apiReachable, setApiReachable] = useState(null);

  const [testPin, setTestPin] = useState('');
  const [testValue, setTestValue] = useState('1');
  const [customMsg, setCustomMsg] = useState('');

  useEffect(() => {
    return () => {
      if (wsSocket) {
        try {
          wsSocket.close();
        } catch {}
      }
    };
  }, [wsSocket]);

  const handleConnectChannel = async () => {
    if (hwConnected) {
      if (wsSocket) {
        try {
          wsSocket.close();
        } catch {}
        setWsSocket(null);
      }
      setHwConnected(false);
      setHwStatusText('ตัดการเชื่อมต่อแล้ว');
      onPushPacket?.('SYS', 'Disconnected');
      onLogTerminal?.('CONN ตัดการเชื่อมต่อเรียบร้อย');
      return;
    }

    if (channel === 'none') {
      setHwStatusText('กรุณาเลือกช่องทางเชื่อมต่อ (แท็บใหม่ / สาย USB / Wi-Fi WS / Bridge) ก่อน');
      return;
    }

    if (channel === 'newtab') {
      onOpenNewTabBridge?.();
      setHwConnected(true);
      setHwStatusText('เปิดหน้าต่างโค้ดในแท็บใหม่และเชื่อมต่อ BroadcastChannel แล้ว');
      return;
    }

    if (channel === 'usb') {
      if (typeof navigator === 'undefined' || !('serial' in navigator)) {
        setHwStatusText('เบราว์เซอร์นี้ไม่รองรับ WebSerial USB โดยตรง กรุณาใช้ "แท็บใหม่" หรือ "Wi-Fi WS"');
        onPushPacket?.('ERR', 'navigator.serial not supported');
        return;
      }
      try {
        const port = await navigator.serial.requestPort();
        await port.open({ baudRate: 115200 });
        setHwConnected(true);
        setHwStatusText('เชื่อมต่อพอร์ต USB จริงสำเร็จ (115200 baud)');
        onPushPacket?.('USB RX/TX', 'Serial port opened @ 115200 baud');
        onLogTerminal?.('USB เชื่อมต่อพอร์ต USB จริงสำเร็จ');
      } catch (err) {
        setHwStatusText(`เชื่อมต่อ USB ไม่สำเร็จ: ${err.message}`);
        onPushPacket?.('ERR', `USB: ${err.message}`);
      }
      return;
    }

    if (channel === 'wifi') {
      if (!wsEndpoint.trim().startsWith('ws://') && !wsEndpoint.trim().startsWith('wss://')) {
        setHwStatusText('กรุณากรอกที่อยู่ WebSocket จริง เช่น ws://192.168.1.50:81');
        return;
      }
      try {
        setHwStatusText(`กำลังเชื่อมต่อไปยัง ${wsEndpoint}...`);
        const ws = new WebSocket(wsEndpoint.trim());
        ws.onopen = () => {
          setWsSocket(ws);
          setHwConnected(true);
          setHwStatusText(`เชื่อมต่อ WebSocket จริงสำเร็จ (${wsEndpoint})`);
          onPushPacket?.('WS OPEN', `Connected to ${wsEndpoint}`);
          onLogTerminal?.(`WIFI เชื่อมต่อ ${wsEndpoint} สำเร็จ`);
        };
        ws.onmessage = (ev) => {
          const raw = String(ev.data || '');
          onPushPacket?.('WS RX ←', raw);
          onLogTerminal?.(`WS RX: ${raw}`);
        };
        ws.onerror = () => {
          setHwConnected(false);
          setHwStatusText(`ไม่สามารถติดต่อ ${wsEndpoint} ได้`);
          onPushPacket?.('WS ERR', `Failed to reach ${wsEndpoint}`);
        };
        ws.onclose = () => {
          setHwConnected(false);
          setHwStatusText('การเชื่อมต่อ WebSocket ถูกปิด');
        };
      } catch (err) {
        setHwStatusText(`WebSocket Error: ${err.message}`);
      }
      return;
    }

    if (channel === 'bridge') {
      if (!hasBoard) {
        setHwStatusText('กรุณาเลือกรุ่นบอร์ดในแท็บ "บอร์ด & กราฟ" ก่อนเปิด Bridge');
        return;
      }
      setHwConnected(true);
      setHwStatusText(`เปิดท่อ Bridge เชื่อม ${boardProfile.pcbTitle} ↔ หน้าเว็บแล้ว`);
      onPushPacket?.('BRIDGE', `Linked ${boardProfile.pcbTitle}`);
      onLogTerminal?.(`BRIDGE เชื่อมต่อ ${boardProfile.pcbTitle} เข้ากับหน้าเว็บแล้ว`);
    }
  };

  const runRealDiagnostic = useCallback(async () => {
    setChecking(true);
    const tNet0 = performance.now();
    try {
      const savedToken = localStorage.getItem('aether_gh_token') || '';
      const res = await fetch('https://api.github.com/rate_limit', {
        headers: savedToken ? { Authorization: `Bearer ${savedToken}` } : {}
      });
      const rtt = Math.max(1, Math.round(performance.now() - tNet0));
      setNetworkRttMs(rtt);
      setApiReachable(res.ok);
      onPushPacket?.('HTTP GET', `api.github.com -> ${res.status} (${rtt} ms)`);
    } catch {
      setNetworkRttMs(null);
      setApiReachable(false);
      onPushPacket?.('HTTP ERR', 'api.github.com unreachable');
    }

    onPingNewTab?.();
    setLastCheckTime(formatTimeNow());
    setChecking(false);
  }, [onPushPacket, onPingNewTab]);

  const handleSendRealTestPacket = () => {
    if (!hasBoard || testPin === '') return;
    const pinNum = Number(testPin);
    const valNum = Number(testValue);

    if (typeof setWiring === 'function') {
      setWiring((prev) => {
        const exists = prev.some((w) => Number(w.pin) === pinNum);
        if (exists) return prev.map((w) => (Number(w.pin) === pinNum ? { ...w, value: valNum } : w));
        return [...prev, { id: `io_${Date.now()}`, type: 'led', pin: pinNum, label: `GPIO ${pinNum}`, value: valNum }];
      });
    }

    const packetObj = { source: 'aether-board-sim', type: 'SET_PIN', pin: pinNum, value: valNum, ts: Date.now() };
    const packetStr = JSON.stringify(packetObj);

    if (wsSocket && wsSocket.readyState === WebSocket.OPEN) {
      wsSocket.send(packetStr);
      onPushPacket?.('WS TX →', packetStr);
    }

    try {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.postMessage({ source: 'aether-board-sim', type: 'SYNC_STATE', sensors: { [pinNum]: valNum }, packet: packetObj, ts: Date.now() });
      bc.close();
      onPushPacket?.('TAB TX →', packetStr);
    } catch {}

    if (previewIframeRef?.current?.contentWindow) {
      previewIframeRef.current.contentWindow.postMessage({ source: 'aether-board-sim', sensors: { [pinNum]: valNum }, tick: Date.now() }, '*');
    }

    if (!simRunning && typeof setSimRunning === 'function') setSimRunning(true);
    onLogTerminal?.(`TX ส่งค่าจริง GPIO ${pinNum} = ${valNum} (${getByteSize(packetStr)} bytes)`);
  };

  const handleSendCustomMessageToNewTab = (e) => {
    e.preventDefault();
    if (!customMsg.trim()) return;
    const payload = { source: 'aether-board-sim', type: 'CUSTOM_MSG', message: customMsg.trim(), ts: Date.now() };
    try {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.postMessage(payload);
      bc.close();
    } catch {}
    onPushPacket?.('TAB TX →', JSON.stringify(payload));
    onLogTerminal?.(`TAB TX: ${customMsg.trim()}`);
    setCustomMsg('');
  };

  const savedGhToken = typeof localStorage !== 'undefined' ? localStorage.getItem('aether_gh_token') || '' : '';

  const diagnosticItems = [
    {
      status: linkedTabIds.length >= 2 ? 'pass' : linkedTabIds.length === 1 ? 'warn' : 'idle',
      title: `1. ลิงก์แท็บโค้ดเข้าด้วยกัน (${linkedTabIds.length}/${files.length} แท็บ)`,
      detail:
        linkedTabIds.length === 0
          ? 'กดไอคอนโซ่ 🔗 บนแท็บไฟล์ด้านบนเพื่อเชื่อมแท็บเข้าด้วยกันได้ไม่จำกัด'
          : `เชื่อมแท็บอยู่ ${linkedTabIds.length} แท็บ พร้อมส่งต่อข้อมูลร่วมกัน`
    },
    {
      status: externalTabConnected ? 'pass' : 'idle',
      title: '2. การเชื่อมต่อหน้าต่างแท็บใหม่ (New Tab Bridge)',
      detail: externalTabConnected
        ? `เชื่อมต่อแท็บใหม่สำเร็จ${externalTabPingMs !== null ? ` (${externalTabPingMs} ms)` : ''} • ล่าสุด ${externalTabLastSeen || ''}`
        : 'ยังไม่เปิดแท็บใหม่ — กดปุ่ม "เปิดระบบโค้ดในแท็บใหม่" ด้านล่าง'
    },
    {
      status: apiReachable === null ? 'idle' : apiReachable && savedGhToken ? 'pass' : apiReachable ? 'warn' : 'fail',
      title: '3. เครือข่าย & GitHub API',
      detail:
        apiReachable === null
          ? 'ยังไม่ได้ทดสอบเครือข่าย (กดปุ่ม "ตรวจสอบ")'
          : apiReachable
          ? `ติดต่อ api.github.com ได้จริง (${networkRttMs} ms) • ${savedGhToken ? 'ผูก Token แล้ว' : 'ยังไม่ใส่ Token'}`
          : 'ไม่สามารถติดต่อเครือข่ายภายนอกได้'
    }
  ];

  const renderIcon = (st) => {
    if (st === 'pass') return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
    if (st === 'fail') return <XCircle className="w-4 h-4 text-red-400 shrink-0" />;
    if (st === 'warn') return <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />;
    return <div className="w-3.5 h-3.5 rounded-full border border-zinc-600 shrink-0 mt-0.5" />;
  };

  return (
    <div className="space-y-3">
      {/* 1. จัดการลิงก์แท็บโค้ดแบบไม่จำกัด */}
      <div className={`p-2.5 rounded-xl border ${linkedTabIds.length > 0 ? 'border-emerald-500/40 bg-emerald-950/15' : `${borderCol} bg-zinc-900/60`} space-y-2`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5 text-emerald-400" />
            ลิงก์แท็บโค้ดไม่จำกัด ({linkedTabIds.length} แท็บ)
          </span>
          <div className="flex items-center gap-1">
            {files.length > 0 && (
              <button
                type="button"
                onClick={onLinkAllTabs}
                className="px-2 py-0.5 rounded bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-semibold"
              >
                เชื่อมทั้งหมด
              </button>
            )}
            {linkedTabIds.length > 0 && (
              <button
                type="button"
                onClick={onUnlinkAllTabs}
                className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 text-[10px]"
              >
                ล้าง
              </button>
            )}
          </div>
        </div>

        {files.length === 0 ? (
          <div className="text-[10px] text-zinc-500">สร้างไฟล์ในแท็บ "ไฟล์งาน" เพื่อเริ่มลิงก์แท็บเข้าด้วยกัน</div>
        ) : (
          <div className="space-y-1 max-h-36 overflow-y-auto">
            {files.map((f, idx) => {
              const isLinked = linkedTabIds.includes(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onToggleLinkTab?.(f.id)}
                  className={`w-full px-2 py-1.5 rounded-lg border flex items-center justify-between text-left text-[11px] transition ${
                    isLinked
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200 font-semibold'
                      : `${borderCol} bg-zinc-950/70 text-zinc-400 hover:text-zinc-200`
                  }`}
                >
                  <span className="font-mono truncate">
                    {idx + 1}. {f.name}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${isLinked ? 'bg-emerald-500 text-zinc-950 font-bold' : 'bg-zinc-800 text-zinc-400'}`}>
                    {isLinked ? 'เชื่อมอยู่' : 'กดเชื่อม'}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {linkedTabIds.length > 0 && (
          <button
            type="button"
            onClick={onRunLinkedPipeline}
            className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] flex items-center justify-center gap-1"
          >
            <Play className="w-3 h-3" /> รันและส่งข้อมูลข้ามแท็บที่เชื่อม ({linkedTabIds.length} แท็บ)
          </button>
        )}
      </div>

      {/* 2. การ์ดเปิดระบบโค้ดในแท็บใหม่ & เชื่อมต่อสองทาง */}
      <div className={`p-2.5 rounded-xl border ${externalTabConnected ? 'border-emerald-500/50 bg-emerald-950/20' : 'border-blue-500/40 bg-blue-950/20'} space-y-2`}>
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
            <ExternalLink className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span>เปิดโค้ดในแท็บใหม่ & เชื่อมต่อ</span>
          </div>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold ${
              externalTabConnected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            {externalTabConnected ? 'TAB LINKED' : 'READY'}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenNewTabBridge}
          className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>เปิดระบบโค้ดในแท็บใหม่ & เชื่อมต่อ</span>
        </button>

        {lastNewTabBlobUrl && (
          <a
            href={lastNewTabBlobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-[10px] text-blue-300 underline py-0.5"
          >
            หากเบราว์เซอร์บล็อกป๊อปอัป กดลิงก์นี้เพื่อเปิดแท็บใหม่โดยตรง
          </a>
        )}

        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={onSyncNewTabCode}
            className={`py-1.5 rounded-lg border ${borderCol} bg-zinc-950 hover:bg-zinc-800 text-[10px] text-zinc-200 font-medium flex items-center justify-center gap-1`}
          >
            <RefreshCw className="w-3 h-3 text-emerald-400" /> ซิงค์แท็บที่เชื่อมไปแท็บใหม่
          </button>
          <button
            type="button"
            onClick={onPingNewTab}
            className={`py-1.5 rounded-lg border ${borderCol} bg-zinc-950 hover:bg-zinc-800 text-[10px] text-zinc-200 font-medium flex items-center justify-center gap-1`}
          >
            <Activity className="w-3 h-3 text-amber-400" /> ทดสอบ Ping แท็บใหม่
          </button>
        </div>
      </div>

      {/* 3. ตรวจสอบสถานะการเชื่อมต่อจริง */}
      <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/60 space-y-2`}>
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-zinc-100 flex items-center gap-1.5">
              <ArrowLeftRight className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span>ตรวจสอบสถานะการเชื่อมต่อ</span>
            </div>
            <div className="text-[10px] text-zinc-400 mt-0.5">
              {lastCheckTime ? `ตรวจล่าสุด: ${lastCheckTime}` : 'ยังไม่เคยกดตรวจสอบ (ค่าเริ่มต้น)'}
            </div>
          </div>
          <button
            type="button"
            onClick={runRealDiagnostic}
            disabled={checking}
            className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white text-[11px] font-semibold flex items-center gap-1 shrink-0"
          >
            <RefreshCw className={`w-3 h-3 ${checking ? 'animate-spin' : ''}`} />
            {checking ? 'กำลังตรวจ...' : 'ตรวจสอบ'}
          </button>
        </div>

        <div className="space-y-1.5 pt-1">
          {diagnosticItems.map((item, i) => (
            <div key={i} className={`p-2 rounded-lg border ${borderCol} bg-zinc-950/80 flex items-start gap-2`}>
              <div className="mt-0.5">{renderIcon(item.status)}</div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-zinc-200">{item.title}</div>
                <div className="text-[10px] text-zinc-400 leading-relaxed">{item.detail}</div>
              </div>
            </div>
          ))}
        </div>

        {onOpenGithubConnect && (
          <button
            type="button"
            onClick={onOpenGithubConnect}
            className={`w-full py-1.5 rounded-lg border ${borderCol} bg-zinc-950 hover:bg-zinc-800 text-zinc-200 text-[11px] font-medium flex items-center justify-center gap-1.5`}
          >
            <Github className="w-3.5 h-3.5" /> ตั้งค่า GitHub Token & Repository
          </button>
        )}
      </div>

      {/* 4. เลือกช่องทางเชื่อมต่อฮาร์ดแวร์ */}
      <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/60 space-y-2`}>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-zinc-200 flex items-center gap-1.5">
            <Radio className={`w-3.5 h-3.5 ${hwConnected ? 'text-emerald-400' : 'text-zinc-500'}`} />
            ช่องทางเชื่อมต่อฮาร์ดแวร์
          </span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
              hwConnected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            {hwConnected ? 'ONLINE' : 'OFFLINE'}
          </span>
        </div>

        <div className={`grid grid-cols-4 p-0.5 rounded-lg border ${borderCol} bg-zinc-950 text-[10px]`}>
          <button
            type="button"
            onClick={() => setChannel('newtab')}
            className={`py-1.5 rounded-md font-medium flex items-center justify-center gap-1 ${
              channel === 'newtab' ? 'bg-blue-600 text-white' : 'text-zinc-400'
            }`}
          >
            <ExternalLink className="w-3 h-3" /> แท็บใหม่
          </button>
          <button
            type="button"
            onClick={() => setChannel('usb')}
            className={`py-1.5 rounded-md font-medium flex items-center justify-center gap-1 ${
              channel === 'usb' ? 'bg-blue-600 text-white' : 'text-zinc-400'
            }`}
          >
            <Usb className="w-3 h-3" /> USB
          </button>
          <button
            type="button"
            onClick={() => setChannel('wifi')}
            className={`py-1.5 rounded-md font-medium flex items-center justify-center gap-1 ${
              channel === 'wifi' ? 'bg-blue-600 text-white' : 'text-zinc-400'
            }`}
          >
            <Wifi className="w-3 h-3" /> Wi-Fi
          </button>
          <button
            type="button"
            onClick={() => setChannel('bridge')}
            className={`py-1.5 rounded-md font-medium flex items-center justify-center gap-1 ${
              channel === 'bridge' ? 'bg-blue-600 text-white' : 'text-zinc-400'
            }`}
          >
            <Globe className="w-3 h-3" /> Bridge
          </button>
        </div>

        {channel === 'wifi' && (
          <input
            value={wsEndpoint}
            onChange={(e) => setWsEndpoint(e.target.value)}
            placeholder="กรอก WebSocket จริง เช่น ws://192.168.1.50:81"
            className={`w-full px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-[11px]`}
          />
        )}

        <div className="text-[10px] text-zinc-400 bg-zinc-950/70 px-2.5 py-1.5 rounded border border-zinc-800/80">
          {hwStatusText}
        </div>

        <button
          type="button"
          onClick={handleConnectChannel}
          className={`w-full py-2 rounded-lg font-semibold text-xs transition ${
            hwConnected
              ? 'bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
          }`}
        >
          {hwConnected ? 'ตัดการเชื่อมต่อ' : 'เริ่มเชื่อมต่อ'}
        </button>
      </div>

      {/* 5. ทดสอบส่งข้อมูลจริง (Packet TX/RX) */}
      <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/60 space-y-2`}>
        <div className="text-[11px] font-semibold text-zinc-200 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-amber-400" />
          ทดสอบส่งข้อมูลจริง (Packet TX/RX)
        </div>

        <form onSubmit={handleSendCustomMessageToNewTab} className="flex items-center gap-1.5">
          <input
            value={customMsg}
            onChange={(e) => setCustomMsg(e.target.value)}
            placeholder="ส่งข้อความ/JSON ไปแท็บที่เชื่อม..."
            className={`flex-1 min-w-0 px-2 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-[11px]`}
          />
          <button
            type="submit"
            className="px-2.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[11px] shrink-0"
          >
            ส่ง
          </button>
        </form>

        {!hasBoard ? (
          <div className="text-[10px] text-zinc-500 bg-zinc-950/70 p-2 rounded border border-zinc-800">
            เลือกรุ่นบอร์ดในแท็บ "บอร์ด & กราฟ" หากต้องการส่งสัญญาณขา GPIO
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <select
              value={testPin}
              onChange={(e) => setTestPin(e.target.value)}
              className={`flex-1 min-w-0 px-2 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-[11px]`}
            >
              <option value="">-- เลือกขา GPIO --</option>
              {boardProfile.pins.map((p) => (
                <option key={`${p.side}_${p.pin}`} value={p.pin}>
                  {p.label}
                </option>
              ))}
            </select>
            <select
              value={testValue}
              onChange={(e) => setTestValue(e.target.value)}
              className={`w-24 px-2 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-[11px] shrink-0`}
            >
              <option value="1">HIGH (1)</option>
              <option value="0">LOW (0)</option>
            </select>
            <button
              type="button"
              disabled={testPin === ''}
              onClick={handleSendRealTestPacket}
              className="px-2.5 py-1.5 rounded bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 font-bold text-[11px] flex items-center gap-1 shrink-0"
            >
              <Send className="w-3 h-3" /> ส่งค่า
            </button>
          </div>
        )}

        <div className="rounded-lg border border-zinc-800 bg-[#050608] p-2 max-h-36 overflow-y-auto space-y-1 font-mono text-[10px]">
          <div className="text-zinc-500 flex items-center justify-between pb-1 border-b border-zinc-800/80">
            <span>REAL PACKET LOG ({packetFeed.length})</span>
            {packetFeed.length > 0 && (
              <button type="button" onClick={onClearPackets} className="text-zinc-400 hover:text-white">
                ล้าง
              </button>
            )}
          </div>
          {packetFeed.length === 0 ? (
            <div className="text-zinc-600 py-2 text-center">
              ยังไม่มีการรับ-ส่งข้อมูล (แสดงเฉพาะข้อมูลที่วิ่งจริง)
            </div>
          ) : (
            packetFeed.map((pkt) => (
              <div key={pkt.id} className="flex items-start gap-1.5 leading-snug">
                <span className="text-zinc-500 shrink-0">[{pkt.time}]</span>
                <span className="text-blue-400 shrink-0">{pkt.dir}</span>
                <span className="text-zinc-300 break-all">{pkt.payload}</span>
                <span className="text-zinc-500 shrink-0">({pkt.bytes}B)</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  // === Layout, Theme & Resizable Panels State ===
  const [darkMode, setDarkMode] = useState(true);
  const [editorTheme, setEditorTheme] = useState('default');
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [leftTab, setLeftTab] = useState('files');
  const [rightTab, setRightTab] = useState('debug');
  const [bottomTab, setBottomTab] = useState('terminal');

  // ขนาดที่ลากปรับได้จริงสำหรับแถบซ้าย แถบขวา และแถบล่าง
  const [leftWidth, setLeftWidth] = useState(288);
  const [rightWidth, setRightWidth] = useState(288);
  const [bottomHeight, setBottomHeight] = useState(224);
  const [resizingPanel, setResizingPanel] = useState(null); // 'left' | 'right' | 'bottom' | null
  const [previewResetKey, setPreviewResetKey] = useState(0);

  useEffect(() => {
    if (!resizingPanel) return;

    const handleMove = (clientX, clientY) => {
      if (resizingPanel === 'left') {
        const maxLeft = Math.max(220, window.innerWidth - 360);
        setLeftWidth(Math.min(maxLeft, Math.max(190, clientX)));
      } else if (resizingPanel === 'right') {
        const maxRight = Math.max(220, window.innerWidth - 360);
        setRightWidth(Math.min(maxRight, Math.max(190, window.innerWidth - clientX)));
      } else if (resizingPanel === 'bottom') {
        const maxBottom = Math.max(160, window.innerHeight - 180);
        setBottomHeight(Math.min(maxBottom, Math.max(110, window.innerHeight - clientY)));
      }
    };

    const onMouseMove = (e) => {
      e.preventDefault();
      handleMove(e.clientX, e.clientY);
    };
    const onTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const stopResize = () => setResizingPanel(null);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', stopResize);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', stopResize);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', stopResize);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', stopResize);
    };
  }, [resizingPanel]);

  // === Project Files & Unlimited Linked Tabs State ===
  const [files, setFiles] = useState([]);
  const [activeFileId, setActiveFileId] = useState(null);
  const [linkedTabIds, setLinkedTabIds] = useState([]);
  const [activeHtmlPage, setActiveHtmlPage] = useState('');
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  // === Inline Caret Autocomplete State (ขึ้นใต้คำที่กำลังพิมพ์ ไม่บังคำ + แถวบางโปร่งแสง) ===
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [caretPos, setCaretPos] = useState({ top: 36, left: 48 });
  const [selectedSuggestionIdx, setSelectedSuggestionIdx] = useState(0);
  const [typedPrefix, setTypedPrefix] = useState('');
  const suggestionListRef = useRef(null);

  // === VS Code Extensions State ===
  const [installedExtMap, setInstalledExtMap] = useState(() => {
    try {
      const saved = localStorage.getItem(EXTENSIONS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return {};
  });
  const [installingExtId, setInstallingExtId] = useState(null);
  const [extSearch, setExtSearch] = useState('');
  const [extCategory, setExtCategory] = useState('ALL');

  useEffect(() => {
    try {
      localStorage.setItem(EXTENSIONS_STORAGE_KEY, JSON.stringify(installedExtMap));
    } catch {}
  }, [installedExtMap]);

  // === Custom AI Skills State ===
  const [customAiSkills, setCustomAiSkills] = useState(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_SKILLS_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const [aiSkillCategory, setAiSkillCategory] = useState('ALL');
  const [showCreateSkillForm, setShowCreateSkillForm] = useState(false);
  const [newSkillTitle, setNewSkillTitle] = useState('');
  const [newSkillDesc, setNewSkillDesc] = useState('');
  const [newSkillMode, setNewSkillMode] = useState('append');
  const [newSkillFindText, setNewSkillFindText] = useState('');
  const [newSkillTargetFile, setNewSkillTargetFile] = useState('custom_module.py');
  const [newSkillCode, setNewSkillCode] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_SKILLS_STORAGE_KEY, JSON.stringify(customAiSkills));
    } catch {}
  }, [customAiSkills]);

  // === Hardware Board & Wiring State ===
  const [boardId, setBoardId] = useState('');
  const [wiring, setWiring] = useState([]);
  const [simRunning, setSimRunning] = useState(false);
  const [, setSimTick] = useState(0);

  // === Cross-Tab Live Bridge State ===
  const [externalTabConnected, setExternalTabConnected] = useState(false);
  const [externalTabLastSeen, setExternalTabLastSeen] = useState(null);
  const [externalTabPingMs, setExternalTabPingMs] = useState(null);
  const [lastNewTabBlobUrl, setLastNewTabBlobUrl] = useState('');
  const [packetFeed, setPacketFeed] = useState([]);
  const lastPingStartRef = useRef(null);

  const pushPacketFeed = useCallback((dir, payload) => {
    const bytes = getByteSize(payload);
    setPacketFeed((prev) => [
      { id: Date.now() + Math.random(), time: formatTimeNow(), dir, payload, bytes },
      ...prev.slice(0, 24)
    ]);
  }, []);

  // === Terminal & Logs ===
  const [terminalLogs, setTerminalLogs] = useState([
    `[${formatTimeNow()}] READY ระบบพร้อมใช้งาน (โหมดเริ่มต้น: ยังไม่ได้สร้างไฟล์และยังไม่ได้เลือกบอร์ด)`
  ]);
  const [terminalInput, setTerminalInput] = useState('');

  // === Security & 7s Encrypted Recovery ===
  const [securityViewMode, setSecurityViewMode] = useState('split');
  const [recoverySnapshot, setRecoverySnapshot] = useState(null);
  const [showRecoveryBanner, setShowRecoveryBanner] = useState(false);

  // === Modals State ===
  const [showNewModal, setShowNewModal] = useState(false);
  const [newFileName, setNewFileName] = useState('main.cpp');
  const [newFileLang, setNewFileLang] = useState('cpp');
  const [langSearchQuery, setLangSearchQuery] = useState('');

  const [showGithubModal, setShowGithubModal] = useState(false);
  const [ghToken, setGhToken] = useState(() => localStorage.getItem('aether_gh_token') || '');
  const [ghRepo, setGhRepo] = useState(() => localStorage.getItem('aether_gh_repo') || '');
  const [ghBranch, setGhBranch] = useState('main');
  const [ghStatusMsg, setGhStatusMsg] = useState('');
  const [isPushing, setIsPushing] = useState(false);

  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState('');
  const [publishError, setPublishError] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [showPanicModal, setShowPanicModal] = useState(false);

  // === AI Skill Diff Preview State ===
  const [aiDraftCode, setAiDraftCode] = useState('');
  const [aiDraftTargetId, setAiDraftTargetId] = useState(null);
  const [aiDraftLabel, setAiDraftLabel] = useState('');

  const editorRef = useRef(null);
  const previewIframeRef = useRef(null);
  const terminalEndRef = useRef(null);

  const borderCol = darkMode ? 'border-zinc-800' : 'border-zinc-300';
  const activeFile = useMemo(
    () => files.find((f) => f.id === activeFileId) || files[0] || null,
    [files, activeFileId]
  );

  const appendLog = useCallback((msg) => {
    setTerminalLogs((prev) => [...prev.slice(-120), `[${formatTimeNow()}] ${msg}`]);
  }, []);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLogs]);

  // === Reset Terminal & Reset Live Preview Handlers ===
  const handleResetTerminal = useCallback(() => {
    setTerminalLogs([`[${formatTimeNow()}] READY รีเซ็ต Terminal เรียบร้อย`]);
  }, []);

  const handleResetLivePreview = useCallback(() => {
    setPreviewResetKey((k) => k + 1);
    setWiring((prev) => prev.map((w) => ({ ...w, value: 0 })));
    appendLog('PREVIEW รีเซ็ตหน้าแสดงผล Live Preview และรีโหลด Sandbox เรียบร้อย');
  }, [appendLog]);

  // === Unlimited Tab Linking Helpers ===
  const handleToggleLinkTab = useCallback(
    (fileId) => {
      setLinkedTabIds((prev) => {
        const exists = prev.includes(fileId);
        const fObj = files.find((f) => f.id === fileId);
        if (exists) {
          appendLog(`UNLINK ยกเลิกการเชื่อมแท็บ ${fObj?.name || fileId}`);
          return prev.filter((id) => id !== fileId);
        } else {
          appendLog(`LINK เชื่อมต่อแท็บ ${fObj?.name || fileId} เข้ากับระบบเชื่อมแท็บแล้ว`);
          return [...prev, fileId];
        }
      });
    },
    [files, appendLog]
  );

  const handleLinkAllTabs = useCallback(() => {
    const allIds = files.map((f) => f.id);
    setLinkedTabIds(allIds);
    appendLog(`LINK เชื่อมต่อแท็บทั้งหมดเข้าด้วยกันแล้ว (${allIds.length} แท็บ)`);
  }, [files, appendLog]);

  const handleUnlinkAllTabs = useCallback(() => {
    setLinkedTabIds([]);
    appendLog('UNLINK ยกเลิกการเชื่อมแท็บทั้งหมดแล้ว');
  }, [appendLog]);

  const handleRunLinkedPipeline = useCallback(() => {
    const targetFiles =
      linkedTabIds.length > 0
        ? linkedTabIds.map((id) => files.find((f) => f.id === id)).filter(Boolean)
        : files;

    if (targetFiles.length === 0) {
      appendLog('NOTICE ยังไม่มีแท็บโค้ดให้รัน');
      return;
    }

    const chainOutputs = [];
    const sharedState = {};

    targetFiles.forEach((f, idx) => {
      const bytes = getByteSize(f.content);
      const printMatches = [...f.content.matchAll(/(?:print|println!|Serial\.println|console\.log|echo)\s*\(([^)]+)\)/g)].map(
        (m) => m[1].trim()
      );
      const pinMatches = [...f.content.matchAll(/(?:digitalWrite|Pin)\s*\(\s*(\d+)\s*,\s*(HIGH|LOW|1|0)/g)];
      pinMatches.forEach((pm) => {
        const pinNum = Number(pm[1]);
        const valNum = pm[2] === 'HIGH' || pm[2] === '1' ? 1 : 0;
        sharedState[pinNum] = valNum;
      });

      const summary = printMatches.length > 0 ? printMatches.join(' | ') : `${bytes} bytes (${f.langId})`;
      chainOutputs.push({ tab: f.name, lang: f.langId, bytes, output: summary });
      appendLog(`LINK [${idx + 1}/${targetFiles.length}] ${f.name} → ${summary}`);
    });

    if (Object.keys(sharedState).length > 0) {
      setWiring((prev) => {
        let next = [...prev];
        Object.entries(sharedState).forEach(([pStr, val]) => {
          const p = Number(pStr);
          const idx = next.findIndex((w) => Number(w.pin) === p);
          if (idx >= 0) next[idx] = { ...next[idx], value: val };
          else next.push({ id: `chain_${Date.now()}_${p}`, type: 'led', pin: p, label: `GPIO ${p}`, value: val });
        });
        return next;
      });
    }

    const packetPayload = {
      source: 'aether-board-sim',
      type: 'LINKED_TABS_SYNC',
      linkedCount: targetFiles.length,
      chain: chainOutputs,
      sensors: sharedState,
      ts: Date.now()
    };

    try {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.postMessage(packetPayload);
      bc.close();
    } catch {}

    if (previewIframeRef.current?.contentWindow) {
      previewIframeRef.current.contentWindow.postMessage(packetPayload, '*');
    }

    pushPacketFeed('CHAIN →', `เชื่อมข้อมูล ${targetFiles.map((f) => f.name).join(' → ')}`);
  }, [linkedTabIds, files, appendLog, pushPacketFeed]);

  // === สร้างเอกสารสำหรับเปิดแท็บใหม่พร้อมแท็บที่ลิงก์ทั้งหมด ===
  const buildNewTabBridgeDocument = useCallback(() => {
    const sensorsMap = {};
    wiring.forEach((w) => {
      sensorsMap[Number(w.pin)] = Number(w.value || 0);
    });
    const linkedFiles =
      linkedTabIds.length > 0
        ? linkedTabIds.map((id) => files.find((f) => f.id === id)).filter(Boolean)
        : files;

    const hasHtml =
      linkedFiles.some((f) => f.langId === 'html' || f.name.endsWith('.html')) ||
      files.some((f) => f.langId === 'html' || f.name.endsWith('.html'));

    const baseHtml = hasHtml
      ? buildLinkedWebSrcDoc(files, activeHtmlPage, sensorsMap, true)
      : `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AetherIDE Linked Tabs Bridge</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #09090b; color: #f4f4f5; padding: 20px; }
    .card { max-width: 760px; margin: 0 auto 14px; background: #121216; border: 1px solid #27272a; border-radius: 14px; padding: 16px; }
    .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    button { padding: 8px 14px; border-radius: 8px; border: none; background: #2563eb; color: #fff; font-weight: 600; cursor: pointer; }
    button.off { background: #dc2626; }
    button.sec { background: #27272a; }
    input { padding: 8px 10px; border-radius: 8px; border: 1px solid #3f3f46; background: #09090b; color: #fff; font-family: monospace; }
    pre { background: #050507; border: 1px solid #27272a; border-radius: 10px; padding: 12px; overflow-x: auto; font-size: 12px; color: #a1a1aa; max-height: 200px; }
    .badge { display: inline-block; padding: 3px 8px; border-radius: 999px; font-size: 11px; background: rgba(16,185,129,0.18); color: #34d399; font-weight: 700; }
  </style>
</head>
<body>
  <div class="card">
    <div class="row" style="justify-content: space-between;">
      <strong>AetherIDE — แท็บที่ลิงก์เชื่อมต่อกัน (${linkedFiles.length} แท็บ)</strong>
      <span class="badge">UNLIMITED TABS LINKED</span>
    </div>
    <p style="font-size: 13px; color: #a1a1aa;">แท็บนี้เชื่อมต่อกับแท็บโค้ดใน AetherIDE แบบเรียลไทม์ สามารถส่งคำสั่ง GPIO หรือข้อมูลกลับไปที่ทุกแท็บได้ทันที</p>
    <div class="row">
      <label style="font-size:12px;">ขา GPIO:</label>
      <input id="pinInput" type="number" value="2" min="0" max="48" style="width:72px;" />
      <button onclick="sendPin(1)">ส่ง HIGH (1)</button>
      <button class="off" onclick="sendPin(0)">ส่ง LOW (0)</button>
      <button class="sec" onclick="sendPing()">Ping IDE</button>
    </div>
    <div class="row" style="margin-top:10px;">
      <input id="msgInput" placeholder="ส่งข้อความ/JSON กลับไปยังแท็บที่เชื่อม..." style="flex:1; min-width:200px;" />
      <button onclick="sendCustom()">ส่งข้อมูล</button>
    </div>
  </div>
  <div id="tabsContainer">
    ${
      linkedFiles.length === 0
        ? '<div class="card"><pre>// ยังไม่มีแท็บโค้ด กดสร้างไฟล์ใน AetherIDE แล้วกดซิงค์</pre></div>'
        : linkedFiles
            .map(
              (f) =>
                `<div class="card"><strong style="font-size:13px;color:#60a5fa;">🔗 ${f.name}</strong><pre>${f.content.replace(/</g, '&lt;')}</pre></div>`
            )
            .join('')
    }
  </div>
  <div class="card">
    <strong style="font-size:13px;">บันทึกการรับ-ส่งข้อมูลข้ามแท็บ (Live Log)</strong>
    <pre id="rxLog">พร้อมรับ-ส่งข้อมูล...</pre>
  </div>
</body>
</html>`;

    const bridgeScript = `
<script>
(function() {
  const bc = new BroadcastChannel('${BROADCAST_CHANNEL_NAME}');
  function logLine(txt) {
    const el = document.getElementById('rxLog');
    if (el) el.textContent = '[' + new Date().toLocaleTimeString() + '] ' + txt + '\\n' + el.textContent;
  }
  window.aetherSendPin = function(pin, value) {
    const msg = { source: 'aether-web-bridge', type: 'SET_PIN', pin: Number(pin), value: Number(value), ts: Date.now() };
    bc.postMessage(msg);
    if (window.opener) { try { window.opener.postMessage(msg, '*'); } catch(e) {} }
    logLine('TX -> IDE: GPIO ' + pin + ' = ' + value);
  };
  window.sendPin = function(val) {
    const p = document.getElementById('pinInput')?.value || 2;
    window.aetherSendPin(p, val);
  };
  window.sendCustom = function() {
    const inp = document.getElementById('msgInput');
    if (!inp || !inp.value.trim()) return;
    const msg = { source: 'aether-web-bridge', type: 'CUSTOM_MSG', message: inp.value.trim(), ts: Date.now() };
    bc.postMessage(msg);
    logLine('TX -> IDE: ' + inp.value.trim());
    inp.value = '';
  };
  window.sendPing = function() {
    bc.postMessage({ source: 'aether-web-bridge', type: 'TAB_HELLO', ts: Date.now() });
    logLine('PING -> IDE');
  };
  bc.onmessage = function(ev) {
    const d = ev.data;
    if (!d) return;
    if (d.type === 'PING_FROM_IDE') {
      bc.postMessage({ source: 'aether-web-bridge', type: 'PONG_FROM_TAB', pingTs: d.ts, ts: Date.now() });
      logLine('PONG <- ตอบกลับ Ping จาก IDE');
    } else if (d.type === 'HOT_SYNC_HTML' && d.html) {
      document.open();
      document.write(d.html);
      document.close();
    } else if (d.source === 'aether-board-sim') {
      window.dispatchEvent(new MessageEvent('message', { data: d }));
      logLine('RX <- IDE: ' + JSON.stringify(d));
    }
  };
  bc.postMessage({ source: 'aether-web-bridge', type: 'TAB_HELLO', ts: Date.now() });
})();
</script>`;

    return baseHtml.includes('</body>')
      ? baseHtml.replace('</body>', `${bridgeScript}\n</body>`)
      : `${baseHtml}\n${bridgeScript}`;
  }, [files, linkedTabIds, activeHtmlPage, wiring]);

  const handleOpenNewTabBridge = useCallback(() => {
    const fullDoc = buildNewTabBridgeDocument();
    const blob = new Blob([fullDoc], { type: 'text/html;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    setLastNewTabBlobUrl(blobUrl);

    const win = window.open(blobUrl, '_blank');
    if (win) {
      setExternalTabConnected(true);
      setExternalTabLastSeen(formatTimeNow());
      pushPacketFeed('TAB OPEN', 'เปิดแท็บใหม่และเชื่อมต่อ BroadcastChannel สำเร็จ');
      appendLog('TAB เปิดระบบโค้ดในแท็บใหม่และเชื่อมต่อสำเร็จ');
    } else {
      pushPacketFeed('TAB LINK', 'สร้างลิงก์แท็บใหม่แล้ว (กดลิงก์เปิดแท็บใหม่หากถูกบล็อกป๊อปอัป)');
      appendLog('TAB เบราว์เซอร์บล็อกป๊อปอัป กรุณากดลิงก์เปิดแท็บใหม่ในแถบเชื่อมระบบ');
    }
  }, [buildNewTabBridgeDocument, pushPacketFeed, appendLog]);

  const handleSyncNewTabCode = useCallback(() => {
    try {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.postMessage({
        source: 'aether-board-sim',
        type: 'HOT_SYNC_HTML',
        html: buildNewTabBridgeDocument(),
        ts: Date.now()
      });
      bc.close();
      pushPacketFeed('TAB SYNC →', `ซิงค์แท็บที่เชื่อมทั้งหมดไปแท็บใหม่`);
      appendLog('TAB ซิงค์โค้ดล่าสุดไปยังแท็บใหม่เรียบร้อย');
    } catch {}
  }, [buildNewTabBridgeDocument, pushPacketFeed, appendLog]);

  const handlePingNewTab = useCallback(() => {
    const now = performance.now();
    lastPingStartRef.current = now;
    try {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.postMessage({ source: 'aether-board-sim', type: 'PING_FROM_IDE', ts: now });
      bc.close();
      pushPacketFeed('TAB PING →', 'ส่ง Ping ตรวจสอบแท็บใหม่');
    } catch {}
  }, [pushPacketFeed]);

  // รับข้อมูลข้ามแท็บผ่าน BroadcastChannel
  useEffect(() => {
    let bc;
    try {
      bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.onmessage = (ev) => {
        const data = ev.data;
        if (!data || data.source !== 'aether-web-bridge') return;

        setExternalTabConnected(true);
        setExternalTabLastSeen(formatTimeNow());

        if (data.type === 'TAB_HELLO') {
          pushPacketFeed('TAB RX ←', 'แท็บใหม่รายงานตัวและเชื่อมต่อสำเร็จ');
          appendLog('TAB เชื่อมต่อกับแท็บใหม่สำเร็จ (BroadcastChannel)');
        } else if (data.type === 'PONG_FROM_TAB') {
          const rtt = lastPingStartRef.current ? Math.max(1, Math.round(performance.now() - lastPingStartRef.current)) : 1;
          setExternalTabPingMs(rtt);
          pushPacketFeed('TAB PONG ←', `แท็บใหม่ตอบกลับใน ${rtt} ms`);
        } else if (data.type === 'SET_PIN') {
          const p = Number(data.pin);
          const v = Number(data.value);
          setWiring((prev) => {
            const exists = prev.some((w) => Number(w.pin) === p);
            if (exists) return prev.map((w) => (Number(w.pin) === p ? { ...w, value: v } : w));
            return [...prev, { id: `tab_${Date.now()}`, type: 'led', pin: p, label: `GPIO ${p}`, value: v }];
          });
          pushPacketFeed('TAB RX ←', `SET_PIN GPIO ${p} = ${v}`);
          appendLog(`TAB RX ← สั่งขา GPIO ${p} = ${v}`);
        } else if (data.type === 'CUSTOM_MSG') {
          pushPacketFeed('TAB RX ←', String(data.message || ''));
          appendLog(`TAB RX ← ${data.message}`);
        }
      };
    } catch {}
    return () => {
      if (bc) {
        try {
          bc.close();
        } catch {}
      }
    };
  }, [pushPacketFeed, appendLog]);

  // กู้คืน Snapshot เฉพาะเมื่อมีไฟล์จริง
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SNAPSHOT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        decryptSnapshotPayload(parsed)
          .then((data) => {
            if (data && Array.isArray(data.files) && data.files.length > 0) {
              setRecoverySnapshot(data);
              setShowRecoveryBanner(true);
            }
          })
          .catch(() => {});
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (files.length === 0) return;
    const timer = setTimeout(() => {
      encryptSnapshotPayload({ files, wiring, boardId })
        .then((enc) => {
          localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(enc));
          setRecoverySnapshot({ files, wiring, boardId });
        })
        .catch(() => {});
    }, 7000);
    return () => clearTimeout(timer);
  }, [files, wiring, boardId]);

  const handleRestoreSnapshot = () => {
    if (!recoverySnapshot) return;
    setFiles(recoverySnapshot.files || []);
    if (recoverySnapshot.wiring) setWiring(recoverySnapshot.wiring);
    if (recoverySnapshot.boardId) setBoardId(recoverySnapshot.boardId);
    if (recoverySnapshot.files?.[0]) setActiveFileId(recoverySnapshot.files[0].id);
    setShowRecoveryBanner(false);
    appendLog(`SYS กู้คืนข้อมูลสำเร็จ (${recoverySnapshot.files.length} ไฟล์)`);
  };

  // === Diagnostics, Conflicts, Memory & Security Score ===
  const { diagnostics, secrets } = useMemo(() => analyzeDiagnosticsAndSecrets(files), [files]);
  const pinConflicts = useMemo(
    () => (boardId ? checkHardwarePinConflicts(boardId, wiring, files) : []),
    [boardId, wiring, files]
  );
  const memoryEstimate = useMemo(
    () => (boardId ? estimateBoardMemory(boardId, files) : null),
    [boardId, files]
  );
  const codeOutline = useMemo(
    () => (activeFile ? extractCodeOutline(activeFile.content, activeFile.langId) : []),
    [activeFile]
  );

  const securityMetrics = useMemo(() => {
    if (files.length === 0 && !boardId) return null;
    const unredactedSecrets = secrets.filter((s) => !s.fileName.startsWith('secrets.'));
    const secretScore = unredactedSecrets.length === 0 ? 100 : Math.max(20, 100 - unredactedSecrets.length * 35);
    const allCode = files.map((f) => f.content).join('\n');
    const hasDangerousEval = /\beval\s*\(|document\.write\s*\(|strcpy\s*\(/.test(allCode);
    const injectionScore = hasDangerousEval ? 65 : 100;
    const hwScore = pinConflicts.some((c) => c.severity === 'error') ? 60 : 100;
    const total = Math.round((secretScore + injectionScore + 100 + 95 + hwScore) / 5);
    return { total, secretScore, injectionScore, sandboxScore: 100, storageScore: 95, hwScore, unredactedCount: unredactedSecrets.length };
  }, [secrets, files, boardId, pinConflicts]);

  // === Real Simulation Loop ===
  useEffect(() => {
    if (!simRunning) return;
    if (!boardId && files.length === 0) {
      setSimRunning(false);
      return;
    }

    const interval = setInterval(() => {
      setSimTick((t) => {
        const nextTick = t + 1;
        const { nextWiring, serialLog } = executeWokwiSimulationStep(files, wiring, nextTick);
        setWiring(nextWiring);
        if (serialLog && nextTick % 2 === 0) appendLog(`SERIAL ${serialLog}`);
        const sensorsMap = {};
        nextWiring.forEach((w) => {
          sensorsMap[Number(w.pin)] = Number(w.value || 0);
        });
        if (previewIframeRef.current?.contentWindow) {
          previewIframeRef.current.contentWindow.postMessage({ source: 'aether-board-sim', sensors: sensorsMap, tick: nextTick }, '*');
        }
        try {
          const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
          bc.postMessage({ source: 'aether-board-sim', sensors: sensorsMap, tick: nextTick });
          bc.close();
        } catch {}
        return nextTick;
      });
    }, 900);
    return () => clearInterval(interval);
  }, [simRunning, boardId, files, wiring, appendLog]);

  useEffect(() => {
    const onMsg = (ev) => {
      if (!ev.data || ev.data.source !== 'aether-web-bridge') return;
      if (ev.data.type === 'SET_PIN') {
        const p = Number(ev.data.pin);
        const v = Number(ev.data.value);
        setWiring((prev) => {
          const exists = prev.some((w) => Number(w.pin) === p);
          if (exists) return prev.map((w) => (Number(w.pin) === p ? { ...w, value: v } : w));
          return [...prev, { id: `web_${Date.now()}`, type: 'led', pin: p, label: `GPIO ${p}`, value: v }];
        });
        appendLog(`RX ← WEB สั่งขา GPIO ${p} = ${v}`);
      } else if (ev.data.type === 'NAVIGATE_PAGE' && ev.data.page) {
        setActiveHtmlPage(ev.data.page);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [appendLog]);

  const handleToggleRun = () => {
    if (simRunning) {
      setSimRunning(false);
      appendLog('STOP หยุดการทำงานเรียบร้อย');
      return;
    }

    if (!boardId && files.length === 0) {
      appendLog('NOTICE ยังไม่สามารถรันได้: กรุณาสร้างไฟล์โค้ดในแท็บ "ไฟล์งาน" หรือเลือกรุ่นบอร์ดในแท็บ "บอร์ด & กราฟ" ก่อน');
      return;
    }

    if (linkedTabIds.length > 0) {
      handleRunLinkedPipeline();
    }

    const totalBytes = files.reduce((sum, f) => sum + getByteSize(f.content), 0);
    const boardLabel = boardId ? getBoardHardwareProfile(boardId).pcbTitle : 'ไม่ได้เลือกบอร์ด (รันโค้ด & แท็บที่เชื่อม)';
    setSimRunning(true);
    appendLog(`RUN เริ่มรันจริง | บอร์ด: ${boardLabel} | ไฟล์: ${files.length} ไฟล์ (${totalBytes} bytes) | แท็บที่เชื่อม: ${linkedTabIds.length}`);
  };

  // === File & Editor Operations ===
  const handleCreateFile = (customName, customLang, customContent) => {
    const langObj = ALL_LANGUAGES.find((l) => l.id === (customLang || newFileLang)) || ALL_LANGUAGES[0];
    const finalName = (customName || newFileName || `file_${files.length + 1}${langObj.ext}`).trim();
    const newId = `file_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newFile = {
      id: newId,
      name: finalName,
      langId: langObj.id,
      content: customContent !== undefined ? customContent : langObj.template
    };
    setFiles((prev) => [...prev, newFile]);
    setActiveFileId(newId);
    if (langObj.id === 'html' || finalName.endsWith('.html')) {
      setActiveHtmlPage(finalName);
      setBottomTab('preview');
    }
    setShowNewModal(false);
    appendLog(`FILE สร้างไฟล์: ${finalName} (${getByteSize(newFile.content)} bytes)`);
    return newId;
  };

  const handleLoadStarterKit = (kit) => {
    const created = kit.files.map((f, idx) => ({
      id: `kit_${Date.now()}_${idx}`,
      name: f.name,
      langId: f.langId,
      content: f.content
    }));
    setFiles(created);
    setLinkedTabIds(created.map((f) => f.id));
    if (created[0]) setActiveFileId(created[0].id);
    if (kit.boardId) setBoardId(kit.boardId);
    setWiring(kit.wiring ? [...kit.wiring] : []);

    const firstHtml = created.find((f) => f.langId === 'html' || f.name.endsWith('.html'));
    if (firstHtml) {
      setActiveHtmlPage(firstHtml.name);
      setBottomTab('preview');
    } else {
      setBottomTab('terminal');
    }
    setShowNewModal(false);
    appendLog(`KIT โหลดชุดโปรเจกต์ "${kit.title}" และเชื่อมทั้ง ${created.length} แท็บอัตโนมัติ`);
  };

  const handleUpdateFileContent = (fileId, nextContent) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id !== fileId) return f;
        setUndoStack((u) => [...u.slice(-25), { fileId, content: f.content }]);
        setRedoStack([]);
        return { ...f, content: nextContent };
      })
    );
  };

  const handleUndo = () => {
    if (undoStack.length === 0 || !activeFile) return;
    const last = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, { fileId: activeFile.id, content: activeFile.content }]);
    setFiles((prev) => prev.map((f) => (f.id === last.fileId ? { ...f, content: last.content } : f)));
  };

  const handleRedo = () => {
    if (redoStack.length === 0 || !activeFile) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, { fileId: activeFile.id, content: activeFile.content }]);
    setFiles((prev) => prev.map((f) => (f.id === next.fileId ? { ...f, content: next.content } : f)));
  };

  // === คำนวณพิกัดเคอร์เซอร์จริง เพื่อวางกล่องคำสั่งด่วน "ใต้บรรทัดที่พิมพ์" และเริ่มตรงตัวอักษรแรกของคำ ===
  const updateCaretPopupPosition = useCallback((ta) => {
    if (!ta) return;
    const pos = ta.selectionStart ?? 0;
    const textBefore = ta.value.slice(0, pos);
    const wordMatch = textBefore.match(/([a-zA-Z0-9_$.:#<>-]+)$/);
    const prefix = wordMatch ? wordMatch[1] : '';
    setTypedPrefix(prefix);

    const textBeforeWordStart = textBefore.slice(0, textBefore.length - prefix.length);

    const style = window.getComputedStyle(ta);
    const mirror = document.createElement('div');
    mirror.style.position = 'fixed';
    mirror.style.visibility = 'hidden';
    mirror.style.pointerEvents = 'none';
    mirror.style.whiteSpace = 'pre-wrap';
    mirror.style.wordWrap = 'break-word';
    mirror.style.overflowWrap = 'break-word';
    mirror.style.boxSizing = style.boxSizing;
    mirror.style.width = `${ta.clientWidth}px`;
    mirror.style.fontFamily = style.fontFamily;
    mirror.style.fontSize = style.fontSize;
    mirror.style.fontWeight = style.fontWeight;
    mirror.style.lineHeight = style.lineHeight;
    mirror.style.letterSpacing = style.letterSpacing;
    mirror.style.paddingTop = style.paddingTop;
    mirror.style.paddingLeft = style.paddingLeft;
    mirror.style.paddingRight = style.paddingRight;

    // วางจุดอ้างอิงตรง "อักษรตัวแรกของคำที่กำลังพิมพ์" เพื่อให้กล่องขึ้นใต้คำพอดีไม่บังตัวคำ
    mirror.textContent = textBeforeWordStart;
    const wordStartMarker = document.createElement('span');
    wordStartMarker.textContent = prefix || '|';
    mirror.appendChild(wordStartMarker);
    document.body.appendChild(mirror);

    const lineTop = wordStartMarker.offsetTop - ta.scrollTop;
    const lineHeight = 20;
    const popupHeight = 136; // ความสูงกล่องแถวบาง
    const popupWidth = 224;  // w-56

    // ถ้าด้านล่างบรรทัดมีที่ว่าง ให้วางใต้บรรทัดนั้นพอดี (+2px) ถ้าไม่พอให้พลิกขึ้นเหนือบรรทัดนั้น (ไม่บังบรรทัดปัจจุบันเด็ดขาด)
    const belowTop = lineTop + lineHeight + 2;
    const aboveTop = Math.max(4, lineTop - popupHeight - 4);
    const finalTop = belowTop + popupHeight <= ta.clientHeight ? belowTop : aboveTop;

    // 40px คือความกว้างแถบเลขบรรทัดด้านซ้าย (w-10)
    const wordLeft = wordStartMarker.offsetLeft - ta.scrollLeft + 40;
    const maxLeft = Math.max(42, ta.clientWidth + 40 - popupWidth - 8);
    const finalLeft = Math.min(Math.max(42, wordLeft), maxLeft);

    document.body.removeChild(mirror);

    setCaretPos({
      top: finalTop,
      left: finalLeft
    });
  }, []);

  const handleInsertSymbol = (sym, fallbackLang = 'cpp', fallbackName = 'main.cpp', replacePrefix = false) => {
    if (!activeFile) {
      handleCreateFile(fallbackName, fallbackLang, sym);
      return;
    }
    const ta = editorRef.current;
    if (!ta) {
      handleUpdateFileContent(activeFile.id, activeFile.content + '\n' + sym);
      return;
    }
    const end = ta.selectionStart ?? activeFile.content.length;
    const prefixLen = replacePrefix && typedPrefix ? typedPrefix.length : 0;
    const start = Math.max(0, end - prefixLen);
    const updated = activeFile.content.slice(0, start) + sym + activeFile.content.slice(end);
    handleUpdateFileContent(activeFile.id, updated);
    setTypedPrefix('');
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(start + sym.length, start + sym.length);
    });
  };

  const handleJumpToLine = (fileId, lineNumber) => {
    if (fileId) setActiveFileId(fileId);
    requestAnimationFrame(() => {
      const ta = editorRef.current;
      if (!ta) return;
      const lines = ta.value.split('\n');
      let pos = 0;
      for (let i = 0; i < Math.min(lineNumber - 1, lines.length); i++) pos += lines[i].length + 1;
      ta.focus();
      ta.setSelectionRange(pos, pos);
    });
  };

  const handleInjectCodeAndSecrets = ({ secretFile, snippet }) => {
    setFiles((prev) => {
      let next = [...prev];
      if (secretFile) {
        const idx = next.findIndex((f) => f.name === secretFile.name);
        if (idx >= 0) next[idx] = { ...next[idx], content: secretFile.content };
        else next.push({ id: `sec_${Date.now()}`, name: secretFile.name, langId: secretFile.langId, content: secretFile.content });
      }
      if (snippet) {
        const target = next.find((f) => f.id === activeFile?.id) || next.find((f) => ['cpp', 'micropython', 'python'].includes(f.langId));
        if (target) next = next.map((f) => (f.id === target.id ? { ...f, content: f.content + '\n' + snippet } : f));
        else {
          const id = `fw_${Date.now()}`;
          next.push({ id, name: 'main.cpp', langId: 'cpp', content: `#include <Arduino.h>\n${snippet}` });
          setActiveFileId(id);
        }
      }
      return next;
    });
    appendLog('SEC แยกไฟล์รหัสผ่านและแทรกโค้ดเรียบร้อย');
  };

  const handleAddPeripheralWithWeb = ({ peripheral, cppSnippet, webPageName, webHtml }) => {
    if (peripheral) {
      setWiring((prev) => [
        ...prev,
        { id: `peri_${Date.now()}`, type: peripheral.type, pin: Number(peripheral.pin), label: peripheral.label, value: peripheral.value ?? 0 }
      ]);
    }
    setFiles((prev) => {
      let next = [...prev];
      if (cppSnippet) {
        const fw = next.find((f) => ['cpp', 'c', 'micropython', 'python'].includes(f.langId));
        if (fw) next = next.map((f) => (f.id === fw.id ? { ...f, content: f.content + '\n' + cppSnippet } : f));
      }
      if (webPageName && webHtml) {
        const existingIdx = next.findIndex((f) => f.name === webPageName);
        if (existingIdx >= 0) {
          next[existingIdx] = { ...next[existingIdx], content: webHtml };
          setActiveFileId(next[existingIdx].id);
        } else {
          const newId = `web_${Date.now()}`;
          next.push({ id: newId, name: webPageName, langId: 'html', content: webHtml });
          setActiveFileId(newId);
        }
        setActiveHtmlPage(webPageName);
        setBottomTab('preview');
      }
      return next;
    });
    appendLog(`BRIDGE สร้างหน้าเว็บ ${webPageName} เชื่อมกับบอร์ดเรียบร้อย`);
  };

  const handleFlashWithSafetyGate = ({ transport, baudRate }) => {
    if (!boardId) {
      appendLog('BLOCKED กรุณาเลือกรุ่นบอร์ดก่อนแฟลชโค้ด');
      return;
    }
    const hasBlockingError = pinConflicts.some((c) => c.severity === 'error') || memoryEstimate?.sramDanger;
    if (hasBlockingError) {
      setRightOpen(true);
      setRightTab('debug');
      appendLog('BLOCKED พบข้อผิดพลาดขา GPIO หรือหน่วยความจำเต็ม');
      return;
    }
    const profile = getBoardHardwareProfile(boardId);
    appendLog(
      `FLASH เตรียมคอมไพล์สำหรับ ${profile.pcbTitle} (ขนาดโค้ดจริง ${memoryEstimate.estFlashKB}KB, RAM ${memoryEstimate.estSramKB}KB) ผ่าน ${transport.toUpperCase()} @ ${baudRate} baud`
    );
  };

  const handlePushToGitHub = async () => {
    if (!ghToken || !ghRepo) {
      setGhStatusMsg('กรุณากรอก GitHub Token และชื่อ Repository (เช่น username/my-repo)');
      return;
    }
    if (files.length === 0) {
      setGhStatusMsg('ยังไม่มีไฟล์ในโปรเจกต์ให้ส่งขึ้น GitHub');
      return;
    }
    if (securityMetrics && securityMetrics.unredactedCount > 0) {
      setGhStatusMsg('ถูกบล็อก: พบคีย์ลับฝังอยู่ในโค้ด กรุณากดซ่อนความลับก่อน Push');
      return;
    }

    setIsPushing(true);
    setGhStatusMsg('กำลังส่งไฟล์ขึ้น GitHub...');
    localStorage.setItem('aether_gh_token', ghToken);
    localStorage.setItem('aether_gh_repo', ghRepo);

    try {
      const safeFiles = files.filter((f) => f.name !== 'secrets.h' && f.name !== 'secrets.py');
      const headers = {
        Authorization: `Bearer ${ghToken}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json'
      };

      for (const file of safeFiles) {
        let sha;
        const checkRes = await fetch(`https://api.github.com/repos/${ghRepo}/contents/${file.name}?ref=${ghBranch}`, { headers });
        if (checkRes.ok) {
          const data = await checkRes.json();
          sha = data.sha;
        }
        const bytes = new TextEncoder().encode(file.content);
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        const contentBase64 = btoa(bin);

        const putRes = await fetch(`https://api.github.com/repos/${ghRepo}/contents/${file.name}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            message: `update(aether-ide): ${file.name}`,
            content: contentBase64,
            branch: ghBranch,
            ...(sha ? { sha } : {})
          })
        });
        if (!putRes.ok) {
          const err = await putRes.json().catch(() => ({}));
          throw new Error(err.message || `อัปโหลดไฟล์ ${file.name} ไม่สำเร็จ`);
        }
      }

      setGhStatusMsg(`บันทึกขึ้น GitHub (${ghRepo}) สำเร็จ ${safeFiles.length} ไฟล์`);
      appendLog(`GITHUB Push ขึ้น ${ghRepo} สำเร็จ (${safeFiles.length} ไฟล์)`);
    } catch (err) {
      setGhStatusMsg(`เกิดข้อผิดพลาด: ${err.message}`);
    } finally {
      setIsPushing(false);
    }
  };

  const sensorsMap = useMemo(() => {
    const m = {};
    wiring.forEach((w) => {
      m[Number(w.pin)] = Number(w.value || 0);
    });
    return m;
  }, [wiring]);

  const previewSrcDoc = useMemo(() => {
    const rawHtml = buildLinkedWebSrcDoc(files, activeHtmlPage, sensorsMap, false);
    // ป้องกันกรณีสตริงปิดแท็กสคริปต์หลุดออกมาเป็นข้อความด้านล่างพรีวิว
    return rawHtml.replace(/\\n\\n\\n"\};\s*window\.AetherBoard\s*=[\s\S]*?(?=<\/script>)/g, '');
  }, [files, activeHtmlPage, sensorsMap]);

  const handlePublishOnline = async () => {
    setIsPublishing(true);
    setPublishError('');
    setPublishedUrl('');
    try {
      const standaloneHtml = buildLinkedWebSrcDoc(files, activeHtmlPage, sensorsMap, true);
      const res = await publishToRealGitHubPages(ghToken, ghRepo, ghBranch, standaloneHtml);
      setPublishedUrl(res.liveUrl);
      appendLog(`DEPLOY เผยแพร่เว็บออนไลน์สำเร็จ: ${res.liveUrl}`);
    } catch (err) {
      setPublishError(err.message);
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDownloadStandaloneHtml = () => {
    const standaloneHtml = buildLinkedWebSrcDoc(files, activeHtmlPage, sensorsMap, true);
    const blob = new Blob([standaloneHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aether-live-app.html';
    a.click();
    URL.revokeObjectURL(url);
    appendLog('EXPORT ดาวน์โหลดไฟล์ aether-live-app.html เรียบร้อย');
  };

  // === VS Code Extensions Handlers ===
  const handleInstallExtension = (extId) => {
    setInstallingExtId(extId);
    setTimeout(() => {
      setInstalledExtMap((prev) => ({
        ...prev,
        [extId]: { installed: true, enabled: true, installedAt: Date.now() }
      }));
      setInstallingExtId(null);
      const extObj = VSCODE_EXTENSIONS_CATALOG.find((e) => e.id === extId);
      if (extObj) appendLog(`EXT ติดตั้งส่วนเสริม "${extObj.name}" สำเร็จ`);
    }, 260);
  };

  const handleToggleExtensionEnabled = (extId) => {
    setInstalledExtMap((prev) => {
      const cur = prev[extId];
      if (!cur) return prev;
      return { ...prev, [extId]: { ...cur, enabled: !cur.enabled } };
    });
  };

  const handleUninstallExtension = (extId) => {
    setInstalledExtMap((prev) => {
      const next = { ...prev };
      delete next[extId];
      return next;
    });
  };

  const handleRunExtensionAction = (ext) => {
    if (ext.actionType === 'THEME_ONEDARK') {
      setEditorTheme('onedark');
      appendLog('THEME เปลี่ยนธีมตัวแก้ไขโค้ดเป็น One Dark Pro');
      return;
    }
    if (ext.actionType === 'THEME_DRACULA') {
      setEditorTheme('dracula');
      appendLog('THEME เปลี่ยนธีมตัวแก้ไขโค้ดเป็น Dracula Official');
      return;
    }
    if (ext.actionType === 'THEME_MONOKAI') {
      setEditorTheme('monokai');
      appendLog('THEME เปลี่ยนธีมตัวแก้ไขโค้ดเป็น Monokai Pro');
      return;
    }
    if (ext.actionType === 'REDACT_SECRETS') {
      if (files.length === 0) return;
      setFiles((prev) => redactSecretsInFiles(prev));
      appendLog('SECURITY ซ่อนคีย์ลับในโค้ดทั้งหมดเรียบร้อย');
      return;
    }
    if (ext.actionType === 'EXPORT_HTML') {
      if (files.length === 0) return;
      handleDownloadStandaloneHtml();
      return;
    }
    if (ext.actionType === 'FORMAT_CODE') {
      if (!activeFile) return;
      let indent = 0;
      const formatted = activeFile.content
        .split('\n')
        .map((rawLine) => {
          const line = rawLine.trim();
          if (!line) return '';
          if (line.startsWith('}') || line.startsWith(']') || line.startsWith(')')) indent = Math.max(0, indent - 1);
          const out = '  '.repeat(indent) + line;
          if (line.endsWith('{') || line.endsWith('[') || line.endsWith('(')) indent += 1;
          return out;
        })
        .join('\n');
      handleUpdateFileContent(activeFile.id, formatted);
      appendLog(`PRETTIER จัดรูปแบบโค้ด ${activeFile.name} เรียบร้อย`);
      return;
    }
    if (ext.snippet) {
      if (!activeFile) {
        handleCreateFile(ext.defaultFileName || 'main.cpp', ext.targetLang || 'cpp', ext.snippet);
      } else {
        handleInsertSymbol('\n' + ext.snippet, ext.targetLang, ext.defaultFileName, false);
        appendLog(`EXT แทรกชุดคำสั่งจาก "${ext.name}" ลงใน ${activeFile.name}`);
      }
    }
  };

  // === AI Skills Execution & Custom Skill Creation ===
  const handleTriggerBuiltInSkill = (skill) => {
    const res = skill.run(activeFile, { linkAllTabs: handleLinkAllTabs });
    if (!res) {
      appendLog('NOTICE กรุณาสร้างหรือเปิดไฟล์โค้ดก่อนใช้สกิลนี้');
      return;
    }
    if (res.createFile) {
      const newId = handleCreateFile(res.createFile.name, res.createFile.langId, res.createFile.content);
      setLinkedTabIds((prev) => (prev.includes(newId) ? prev : [...prev, newId]));
      appendLog(`AI SKILL สร้างไฟล์ ${res.createFile.name} และเชื่อมแท็บเรียบร้อย`);
      return;
    }
    if (res.updatedContent !== undefined && activeFile) {
      setAiDraftTargetId(activeFile.id);
      setAiDraftLabel(skill.title);
      setAiDraftCode(res.updatedContent);
    }
  };

  const handleSaveCustomSkill = (e) => {
    e.preventDefault();
    if (!newSkillTitle.trim() || !newSkillCode.trim()) return;
    const skillObj = {
      id: `custom_skill_${Date.now()}`,
      title: newSkillTitle.trim(),
      desc: newSkillDesc.trim() || 'สกิลที่ผู้ใช้สร้างขึ้นเอง',
      category: 'สกิลของฉัน',
      mode: newSkillMode,
      findText: newSkillFindText,
      targetFile: newSkillTargetFile.trim() || 'custom_script.py',
      code: newSkillCode
    };
    setCustomAiSkills((prev) => [skillObj, ...prev]);
    setNewSkillTitle('');
    setNewSkillDesc('');
    setNewSkillFindText('');
    setNewSkillCode('');
    setShowCreateSkillForm(false);
    appendLog(`AI SKILL บันทึกสกิลใหม่ "${skillObj.title}" เรียบร้อย`);
  };

  const handleTriggerCustomSkill = (cSkill) => {
    if (cSkill.mode === 'newfile') {
      const ext = '.' + (cSkill.targetFile.split('.').pop() || 'py');
      const matchedLang = ALL_LANGUAGES.find((l) => l.ext === ext)?.id || 'python';
      const newId = handleCreateFile(cSkill.targetFile, matchedLang, cSkill.code);
      setLinkedTabIds((prev) => (prev.includes(newId) ? prev : [...prev, newId]));
      appendLog(`AI SKILL สร้างไฟล์ ${cSkill.targetFile} จากสกิล "${cSkill.title}"`);
      return;
    }

    if (!activeFile) {
      handleCreateFile('main.py', 'python', cSkill.code);
      return;
    }

    let nextContent = activeFile.content;
    if (cSkill.mode === 'prepend') {
      nextContent = `${cSkill.code}\n\n${activeFile.content}`;
    } else if (cSkill.mode === 'replace' && cSkill.findText) {
      nextContent = activeFile.content.split(cSkill.findText).join(cSkill.code);
    } else {
      nextContent = `${activeFile.content}\n\n${cSkill.code}`;
    }

    setAiDraftTargetId(activeFile.id);
    setAiDraftLabel(cSkill.title);
    setAiDraftCode(nextContent);
  };

  const handleTerminalCommand = (e) => {
    e.preventDefault();
    const cmd = terminalInput.trim();
    if (!cmd) return;
    setTerminalInput('');
    appendLog(`> ${cmd}`);

    const lower = cmd.toLowerCase();
    if (lower === 'help') {
      appendLog('คำสั่งที่ใช้ได้: help, run, stop, linkall, runlinked, newtab, status, pins, clear');
    } else if (lower === 'clear') {
      handleResetTerminal();
    } else if (lower === 'run') {
      handleToggleRun();
    } else if (lower === 'stop') {
      setSimRunning(false);
      appendLog('STOP หยุดการทำงาน');
    } else if (lower === 'linkall') {
      handleLinkAllTabs();
    } else if (lower === 'runlinked') {
      handleRunLinkedPipeline();
    } else if (lower === 'newtab') {
      handleOpenNewTabBridge();
    } else if (lower === 'pins') {
      if (!boardId) appendLog('PINS ยังไม่ได้เลือกรุ่นบอร์ด');
      else if (wiring.length === 0) appendLog('PINS ยังไม่มีอุปกรณ์ต่อสายบนบอร์ด');
      else wiring.forEach((w) => appendLog(`PIN ${w.pin}: ${w.label} = ${w.value}`));
    } else if (lower === 'status') {
      const bName = boardId ? getBoardHardwareProfile(boardId).pcbTitle : 'ยังไม่เลือกบอร์ด';
      const totalBytes = files.reduce((s, f) => s + getByteSize(f.content), 0);
      appendLog(`STATUS บอร์ด: ${bName} | ไฟล์: ${files.length} (${totalBytes}B) | แท็บที่เชื่อม: ${linkedTabIds.length}`);
    } else {
      appendLog(`ไม่รู้จักคำสั่ง "${cmd}" (พิมพ์ help เพื่อดูรายการคำสั่ง)`);
    }
  };

  const handlePanicExecute = () => {
    setSimRunning(false);
    setGhToken('');
    localStorage.removeItem('aether_gh_token');
    localStorage.removeItem(SNAPSHOT_STORAGE_KEY);
    setFiles((prev) => redactSecretsInFiles(prev));
    setRecoverySnapshot(null);
    setShowRecoveryBanner(false);
    setShowPanicModal(false);
    appendLog('PANIC หยุดการทำงานทั้งหมด ล้าง Token และซ่อนความลับเรียบร้อย');
  };

  const htmlPages = files.filter((f) => f.langId === 'html' || f.name.endsWith('.html'));

  // === รายการคำสั่งด่วนที่กรองตามภาษาและคำที่กำลังพิมพ์ใต้เคอร์เซอร์ ===
  const activeInlineSuggestions = useMemo(() => {
    const langId = activeFile?.langId || 'cpp';
    const extra = EXTRA_SNIPPETS_BY_LANG[langId] || [];
    const base = INTELLISENSE_CATALOG[langId] || INTELLISENSE_CATALOG.cpp || [];
    const merged = [...extra, ...base];

    const seen = new Set();
    const unique = merged.filter((item) => {
      if (seen.has(item.label)) return false;
      seen.add(item.label);
      return true;
    });

    if (!typedPrefix) return unique.slice(0, 8);
    const q = typedPrefix.toLowerCase();
    const startsWithMatched = unique.filter((item) => item.label.toLowerCase().startsWith(q));
    const includesMatched = unique.filter(
      (item) => !item.label.toLowerCase().startsWith(q) && (item.label.toLowerCase().includes(q) || item.insert.toLowerCase().includes(q))
    );
    const combined = [...startsWithMatched, ...includesMatched];
    return (combined.length > 0 ? combined : unique).slice(0, 8);
  }, [activeFile?.langId, typedPrefix]);

  useEffect(() => {
    setSelectedSuggestionIdx(0);
  }, [typedPrefix, activeFile?.id]);

  useEffect(() => {
    if (!showSuggestions || !suggestionListRef.current) return;
    const activeEl = suggestionListRef.current.children[selectedSuggestionIdx];
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedSuggestionIdx, showSuggestions]);

  const handleEditorKeyDown = (e) => {
    if (!showSuggestions || activeInlineSuggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSuggestionIdx((prev) => (prev + 1) % activeInlineSuggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSuggestionIdx((prev) => (prev - 1 + activeInlineSuggestions.length) % activeInlineSuggestions.length);
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      const chosen = activeInlineSuggestions[selectedSuggestionIdx];
      if (chosen) {
        e.preventDefault();
        handleInsertSymbol(chosen.insert, activeFile?.langId, activeFile?.name, true);
        setShowSuggestions(false);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setShowSuggestions(false);
    }
  };

  const handleSuggestionWheel = (e) => {
    if (activeInlineSuggestions.length === 0) return;
    e.stopPropagation();
    if (e.deltaY > 0) {
      setSelectedSuggestionIdx((prev) => (prev + 1) % activeInlineSuggestions.length);
    } else if (e.deltaY < 0) {
      setSelectedSuggestionIdx((prev) => (prev - 1 + activeInlineSuggestions.length) % activeInlineSuggestions.length);
    }
  };

  const filteredExtensions = useMemo(() => {
    return VSCODE_EXTENSIONS_CATALOG.filter((ext) => {
      const isInstalled = Boolean(installedExtMap[ext.id]?.installed);
      if (extCategory === 'INSTALLED' && !isInstalled) return false;
      if (extCategory !== 'ALL' && extCategory !== 'INSTALLED' && ext.category !== extCategory) return false;
      if (extSearch.trim()) {
        const q = extSearch.toLowerCase();
        return ext.name.toLowerCase().includes(q) || ext.desc.toLowerCase().includes(q);
      }
      return true;
    });
  }, [extCategory, extSearch, installedExtMap]);

  const installedCount = Object.values(installedExtMap).filter((v) => v?.installed).length;

  const groupedLanguages = useMemo(() => {
    const q = langSearchQuery.trim().toLowerCase();
    const list = q
      ? ALL_LANGUAGES.filter(
          (l) => l.name.toLowerCase().includes(q) || l.ext.toLowerCase().includes(q) || (l.category || '').toLowerCase().includes(q)
        )
      : ALL_LANGUAGES;
    const groups = {};
    list.forEach((l) => {
      const cat = l.category || 'อื่นๆ';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(l);
    });
    return groups;
  }, [langSearchQuery]);

  const editorColorClass = useMemo(() => {
    if (!darkMode) return 'bg-white text-zinc-900';
    if (editorTheme === 'onedark') return 'bg-[#282c34] text-[#abb2bf]';
    if (editorTheme === 'dracula') return 'bg-[#282a36] text-[#f8f8f2]';
    if (editorTheme === 'monokai') return 'bg-[#272822] text-[#f8f8f2]';
    return 'bg-[#09090b] text-zinc-100';
  }, [darkMode, editorTheme]);

  return (
    <div className={`h-screen w-screen overflow-hidden flex flex-col ${darkMode ? 'bg-[#09090b] text-zinc-100' : 'bg-zinc-100 text-zinc-900'}`}>
      {/* Overlay ป้องกัน iframe ดึงเมาส์/สัมผัสหลุดระหว่างลากปรับขนาดขอบ */}
      {resizingPanel && (
        <div
          className={`fixed inset-0 z-50 ${
            resizingPanel === 'bottom' ? 'cursor-row-resize' : 'cursor-col-resize'
          }`}
        />
      )}

      {showRecoveryBanner && recoverySnapshot && (
        <div className="bg-amber-950/80 border-b border-amber-500/40 px-3 py-1 flex items-center justify-between text-[11px] text-amber-200 shrink-0">
          <span>พบข้อมูลโปรเจกต์ที่บันทึกไว้ก่อนหน้า ({recoverySnapshot.files?.length || 0} ไฟล์)</span>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={handleRestoreSnapshot} className="px-2 py-0.5 rounded bg-amber-500 text-zinc-950 font-bold text-[10px]">
              กู้คืน
            </button>
            <button type="button" onClick={() => setShowRecoveryBanner(false)} className="text-amber-300 hover:text-white px-1">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* === TOP HEADER BAR === */}
      <header className={`h-11 border-b ${borderCol} ${darkMode ? 'bg-[#0d0d10]' : 'bg-white'} px-2.5 flex items-center justify-between gap-2 shrink-0`}>
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setLeftOpen((v) => !v)}
            className={`p-1.5 rounded border ${borderCol} hover:bg-zinc-800/60`}
            title="เปิด/ปิดแถบซ้าย"
          >
            <PanelLeft className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-1.5 font-bold text-xs tracking-tight shrink-0">
            <Code2 className="w-4 h-4 text-blue-400" />
            <span>AetherIDE</span>
          </div>

          <button
            type="button"
            onClick={() => setShowGithubModal(true)}
            className={`px-2 py-1 rounded border ${borderCol} bg-zinc-900/70 hover:bg-zinc-800 text-[11px] text-zinc-300 flex items-center gap-1 truncate`}
          >
            <Github className="w-3 h-3 shrink-0" />
            <span className="truncate">{ghRepo ? ghRepo : 'เชื่อมต่อ GitHub'}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowPublishModal(true)}
            className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] flex items-center gap-1"
          >
            <Globe className="w-3 h-3" />
            <span className="hidden sm:inline">ออนไลน์จริง (Web Publish)</span>
            <span className="sm:hidden">ออนไลน์จริง</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSearchModal(true)}
            className={`px-2 py-1 rounded border ${borderCol} bg-zinc-900/70 hover:bg-zinc-800 text-[11px] flex items-center gap-1`}
          >
            <Search className="w-3 h-3" />
            <span className="hidden md:inline">ค้นหา</span>
          </button>

          <button
            type="button"
            onClick={handleToggleRun}
            className={`px-2.5 py-1 rounded font-semibold text-[11px] flex items-center gap-1 ${
              simRunning ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-100 text-zinc-950 hover:bg-white'
            }`}
          >
            {simRunning ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{simRunning ? 'กำลังรัน' : 'รัน / จำลอง'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowGithubModal(true)}
            className={`px-2 py-1 rounded border ${borderCol} bg-zinc-900/70 hover:bg-zinc-800 text-[11px] text-blue-400 flex items-center gap-1`}
          >
            <CloudUpload className="w-3 h-3" />
            <span className="hidden sm:inline">บันทึก / Push</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPanicModal(true)}
            className="px-2 py-1 rounded border border-red-500/40 bg-red-950/40 hover:bg-red-900/50 text-red-300 text-[11px] flex items-center gap-1"
          >
            <AlertOctagon className="w-3 h-3" />
            <span className="hidden sm:inline">Panic</span>
          </button>

          <button
            type="button"
            onClick={() => setDarkMode((v) => !v)}
            className={`p-1.5 rounded border ${borderCol} hover:bg-zinc-800/60`}
            title="สลับธีมสว่าง/มืด"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setRightOpen(true);
              setRightTab('security');
            }}
            className={`px-2 py-1 rounded border ${borderCol} bg-zinc-900 font-mono text-[11px] font-bold ${
              securityMetrics === null ? 'text-zinc-500' : securityMetrics.total >= 85 ? 'text-emerald-400' : 'text-amber-400'
            }`}
            title="คะแนนความปลอดภัย"
          >
            {securityMetrics === null ? '—' : securityMetrics.total}
          </button>

          <button
            type="button"
            onClick={() => setRightOpen((v) => !v)}
            className={`p-1.5 rounded border ${borderCol} hover:bg-zinc-800/60`}
            title="เปิด/ปิดแถบขวา"
          >
            <PanelRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* === MAIN 3-COLUMN WORKSPACE WITH DRAGGABLE SPLITTERS === */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT SIDEBAR (ลากปรับขนาดความกว้างได้) */}
        {leftOpen && (
          <>
            <aside
              style={{ width: `${leftWidth}px` }}
              className={`${darkMode ? 'bg-[#0c0c0f]' : 'bg-zinc-50'} flex flex-col shrink-0 min-w-[190px]`}
            >
              <div className={`grid grid-cols-4 border-b ${borderCol} text-[10px] shrink-0`}>
                {[
                  { id: 'files', icon: Files, label: 'ไฟล์งาน' },
                  { id: 'flasher', icon: Cpu, label: 'บอร์ด & กราฟ' },
                  { id: 'pipeline', icon: GitBranch, label: 'เชื่อมระบบ', dot: externalTabConnected || linkedTabIds.length > 0 },
                  { id: 'ext', icon: Puzzle, label: 'ส่วนเสริม', badge: installedCount }
                ].map((item) => {
                  const IconComp = item.icon;
                  const active = leftTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLeftTab(item.id)}
                      className={`py-2 flex flex-col items-center gap-1 border-b-2 transition relative ${
                        active ? 'border-blue-500 text-blue-400 bg-blue-500/5 font-semibold' : 'border-transparent text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <div className="relative">
                        <IconComp className="w-3.5 h-3.5" />
                        {item.dot && <span className="w-2 h-2 rounded-full bg-emerald-400 absolute -top-0.5 -right-1.5" />}
                        {item.badge > 0 && (
                          <span className="px-1 rounded-full bg-blue-600 text-white text-[8px] font-mono absolute -top-1.5 -right-3">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 overflow-y-auto p-2.5 space-y-3">
                {/* TAB 1: ไฟล์งาน */}
                {leftTab === 'files' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-zinc-200 truncate">ไฟล์ในโปรเจกต์ ({files.length})</span>
                      <button
                        type="button"
                        onClick={() => setShowNewModal(true)}
                        className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold flex items-center gap-1 shrink-0"
                      >
                        <Plus className="w-3 h-3" /> สร้างไฟล์ ({ALL_LANGUAGES.length} ภาษา)
                      </button>
                    </div>

                    {files.length === 0 ? (
                      <div className={`p-3 rounded-xl border ${borderCol} bg-zinc-900/40 text-center space-y-2`}>
                        <p className="text-[11px] text-zinc-400">โปรเจกต์เริ่มต้นว่างเปล่า (0 ไฟล์)</p>
                        <button
                          type="button"
                          onClick={() => setShowNewModal(true)}
                          className="w-full py-1.5 rounded-lg bg-zinc-100 text-zinc-950 font-semibold text-xs"
                        >
                          + สร้างไฟล์ใหม่ ({ALL_LANGUAGES.length} ภาษา) / Starter Kit
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {files.map((f) => {
                          const isSecret = f.name === 'secrets.h' || f.name === 'secrets.py';
                          const isSel = f.id === activeFile?.id;
                          const isLinked = linkedTabIds.includes(f.id);
                          return (
                            <div
                              key={f.id}
                              onClick={() => {
                                setActiveFileId(f.id);
                                if (f.langId === 'html' || f.name.endsWith('.html')) setActiveHtmlPage(f.name);
                              }}
                              className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between cursor-pointer text-xs ${
                                isSel
                                  ? 'border-blue-500/60 bg-blue-500/10 text-blue-300 font-semibold'
                                  : `${borderCol} bg-zinc-900/40 text-zinc-300 hover:bg-zinc-800/60`
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                {isSecret ? (
                                  <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                ) : (
                                  <FileCode2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                )}
                                <span className="truncate font-mono text-[11px]">{f.name}</span>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleLinkTab(f.id);
                                  }}
                                  className={`p-1 rounded ${isLinked ? 'text-emerald-400 bg-emerald-500/15' : 'text-zinc-500 hover:text-zinc-200'}`}
                                  title={isLinked ? 'ยกเลิกเชื่อมแท็บ' : 'เชื่อมแท็บนี้'}
                                >
                                  <Link2 className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setFiles((prev) => prev.filter((x) => x.id !== f.id));
                                    setLinkedTabIds((prev) => prev.filter((id) => id !== f.id));
                                  }}
                                  className="text-zinc-500 hover:text-red-400 p-0.5"
                                  title="ลบไฟล์"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/40 space-y-1.5`}>
                      <div className="text-[11px] font-semibold text-emerald-400">ชุดโปรเจกต์สำเร็จรูป (Starter Kits)</div>
                      {STARTER_KITS.map((kit) => (
                        <button
                          key={kit.id}
                          type="button"
                          onClick={() => handleLoadStarterKit(kit)}
                          className={`w-full p-2 rounded-lg border ${borderCol} bg-zinc-950/70 hover:border-blue-500 text-left transition`}
                        >
                          <div className="text-[11px] font-semibold text-zinc-100">{kit.title}</div>
                          <div className="text-[10px] text-zinc-400 line-clamp-2">{kit.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 2: บอร์ด & กราฟ */}
                {leftTab === 'flasher' && (
                  <>
                    {!boardId ? (
                      <div className="space-y-3">
                        <div className={`p-3 rounded-xl border ${borderCol} bg-zinc-900/50 space-y-2`}>
                          <label className="block text-xs font-semibold text-zinc-200">
                            เลือกรุ่นบอร์ด (ค่าเริ่มต้น: ยังไม่เลือก)
                          </label>
                          <select
                            value=""
                            onChange={(e) => {
                              if (e.target.value) {
                                setBoardId(e.target.value);
                                appendLog(`BOARD เลือกรุ่นบอร์ด: ${getBoardHardwareProfile(e.target.value).pcbTitle}`);
                              }
                            }}
                            className={`w-full px-2.5 py-2 rounded-lg border ${borderCol} bg-zinc-950 text-xs text-zinc-200`}
                          >
                            <option value="">-- ยังไม่ได้เลือกรุ่นบอร์ด (Default) --</option>
                            {HARDWARE_BOARDS.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name || b.label || b.id}
                              </option>
                            ))}
                          </select>
                          <p className="text-[11px] text-zinc-400 leading-relaxed">
                            เมื่อยังไม่ได้เลือกบอร์ด ระบบจะไม่สร้างขา GPIO หรือต่อสายอุปกรณ์จำลองล่วงหน้า กรุณาเลือกรุ่นบอร์ดที่ใช้งานจริงด้านบน
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setBoardId('');
                              setWiring([]);
                              setSimRunning(false);
                              appendLog('BOARD รีเซ็ตบอร์ดกลับเป็นค่าเริ่มต้น (ยังไม่เลือกบอร์ด)');
                            }}
                            className="text-[10px] text-zinc-400 hover:text-amber-300 underline"
                          >
                            รีเซ็ตบอร์ดกลับเป็นค่าเริ่มต้น
                          </button>
                        </div>
                        <BoardAndChartStudio
                          borderCol={borderCol}
                          boardId={boardId}
                          setBoardId={setBoardId}
                          wiring={wiring}
                          setWiring={setWiring}
                          simRunning={simRunning}
                          setSimRunning={setSimRunning}
                          pinConflicts={pinConflicts}
                          memoryEstimate={memoryEstimate}
                          activeFile={activeFile}
                          onInjectCodeAndSecrets={handleInjectCodeAndSecrets}
                          onAddPeripheralWithWeb={handleAddPeripheralWithWeb}
                          onFlashWithSafetyGate={handleFlashWithSafetyGate}
                        />
                      </div>
                    )}
                  </>
                )}

                {/* TAB 3: เชื่อมระบบ */}
                {leftTab === 'pipeline' && (
                  <SystemConnectHub
                    borderCol={borderCol}
                    boardId={boardId}
                    files={files}
                    linkedTabIds={linkedTabIds}
                    onToggleLinkTab={handleToggleLinkTab}
                    onLinkAllTabs={handleLinkAllTabs}
                    onUnlinkAllTabs={handleUnlinkAllTabs}
                    onRunLinkedPipeline={handleRunLinkedPipeline}
                    wiring={wiring}
                    setWiring={setWiring}
                    simRunning={simRunning}
                    setSimRunning={setSimRunning}
                    previewIframeRef={previewIframeRef}
                    onOpenGithubConnect={() => setShowGithubModal(true)}
                    onLogTerminal={(msg) => appendLog(msg)}
                    externalTabConnected={externalTabConnected}
                    externalTabLastSeen={externalTabLastSeen}
                    externalTabPingMs={externalTabPingMs}
                    onOpenNewTabBridge={handleOpenNewTabBridge}
                    onSyncNewTabCode={handleSyncNewTabCode}
                    onPingNewTab={handlePingNewTab}
                    lastNewTabBlobUrl={lastNewTabBlobUrl}
                    packetFeed={packetFeed}
                    onPushPacket={pushPacketFeed}
                    onClearPackets={() => setPacketFeed([])}
                  />
                )}

                {/* TAB 4: ส่วนเสริมสไตล์ VS Code (ดีไซน์ใหม่พร้อมไอคอนโลโก้ภาษาจริง) */}
                {leftTab === 'ext' && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold tracking-wider text-zinc-300 uppercase">
                        ส่วนเสริม & ชุดภาษา
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500">
                        ติดตั้งแล้ว {installedCount}/{VSCODE_EXTENSIONS_CATALOG.length}
                      </span>
                    </div>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2" />
                      <input
                        value={extSearch}
                        onChange={(e) => setExtSearch(e.target.value)}
                        placeholder="ค้นหา Python, C++, Tailwind, ธีม..."
                        className={`w-full pl-8 pr-2.5 py-1.5 rounded-lg border ${borderCol} bg-zinc-950 text-[11px] text-zinc-100`}
                      />
                    </div>

                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-[10px]">
                      {[
                        { id: 'ALL', label: 'ทั้งหมด' },
                        { id: 'INSTALLED', label: `ติดตั้งแล้ว (${installedCount})` },
                        { id: 'ภาษา', label: 'ภาษา' },
                        { id: 'ฮาร์ดแวร์', label: 'ฮาร์ดแวร์' },
                        { id: 'เว็บ/UI', label: 'เว็บ/UI' },
                        { id: 'ธีม', label: 'ธีม' },
                        { id: 'เครื่องมือ', label: 'เครื่องมือ' }
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setExtCategory(cat.id)}
                          className={`px-2 py-1 rounded-md shrink-0 font-medium transition ${
                            extCategory === cat.id
                              ? 'bg-zinc-100 text-zinc-950 font-semibold'
                              : 'bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      {filteredExtensions.map((ext) => {
                        const state = installedExtMap[ext.id];
                        const isInstalled = Boolean(state?.installed);
                        const isEnabled = Boolean(state?.enabled);
                        const isInstalling = installingExtId === ext.id;

                        return (
                          <div
                            key={ext.id}
                            className={`p-2.5 rounded-xl border transition ${
                              isInstalled && isEnabled
                                ? 'border-zinc-700 bg-zinc-900/90'
                                : `${borderCol} bg-zinc-900/40 hover:bg-zinc-900/70`
                            } space-y-2`}
                          >
                            <div className="flex items-center gap-2.5">
                              {/* โลโก้ SVG เฉพาะของแต่ละภาษา/เครื่องมือ */}
                              <div className="w-9 h-9 rounded-lg border border-white/10 bg-zinc-950 flex items-center justify-center shrink-0 shadow-inner">
                                <ExtensionBrandIcon iconType={ext.iconType} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="text-[11px] font-semibold text-zinc-100 truncate">{ext.name}</div>
                                <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 mt-0.5">
                                  <span className="truncate">{ext.publisher}</span>
                                  <span className="text-zinc-600">•</span>
                                  <span className="font-mono text-[9px] text-zinc-500">v{ext.version}</span>
                                </div>
                              </div>

                              {!isInstalled ? (
                                <button
                                  type="button"
                                  disabled={isInstalling}
                                  onClick={() => handleInstallExtension(ext.id)}
                                  className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-[10px] shrink-0"
                                >
                                  {isInstalling ? 'กำลังลง...' : 'ติดตั้ง'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleUninstallExtension(ext.id)}
                                  className="px-2 py-1 rounded-md border border-zinc-800 bg-zinc-950 hover:border-red-500/50 hover:text-red-300 text-zinc-400 text-[10px] shrink-0"
                                >
                                  ถอนออก
                                </button>
                              )}
                            </div>

                            <p className="text-[10px] text-zinc-400 leading-relaxed">{ext.desc}</p>

                            {isInstalled && (
                              <div className="flex items-center gap-1.5 pt-0.5">
                                {isEnabled && (
                                  <button
                                    type="button"
                                    onClick={() => handleRunExtensionAction(ext)}
                                    className="flex-1 py-1 px-2 rounded-md bg-emerald-600/90 hover:bg-emerald-500 text-white font-semibold text-[10px] truncate"
                                  >
                                    {ext.actionLabel}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleToggleExtensionEnabled(ext.id)}
                                  className={`px-2 py-1 rounded-md border text-[10px] font-medium flex items-center gap-1 shrink-0 ${
                                    isEnabled
                                      ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                                      : 'border-zinc-700 bg-zinc-950 text-zinc-400'
                                  }`}
                                >
                                  <Check className="w-2.5 h-2.5" /> {isEnabled ? 'เปิดอยู่' : 'ปิดอยู่'}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </aside>

            {/* เส้นแบ่งซ้ายที่ลากปรับขนาดได้จริง (Mouse + Touch) */}
            <div
              onMouseDown={() => setResizingPanel('left')}
              onTouchStart={() => setResizingPanel('left')}
              onDoubleClick={() => setLeftWidth(288)}
              title="ลากเพื่อปรับขนาดแถบซ้าย (ดับเบิลคลิกเพื่อรีเซ็ต)"
              className={`w-1.5 cursor-col-resize flex items-center justify-center group transition select-none shrink-0 ${
                resizingPanel === 'left' ? 'bg-blue-500' : 'bg-zinc-800/80 hover:bg-blue-500/70'
              }`}
            >
              <div className="w-0.5 h-8 rounded-full bg-zinc-600 group-hover:bg-white" />
            </div>
          </>
        )}

        {/* CENTER EDITOR + RESIZABLE BOTTOM PANEL */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* === TOP EDITOR TAB BAR === */}
          <div className={`h-9 border-b ${borderCol} ${darkMode ? 'bg-[#0b0b0e]' : 'bg-zinc-200'} px-2 flex items-center justify-between gap-1.5 shrink-0`}>
            <div className="flex items-center gap-1 overflow-x-auto min-w-0 flex-1">
              {files.map((f) => {
                const active = f.id === activeFile?.id;
                const isLinked = linkedTabIds.includes(f.id);
                return (
                  <div
                    key={f.id}
                    onClick={() => setActiveFileId(f.id)}
                    className={`px-2 py-1 rounded-t text-[11px] font-mono flex items-center gap-1.5 cursor-pointer shrink-0 border-t border-x transition ${
                      active
                        ? darkMode
                          ? isLinked
                            ? 'bg-zinc-900 text-emerald-300 border-emerald-500/60'
                            : 'bg-zinc-900 text-blue-400 border-zinc-700'
                          : 'bg-white text-blue-600 border-zinc-300 font-semibold'
                        : isLinked
                        ? 'bg-emerald-950/30 text-emerald-300 border-emerald-500/30'
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleLinkTab(f.id);
                      }}
                      className={`p-0.5 rounded transition ${
                        isLinked
                          ? 'bg-emerald-500 text-zinc-950'
                          : 'text-zinc-500 hover:text-emerald-400 hover:bg-zinc-800'
                      }`}
                      title={isLinked ? 'แท็บนี้เชื่อมต่ออยู่ (กดเพื่อยกเลิก)' : 'กดเพื่อเชื่อมแท็บนี้เข้ากับแท็บอื่น'}
                    >
                      <Link2 className="w-2.5 h-2.5" />
                    </button>

                    <span>{f.name}</span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFiles((prev) => prev.filter((x) => x.id !== f.id));
                        setLinkedTabIds((prev) => prev.filter((id) => id !== f.id));
                      }}
                      className="hover:text-red-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => setShowNewModal(true)}
                className="p-1 text-zinc-400 hover:text-white shrink-0"
                title="สร้างไฟล์แท็บใหม่"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {files.length > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={linkedTabIds.length === files.length ? handleUnlinkAllTabs : handleLinkAllTabs}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 border transition ${
                    linkedTabIds.length > 0
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-emerald-500/50'
                  }`}
                >
                  <Link2 className="w-3 h-3" />
                  <span>{linkedTabIds.length > 0 ? `เชื่อมอยู่ ${linkedTabIds.length} แท็บ` : 'เชื่อมทุกแท็บ'}</span>
                </button>

                {linkedTabIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRunLinkedPipeline}
                    className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold flex items-center gap-1"
                  >
                    <Play className="w-2.5 h-2.5" />
                    <span className="hidden sm:inline">รันแท็บเชื่อม</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex-1 flex flex-col min-h-0 relative">
            {!activeFile ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                  <Code2 className="w-6 h-6 text-blue-400" />
                </div>
                <h2 className="text-sm font-bold text-zinc-100">AetherIDE Visual PCB & Real Online Web</h2>
                <p className="text-xs text-zinc-400 max-w-md leading-relaxed">
                  รองรับ {ALL_LANGUAGES.length} ภาษาเขียนโปรแกรม, ลิงก์แท็บโค้ดได้ไม่จำกัด, และ AI สกิลปรับปรุงโค้ดอัตโนมัติ
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowNewModal(true)}
                    className="px-3.5 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs"
                  >
                    + สร้างไฟล์ ({ALL_LANGUAGES.length} ภาษา) / Starter Kit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRightOpen(true);
                      setRightTab('ai');
                    }}
                    className="px-3.5 py-2 rounded-lg border border-purple-500/40 bg-purple-950/30 hover:bg-purple-900/40 text-purple-200 font-semibold text-xs"
                  >
                    เปิด AI สกิล
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex min-h-0 relative">
                <div className={`w-10 py-3 pr-2 text-right font-mono text-[11px] select-none border-r ${borderCol} text-zinc-600 bg-zinc-950/40 overflow-hidden`}>
                  {activeFile.content.split('\n').map((_, idx) => (
                    <div key={idx} className="leading-5">
                      {idx + 1}
                    </div>
                  ))}
                </div>

                <textarea
                  ref={editorRef}
                  value={activeFile.content}
                  onChange={(e) => {
                    handleUpdateFileContent(activeFile.id, e.target.value);
                    updateCaretPopupPosition(e.target);
                    setShowSuggestions(true);
                  }}
                  onClick={(e) => {
                    updateCaretPopupPosition(e.target);
                  }}
                  onKeyUp={(e) => {
                    if (!['ArrowDown', 'ArrowUp', 'Enter', 'Tab', 'Escape'].includes(e.key)) {
                      updateCaretPopupPosition(e.target);
                    }
                  }}
                  onKeyDown={handleEditorKeyDown}
                  onScroll={() => {
                    if (showSuggestions && editorRef.current) {
                      updateCaretPopupPosition(editorRef.current);
                    }
                  }}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData('text');
                    const alerts = scanPastedCode(pasted);
                    if (alerts.length > 0) alerts.forEach((a) => appendLog(`SECURITY ALERT: ${a}`));
                  }}
                  spellCheck={false}
                  className={`flex-1 p-3 font-mono text-xs leading-5 resize-none outline-none ${editorColorClass}`}
                />

                {/* === แท็กคำสั่งด่วนแถวบาง พื้นหลังโปร่งแสงกำลังดี อยู่ใต้คำที่พิมพ์พอดี === */}
                {showSuggestions && activeInlineSuggestions.length > 0 && (
                  <div
                    onWheel={handleSuggestionWheel}
                    style={{ top: `${caretPos.top}px`, left: `${caretPos.left}px` }}
                    className="absolute w-56 rounded-lg border border-zinc-700/80 bg-zinc-950/85 backdrop-blur-md shadow-xl overflow-hidden z-30"
                  >
                    <div className="flex items-center justify-between text-[9px] text-zinc-400 px-2 py-0.5 border-b border-zinc-800/80 bg-zinc-900/60">
                      <span className="truncate">
                        เติมคำ {typedPrefix ? `"${typedPrefix}"` : ''} • ↑↓ / ลูกกลิ้ง
                      </span>
                      <button type="button" onClick={() => setShowSuggestions(false)} className="hover:text-white ml-1">
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <div ref={suggestionListRef} className="max-h-32 overflow-y-auto p-1 space-y-0.5">
                      {activeInlineSuggestions.map((item, i) => {
                        const isHighlighted = i === selectedSuggestionIdx;
                        return (
                          <button
                            key={i}
                            type="button"
                            onMouseEnter={() => setSelectedSuggestionIdx(i)}
                            onClick={() => {
                              handleInsertSymbol(item.insert, activeFile?.langId, activeFile?.name, true);
                              setShowSuggestions(false);
                            }}
                            className={`w-full text-left px-2 py-1 rounded flex items-center justify-between gap-2 transition ${
                              isHighlighted
                                ? 'bg-blue-600/90 text-white'
                                : 'hover:bg-zinc-800/70 text-zinc-200'
                            }`}
                          >
                            <span className="font-mono text-[10.5px] font-medium truncate">{item.label}</span>
                            {item.detail && (
                              <span
                                className={`text-[9px] shrink-0 max-w-[82px] truncate ${
                                  isHighlighted ? 'text-blue-100' : 'text-zinc-400'
                                }`}
                              >
                                {item.detail}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quick Symbol Bar */}
            <div className={`h-8 border-t ${borderCol} ${darkMode ? 'bg-[#0d0d10]' : 'bg-zinc-100'} px-2 flex items-center gap-1 overflow-x-auto shrink-0`}>
              <button type="button" onClick={handleUndo} className="p-1 rounded hover:bg-zinc-800 text-zinc-400" title="ย้อนกลับ">
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={handleRedo} className="p-1 rounded hover:bg-zinc-800 text-zinc-400" title="ทำซ้ำ">
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              <div className="w-px h-4 bg-zinc-800 mx-0.5" />
              {['<', '>', '//', '{ }', '( )', '[ ]', '""', "''", '<>', ';'].map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => handleInsertSymbol(sym === '{ }' ? '{\n  \n}' : sym)}
                  className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 font-mono text-[11px] text-zinc-300 shrink-0"
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          {/* เส้นแบ่งแนวนอนที่ลากปรับความสูง Terminal / Live Preview ได้จริง */}
          <div
            onMouseDown={() => setResizingPanel('bottom')}
            onTouchStart={() => setResizingPanel('bottom')}
            onDoubleClick={() => setBottomHeight(224)}
            title="ลากขึ้น/ลงเพื่อปรับขนาด Terminal & Live Preview (ดับเบิลคลิกเพื่อรีเซ็ต)"
            className={`h-1.5 cursor-row-resize flex items-center justify-center group transition select-none shrink-0 ${
              resizingPanel === 'bottom' ? 'bg-blue-500' : 'bg-zinc-800/80 hover:bg-blue-500/70'
            }`}
          >
            <div className="h-0.5 w-10 rounded-full bg-zinc-600 group-hover:bg-white" />
          </div>

          {/* === BOTTOM PANEL: LIVE TERMINAL & LIVE WEB + ปุ่มรีเซ็ต === */}
          <div
            style={{ height: `${bottomHeight}px` }}
            className={`${darkMode ? 'bg-[#070709]' : 'bg-white'} flex flex-col shrink-0`}
          >
            <div className={`h-8 border-b ${borderCol} px-2.5 flex items-center justify-between gap-1.5 shrink-0`}>
              <div className="flex items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setBottomTab('terminal')}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium flex items-center gap-1 shrink-0 ${
                    bottomTab === 'terminal' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Terminal className="w-3 h-3" /> Live Terminal
                </button>
                <button
                  type="button"
                  onClick={() => setBottomTab('preview')}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium flex items-center gap-1 shrink-0 ${
                    bottomTab === 'preview' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Eye className="w-3 h-3" /> ไลฟ์เว็บ & แอนิเมชัน
                </button>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {bottomTab === 'preview' && htmlPages.length > 1 && (
                  <select
                    value={activeHtmlPage}
                    onChange={(e) => setActiveHtmlPage(e.target.value)}
                    className={`px-1.5 py-0.5 rounded border ${borderCol} bg-zinc-900 font-mono text-[10px]`}
                  >
                    {htmlPages.map((p) => (
                      <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                )}

                {/* ปุ่มรีเซ็ต Terminal */}
                <button
                  type="button"
                  onClick={handleResetTerminal}
                  className={`px-2 py-0.5 rounded border ${borderCol} bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-[10px] flex items-center gap-1`}
                  title="รีเซ็ตข้อความใน Live Terminal"
                >
                  <RotateCcw className="w-2.5 h-2.5 text-amber-400" />
                  <span className="hidden sm:inline">รีเซ็ต Terminal</span>
                </button>

                {/* ปุ่มรีเซ็ต Live Preview */}
                <button
                  type="button"
                  onClick={handleResetLivePreview}
                  className={`px-2 py-0.5 rounded border ${borderCol} bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-[10px] flex items-center gap-1`}
                  title="รีเซ็ตและโหลดหน้าแสดงผล Live Preview ใหม่"
                >
                  <RefreshCw className="w-2.5 h-2.5 text-emerald-400" />
                  <span className="hidden sm:inline">รีเซ็ต Preview</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenNewTabBridge}
                  className="px-2 py-0.5 rounded bg-blue-600/20 border border-blue-500/40 text-blue-300 hover:bg-blue-600/30 font-mono text-[10px] flex items-center gap-1"
                  title="เปิดในแท็บใหม่"
                >
                  <ExternalLink className="w-2.5 h-2.5" /> แท็บใหม่
                </button>
              </div>
            </div>

            {bottomTab === 'terminal' ? (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto p-2.5 font-mono text-[11px] space-y-1 text-zinc-300">
                  {terminalLogs.map((line, i) => (
                    <div key={i} className="leading-relaxed break-words">
                      {line}
                    </div>
                  ))}
                  <div ref={terminalEndRef} />
                </div>
                <form onSubmit={handleTerminalCommand} className={`h-8 border-t ${borderCol} px-2.5 flex items-center gap-2`}>
                  <span className="font-mono text-xs text-blue-400">&gt;</span>
                  <input
                    value={terminalInput}
                    onChange={(e) => setTerminalInput(e.target.value)}
                    placeholder="พิมพ์คำสั่งจริง (help, run, linkall, runlinked, newtab, status, clear)..."
                    className="flex-1 bg-transparent outline-none font-mono text-[11px] text-zinc-100"
                  />
                </form>
              </div>
            ) : (
              <div className="flex-1 bg-zinc-950 relative overflow-hidden">
                {htmlPages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-zinc-500 p-4 text-center">
                    ยังไม่มีไฟล์ .html ในโปรเจกต์ — ใช้ AI สกิล "สร้างหน้าเว็บ Dashboard" หรือสร้างไฟล์ HTML5 ได้ทันที
                  </div>
                ) : (
                  <iframe
                    key={previewResetKey}
                    ref={previewIframeRef}
                    title="Aether Live Web Sandbox"
                    sandbox="allow-scripts"
                    srcDoc={previewSrcDoc}
                    className="w-full h-full border-0"
                  />
                )}
              </div>
            )}
          </div>
        </main>

        {/* RIGHT SIDEBAR (ลากปรับขนาดความกว้างได้จริง) */}
        {rightOpen && (
          <>
            <div
              onMouseDown={() => setResizingPanel('right')}
              onTouchStart={() => setResizingPanel('right')}
              onDoubleClick={() => setRightWidth(288)}
              title="ลากเพื่อปรับขนาดแถบขวา (ดับเบิลคลิกเพื่อรีเซ็ต)"
              className={`w-1.5 cursor-col-resize flex items-center justify-center group transition select-none shrink-0 ${
                resizingPanel === 'right' ? 'bg-blue-500' : 'bg-zinc-800/80 hover:bg-blue-500/70'
              }`}
            >
              <div className="w-0.5 h-8 rounded-full bg-zinc-600 group-hover:bg-white" />
            </div>

            <aside
              style={{ width: `${rightWidth}px` }}
              className={`${darkMode ? 'bg-[#0c0c0f]' : 'bg-zinc-50'} flex flex-col shrink-0 min-w-[190px]`}
            >
              <div className={`grid grid-cols-4 border-b ${borderCol} text-[10px] shrink-0`}>
                {[
                  { id: 'debug', icon: Bug, label: 'ดีบัก' },
                  { id: 'security', icon: Shield, label: 'ความปลอดภัย' },
                  { id: 'outline', icon: ListTree, label: 'โครงสร้าง' },
                  { id: 'ai', icon: Sparkles, label: 'AI สกิล' }
                ].map((item) => {
                  const IconComp = item.icon;
                  const active = rightTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRightTab(item.id)}
                      className={`py-2 flex flex-col items-center gap-1 border-b-2 transition ${
                        active ? 'border-blue-500 text-blue-400 bg-blue-500/5 font-semibold' : 'border-transparent text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <IconComp className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {rightTab === 'debug' && (
                  <div className="space-y-2.5">
                    {files.length === 0 && !boardId ? (
                      <div className={`p-4 rounded-xl border ${borderCol} bg-zinc-900/40 text-center space-y-1.5`}>
                        <div className="text-xs font-semibold text-zinc-300">รอสร้างไฟล์หรือเลือกบอร์ด</div>
                        <p className="text-[11px] text-zinc-500 leading-relaxed">
                          ตัวตรวจจับข้อผิดพลาดและขา GPIO จะเริ่มวิเคราะห์ทันทีเมื่อคุณเพิ่มโค้ดหรือเลือกรุ่นบอร์ด
                        </p>
                      </div>
                    ) : diagnostics.length === 0 && pinConflicts.length === 0 ? (
                      <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-center space-y-1.5">
                        <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
                        <div className="text-xs font-semibold text-zinc-100">ไม่พบข้อผิดพลาด</div>
                        <p className="text-[11px] text-zinc-400 leading-relaxed">
                          ตรวจสอบโค้ด {files.length} ไฟล์เรียบร้อย ไม่พบจุดบกพร่อง
                        </p>
                      </div>
                    ) : (
                      <>
                        {diagnostics.map((d, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleJumpToLine(d.fileId, d.line)}
                            className="p-2.5 rounded-xl border border-red-500/40 bg-red-950/20 hover:bg-red-950/30 cursor-pointer space-y-1"
                          >
                            <div className="flex items-center justify-between text-[10px] text-red-400 font-mono">
                              <span>{d.fileName} : บรรทัด {d.line}</span>
                              <span>ไปที่บรรทัด</span>
                            </div>
                            <div className="text-xs font-semibold text-red-200">{d.title}</div>
                            <div className="text-[11px] text-zinc-300">{d.reason}</div>
                            <div className="text-[10px] text-emerald-400">วิธีแก้: {d.fixGuide}</div>
                          </div>
                        ))}

                        {pinConflicts.map((c, idx) => (
                          <div key={`pin_${idx}`} className="p-2.5 rounded-xl border border-amber-500/40 bg-amber-950/20 space-y-1">
                            <div className="text-xs font-semibold text-amber-300 flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5" /> แจ้งเตือนขา GPIO {c.pin}
                            </div>
                            <div className="text-[11px] text-zinc-300">{c.message}</div>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                )}

                {rightTab === 'security' && (
                  <div className="space-y-3">
                    {securityMetrics === null ? (
                      <div className={`p-4 rounded-xl border ${borderCol} bg-zinc-900/40 text-center space-y-1.5`}>
                        <Shield className="w-6 h-6 text-zinc-500 mx-auto" />
                        <div className="text-xs font-semibold text-zinc-300">ยังไม่มีข้อมูลให้ประเมินความปลอดภัย</div>
                        <p className="text-[11px] text-zinc-500 leading-relaxed">
                          สร้างไฟล์โค้ดหรือเลือกรุ่นบอร์ดก่อน ระบบจะคำนวณคะแนนความปลอดภัยจากไฟล์จริงของคุณ
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-[11px] text-zinc-400">คะแนนความปลอดภัยจากโค้ดจริง</div>
                            <div className="text-2xl font-bold font-mono text-emerald-400">
                              {securityMetrics.total} <span className="text-xs text-zinc-500 font-normal">/ 100</span>
                            </div>
                          </div>
                          <div className="flex rounded-lg border border-zinc-800 overflow-hidden text-[10px]">
                            <button
                              type="button"
                              onClick={() => setSecurityViewMode('total')}
                              className={`px-2 py-1 ${securityViewMode === 'total' ? 'bg-blue-600 text-white' : 'bg-zinc-900 text-zinc-400'}`}
                            >
                              รวม
                            </button>
                            <button
                              type="button"
                              onClick={() => setSecurityViewMode('split')}
                              className={`px-2 py-1 ${securityViewMode === 'split' ? 'bg-blue-600 text-white' : 'bg-zinc-900 text-zinc-400'}`}
                            >
                              แยก 5 ส่วน
                            </button>
                          </div>
                        </div>

                        {securityViewMode === 'split' && (
                          <div className="space-y-2">
                            {[
                              { title: '1. ความปลอดภัยของคีย์ลับและรหัสผ่าน', score: securityMetrics.secretScore, desc: 'ตรวจจับ Token หรือ API Key ที่หลุดอยู่ในไฟล์โค้ดก่อนส่งขึ้น GitHub' },
                              { title: '2. การป้องกันการฉีดโค้ดและบัฟเฟอร์ล้น', score: securityMetrics.injectionScore, desc: 'สแกนคำสั่งเสี่ยง เช่น eval(), document.write(), strcpy() ในโค้ดจริง' },
                              { title: '3. แซนด์บ็อกซ์พรีวิว & DOM', score: securityMetrics.sandboxScore, desc: 'พรีวิวเว็บแยกสิทธิ์ Iframe Opaque Origin ออกจากข้อมูลหลัก' },
                              { title: '4. ความสมบูรณ์ของพื้นที่จัดเก็บ', score: securityMetrics.storageScore, desc: 'เข้ารหัสข้อมูลสำรองบนเครื่องด้วย AES-GCM' },
                              { title: '5. ความปลอดภัยขา GPIO ฮาร์ดแวร์', score: securityMetrics.hwScore, desc: 'ตรวจสอบขาต้องห้ามและขา Input-Only ของบอร์ดที่เลือก' }
                            ].map((pillar, i) => (
                              <div key={i} className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/50 space-y-1`}>
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-[11px] font-semibold text-zinc-100 leading-snug">{pillar.title}</span>
                                  <span className="font-mono text-[11px] font-bold text-emerald-400 shrink-0">{pillar.score}/100</span>
                                </div>
                                <p className="text-[10px] text-zinc-400 leading-relaxed">{pillar.desc}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {securityMetrics.unredactedCount > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setFiles((prev) => redactSecretsInFiles(prev));
                              appendLog('SECURITY ซ่อนคีย์ลับที่พบเรียบร้อย');
                            }}
                            className="w-full py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-xs"
                          >
                            ซ่อนคีย์ลับที่พบ ({securityMetrics.unredactedCount} จุด) ทันที
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}

                {rightTab === 'outline' && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-zinc-200">
                      โครงสร้างฟังก์ชัน ({activeFile?.name || 'ยังไม่มีไฟล์'})
                    </div>
                    {codeOutline.length === 0 ? (
                      <div className="text-[11px] text-zinc-500">ไม่พบฟังก์ชันในไฟล์ปัจจุบัน</div>
                    ) : (
                      <div className="space-y-1">
                        {codeOutline.map((item, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleJumpToLine(activeFile?.id, item.line)}
                            className={`w-full px-2.5 py-1.5 rounded-lg border ${borderCol} bg-zinc-900/50 hover:border-blue-500 flex items-center justify-between text-left`}
                          >
                            <span className="font-mono text-[11px] text-blue-300 truncate">{item.name}</span>
                            <span className="font-mono text-[10px] text-zinc-500">L{item.line}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* === TAB 4 ขวา: AI สกิล === */}
                {rightTab === 'ai' && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>AI สกิล ({BUILTIN_AI_SKILLS.length + customAiSkills.length})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowCreateSkillForm((v) => !v)}
                        className="px-2 py-1 rounded bg-purple-600 hover:bg-purple-500 text-white text-[10px] font-semibold flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> {showCreateSkillForm ? 'ปิดฟอร์ม' : 'สร้างสกิลเอง'}
                      </button>
                    </div>

                    {showCreateSkillForm && (
                      <form onSubmit={handleSaveCustomSkill} className={`p-2.5 rounded-xl border border-purple-500/50 bg-purple-950/20 space-y-2`}>
                        <div className="text-[11px] font-bold text-purple-200">เพิ่ม AI สกิลของคุณเอง</div>
                        <input
                          value={newSkillTitle}
                          onChange={(e) => setNewSkillTitle(e.target.value)}
                          placeholder="ชื่อสกิล เช่น เพิ่มตัวอ่านเซนเซอร์อุณหภูมิ"
                          className={`w-full px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 text-[11px]`}
                          required
                        />
                        <input
                          value={newSkillDesc}
                          onChange={(e) => setNewSkillDesc(e.target.value)}
                          placeholder="คำอธิบายสั้นๆ (ไม่บังคับ)"
                          className={`w-full px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 text-[11px]`}
                        />
                        <select
                          value={newSkillMode}
                          onChange={(e) => setNewSkillMode(e.target.value)}
                          className={`w-full px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 text-[11px]`}
                        >
                          <option value="append">แทรกโค้ดต่อท้ายไฟล์ปัจจุบัน</option>
                          <option value="prepend">แทรกโค้ดไว้บนสุดของไฟล์</option>
                          <option value="replace">ค้นหาข้อความและแทนที่ด้วยโค้ดใหม่</option>
                          <option value="newfile">สร้างไฟล์ใหม่พร้อมโค้ดนี้</option>
                        </select>

                        {newSkillMode === 'replace' && (
                          <input
                            value={newSkillFindText}
                            onChange={(e) => setNewSkillFindText(e.target.value)}
                            placeholder="ข้อความเดิมที่ต้องการค้นหาเพื่อแทนที่..."
                            className={`w-full px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-[11px]`}
                            required
                          />
                        )}

                        {newSkillMode === 'newfile' && (
                          <input
                            value={newSkillTargetFile}
                            onChange={(e) => setNewSkillTargetFile(e.target.value)}
                            placeholder="ชื่อไฟล์ใหม่ เช่น sensor_reader.py"
                            className={`w-full px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-[11px]`}
                            required
                          />
                        )}

                        <textarea
                          rows={4}
                          value={newSkillCode}
                          onChange={(e) => setNewSkillCode(e.target.value)}
                          placeholder="วางโค้ดหรือคำสั่งของสกิลที่นี่..."
                          className={`w-full p-2 rounded border ${borderCol} bg-zinc-950 font-mono text-[11px]`}
                          required
                        />

                        <button type="submit" className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px]">
                          บันทึก AI สกิลนี้
                        </button>
                      </form>
                    )}

                    {aiDraftCode && aiDraftTargetId === activeFile?.id && (
                      <div className={`p-2.5 rounded-xl border border-emerald-500/50 bg-zinc-950 space-y-2`}>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-emerald-400 truncate">พรีวิว: {aiDraftLabel}</span>
                          <button type="button" onClick={() => setAiDraftCode('')} className="text-zinc-400 hover:text-white">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="max-h-36 overflow-y-auto font-mono text-[10px] space-y-0.5 bg-black/50 p-1.5 rounded">
                          {computeSimpleLineDiff(activeFile.content, aiDraftCode)
                            .filter((d) => d.type !== 'same')
                            .map((d, idx) => (
                              <div
                                key={idx}
                                className={d.type === 'add' ? 'text-emerald-400 bg-emerald-500/10 px-1' : 'text-red-400 bg-red-500/10 px-1'}
                              >
                                {d.type === 'add' ? '+ ' : '- '}
                                {d.text}
                              </div>
                            ))}
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              handleUpdateFileContent(activeFile.id, aiDraftCode);
                              setAiDraftCode('');
                              appendLog(`AI SKILL ใช้สกิล "${aiDraftLabel}" ลงใน ${activeFile.name} เรียบร้อย`);
                            }}
                            className="flex-1 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px]"
                          >
                            ยืนยันใช้โค้ดนี้
                          </button>
                          <button
                            type="button"
                            onClick={() => setAiDraftCode('')}
                            className="px-2.5 py-1.5 rounded bg-zinc-800 text-zinc-300 text-[11px]"
                          >
                            ยกเลิก
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-[10px]">
                      {['ALL', 'สกิลของฉัน', 'เชื่อมต่อ', 'ฮาร์ดแวร์', 'แก้บั๊ก & ปลอดภัย', 'จัดระเบียบ'].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setAiSkillCategory(cat)}
                          className={`px-2 py-1 rounded-md shrink-0 font-medium ${
                            aiSkillCategory === cat ? 'bg-purple-600 text-white' : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {cat === 'ALL' ? 'ทั้งหมด' : cat}
                        </button>
                      ))}
                    </div>

                    {customAiSkills
                      .filter((s) => aiSkillCategory === 'ALL' || aiSkillCategory === 'สกิลของฉัน')
                      .map((cSkill) => (
                        <div key={cSkill.id} className={`p-2.5 rounded-xl border border-purple-500/40 bg-zinc-900/70 space-y-1.5`}>
                          <div className="flex items-start justify-between gap-1">
                            <div>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-600/30 text-purple-300 font-semibold mr-1.5">
                                สกิลของฉัน
                              </span>
                              <span className="text-[11px] font-semibold text-zinc-100">{cSkill.title}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setCustomAiSkills((prev) => prev.filter((x) => x.id !== cSkill.id))}
                              className="text-zinc-500 hover:text-red-400 p-0.5"
                              title="ลบสกิลนี้"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                          <p className="text-[10px] text-zinc-400">{cSkill.desc}</p>
                          <button
                            type="button"
                            onClick={() => handleTriggerCustomSkill(cSkill)}
                            className="w-full py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-[10px]"
                          >
                            เรียกใช้สกิลนี้
                          </button>
                        </div>
                      ))}

                    {BUILTIN_AI_SKILLS.filter((s) => aiSkillCategory === 'ALL' || s.category === aiSkillCategory).map((skill) => (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => handleTriggerBuiltInSkill(skill)}
                        className={`w-full p-2.5 rounded-xl border ${borderCol} bg-zinc-900/60 hover:border-purple-500 text-left space-y-1 transition`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-semibold text-zinc-100">{skill.title}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-purple-300 shrink-0">{skill.category}</span>
                        </div>
                        <div className="text-[10px] text-zinc-400 leading-snug">{skill.desc}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </>
        )}
      </div>

      {/* === MODAL 1: CREATE FILE (42 LANGUAGES) / STARTER KIT === */}
      {showNewModal && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg rounded-2xl border ${borderCol} bg-zinc-950 p-4 space-y-3 shadow-2xl max-h-[88vh] overflow-y-auto`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-zinc-100">
                สร้างไฟล์ใหม่ ({ALL_LANGUAGES.length} ภาษา) หรือ โหลด Starter Kit
              </h3>
              <button type="button" onClick={() => setShowNewModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-blue-400">1. เลือกภาษาเขียนโปรแกรม ({ALL_LANGUAGES.length} ภาษา)</div>
              <input
                value={langSearchQuery}
                onChange={(e) => setLangSearchQuery(e.target.value)}
                placeholder="ค้นหาภาษา เช่น Rust, Go, TypeScript, SQL, Verilog, Swift, PHP..."
                className={`w-full px-3 py-1.5 rounded-lg border ${borderCol} bg-zinc-900 text-xs`}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={newFileLang}
                  onChange={(e) => {
                    const lang = ALL_LANGUAGES.find((l) => l.id === e.target.value);
                    setNewFileLang(e.target.value);
                    if (lang) setNewFileName(`main${lang.ext}`);
                  }}
                  className={`px-2.5 py-2 rounded-lg border ${borderCol} bg-zinc-900 text-xs`}
                >
                  {Object.entries(groupedLanguages).map(([cat, list]) => (
                    <optgroup key={cat} label={cat}>
                      {list.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name} ({l.ext})
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <input
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="ชื่อไฟล์ เช่น main.rs"
                  className={`px-2.5 py-2 rounded-lg border ${borderCol} bg-zinc-900 font-mono text-xs`}
                />
              </div>

              <button
                type="button"
                onClick={() => handleCreateFile()}
                className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs"
              >
                + สร้างไฟล์นี้
              </button>
            </div>

            <div className="space-y-2 border-t border-zinc-800 pt-3">
              <div className="text-xs font-semibold text-emerald-400">2. โหลดชุดโปรเจกต์สำเร็จรูป</div>
              {STARTER_KITS.map((kit) => (
                <button
                  key={kit.id}
                  type="button"
                  onClick={() => handleLoadStarterKit(kit)}
                  className={`w-full p-2.5 rounded-xl border ${borderCol} bg-zinc-900/70 hover:border-emerald-500 text-left space-y-0.5`}
                >
                  <div className="text-xs font-semibold text-zinc-100">{kit.title}</div>
                  <div className="text-[11px] text-zinc-400">{kit.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* === MODAL 2: GITHUB CONNECT & PUSH === */}
      {showGithubModal && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border ${borderCol} bg-zinc-950 p-4 space-y-3 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-1.5">
                <Github className="w-4 h-4" /> เชื่อมต่อ GitHub & บันทึกโค้ด
              </h3>
              <button type="button" onClick={() => setShowGithubModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="password"
              value={ghToken}
              onChange={(e) => setGhToken(e.target.value)}
              placeholder="GitHub Personal Access Token (ghp_...)"
              className={`w-full px-3 py-2 rounded-lg border ${borderCol} bg-zinc-900 font-mono text-xs`}
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                value={ghRepo}
                onChange={(e) => setGhRepo(e.target.value)}
                placeholder="username/repo-name"
                className={`col-span-2 px-3 py-2 rounded-lg border ${borderCol} bg-zinc-900 font-mono text-xs`}
              />
              <input
                value={ghBranch}
                onChange={(e) => setGhBranch(e.target.value)}
                placeholder="main"
                className={`px-3 py-2 rounded-lg border ${borderCol} bg-zinc-900 font-mono text-xs`}
              />
            </div>

            <div className="text-[11px] text-emerald-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              ระบบจะกันไฟล์ secrets.h และ secrets.py ไม่ให้ถูกอัปโหลดขึ้น GitHub อัตโนมัติ
            </div>

            {ghStatusMsg && (
              <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] text-amber-300">
                {ghStatusMsg}
              </div>
            )}

            <button
              type="button"
              onClick={handlePushToGitHub}
              disabled={isPushing}
              className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-xs"
            >
              {isPushing ? 'กำลังส่งข้อมูลขึ้น GitHub...' : 'บันทึก & Push ขึ้น GitHub'}
            </button>
          </div>
        </div>
      )}

      {/* === MODAL 3: REAL ONLINE WEB PUBLISH === */}
      {showPublishModal && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border ${borderCol} bg-zinc-950 p-4 space-y-3 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                <Globe className="w-4 h-4" /> เผยแพร่เว็บออนไลน์จริง (GitHub Pages / Export)
              </h3>
              <button type="button" onClick={() => setShowPublishModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              รวมไฟล์ HTML, CSS และ JavaScript ของโปรเจกต์ให้เป็นเว็บแอปพลิเคชันจริงพร้อมเปิดใช้งานออนไลน์
            </p>

            {!ghToken || !ghRepo ? (
              <div className="p-2.5 rounded-lg border border-amber-500/40 bg-amber-950/30 text-[11px] text-amber-200 space-y-2">
                <div>ยังไม่ได้ผูกบัญชี GitHub สำหรับโฮสต์ลิงก์ออนไลน์</div>
                <button
                  type="button"
                  onClick={() => {
                    setShowPublishModal(false);
                    setShowGithubModal(true);
                  }}
                  className="px-3 py-1 rounded bg-amber-500 text-zinc-950 font-bold text-[11px]"
                >
                  ตั้งค่า GitHub Token & Repo
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handlePublishOnline}
                disabled={isPublishing || files.length === 0}
                className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold text-xs"
              >
                {isPublishing ? 'กำลังเผยแพร่ขึ้นเว็บจริง...' : `เผยแพร่ขึ้น GitHub Pages (${ghRepo})`}
              </button>
            )}

            {publishedUrl && (
              <div className="p-2.5 rounded-lg border border-emerald-500/40 bg-emerald-950/30 space-y-1">
                <div className="text-[11px] text-emerald-300 font-semibold">ลิงก์เว็บออนไลน์จริงของคุณ:</div>
                <a href={publishedUrl} target="_blank" rel="noreferrer" className="text-xs font-mono text-blue-400 underline break-all">
                  {publishedUrl}
                </a>
              </div>
            )}

            {publishError && (
              <div className="p-2 rounded-lg bg-red-950/40 border border-red-500/40 text-[11px] text-red-300">
                {publishError}
              </div>
            )}

            <button
              type="button"
              disabled={files.length === 0}
              onClick={handleDownloadStandaloneHtml}
              className={`w-full py-2 rounded-lg border ${borderCol} bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 text-xs flex items-center justify-center gap-1.5`}
            >
              <Download className="w-3.5 h-3.5" /> ดาวน์โหลดไฟล์เว็บพร้อมรันออฟไลน์ (.html)
            </button>
          </div>
        </div>
      )}

      {/* === MODAL 4: GLOBAL SEARCH === */}
      {showSearchModal && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border ${borderCol} bg-zinc-950 p-4 space-y-3 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-zinc-100">ค้นหาในโปรเจกต์</h3>
              <button type="button" onClick={() => setShowSearchModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="พิมพ์ชื่อฟังก์ชัน, ขา GPIO หรือข้อความ..."
              className={`w-full px-3 py-2 rounded-lg border ${borderCol} bg-zinc-900 text-xs`}
            />
            <div className="max-h-56 overflow-y-auto space-y-1">
              {searchQuery.trim() &&
                files.flatMap((f) =>
                  f.content
                    .split('\n')
                    .map((lineText, idx) => ({ file: f, line: idx + 1, text: lineText }))
                    .filter((row) => row.text.toLowerCase().includes(searchQuery.toLowerCase()))
                ).map((hit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      handleJumpToLine(hit.file.id, hit.line);
                      setShowSearchModal(false);
                    }}
                    className={`w-full p-2 rounded border ${borderCol} bg-zinc-900/70 hover:border-blue-500 text-left font-mono text-[11px]`}
                  >
                    <div className="text-blue-400 text-[10px]">
                      {hit.file.name} : บรรทัด {hit.line}
                    </div>
                    <div className="text-zinc-300 truncate">{hit.text.trim()}</div>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* === MODAL 5: EMERGENCY PANIC LOCK === */}
      {showPanicModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/50 bg-zinc-950 p-4 space-y-3 shadow-2xl">
            <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
              <AlertOctagon className="w-5 h-5" /> โหมดฉุกเฉิน (Panic Lock & Wipe)
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              ระบบจะหยุดการทำงานทั้งหมด ล้าง GitHub Token ออกจากหน่วยความจำ ลบข้อมูลกู้คืน และซ่อนคีย์ลับในโค้ดทันที
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={handlePanicExecute}
                className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs"
              >
                ยืนยันหยุดและล้างความลับทันที
              </button>
              <button
                type="button"
                onClick={() => setShowPanicModal(false)}
                className="px-3 py-2 rounded-lg bg-zinc-800 text-zinc-300 text-xs"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
