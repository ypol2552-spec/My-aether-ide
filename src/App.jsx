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
  Palette,
  Package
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
const BROADCAST_CHANNEL_NAME = 'aether_ide_live_bridge';

function formatTimeNow() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

function getByteSize(str) {
  return new TextEncoder().encode(str || '').length;
}

// === รายการภาษาเขียนโปรแกรม 42 ภาษา ครบทุกสายงาน ===
const EXTRA_LANGUAGES = [
  // 1. Embedded & Hardware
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
    name: 'Rust Embedded (no_std / ESP-RS)',
    ext: '.rs',
    category: 'Embedded & ฮาร์ดแวร์',
    template: `#![no_std]\n#![no_main]\n\nfn main() -> ! {\n    loop {\n        // Embedded Rust main loop\n    }\n}\n`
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

  // 2. Web & Frontend
  {
    id: 'html',
    name: 'HTML5 Web Page',
    ext: '.html',
    category: 'เว็บ & Frontend',
    template: `<!DOCTYPE html>\n<html lang="th">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>Aether Live Web</title>\n  <style>\n    body { font-family: sans-serif; background: #09090b; color: #f4f4f5; padding: 24px; }\n    button { padding: 10px 16px; border-radius: 8px; border: none; background: #2563eb; color: #fff; cursor: pointer; }\n  </style>\n</head>\n<body>\n  <h2>AetherIDE Live Control</h2>\n  <button onclick="sendPin(2, 1)">เปิด GPIO 2 (HIGH)</button>\n  <button onclick="sendPin(2, 0)">ปิด GPIO 2 (LOW)</button>\n  <pre id="log">รอรับข้อมูลจากบอร์ด...</pre>\n  <script>\n    function sendPin(pin, value) {\n      if (window.aetherSendPin) window.aetherSendPin(pin, value);\n      window.parent.postMessage({ source: 'aether-web-bridge', type: 'SET_PIN', pin, value }, '*');\n    }\n    window.addEventListener('message', (e) => {\n      if (e.data && e.data.source === 'aether-board-sim') {\n        document.getElementById('log').textContent = JSON.stringify(e.data, null, 2);\n      }\n    });\n  </script>\n</body>\n</html>\n`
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
    template: `const bc = new BroadcastChannel('aether_ide_live_bridge');\n\nbc.onmessage = (event) => {\n  console.log('Received from IDE:', event.data);\n};\n`
  },
  {
    id: 'typescript',
    name: 'TypeScript (TS)',
    ext: '.ts',
    category: 'เว็บ & Frontend',
    template: `interface SensorPacket {\n  pin: number;\n  value: number;\n  timestamp: number;\n}\n\nfunction parsePacket(pkt: SensorPacket): string {\n  return \`GPIO \${pkt.pin} = \${pkt.value}\`;\n}\n`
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
    template: `type Device {\n  id: ID!\n  board: String!\n  online: Boolean!\n}\n\ntype Query {\n  devices: [Device!]!\n}\n`
  },

  // 3. Backend & General Purpose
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

  // 4. Systems, Shell & Data
  {
    id: 'sql',
    name: 'SQL (PostgreSQL / SQLite)',
    ext: '.sql',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `CREATE TABLE telemetry (\n  id INTEGER PRIMARY KEY,\n  pin INTEGER NOT NULL,\n  val REAL NOT NULL,\n  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);\n`
  },
  {
    id: 'bash',
    name: 'Bash / Shell Script',
    ext: '.sh',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `#!/usr/bin/env bash\nset -euo pipefail\n\necho "Deploying AetherIDE project..."\n`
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
    template: `name: Build and Deploy\non: [push]\njobs:\n  build:\n    runs-on: ubuntu-latest\n`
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
    template: `# เอกสารโปรเจกต์\n\n- บอร์ด: ยังไม่ได้เลือก\n- สถานะ: พร้อมทดสอบ\n`
  },
  {
    id: 'dockerfile',
    name: 'Dockerfile',
    ext: '.dockerfile',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN npm install && npm run build\n`
  },
  {
    id: 'makefile',
    name: 'Makefile',
    ext: '.mk',
    category: 'ระบบ, Shell & ข้อมูล',
    template: `all:\n\t@echo "Building firmware..."\n\nclean:\n\trm -rf build/\n`
  },

  // 5. Graphics & Shaders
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

// === แคตตาล็อกส่วนเสริมสไตล์ VS Code (24 Extensions พร้อมระบบติดตั้งและรันจริง) ===
const VSCODE_EXTENSIONS_CATALOG = [
  {
    id: 'aether.newtab-bridge',
    name: 'Aether Live Tab Bridge SDK',
    publisher: 'aether-official',
    version: '2.4.0',
    category: 'เว็บ/UI',
    badgeColor: 'bg-blue-600',
    shortIcon: 'BR',
    desc: 'แทรกสคริปต์เชื่อมต่อแท็บใหม่ ↔ บอร์ดฮาร์ดแวร์แบบสองทาง (BroadcastChannel)',
    actionLabel: 'แทรกโค้ดเชื่อมต่อแท็บใหม่',
    targetLang: 'html',
    defaultFileName: 'bridge.html',
    snippet: `<script>\n  const aetherBus = new BroadcastChannel('aether_ide_live_bridge');\n  window.aetherSendPin = (pin, value) => {\n    aetherBus.postMessage({ source: 'aether-web-bridge', type: 'SET_PIN', pin, value });\n  };\n  aetherBus.onmessage = (e) => console.log('จากบอร์ด:', e.data);\n</script>\n`
  },
  {
    id: 'esbenp.prettier-vscode',
    name: 'Prettier - Code Formatter',
    publisher: 'esbenp',
    version: '11.0.0',
    category: 'เครื่องมือ',
    badgeColor: 'bg-pink-600',
    shortIcon: 'PR',
    desc: 'จัดระเบียบย่อหน้า วงเล็บ และช่องว่างของไฟล์โค้ดปัจจุบันให้อ่านง่ายอัตโนมัติ',
    actionLabel: 'จัดรูปแบบโค้ดไฟล์นี้ทันที',
    actionType: 'FORMAT_CODE'
  },
  {
    id: 'platformio.platformio-ide',
    name: 'PlatformIO & ESP-IDF Pro',
    publisher: 'platformio',
    version: '3.3.4',
    category: 'ฮาร์ดแวร์',
    badgeColor: 'bg-orange-600',
    shortIcon: 'PIO',
    desc: 'ชุดคำสั่ง Wi-Fi, WebServer, PWM และ Dual-Core Task สำหรับ ESP32 / STM32',
    actionLabel: 'แทรกโค้ด ESP32 Wi-Fi + WebServer',
    targetLang: 'cpp',
    defaultFileName: 'esp32_wifi.cpp',
    snippet: `#include <WiFi.h>\n#include <WebServer.h>\n\nWebServer server(80);\n\nvoid initNetwork(const char* ssid, const char* pass) {\n  WiFi.begin(ssid, pass);\n  while (WiFi.status() != WL_CONNECTED) { delay(250); }\n  server.on("/status", []() { server.send(200, "application/json", "{\\"ok\\":true}"); });\n  server.begin();\n}\n`
  },
  {
    id: 'ms-vscode.cpptools',
    name: 'C/C++ IntelliSense & Memory Guard',
    publisher: 'ms-vscode',
    version: '1.22.1',
    category: 'ภาษา',
    badgeColor: 'bg-sky-600',
    shortIcon: 'C++',
    desc: 'ตัวช่วยเขียน C/C++ Embedded พร้อมเทมเพลต Interrupt, I2C และ SPI',
    actionLabel: 'แทรกเทมเพลต I2C + Interrupt',
    targetLang: 'cpp',
    defaultFileName: 'i2c_driver.cpp',
    snippet: `#include <Wire.h>\n\nvolatile bool irqTriggered = false;\nvoid IRAM_ATTR onHardwareIrq() { irqTriggered = true; }\n\nvoid setupI2C() {\n  Wire.begin(21, 22);\n  attachInterrupt(digitalPinToInterrupt(4), onHardwareIrq, RISING);\n}\n`
  },
  {
    id: 'ms-python.python',
    name: 'Python & MicroPython Pack',
    publisher: 'ms-python',
    version: '2026.2.0',
    category: 'ภาษา',
    badgeColor: 'bg-yellow-600',
    shortIcon: 'PY',
    desc: 'ชุดคำสั่ง Python 3, AsyncIO และ MicroPython PWM / ADC สำหรับบอร์ดไมโครคอนโทรลเลอร์',
    actionLabel: 'แทรกโค้ด MicroPython PWM + ADC',
    targetLang: 'micropython',
    defaultFileName: 'sensor_pwm.py',
    snippet: `from machine import Pin, PWM, ADC\nimport time\n\npwm = PWM(Pin(2), freq=1000)\nadc = ADC(Pin(34))\nadc.atten(ADC.ATTN_11DB)\n\nwhile True:\n    val = adc.read()\n    pwm.duty(val >> 2)\n    time.sleep_ms(50)\n`
  },
  {
    id: 'bradlc.vscode-tailwindcss',
    name: 'Tailwind CSS IntelliSense',
    publisher: 'tailwindlabs',
    version: '0.14.0',
    category: 'เว็บ/UI',
    badgeColor: 'bg-cyan-600',
    shortIcon: 'TW',
    desc: 'สร้างหน้าแดชบอร์ดควบคุมบอร์ดด้วย Tailwind CSS พร้อมกริดและปุ่มกดสำเร็จรูป',
    actionLabel: 'สร้างหน้าแดชบอร์ด Tailwind',
    targetLang: 'html',
    defaultFileName: 'dashboard.html',
    snippet: `<!DOCTYPE html>\n<html><head><meta charset="UTF-8"><script src="https://cdn.tailwindcss.com"></script></head>\n<body class="bg-zinc-950 text-white p-6">\n  <div class="max-w-md mx-auto rounded-2xl border border-zinc-800 bg-zinc-900 p-5 space-y-4">\n    <h1 class="text-lg font-bold text-blue-400">IoT Control Panel</h1>\n    <div class="grid grid-cols-2 gap-3">\n      <button onclick="window.aetherSendPin?.(2,1)" class="py-2 rounded-lg bg-emerald-600 font-semibold">เปิดไฟ LED</button>\n      <button onclick="window.aetherSendPin?.(2,0)" class="py-2 rounded-lg bg-red-600 font-semibold">ปิดไฟ LED</button>\n    </div>\n  </div>\n</body></html>\n`
  },
  {
    id: 'ritwickdey.liveserver',
    name: 'Live Server & Hot Reload',
    publisher: 'ritwickdey',
    version: '5.7.9',
    category: 'เว็บ/UI',
    badgeColor: 'bg-purple-600',
    shortIcon: 'LS',
    desc: 'เปิดหน้าเว็บพรีวิวและซิงค์การแก้ไขโค้ดไปยังแท็บเบราว์เซอร์ใหม่ทันที',
    actionLabel: 'เปิดแท็บพรีวิว Live Server',
    actionType: 'OPEN_NEW_TAB'
  },
  {
    id: 'rust-lang.rust-analyzer',
    name: 'rust-analyzer (Embedded HAL)',
    publisher: 'rust-lang',
    version: '0.4.21',
    category: 'ภาษา',
    badgeColor: 'bg-amber-700',
    shortIcon: 'RS',
    desc: 'รองรับภาษา Rust ระบบฝังตัว no_std, การจัดการหน่วยความจำปลอดภัยและ Struct',
    actionLabel: 'แทรกโค้ด Rust RingBuffer',
    targetLang: 'rust_embedded',
    defaultFileName: 'ring_buffer.rs',
    snippet: `pub struct RingBuffer<const N: usize> {\n    buf: [u8; N],\n    head: usize,\n}\n\nimpl<const N: usize> RingBuffer<N> {\n    pub const fn new() -> Self { Self { buf: [0; N], head: 0 } }\n}\n`
  },
  {
    id: 'golang.go',
    name: 'Go (Golang) WebSocket Server',
    publisher: 'golang',
    version: '0.44.0',
    category: 'ภาษา',
    badgeColor: 'bg-teal-600',
    shortIcon: 'GO',
    desc: 'เทมเพลต Go HTTP API และ Concurrent Worker สำหรับรับข้อมูลจากบอร์ด IoT',
    actionLabel: 'แทรกโค้ด Go HTTP Telemetry',
    targetLang: 'go',
    defaultFileName: 'server.go',
    snippet: `package main\n\nimport (\n\t"fmt"\n\t"net/http"\n)\n\nfunc main() {\n\thttp.HandleFunc("/telemetry", func(w http.ResponseWriter, r *http.Request) {\n\t\tfmt.Fprintf(w, "OK")\n\t})\n\thttp.ListenAndServe(":8080", nil)\n}\n`
  },
  {
    id: 'dsznajder.es7-react-js-snippets',
    name: 'TypeScript & React Hooks Pack',
    publisher: 'dsznajder',
    version: '4.4.3',
    category: 'ภาษา',
    badgeColor: 'bg-indigo-600',
    shortIcon: 'TSX',
    desc: 'ชุดคำสั่ง React Hooks, TypeScript Interfaces และ Custom BroadcastChannel Hook',
    actionLabel: 'แทรก Hook เชื่อมต่อแท็บ React',
    targetLang: 'tsx',
    defaultFileName: 'useBridge.tsx',
    snippet: `import { useEffect, useState } from 'react';\n\nexport function useAetherBridge() {\n  const [lastMsg, setLastMsg] = useState<any>(null);\n  useEffect(() => {\n    const bc = new BroadcastChannel('aether_ide_live_bridge');\n    bc.onmessage = (e) => setLastMsg(e.data);\n    return () => bc.close();\n  }, []);\n  return lastMsg;\n}\n`
  },
  {
    id: 'zhuangtongfa.material-theme',
    name: 'One Dark Pro (Editor Theme)',
    publisher: 'binaryify',
    version: '3.17.0',
    category: 'ธีม',
    badgeColor: 'bg-slate-700',
    shortIcon: 'ODP',
    desc: 'ธีมยอดนิยมอันดับ 1 ของ VS Code พื้นหลังโทนเทาเข้มสบายตาพร้อมตัวอักษรคมชัด',
    actionLabel: 'ใช้ธีม One Dark Pro',
    actionType: 'THEME_ONEDARK'
  },
  {
    id: 'dracula-theme.theme-dracula',
    name: 'Dracula Official (Editor Theme)',
    publisher: 'dracula-theme',
    version: '2.25.1',
    category: 'ธีม',
    badgeColor: 'bg-fuchsia-700',
    shortIcon: 'DRC',
    desc: 'ธีมสีม่วงเข้มคอนทราสต์สูง สำหรับเขียนโค้ดต่อเนื่องในที่แสงน้อย',
    actionLabel: 'ใช้ธีม Dracula Official',
    actionType: 'THEME_DRACULA'
  },
  {
    id: 'monokai.theme-monokai-pro',
    name: 'Monokai Pro (Editor Theme)',
    publisher: 'monokai',
    version: '1.2.3',
    category: 'ธีม',
    badgeColor: 'bg-yellow-700',
    shortIcon: 'MNK',
    desc: 'ธีมสีคลาสสิกโทนอุ่น ช่วยแยกโครงสร้างฟังก์ชันและตัวแปรชัดเจน',
    actionLabel: 'ใช้ธีม Monokai Pro',
    actionType: 'THEME_MONOKAI'
  },
  {
    id: 'github.github-vscode-theme',
    name: 'GitHub Dark Default (Theme)',
    publisher: 'GitHub',
    version: '6.3.5',
    category: 'ธีม',
    badgeColor: 'bg-zinc-700',
    shortIcon: 'GH',
    desc: 'ธีมสีดำสนิทมาตรฐาน GitHub ความคมชัดสูงระดับ OLED',
    actionLabel: 'ใช้ธีม GitHub Dark',
    actionType: 'THEME_DEFAULT'
  },
  {
    id: 'mtxr.sqltools',
    name: 'SQLTools & Database Schema',
    publisher: 'mtxr',
    version: '0.28.3',
    category: 'ภาษา',
    badgeColor: 'bg-emerald-700',
    shortIcon: 'SQL',
    desc: 'ชุดคำสั่งสร้างตารางฐานข้อมูล IoT Logs, Index และ Query วิเคราะห์ข้อมูล',
    actionLabel: 'แทรกโครงสร้างตาราง SQL',
    targetLang: 'sql',
    defaultFileName: 'schema.sql',
    snippet: `CREATE TABLE device_logs (\n  id SERIAL PRIMARY KEY,\n  device_id VARCHAR(64) NOT NULL,\n  gpio_pin INT NOT NULL,\n  state_val INT NOT NULL,\n  logged_at TIMESTAMP DEFAULT NOW()\n);\nCREATE INDEX idx_device_time ON device_logs(device_id, logged_at DESC);\n`
  },
  {
    id: 'eriklynd.json-tools',
    name: 'JSON Validator & Pretty Print',
    publisher: 'eriklynd',
    version: '1.0.2',
    category: 'เครื่องมือ',
    badgeColor: 'bg-lime-700',
    shortIcon: '{}',
    desc: 'ตรวจสอบความถูกต้องและจัดเรียงไฟล์ JSON ให้สวยงามในคลิกเดียว',
    actionLabel: 'จัดเรียงไฟล์ JSON ปัจจุบัน',
    actionType: 'FORMAT_JSON'
  },
  {
    id: 'ms-azuretools.vscode-docker',
    name: 'Docker & Container DevOps',
    publisher: 'ms-azuretools',
    version: '1.29.3',
    category: 'เครื่องมือ',
    badgeColor: 'bg-blue-700',
    shortIcon: 'DKR',
    desc: 'สร้าง Dockerfile และ Docker Compose สำหรับรันเซิร์ฟเวอร์ WebSocket / MQTT',
    actionLabel: 'แทรก Dockerfile โปรเจกต์',
    targetLang: 'dockerfile',
    defaultFileName: 'Dockerfile',
    snippet: `FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --only=production\nCOPY . .\nEXPOSE 8080\nCMD ["node", "server.js"]\n`
  },
  {
    id: 'slevesque.shader',
    name: 'GLSL 60FPS Shader Lab',
    publisher: 'slevesque',
    version: '1.1.5',
    category: 'เว็บ/UI',
    badgeColor: 'bg-violet-600',
    shortIcon: 'GL',
    desc: 'ชุดคำสั่ง Fragment Shader 60FPS สำหรับงานกราฟิกแอนิเมชันบนเว็บ',
    actionLabel: 'แทรกโค้ด GLSL Wave Shader',
    targetLang: 'glsl',
    defaultFileName: 'wave.glsl',
    snippet: `precision highp float;\nuniform float u_time;\nuniform vec2 u_resolution;\nvoid main() {\n  vec2 uv = gl_FragCoord.xy / u_resolution.xy;\n  float wave = 0.5 + 0.5 * sin(u_time * 3.0 + uv.x * 10.0);\n  gl_FragColor = vec4(0.1, wave * 0.7, 1.0, 1.0);\n}\n`
  },
  {
    id: 'mshr-h.veriloghdl',
    name: 'Verilog & FPGA Logic Pack',
    publisher: 'mshr-h',
    version: '1.15.4',
    category: 'ฮาร์ดแวร์',
    badgeColor: 'bg-rose-700',
    shortIcon: 'HDL',
    desc: 'เทมเพลตวงจรดิจิทัล PWM Generator และ UART สำหรับบอร์ด FPGA',
    actionLabel: 'แทรกโมดูล Verilog PWM',
    targetLang: 'verilog',
    defaultFileName: 'pwm_gen.v',
    snippet: `module pwm_gen (\n    input wire clk,\n    input wire [7:0] duty,\n    output reg pwm_out\n);\n    reg [7:0] cnt = 8'd0;\n    always @(posedge clk) begin\n        cnt <= cnt + 8'd1;\n        pwm_out <= (cnt < duty);\n    end\nendmodule\n`
  },
  {
    id: 'sumneko.lua',
    name: 'Lua & NodeMCU Embedded',
    publisher: 'sumneko',
    version: '3.13.0',
    category: 'ภาษา',
    badgeColor: 'bg-indigo-700',
    shortIcon: 'LUA',
    desc: 'ชุดคำสั่ง Lua สำหรับควบคุม Wi-Fi และ Timer บนชิป ESP8266/NodeMCU',
    actionLabel: 'แทรกโค้ด Lua Timer + Wi-Fi',
    targetLang: 'lua',
    defaultFileName: 'init.lua',
    snippet: `wifi.setmode(wifi.STATION)\ntmr.create():alarm(1000, tmr.ALARM_AUTO, function()\n  print("Heap:", node.heap())\nend)\n`
  },
  {
    id: 'dart-code.flutter',
    name: 'Dart & Flutter Mobile IoT',
    publisher: 'Dart-Code',
    version: '3.102.0',
    category: 'ภาษา',
    badgeColor: 'bg-sky-500',
    shortIcon: 'FLT',
    desc: 'เทมเพลตแอปมือถือ Flutter เชื่อมต่อ WebSocket ควบคุมบอร์ดฮาร์ดแวร์',
    actionLabel: 'แทรกโค้ด Dart WebSocket Client',
    targetLang: 'dart',
    defaultFileName: 'iot_client.dart',
    snippet: `import 'dart:io';\n\nFuture<void> connectBoard(String url) async {\n  final ws = await WebSocket.connect(url);\n  ws.add('{"pin":2,"value":1}');\n}\n`
  },
  {
    id: 'vscjava.vscode-java-pack',
    name: 'Java & Spring IoT Gateway',
    publisher: 'vscjava',
    version: '0.29.0',
    category: 'ภาษา',
    badgeColor: 'bg-red-700',
    shortIcon: 'JV',
    desc: 'ชุดคำสั่ง Java Socket & JSON สำหรับรับส่งข้อมูลจากไมโครคอนโทรลเลอร์',
    actionLabel: 'แทรกคลาส Java Serial/Socket',
    targetLang: 'java',
    defaultFileName: 'Gateway.java',
    snippet: `import java.net.*;\n\npublic class Gateway {\n    public static void main(String[] args) throws Exception {\n        ServerSocket server = new ServerSocket(9000);\n        System.out.println("Listening on 9000");\n    }\n}\n`
  },
  {
    id: 'aether.secret-shield',
    name: 'Secret & Token Shield Pro',
    publisher: 'aether-security',
    version: '1.8.0',
    category: 'เครื่องมือ',
    badgeColor: 'bg-amber-600',
    shortIcon: 'SEC',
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
    badgeColor: 'bg-emerald-600',
    shortIcon: 'BND',
    desc: 'รวมไฟล์ HTML/CSS/JS ทั้งหมดเป็นไฟล์เดียวพร้อมนำไปเปิดบนมือถือหรือโฮสต์จริง',
    actionLabel: 'ดาวน์โหลดไฟล์เว็บ (.html)',
    actionType: 'EXPORT_HTML'
  }
];

// === ศูนย์เชื่อมต่อและตรวจสอบการรับ-ส่งข้อมูลจริง + เปิดแท็บใหม่เชื่อมต่อโค้ด ===
function SystemConnectHub({
  borderCol = 'border-zinc-800',
  boardId = '',
  files = [],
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

  const [channel, setChannel] = useState('none'); // 'none' | 'newtab' | 'usb' | 'wifi' | 'bridge'
  const [hwConnected, setHwConnected] = useState(false);
  const [hwStatusText, setHwStatusText] = useState('ยังไม่ได้เลือกช่องทางเชื่อมต่อ (Default)');
  const [wsEndpoint, setWsEndpoint] = useState('');
  const [wsSocket, setWsSocket] = useState(null);

  const [checking, setChecking] = useState(false);
  const [lastCheckTime, setLastCheckTime] = useState(null);
  const [networkRttMs, setNetworkRttMs] = useState(null);
  const [bridgeRttMs, setBridgeRttMs] = useState(null);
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
        setHwStatusText('เบราว์เซอร์นี้ (เช่น Safari บน iPad) ไม่รองรับ WebSerial USB โดยตรง กรุณาใช้ "แท็บใหม่" หรือ "Wi-Fi WS"');
        onPushPacket?.('ERR', 'navigator.serial not supported on this browser');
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
          setHwStatusText(`ไม่สามารถติดต่อ ${wsEndpoint} ได้ (ตรวจสอบ IP หรือพอร์ตบอร์ด)`);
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
      onPushPacket?.('BRIDGE', `Linked ${boardProfile.pcbTitle} (${wiring.length} active pins)`);
      onLogTerminal?.(`BRIDGE เชื่อมต่อ ${boardProfile.pcbTitle} เข้ากับหน้าเว็บแล้ว`);
    }
  };

  const runRealDiagnostic = useCallback(async () => {
    setChecking(true);

    // 1. ทดสอบ GitHub API จริง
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

    // 2. ทดสอบส่งข้อมูล Iframe ในหน้านี้
    const hasHtml = files.some((f) => f.langId === 'html' || f.name.endsWith('.html'));
    if (hasHtml && previewIframeRef?.current?.contentWindow) {
      const tBr0 = performance.now();
      const nonce = Math.random().toString(36).slice(2, 8);
      const payload = JSON.stringify({ source: 'aether-board-sim', type: 'PING_HANDSHAKE', nonce });
      previewIframeRef.current.contentWindow.postMessage(JSON.parse(payload), '*');
      const brMs = Math.max(1, Math.round(performance.now() - tBr0));
      setBridgeRttMs(brMs);
      onPushPacket?.('TX → IFRAME', payload);
    } else {
      setBridgeRttMs(null);
    }

    // 3. ทดสอบ Ping ข้ามไปยังแท็บใหม่ด้วย
    onPingNewTab?.();

    setLastCheckTime(formatTimeNow());
    setChecking(false);
  }, [files, previewIframeRef, onPushPacket, onPingNewTab]);

  const handleSendRealTestPacket = () => {
    if (!hasBoard || testPin === '') return;
    const pinNum = Number(testPin);
    const valNum = Number(testValue);

    if (typeof setWiring === 'function') {
      setWiring((prev) => {
        const exists = prev.some((w) => Number(w.pin) === pinNum);
        if (exists) {
          return prev.map((w) => (Number(w.pin) === pinNum ? { ...w, value: valNum } : w));
        }
        return [
          ...prev,
          { id: `io_${Date.now()}`, type: 'led', pin: pinNum, label: `GPIO ${pinNum}`, value: valNum }
        ];
      });
    }

    const packetObj = { source: 'aether-board-sim', type: 'SET_PIN', pin: pinNum, value: valNum, ts: Date.now() };
    const packetStr = JSON.stringify(packetObj);

    // ส่งออกไปยัง WebSocket ถ้าเชื่อมต่ออยู่
    if (wsSocket && wsSocket.readyState === WebSocket.OPEN) {
      wsSocket.send(packetStr);
      onPushPacket?.('WS TX →', packetStr);
    }

    // ส่งออกไปยังแท็บใหม่ผ่าน BroadcastChannel
    try {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.postMessage({
        source: 'aether-board-sim',
        type: 'SYNC_STATE',
        sensors: { [pinNum]: valNum },
        packet: packetObj,
        ts: Date.now()
      });
      bc.close();
      onPushPacket?.('TAB TX →', packetStr);
    } catch {}

    // ส่งออกไปยัง Iframe พรีวิวในหน้า
    if (previewIframeRef?.current?.contentWindow) {
      previewIframeRef.current.contentWindow.postMessage(
        { source: 'aether-board-sim', sensors: { [pinNum]: valNum }, tick: Date.now() },
        '*'
      );
    }

    if (!simRunning && typeof setSimRunning === 'function') {
      setSimRunning(true);
    }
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

  const hasHtmlFile = files.some((f) => f.langId === 'html' || f.name.endsWith('.html'));
  const savedGhToken = typeof localStorage !== 'undefined' ? localStorage.getItem('aether_gh_token') || '' : '';

  const diagnosticItems = [
    {
      status: externalTabConnected ? 'pass' : 'idle',
      title: '1. การเชื่อมต่อแท็บใหม่ (New Tab Bridge)',
      detail: externalTabConnected
        ? `เชื่อมต่อแท็บใหม่สำเร็จ${externalTabPingMs !== null ? ` (${externalTabPingMs} ms)` : ''} • ตอบกลับล่าสุด ${externalTabLastSeen || ''}`
        : 'ยังไม่เปิดแท็บใหม่ — กดปุ่ม "เปิดระบบโค้ดในแท็บใหม่" ด้านล่าง'
    },
    {
      status: hasBoard ? (hwConnected ? 'pass' : 'warn') : 'idle',
      title: '2. สถานะบอร์ดฮาร์ดแวร์',
      detail: !hasBoard
        ? 'ยังไม่เลือกบอร์ด (Default) — เลือกได้ในแท็บ "บอร์ด & กราฟ"'
        : hwConnected
        ? `${boardProfile.pcbTitle} เชื่อมต่อแล้ว (${wiring.length} อุปกรณ์ต่อสาย)`
        : `เลือก ${boardProfile.pcbTitle} แล้ว`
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
      {/* 1. การ์ดเปิดระบบโค้ดในแท็บใหม่ & เชื่อมต่อสองทาง */}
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

        <p className="text-[10px] text-zinc-300 leading-relaxed">
          เปิดหน้าเว็บ/โค้ดของคุณในแท็บเบราว์เซอร์ใหม่ และรับ-ส่งข้อมูลข้ามแท็บกับบอร์ดและ IDE นี้แบบเรียลไทม์
        </p>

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
            <RefreshCw className="w-3 h-3 text-emerald-400" /> ซิงค์โค้ดไปแท็บใหม่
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

      {/* 2. ตรวจสอบการเชื่อมต่อจริง */}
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

      {/* 3. เลือกช่องทางเชื่อมต่อฮาร์ดแวร์ */}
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

      {/* 4. ทดสอบส่งข้อมูลจริง (Packet TX/RX) */}
      <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/60 space-y-2`}>
        <div className="text-[11px] font-semibold text-zinc-200 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-amber-400" />
          ทดสอบส่งข้อมูลจริง (Packet TX/RX)
        </div>

        {/* ส่งข้อความ/คำสั่งตรงไปแท็บใหม่ */}
        <form onSubmit={handleSendCustomMessageToNewTab} className="flex items-center gap-1.5">
          <input
            value={customMsg}
            onChange={(e) => setCustomMsg(e.target.value)}
            placeholder="ส่งข้อความ/JSON ไปแท็บใหม่..."
            className={`flex-1 min-w-0 px-2 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-[11px]`}
          />
          <button
            type="submit"
            className="px-2.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[11px] shrink-0"
          >
            ส่ง
          </button>
        </form>

        {/* ส่งค่าขา GPIO */}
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
  // === Layout & Theme State ===
  const [darkMode, setDarkMode] = useState(true);
  const [editorTheme, setEditorTheme] = useState('default'); // 'default' | 'onedark' | 'dracula' | 'monokai'
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [leftTab, setLeftTab] = useState('files');
  const [rightTab, setRightTab] = useState('debug');
  const [bottomTab, setBottomTab] = useState('terminal');

  // === Project Files & Editor State (เริ่มต้นว่างเปล่า 0 ไฟล์) ===
  const [files, setFiles] = useState([]);
  const [activeFileId, setActiveFileId] = useState(null);
  const [activeHtmlPage, setActiveHtmlPage] = useState('');
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [intellisenseLevel, setIntellisenseLevel] = useState('ALL');
  const [showSuggestions, setShowSuggestions] = useState(false);

  // === VS Code Extensions State (โหลดจาก localStorage) ===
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

  // === Hardware Board & Wiring State (ค่าเริ่มต้น = ยังไม่เลือกบอร์ด) ===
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

  // === AI Skill Diff State ===
  const [aiDraftCode, setAiDraftCode] = useState('');
  const [aiDraftTargetId, setAiDraftTargetId] = useState(null);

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

  // === สร้างเอกสารสำหรับแท็บใหม่พร้อมสคริปต์เชื่อมต่อ BroadcastChannel สองทาง ===
  const buildNewTabBridgeDocument = useCallback(() => {
    const sensorsMap = {};
    wiring.forEach((w) => {
      sensorsMap[Number(w.pin)] = Number(w.value || 0);
    });
    const hasHtml = files.some((f) => f.langId === 'html' || f.name.endsWith('.html'));
    const baseHtml = hasHtml
      ? buildLinkedWebSrcDoc(files, activeHtmlPage, sensorsMap, true)
      : `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AetherIDE New Tab Live Bridge</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #09090b; color: #f4f4f5; padding: 20px; }
    .card { max-width: 720px; margin: 0 auto 16px; background: #121216; border: 1px solid #27272a; border-radius: 14px; padding: 16px; }
    .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    button { padding: 8px 14px; border-radius: 8px; border: none; background: #2563eb; color: #fff; font-weight: 600; cursor: pointer; }
    button.off { background: #dc2626; }
    button.sec { background: #27272a; }
    input, select { padding: 8px 10px; border-radius: 8px; border: 1px solid #3f3f46; background: #09090b; color: #fff; font-family: monospace; }
    pre { background: #050507; border: 1px solid #27272a; border-radius: 10px; padding: 12px; overflow-x: auto; font-size: 12px; color: #a1a1aa; max-height: 220px; }
    .badge { display: inline-block; padding: 3px 8px; border-radius: 999px; font-size: 11px; background: rgba(16,185,129,0.18); color: #34d399; font-weight: 700; }
  </style>
</head>
<body>
  <div class="card">
    <div class="row" style="justify-content: space-between;">
      <strong>AetherIDE — ระบบเชื่อมต่อโค้ดในแท็บใหม่</strong>
      <span class="badge">CONNECTED TO IDE</span>
    </div>
    <p style="font-size: 13px; color: #a1a1aa;">แท็บนี้เชื่อมต่อกับหน้าหลัก AetherIDE ผ่าน BroadcastChannel เรียบร้อยแล้ว สามารถส่งคำสั่ง GPIO หรือข้อความกลับไปที่ IDE ได้ทันที</p>
    <div class="row">
      <label style="font-size:12px;">ขา GPIO:</label>
      <input id="pinInput" type="number" value="2" min="0" max="48" style="width:72px;" />
      <button onclick="sendPin(1)">ส่ง HIGH (1)</button>
      <button class="off" onclick="sendPin(0)">ส่ง LOW (0)</button>
      <button class="sec" onclick="sendPing()">Ping IDE</button>
    </div>
    <div class="row" style="margin-top:10px;">
      <input id="msgInput" placeholder="พิมพ์ข้อความหรือ JSON ส่งกลับไปที่ AetherIDE..." style="flex:1; min-width:200px;" />
      <button onclick="sendCustom()">ส่งข้อความ</button>
    </div>
  </div>
  <div class="card">
    <strong style="font-size:13px;">โค้ดล่าสุดจาก IDE (<span id="fileName">${activeFile?.name || 'ยังไม่มีไฟล์'}</span>)</strong>
    <pre id="codeView">${(activeFile?.content || '// สร้างไฟล์ใน AetherIDE แล้วกด "ซิงค์โค้ดไปแท็บใหม่"').replace(/</g, '&lt;')}</pre>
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
    } else if (d.type === 'HOT_SYNC_CODE') {
      const fn = document.getElementById('fileName');
      const cv = document.getElementById('codeView');
      if (fn) fn.textContent = d.fileName || 'code';
      if (cv) cv.textContent = d.code || '';
      logLine('SYNC <- อัปเดตโค้ดล่าสุดจาก IDE (' + (d.fileName || '') + ')');
    } else if (d.source === 'aether-board-sim') {
      window.dispatchEvent(new MessageEvent('message', { data: d }));
      logLine('RX <- IDE: ' + JSON.stringify(d));
    }
  };
  window.addEventListener('message', function(ev) {
    if (ev.data && ev.data.source === 'aether-web-bridge') {
      bc.postMessage(ev.data);
    }
  });
  bc.postMessage({ source: 'aether-web-bridge', type: 'TAB_HELLO', ts: Date.now() });
})();
</script>`;

    return baseHtml.includes('</body>')
      ? baseHtml.replace('</body>', `${bridgeScript}\n</body>`)
      : `${baseHtml}\n${bridgeScript}`;
  }, [files, activeHtmlPage, wiring, activeFile]);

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
    const hasHtml = files.some((f) => f.langId === 'html' || f.name.endsWith('.html'));
    try {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      if (hasHtml) {
        bc.postMessage({
          source: 'aether-board-sim',
          type: 'HOT_SYNC_HTML',
          html: buildNewTabBridgeDocument(),
          ts: Date.now()
        });
      } else {
        bc.postMessage({
          source: 'aether-board-sim',
          type: 'HOT_SYNC_CODE',
          fileName: activeFile?.name || 'ไม่มีไฟล์',
          code: activeFile?.content || '',
          ts: Date.now()
        });
      }
      bc.close();
      pushPacketFeed('TAB SYNC →', `ซิงค์โค้ดล่าสุด (${activeFile?.name || 'Project'}) ไปแท็บใหม่`);
      appendLog('TAB ซิงค์โค้ดล่าสุดไปยังแท็บใหม่เรียบร้อย');
    } catch {}
  }, [files, activeFile, buildNewTabBridgeDocument, pushPacketFeed, appendLog]);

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
          const rtt = lastPingStartRef.current
            ? Math.max(1, Math.round(performance.now() - lastPingStartRef.current))
            : 1;
          setExternalTabPingMs(rtt);
          pushPacketFeed('TAB PONG ←', `แท็บใหม่ตอบกลับใน ${rtt} ms`);
        } else if (data.type === 'SET_PIN') {
          const p = Number(data.pin);
          const v = Number(data.value);
          setWiring((prev) => {
            const exists = prev.some((w) => Number(w.pin) === p);
            if (exists) {
              return prev.map((w) => (Number(w.pin) === p ? { ...w, value: v } : w));
            }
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

  // โหลดข้อมูลกู้คืนเฉพาะเมื่อมีไฟล์ถูกบันทึกไว้จริง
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

  // === Real-Time Diagnostics, Pin Conflicts, Memory & Security Score ===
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
    return {
      total,
      secretScore,
      injectionScore,
      sandboxScore: 100,
      storageScore: 95,
      hwScore,
      unredactedCount: unredactedSecrets.length
    };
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
        if (serialLog && nextTick % 2 === 0) {
          appendLog(`SERIAL ${serialLog}`);
        }
        const sensorsMap = {};
        nextWiring.forEach((w) => {
          sensorsMap[Number(w.pin)] = Number(w.value || 0);
        });
        if (previewIframeRef.current?.contentWindow) {
          previewIframeRef.current.contentWindow.postMessage(
            { source: 'aether-board-sim', sensors: sensorsMap, tick: nextTick },
            '*'
          );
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
          if (exists) {
            return prev.map((w) => (Number(w.pin) === p ? { ...w, value: v } : w));
          }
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

    const totalBytes = files.reduce((sum, f) => sum + getByteSize(f.content), 0);
    const boardLabel = boardId ? getBoardHardwareProfile(boardId).pcbTitle : 'ไม่ได้เลือกบอร์ด (รันเฉพาะโค้ดเว็บ)';
    setSimRunning(true);
    appendLog(`RUN เริ่มรันจริง | บอร์ด: ${boardLabel} | ไฟล์: ${files.length} ไฟล์ (${totalBytes} bytes) | อุปกรณ์ต่อสาย: ${wiring.length} ชิ้น`);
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
  };

  const handleLoadStarterKit = (kit) => {
    const created = kit.files.map((f, idx) => ({
      id: `kit_${Date.now()}_${idx}`,
      name: f.name,
      langId: f.langId,
      content: f.content
    }));
    setFiles(created);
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
    appendLog(`KIT โหลดชุดโปรเจกต์ "${kit.title}" สำเร็จ (${created.length} ไฟล์)`);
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

  const handleInsertSymbol = (sym, fallbackLang = 'cpp', fallbackName = 'main.cpp') => {
    if (!activeFile) {
      handleCreateFile(fallbackName, fallbackLang, sym);
      return;
    }
    const ta = editorRef.current;
    if (!ta) {
      handleUpdateFileContent(activeFile.id, activeFile.content + '\n' + sym);
      return;
    }
    const start = ta.selectionStart ?? activeFile.content.length;
    const end = ta.selectionEnd ?? start;
    const updated = activeFile.content.slice(0, start) + sym + activeFile.content.slice(end);
    handleUpdateFileContent(activeFile.id, updated);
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
      for (let i = 0; i < Math.min(lineNumber - 1, lines.length); i++) {
        pos += lines[i].length + 1;
      }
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
        const target =
          next.find((f) => f.id === activeFile?.id) ||
          next.find((f) => ['cpp', 'micropython', 'python'].includes(f.langId));
        if (target) {
          next = next.map((f) => (f.id === target.id ? { ...f, content: f.content + '\n' + snippet } : f));
        } else {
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

  const previewSrcDoc = useMemo(
    () => buildLinkedWebSrcDoc(files, activeHtmlPage, sensorsMap, false),
    [files, activeHtmlPage, sensorsMap]
  );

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

  // === VS Code Extensions Handlers (ติดตั้ง / เปิด-ปิด / ถอนการติดตั้ง / ใช้งานจริง) ===
  const handleInstallExtension = (extId) => {
    setInstallingExtId(extId);
    setTimeout(() => {
      setInstalledExtMap((prev) => ({
        ...prev,
        [extId]: { installed: true, enabled: true, installedAt: Date.now() }
      }));
      setInstallingExtId(null);
      const extObj = VSCODE_EXTENSIONS_CATALOG.find((e) => e.id === extId);
      if (extObj) {
        appendLog(`EXT ติดตั้งส่วนเสริม "${extObj.name}" (${extObj.version}) สำเร็จ`);
      }
    }, 350);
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
    const extObj = VSCODE_EXTENSIONS_CATALOG.find((e) => e.id === extId);
    if (extObj) appendLog(`EXT ถอนการติดตั้ง "${extObj.name}" แล้ว`);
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
    if (ext.actionType === 'THEME_DEFAULT') {
      setEditorTheme('default');
      appendLog('THEME เปลี่ยนธีมตัวแก้ไขโค้ดเป็น GitHub Dark Default');
      return;
    }
    if (ext.actionType === 'OPEN_NEW_TAB') {
      handleOpenNewTabBridge();
      return;
    }
    if (ext.actionType === 'REDACT_SECRETS') {
      if (files.length === 0) {
        appendLog('NOTICE ยังไม่มีไฟล์ในโปรเจกต์ให้สแกน');
        return;
      }
      setFiles((prev) => redactSecretsInFiles(prev));
      appendLog('SECURITY ซ่อนคีย์ลับในโค้ดทั้งหมดเรียบร้อย');
      return;
    }
    if (ext.actionType === 'EXPORT_HTML') {
      if (files.length === 0) {
        appendLog('NOTICE ยังไม่มีไฟล์ในโปรเจกต์ให้ส่งออก');
        return;
      }
      handleDownloadStandaloneHtml();
      return;
    }
    if (ext.actionType === 'FORMAT_JSON') {
      if (!activeFile) {
        appendLog('NOTICE กรุณาเปิดไฟล์ JSON ก่อนจัดเรียง');
        return;
      }
      try {
        const pretty = JSON.stringify(JSON.parse(activeFile.content), null, 2);
        handleUpdateFileContent(activeFile.id, pretty);
        appendLog(`FORMAT จัดเรียงไฟล์ ${activeFile.name} เรียบร้อย`);
      } catch (err) {
        appendLog(`JSON ERROR: ${err.message}`);
      }
      return;
    }
    if (ext.actionType === 'FORMAT_CODE') {
      if (!activeFile) {
        appendLog('NOTICE กรุณาเปิดไฟล์โค้ดก่อนจัดรูปแบบ');
        return;
      }
      let indent = 0;
      const formatted = activeFile.content
        .split('\n')
        .map((rawLine) => {
          const line = rawLine.trim();
          if (!line) return '';
          if (line.startsWith('}') || line.startsWith(']') || line.startsWith(')')) {
            indent = Math.max(0, indent - 1);
          }
          const out = '  '.repeat(indent) + line;
          if (line.endsWith('{') || line.endsWith('[') || line.endsWith('(')) {
            indent += 1;
          }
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
        handleInsertSymbol('\n' + ext.snippet, ext.targetLang, ext.defaultFileName);
        appendLog(`EXT แทรกชุดคำสั่งจาก "${ext.name}" ลงใน ${activeFile.name}`);
      }
    }
  };

  const handleTerminalCommand = (e) => {
    e.preventDefault();
    const cmd = terminalInput.trim();
    if (!cmd) return;
    setTerminalInput('');
    appendLog(`> ${cmd}`);

    const lower = cmd.toLowerCase();
    if (lower === 'help') {
      appendLog('คำสั่งที่ใช้ได้: help, run, stop, status, pins, newtab, clear');
    } else if (lower === 'clear') {
      setTerminalLogs([]);
    } else if (lower === 'run') {
      handleToggleRun();
    } else if (lower === 'stop') {
      setSimRunning(false);
      appendLog('STOP หยุดการทำงาน');
    } else if (lower === 'newtab') {
      handleOpenNewTabBridge();
    } else if (lower === 'pins') {
      if (!boardId) appendLog('PINS ยังไม่ได้เลือกรุ่นบอร์ด');
      else if (wiring.length === 0) appendLog('PINS ยังไม่มีอุปกรณ์ต่อสายบนบอร์ด');
      else wiring.forEach((w) => appendLog(`PIN ${w.pin}: ${w.label} = ${w.value}`));
    } else if (lower === 'status') {
      const bName = boardId ? getBoardHardwareProfile(boardId).pcbTitle : 'ยังไม่เลือกบอร์ด';
      const totalBytes = files.reduce((s, f) => s + getByteSize(f.content), 0);
      appendLog(`STATUS บอร์ด: ${bName} | ไฟล์: ${files.length} (${totalBytes} bytes) | แท็บใหม่: ${externalTabConnected ? 'เชื่อมต่อแล้ว' : 'ยังไม่เปิด'}`);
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
  const filteredCatalog = useMemo(() => {
    const list = INTELLISENSE_CATALOG[activeFile?.langId] || INTELLISENSE_CATALOG.cpp;
    if (intellisenseLevel === 'ALL') return list;
    return list.filter((item) => item.level === intellisenseLevel);
  }, [activeFile?.langId, intellisenseLevel]);

  const filteredExtensions = useMemo(() => {
    return VSCODE_EXTENSIONS_CATALOG.filter((ext) => {
      const isInstalled = Boolean(installedExtMap[ext.id]?.installed);
      if (extCategory === 'INSTALLED' && !isInstalled) return false;
      if (extCategory !== 'ALL' && extCategory !== 'INSTALLED' && ext.category !== extCategory) return false;
      if (extSearch.trim()) {
        const q = extSearch.toLowerCase();
        return (
          ext.name.toLowerCase().includes(q) ||
          ext.publisher.toLowerCase().includes(q) ||
          ext.desc.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [extCategory, extSearch, installedExtMap]);

  const installedCount = Object.values(installedExtMap).filter((v) => v?.installed).length;

  const groupedLanguages = useMemo(() => {
    const q = langSearchQuery.trim().toLowerCase();
    const list = q
      ? ALL_LANGUAGES.filter(
          (l) =>
            l.name.toLowerCase().includes(q) ||
            l.ext.toLowerCase().includes(q) ||
            (l.category || '').toLowerCase().includes(q)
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
      {showRecoveryBanner && recoverySnapshot && (
        <div className="bg-amber-950/80 border-b border-amber-500/40 px-3 py-1 flex items-center justify-between text-[11px] text-amber-200 shrink-0">
          <span>พบข้อมูลโปรเจกต์ที่บันทึกไว้ก่อนหน้า ({recoverySnapshot.files?.length || 0} ไฟล์)</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleRestoreSnapshot}
              className="px-2 py-0.5 rounded bg-amber-500 text-zinc-950 font-bold text-[10px]"
            >
              กู้คืน
            </button>
            <button
              type="button"
              onClick={() => setShowRecoveryBanner(false)}
              className="text-amber-300 hover:text-white px-1"
            >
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
              securityMetrics === null
                ? 'text-zinc-500'
                : securityMetrics.total >= 85
                ? 'text-emerald-400'
                : 'text-amber-400'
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

      {/* === MAIN 3-COLUMN WORKSPACE === */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT SIDEBAR */}
        {leftOpen && (
          <aside className={`w-72 md:w-80 border-r ${borderCol} ${darkMode ? 'bg-[#0c0c0f]' : 'bg-zinc-50'} flex flex-col shrink-0`}>
            <div className={`grid grid-cols-4 border-b ${borderCol} text-[10px] shrink-0`}>
              {[
                { id: 'files', icon: Files, label: 'ไฟล์งาน' },
                { id: 'flasher', icon: Cpu, label: 'บอร์ด & กราฟ' },
                { id: 'pipeline', icon: GitBranch, label: 'เชื่อมระบบ', dot: externalTabConnected },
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
                      active
                        ? 'border-blue-500 text-blue-400 bg-blue-500/5 font-semibold'
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <div className="relative">
                      <IconComp className="w-3.5 h-3.5" />
                      {item.dot && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 absolute -top-0.5 -right-1.5" />
                      )}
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
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-200">ไฟล์ในโปรเจกต์ ({files.length})</span>
                    <button
                      type="button"
                      onClick={() => setShowNewModal(true)}
                      className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold flex items-center gap-1"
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
                        return (
                          <div
                            key={f.id}
                            onClick={() => {
                              setActiveFileId(f.id);
                              if (f.langId === 'html' || f.name.endsWith('.html')) {
                                setActiveHtmlPage(f.name);
                              }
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
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setFiles((prev) => prev.filter((x) => x.id !== f.id));
                              }}
                              className="text-zinc-500 hover:text-red-400 p-0.5"
                              title="ลบไฟล์"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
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

              {/* TAB 3: เชื่อมระบบ (เปิดแท็บใหม่ + เชื่อมต่อ) */}
              {leftTab === 'pipeline' && (
                <SystemConnectHub
                  borderCol={borderCol}
                  boardId={boardId}
                  files={files}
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

              {/* TAB 4: ส่วนเสริมสไตล์ VS Code (Extension Marketplace) */}
              {leftTab === 'ext' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-blue-400" />
                      <span>EXTENSIONS MARKETPLACE</span>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400">
                      ติดตั้งแล้ว {installedCount}/{VSCODE_EXTENSIONS_CATALOG.length}
                    </span>
                  </div>

                  {/* ช่องค้นหาส่วนเสริมเหมือน VS Code */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2" />
                    <input
                      value={extSearch}
                      onChange={(e) => setExtSearch(e.target.value)}
                      placeholder="ค้นหาส่วนเสริม (Prettier, ESP32, Python, Theme...)"
                      className={`w-full pl-8 pr-2.5 py-1.5 rounded-lg border ${borderCol} bg-zinc-950 text-[11px] text-zinc-100`}
                    />
                  </div>

                  {/* แถบหมวดหมู่ */}
                  <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-[10px]">
                    {[
                      { id: 'ALL', label: 'ทั้งหมด' },
                      { id: 'INSTALLED', label: `ติดตั้งแล้ว (${installedCount})` },
                      { id: 'ฮาร์ดแวร์', label: 'ฮาร์ดแวร์' },
                      { id: 'ภาษา', label: 'ภาษา' },
                      { id: 'เว็บ/UI', label: 'เว็บ/UI' },
                      { id: 'ธีม', label: 'ธีม' },
                      { id: 'เครื่องมือ', label: 'เครื่องมือ' }
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setExtCategory(cat.id)}
                        className={`px-2 py-1 rounded-md shrink-0 font-medium ${
                          extCategory === cat.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* รายการส่วนเสริม 24 ตัว */}
                  <div className="space-y-2">
                    {filteredExtensions.length === 0 ? (
                      <div className="text-center text-[11px] text-zinc-500 py-4">
                        ไม่พบส่วนเสริมที่ค้นหา
                      </div>
                    ) : (
                      filteredExtensions.map((ext) => {
                        const state = installedExtMap[ext.id];
                        const isInstalled = Boolean(state?.installed);
                        const isEnabled = Boolean(state?.enabled);
                        const isInstalling = installingExtId === ext.id;

                        return (
                          <div
                            key={ext.id}
                            className={`p-2.5 rounded-xl border ${
                              isInstalled && isEnabled ? 'border-blue-500/40 bg-zinc-900/80' : `${borderCol} bg-zinc-900/40`
                            } space-y-2`}
                          >
                            <div className="flex items-start gap-2">
                              <div
                                className={`w-8 h-8 rounded-lg ${ext.badgeColor} text-white font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5`}
                              >
                                {ext.shortIcon}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[11px] font-bold text-zinc-100 truncate">{ext.name}</span>
                                  <span className="text-[9px] font-mono text-zinc-500 shrink-0">v{ext.version}</span>
                                </div>
                                <div className="text-[10px] text-zinc-400 truncate">
                                  {ext.publisher} • <span className="text-blue-400">{ext.category}</span>
                                </div>
                                <p className="text-[10px] text-zinc-300 leading-snug mt-1">{ext.desc}</p>
                              </div>
                            </div>

                            {/* ปุ่มควบคุมแบบ VS Code: ติดตั้ง / เปิด-ปิด / ใช้งานทันที / ถอนการติดตั้ง */}
                            {!isInstalled ? (
                              <button
                                type="button"
                                disabled={isInstalling}
                                onClick={() => handleInstallExtension(ext.id)}
                                className="w-full py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-semibold text-[11px] flex items-center justify-center gap-1"
                              >
                                {isInstalling ? (
                                  <>
                                    <RefreshCw className="w-3 h-3 animate-spin" /> กำลังดาวน์โหลด & ติดตั้ง...
                                  </>
                                ) : (
                                  <>
                                    <Download className="w-3 h-3" /> ติดตั้งส่วนเสริม (Install)
                                  </>
                                )}
                              </button>
                            ) : (
                              <div className="space-y-1.5">
                                {isEnabled && (
                                  <button
                                    type="button"
                                    onClick={() => handleRunExtensionAction(ext)}
                                    className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] flex items-center justify-center gap-1"
                                  >
                                    <Sparkles className="w-3 h-3" /> {ext.actionLabel}
                                  </button>
                                )}
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleExtensionEnabled(ext.id)}
                                    className={`flex-1 py-1 rounded border text-[10px] font-medium flex items-center justify-center gap-1 ${
                                      isEnabled
                                        ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                                        : 'border-zinc-700 bg-zinc-950 text-zinc-400'
                                    }`}
                                  >
                                    <Check className="w-3 h-3" /> {isEnabled ? 'เปิดใช้งานอยู่' : 'ปิดใช้งานอยู่'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleUninstallExtension(ext.id)}
                                    className="px-2.5 py-1 rounded border border-zinc-800 bg-zinc-950 hover:border-red-500/50 hover:text-red-300 text-zinc-400 text-[10px]"
                                    title="ถอนการติดตั้ง"
                                  >
                                    ลบ
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* แถบแทรกโค้ดด่วน IntelliSense */}
                  <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/50 space-y-2`}>
                    <div className="text-[11px] font-semibold text-blue-400">คำสั่งด่วน IntelliSense (แทรกทันที)</div>
                    <div className="grid grid-cols-4 gap-1 text-[10px]">
                      {['ALL', 'BASIC', 'MID', 'ADV'].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setIntellisenseLevel(lvl)}
                          className={`py-1 rounded font-mono ${
                            intellisenseLevel === lvl ? 'bg-blue-600 text-white font-bold' : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {filteredCatalog.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleInsertSymbol(item.insert)}
                          className={`w-full p-1.5 rounded border ${borderCol} bg-zinc-950/80 hover:border-blue-500 text-left`}
                        >
                          <div className="font-mono text-[10px] text-emerald-400 truncate">{item.label}</div>
                          <div className="text-[9px] text-zinc-400">{item.detail}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* CENTER EDITOR + BOTTOM PANEL */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <div className={`h-8 border-b ${borderCol} ${darkMode ? 'bg-[#0b0b0e]' : 'bg-zinc-200'} px-2 flex items-center gap-1 overflow-x-auto shrink-0`}>
            {files.map((f) => {
              const active = f.id === activeFile?.id;
              return (
                <div
                  key={f.id}
                  onClick={() => setActiveFileId(f.id)}
                  className={`px-2.5 py-1 rounded-t text-[11px] font-mono flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    active
                      ? darkMode
                        ? 'bg-zinc-900 text-blue-400 border-t border-x border-zinc-700'
                        : 'bg-white text-blue-600 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span>{f.name}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFiles((prev) => prev.filter((x) => x.id !== f.id));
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
              className="p-1 text-zinc-400 hover:text-white"
              title="สร้างไฟล์ใหม่"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 flex flex-col min-h-0 relative">
            {!activeFile ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                  <Code2 className="w-6 h-6 text-blue-400" />
                </div>
                <h2 className="text-sm font-bold text-zinc-100">AetherIDE Visual PCB & Real Online Web</h2>
                <p className="text-xs text-zinc-400 max-w-md leading-relaxed">
                  รองรับ {ALL_LANGUAGES.length} ภาษาเขียนโปรแกรม, ระบบส่วนเสริมแบบ VS Code และเชื่อมต่อโค้ดข้ามแท็บแบบเรียลไทม์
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
                      setLeftOpen(true);
                      setLeftTab('ext');
                    }}
                    className="px-3.5 py-2 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-semibold text-xs"
                  >
                    เปิดส่วนเสริม (VS Code)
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
                    setShowSuggestions(true);
                  }}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData('text');
                    const alerts = scanPastedCode(pasted);
                    if (alerts.length > 0) {
                      alerts.forEach((a) => appendLog(`SECURITY ALERT: ${a}`));
                    }
                  }}
                  spellCheck={false}
                  className={`flex-1 p-3 font-mono text-xs leading-5 resize-none outline-none ${editorColorClass}`}
                />

                {showSuggestions && filteredCatalog.length > 0 && (
                  <div className={`absolute bottom-2 right-3 w-64 max-h-40 overflow-y-auto rounded-lg border ${borderCol} bg-zinc-900/95 shadow-xl p-1.5 z-20`}>
                    <div className="flex items-center justify-between text-[10px] text-zinc-400 px-1 pb-1">
                      <span>แทรกคำสั่งด่วน</span>
                      <button type="button" onClick={() => setShowSuggestions(false)}>
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    {filteredCatalog.slice(0, 6).map((item, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          handleInsertSymbol(item.insert);
                          setShowSuggestions(false);
                        }}
                        className="w-full text-left px-2 py-1 rounded hover:bg-blue-600/20 font-mono text-[10px] text-blue-300 truncate"
                      >
                        {item.label}
                      </button>
                    ))}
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

          {/* === BOTTOM PANEL: LIVE TERMINAL & LIVE WEB === */}
          <div className={`h-52 md:h-60 border-t ${borderCol} ${darkMode ? 'bg-[#070709]' : 'bg-white'} flex flex-col shrink-0`}>
            <div className={`h-8 border-b ${borderCol} px-2.5 flex items-center justify-between gap-2 shrink-0`}>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBottomTab('terminal')}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium flex items-center gap-1 ${
                    bottomTab === 'terminal' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Terminal className="w-3 h-3" /> Live Terminal
                </button>
                <button
                  type="button"
                  onClick={() => setBottomTab('preview')}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium flex items-center gap-1 ${
                    bottomTab === 'preview' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Eye className="w-3 h-3" /> ไลฟ์เว็บ & แอนิเมชัน
                </button>
              </div>

              <div className="flex items-center gap-1.5">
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
                    placeholder="พิมพ์คำสั่งจริง (help, run, stop, status, pins, newtab, clear)..."
                    className="flex-1 bg-transparent outline-none font-mono text-[11px] text-zinc-100"
                  />
                </form>
              </div>
            ) : (
              <div className="flex-1 bg-zinc-950 relative overflow-hidden">
                {htmlPages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-zinc-500 p-4 text-center">
                    ยังไม่มีไฟล์ .html ในโปรเจกต์ — สร้างไฟล์ HTML5 หรือเลือก Starter Kit เพื่อแสดงหน้าเว็บจริง
                  </div>
                ) : (
                  <iframe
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

        {/* RIGHT SIDEBAR */}
        {rightOpen && (
          <aside className={`w-72 md:w-80 border-l ${borderCol} ${darkMode ? 'bg-[#0c0c0f]' : 'bg-zinc-50'} flex flex-col shrink-0`}>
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
                      active
                        ? 'border-blue-500 text-blue-400 bg-blue-500/5 font-semibold'
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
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

              {rightTab === 'ai' && (
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-purple-400 flex items-center gap-1.5">
                    <Wand2 className="w-3.5 h-3.5" /> ผู้ช่วยปรับปรุงโค้ด
                  </div>

                  {!activeFile ? (
                    <div className="text-[11px] text-zinc-500">สร้างหรือเปิดไฟล์โค้ดก่อนใช้งานตัวช่วย</div>
                  ) : (
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const fixed = activeFile.content.replace(
                            /(while\s*\(\s*(?:true|1)\s*\)\s*\{)/g,
                            '$1\n  delay(10); // Watchdog Safe Yield'
                          );
                          setAiDraftTargetId(activeFile.id);
                          setAiDraftCode(fixed);
                        }}
                        className={`w-full p-2 rounded-lg border ${borderCol} bg-zinc-900/60 hover:border-purple-500 text-left text-[11px]`}
                      >
                        <div className="font-semibold text-zinc-100">แก้ลูปค้าง Watchdog (เติม delay อัตโนมัติ)</div>
                        <div className="text-[10px] text-zinc-400">ป้องกันบอร์ดรีบูตตัวเองเมื่อใช้ while(true)</div>
                      </button>
                    </div>
                  )}

                  {aiDraftCode && aiDraftTargetId === activeFile?.id && (
                    <div className={`p-2 rounded-xl border ${borderCol} bg-zinc-950 space-y-2`}>
                      <div className="text-[10px] font-semibold text-emerald-400">ตัวอย่างการเปลี่ยนแปลง (Diff)</div>
                      <div className="max-h-36 overflow-y-auto font-mono text-[10px] space-y-0.5">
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
                            appendLog('AI อัปเดตโค้ดลงไฟล์เรียบร้อย');
                          }}
                          className="flex-1 py-1.5 rounded bg-emerald-600 text-white font-semibold text-[11px]"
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
                </div>
              )}
            </div>
          </aside>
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
                <a
                  href={publishedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-mono text-blue-400 underline break-all"
                >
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
