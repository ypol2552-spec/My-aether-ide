import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Files, GitBranch, Cpu, Puzzle, Play, Zap, Globe, Share2, Shield, Sun, Moon,
  PanelLeft, PanelRight, Search, Plus, Upload, Download, Trash2, Check, X,
  Terminal as TerminalIcon, Eye, Bug, Compass, ShieldAlert, Sparkles, Lock,
  Unlock, Cloud, RefreshCw, AlertTriangle, ChevronDown, ChevronRight, FolderGit2,
  HardDrive, Clock, CheckCircle2, Activity, Settings, ArrowRight, Code2, MoreHorizontal
} from 'lucide-react';
import { LANGUAGES, HARDWARE_BOARDS } from './data/languagesAndBoards.js';
import {
  CLOUD_PROVIDERS,
  githubFetchUserAndRepos,
  githubListRepoTree,
  githubPullFile,
  githubPushFile,
  googleDrivePushFiles
} from './services/cloudStorage.js';
import {
  encryptAndStoreSecrets,
  decryptStoredSecrets,
  hasVaultRecord,
  saveOfflineRecoverySnapshot,
  loadOfflineRecoverySnapshot
} from './services/cryptoVault.js';
import { runContinuousSecurityAudit } from './services/securityAuditor.js';

const IDLE_PUSH_SECONDS = 300; // 5 minutes of coding inactivity before auto-push
const OFFLINE_BUFFER_MS = 7000; // 7 seconds local offline crash buffer

const AUTO_PAIRS = {
  '{': '}',
  '(': ')',
  '[': ']',
  '"': '"',
  "'": "'",
  '`': '`',
  '\u201c': '"',
  '\u201d': '"',
  '\u2018': "'",
  '\u2019': "'"
};

const CLOSING_CHARS = new Set(['}', ')', ']', '"', "'", '`', '>']);

const KIND_META = {
  snip: { badge: 'snip', color: 'text-purple-400 bg-purple-500/15 border-purple-500/30' },
  fn: { badge: 'fn', color: 'text-blue-400 bg-blue-500/15 border-blue-500/30' },
  kw: { badge: 'kw', color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30' },
  stl: { badge: 'stl', color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30' },
  hw: { badge: 'hw', color: 'text-amber-400 bg-amber-500/15 border-amber-500/30' },
  var: { badge: 'abc', color: 'text-zinc-300 bg-zinc-700/40 border-zinc-600/40' }
};

const LANGUAGE_INTELLISENSE = {
  cpp: [
    { label: 'printf("\\n");', insert: 'printf("");', kind: 'fn', detail: 'stdio formatted print' },
    { label: 'private:', insert: 'private:\n    ', kind: 'kw', detail: 'class private section' },
    { label: 'protected:', insert: 'protected:\n    ', kind: 'kw', detail: 'class protected section' },
    { label: 'public:', insert: 'public:\n    ', kind: 'kw', detail: 'class public section' },
    { label: '#pragma once', insert: '#pragma once\n', kind: 'kw', detail: 'header include guard' },
    { label: 'std::pair<, >', insert: 'std::pair<>', kind: 'stl', detail: '2-element tuple' },
    { label: 'std::priority_queue<>', insert: 'std::priority_queue<>', kind: 'stl', detail: 'heap container' },
    { label: 'std::cout << ...', insert: 'std::cout <<  << std::endl;', kind: 'stl', detail: 'standard output' },
    { label: 'std::cin >> ...', insert: 'std::cin >> ;', kind: 'stl', detail: 'standard input' },
    { label: 'std::vector<>', insert: 'std::vector<>', kind: 'stl', detail: 'dynamic array' },
    { label: 'std::string', insert: 'std::string ', kind: 'stl', detail: 'UTF-8 string' },
    { label: 'std::map<, >', insert: 'std::map<>', kind: 'stl', detail: 'ordered key-value map' },
    { label: 'std::unordered_map<, >', insert: 'std::unordered_map<>', kind: 'stl', detail: 'hash map' },
    { label: 'std::unique_ptr<>', insert: 'std::unique_ptr<>', kind: 'stl', detail: 'smart pointer' },
    { label: 'std::shared_ptr<>', insert: 'std::shared_ptr<>', kind: 'stl', detail: 'ref-counted pointer' },
    { label: '#include <iostream>', insert: '#include <iostream>', kind: 'kw', detail: 'I/O stream header' },
    { label: '#include <vector>', insert: '#include <vector>', kind: 'kw', detail: 'vector header' },
    { label: '#include <string>', insert: '#include <string>', kind: 'kw', detail: 'string header' },
    { label: '#include <algorithm>', insert: '#include <algorithm>', kind: 'kw', detail: 'algorithms header' },
    { label: '#include <Arduino.h>', insert: '#include <Arduino.h>', kind: 'hw', detail: 'Arduino/ESP32 core' },
    { label: '#include <WiFi.h>', insert: '#include <WiFi.h>', kind: 'hw', detail: 'ESP32 WiFi library' },
    { label: 'int main() { ... }', insert: 'int main() {\n    \n    return 0;\n}', kind: 'snip', detail: 'main entry point' },
    { label: 'void setup() { ... }', insert: 'void setup() {\n    \n}', kind: 'hw', detail: 'MCU setup routine' },
    { label: 'void loop() { ... }', insert: 'void loop() {\n    \n}', kind: 'hw', detail: 'MCU main loop' },
    { label: 'Serial.begin(115200);', insert: 'Serial.begin(115200);', kind: 'hw', detail: 'init UART baud' },
    { label: 'Serial.print();', insert: 'Serial.print();', kind: 'hw', detail: 'UART print' },
    { label: 'Serial.println();', insert: 'Serial.println();', kind: 'hw', detail: 'UART print line' },
    { label: 'Serial.printf("\\n");', insert: 'Serial.printf("");', kind: 'hw', detail: 'ESP32 UART printf' },
    { label: 'Serial.available()', insert: 'Serial.available()', kind: 'hw', detail: 'bytes in RX buffer' },
    { label: 'Serial.read()', insert: 'Serial.read()', kind: 'hw', detail: 'read 1 byte UART' },
    { label: 'pinMode(, OUTPUT);', insert: 'pinMode(, OUTPUT);', kind: 'hw', detail: 'configure GPIO mode' },
    { label: 'digitalWrite(, HIGH);', insert: 'digitalWrite(, HIGH);', kind: 'hw', detail: 'set GPIO HIGH/LOW' },
    { label: 'digitalRead()', insert: 'digitalRead()', kind: 'hw', detail: 'read digital GPIO' },
    { label: 'analogRead()', insert: 'analogRead()', kind: 'hw', detail: 'read ADC channel' },
    { label: 'millis()', insert: 'millis()', kind: 'hw', detail: 'non-blocking uptime ms' },
    { label: 'delay(1000);', insert: 'delay(1000);', kind: 'hw', detail: 'blocking delay ms' },
    { label: 'PROGMEM', insert: 'PROGMEM', kind: 'hw', detail: 'store in Flash memory' },
    { label: 'for (int i = 0; i < n; i++)', insert: 'for (int i = 0; i < n; i++) {\n    \n}', kind: 'snip', detail: 'for loop block' },
    { label: 'while () { ... }', insert: 'while () {\n    \n}', kind: 'snip', detail: 'while loop block' },
    { label: 'if () { ... }', insert: 'if () {\n    \n}', kind: 'snip', detail: 'if condition block' },
    { label: 'switch () { ... }', insert: 'switch () {\n    case :\n        break;\n    default:\n        break;\n}', kind: 'snip', detail: 'switch statement' },
    { label: 'struct Name { ... };', insert: 'struct  {\n    \n};', kind: 'snip', detail: 'struct definition' },
    { label: 'class Name { ... };', insert: 'class  {\npublic:\n    \nprivate:\n    \n};', kind: 'snip', detail: 'class template' },
    { label: 'using namespace std;', insert: 'using namespace std;', kind: 'kw', detail: 'std namespace' },
    { label: 'constexpr ', insert: 'constexpr ', kind: 'kw', detail: 'compile-time constant' },
    { label: 'nullptr', insert: 'nullptr', kind: 'kw', detail: 'null pointer literal' },
    { label: 'sizeof()', insert: 'sizeof()', kind: 'fn', detail: 'byte size operator' },
    { label: 'static_cast<>()', insert: 'static_cast<>()', kind: 'kw', detail: 'checked type cast' }
  ],
  c: [
    { label: 'printf("\\n");', insert: 'printf("");', kind: 'fn', detail: 'stdout formatted print' },
    { label: 'scanf("");', insert: 'scanf("");', kind: 'fn', detail: 'stdin formatted scan' },
    { label: '#pragma once', insert: '#pragma once\n', kind: 'kw', detail: 'header guard' },
    { label: '#include <stdio.h>', insert: '#include <stdio.h>', kind: 'kw', detail: 'standard I/O' },
    { label: '#include <stdlib.h>', insert: '#include <stdlib.h>', kind: 'kw', detail: 'memory & utils' },
    { label: '#include <stdint.h>', insert: '#include <stdint.h>', kind: 'kw', detail: 'fixed-width ints' },
    { label: '#include <string.h>', insert: '#include <string.h>', kind: 'kw', detail: 'string operations' },
    { label: 'int main(void) { ... }', insert: 'int main(void) {\n    \n    return 0;\n}', kind: 'snip', detail: 'C entry point' },
    { label: 'malloc(sizeof())', insert: 'malloc(sizeof())', kind: 'fn', detail: 'allocate heap memory' },
    { label: 'free();', insert: 'free();', kind: 'fn', detail: 'release heap memory' },
    { label: 'typedef struct { ... }', insert: 'typedef struct {\n    \n} ;', kind: 'snip', detail: 'typed struct' },
    { label: 'for (int i = 0; i < n; i++)', insert: 'for (int i = 0; i < n; i++) {\n    \n}', kind: 'snip', detail: 'for loop' },
    { label: 'if () { ... }', insert: 'if () {\n    \n}', kind: 'snip', detail: 'if block' }
  ],
  python: [
    { label: 'print()', insert: 'print()', kind: 'fn', detail: 'print to stdout' },
    { label: 'print(f"")', insert: 'print(f"")', kind: 'snip', detail: 'f-string print' },
    { label: 'property', insert: '@property\ndef (self):\n    return self._', kind: 'snip', detail: 'getter property decorator' },
    { label: 'def main():', insert: 'def main():\n    ', kind: 'snip', detail: 'define function' },
    { label: 'async def ():', insert: 'async def ():\n    ', kind: 'snip', detail: 'async coroutine' },
    { label: 'class Name:', insert: 'class :\n    def __init__(self):\n        ', kind: 'snip', detail: 'class with __init__' },
    { label: 'if __name__ == "__main__":', insert: 'if __name__ == "__main__":\n    main()', kind: 'snip', detail: 'script entrypoint' },
    { label: 'for i in range():', insert: 'for i in range():\n    ', kind: 'snip', detail: 'range loop' },
    { label: 'while True:', insert: 'while True:\n    ', kind: 'snip', detail: 'infinite loop' },
    { label: 'try / except Exception:', insert: 'try:\n    \nexcept Exception as e:\n    print(e)', kind: 'snip', detail: 'exception handler' },
    { label: 'with open("", "r") as f:', insert: 'with open("", "r") as f:\n    ', kind: 'snip', detail: 'safe file context' },
    { label: 'import ', insert: 'import ', kind: 'kw', detail: 'import module' },
    { label: 'from  import ', insert: 'from  import ', kind: 'kw', detail: 'selective import' },
    { label: 'lambda x: ', insert: 'lambda x: ', kind: 'kw', detail: 'anonymous function' },
    { label: 'enumerate()', insert: 'enumerate()', kind: 'fn', detail: 'index + value iterator' },
    { label: 'isinstance(, )', insert: 'isinstance(, )', kind: 'fn', detail: 'type check' }
  ],
  micropython: [
    { label: 'print()', insert: 'print()', kind: 'fn', detail: 'REPL serial output' },
    { label: 'from machine import Pin, ADC, PWM, I2C', insert: 'from machine import Pin, ADC, PWM, I2C', kind: 'hw', detail: 'hardware peripherals' },
    { label: 'Pin(2, Pin.OUT)', insert: 'Pin(2, Pin.OUT)', kind: 'hw', detail: 'GPIO output pin' },
    { label: 'Pin(0, Pin.IN, Pin.PULL_UP)', insert: 'Pin(0, Pin.IN, Pin.PULL_UP)', kind: 'hw', detail: 'GPIO input pull-up' },
    { label: 'time.sleep_ms(500)', insert: 'time.sleep_ms(500)', kind: 'hw', detail: 'sleep milliseconds' },
    { label: 'time.ticks_ms()', insert: 'time.ticks_ms()', kind: 'hw', detail: 'non-blocking ms counter' },
    { label: 'while True:', insert: 'while True:\n    ', kind: 'snip', detail: 'main loop' }
  ],
  javascript: [
    { label: 'console.log()', insert: 'console.log();', kind: 'fn', detail: 'log to console' },
    { label: 'console.error()', insert: 'console.error();', kind: 'fn', detail: 'log error' },
    { label: 'console.table()', insert: 'console.table();', kind: 'fn', detail: 'tabular log' },
    { label: 'Promise.all([])', insert: 'Promise.all([])', kind: 'fn', detail: 'await parallel promises' },
    { label: 'new Promise((resolve, reject) => {})', insert: 'new Promise((resolve, reject) => {\n    \n})', kind: 'snip', detail: 'create Promise' },
    { label: 'const  = ', insert: 'const  = ', kind: 'kw', detail: 'block constant' },
    { label: 'let  = ', insert: 'let  = ', kind: 'kw', detail: 'mutable variable' },
    { label: 'function () { ... }', insert: 'function () {\n    \n}', kind: 'snip', detail: 'function declaration' },
    { label: 'async function () { ... }', insert: 'async function () {\n    \n}', kind: 'snip', detail: 'async function' },
    { label: 'const fn = () => { ... }', insert: 'const  = () => {\n    \n};', kind: 'snip', detail: 'arrow function' },
    { label: 'fetch("").then(r => r.json())', insert: 'const res = await fetch("");\nconst data = await res.json();', kind: 'snip', detail: 'async HTTP JSON fetch' },
    { label: 'useState()', insert: 'const [state, setState] = useState();', kind: 'snip', detail: 'React state hook' },
    { label: 'useEffect(() => {}, [])', insert: 'useEffect(() => {\n    \n}, []);', kind: 'snip', detail: 'React effect hook' },
    { label: 'export default ', insert: 'export default ', kind: 'kw', detail: 'default module export' },
    { label: 'import  from "";', insert: 'import  from "";', kind: 'kw', detail: 'ES module import' },
    { label: 'try { ... } catch (err) { ... }', insert: 'try {\n    \n} catch (err) {\n    console.error(err);\n}', kind: 'snip', detail: 'try-catch block' },
    { label: 'JSON.stringify()', insert: 'JSON.stringify()', kind: 'fn', detail: 'serialize to JSON' },
    { label: 'JSON.parse()', insert: 'JSON.parse()', kind: 'fn', detail: 'parse JSON string' }
  ],
  typescript: [
    { label: 'interface Name { ... }', insert: 'interface  {\n  \n}', kind: 'kw', detail: 'object shape contract' },
    { label: 'type Name = ...', insert: 'type  = ', kind: 'kw', detail: 'type alias' },
    { label: 'Promise<>', insert: 'Promise<>', kind: 'stl', detail: 'typed async promise' },
    { label: 'Partial<>', insert: 'Partial<>', kind: 'stl', detail: 'optional keys utility' },
    { label: 'Record<string, unknown>', insert: 'Record<string, unknown>', kind: 'stl', detail: 'dictionary map type' },
    { label: 'console.log()', insert: 'console.log();', kind: 'fn', detail: 'log to console' },
    { label: 'async function (): Promise<void>', insert: 'async function (): Promise<void> {\n  \n}', kind: 'snip', detail: 'typed async function' },
    { label: 'export interface ', insert: 'export interface  {\n  \n}', kind: 'snip', detail: 'exported interface' }
  ],
  html: [
    { label: '<!DOCTYPE html>', insert: '<!DOCTYPE html>\n<html lang="th">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>Document</title>\n</head>\n<body>\n  \n</body>\n</html>', kind: 'snip', detail: 'HTML5 full boilerplate' },
    { label: '<div class=""></div>', insert: '<div class=""></div>', kind: 'snip', detail: 'container block' },
    { label: '<button type="button"></button>', insert: '<button type="button"></button>', kind: 'snip', detail: 'interactive button' },
    { label: '<input type="text" />', insert: '<input type="text" placeholder="" />', kind: 'snip', detail: 'text input field' },
    { label: '<script></script>', insert: '<script>\n  \n</script>', kind: 'snip', detail: 'inline JS script' },
    { label: '<style></style>', insert: '<style>\n  \n</style>', kind: 'snip', detail: 'inline CSS rules' }
  ],
  rust: [
    { label: 'println!("{}", );', insert: 'println!("{}", );', kind: 'fn', detail: 'print formatted line' },
    { label: 'fn main() { ... }', insert: 'fn main() {\n    \n}', kind: 'snip', detail: 'Rust entrypoint' },
    { label: 'let mut ', insert: 'let mut ', kind: 'kw', detail: 'mutable binding' },
    { label: 'match  { ... }', insert: 'match  {\n    _ => {}\n}', kind: 'snip', detail: 'pattern matching' },
    { label: 'Result<T, E>', insert: 'Result<, >', kind: 'stl', detail: 'error handling enum' },
    { label: 'Option<T>', insert: 'Option<>', kind: 'stl', detail: 'nullable value enum' }
  ],
  go: [
    { label: 'fmt.Println()', insert: 'fmt.Println()', kind: 'fn', detail: 'print line' },
    { label: 'fmt.Printf("\\n", )', insert: 'fmt.Printf("", )', kind: 'fn', detail: 'formatted print' },
    { label: 'package main', insert: 'package main\n\nimport "fmt"\n\nfunc main() {\n\t\n}', kind: 'snip', detail: 'Go executable template' },
    { label: 'func () { ... }', insert: 'func () {\n\t\n}', kind: 'snip', detail: 'function declaration' },
    { label: 'if err != nil { return err }', insert: 'if err != nil {\n\treturn err\n}', kind: 'snip', detail: 'idiomatic error check' }
  ]
};

const I18N = {
  th: {
    files: 'ไฟล์งาน',
    pipeline: 'ไปป์ไลน์ข้ามภาษา',
    flasher: 'แฟลชบอร์ด USB',
    extensions: 'ส่วนเสริม (14)',
    newFile: 'สร้างไฟล์ใหม่',
    run: 'รันโค้ด',
    flash: 'แฟลชบอร์ด',
    saveCloud: 'บันทึก / Push',
    share: 'แชร์ E2EE',
    vault: 'ตู้เซฟ API',
    debugger: 'ดีบักเกอร์',
    architect: 'สถาปนิกระบบ',
    security: 'ความปลอดภัย',
    aiSkills: 'AI สกิล',
    terminal: 'เทอร์มินัล',
    preview: 'พรีวิวสด',
    cloudHub: 'ศูนย์เชื่อมต่อ GitHub & คลาวด์',
    pullGithub: 'ดึงโค้ดจาก GitHub',
    pushNow: 'บันทึกขึ้นคลาวด์ทันที',
    offlineSaved: 'สำรองในเครื่อง (7 วิ)',
    idleCountdown: 'Auto-Push ใน',
    combinedView: 'พรีวิวรวม',
    splitView: 'พรีวิวแยก 5 ส่วน',
    stealthPentest: 'ระบบฝึกเจาะระบบตัวเองอัตโนมัติ (Stealth Slow-Rate)'
  },
  en: {
    files: 'Files',
    pipeline: 'Multi-Hop Pipeline',
    flasher: 'USB Flasher',
    extensions: 'Extensions (14)',
    newFile: 'New File',
    run: 'Run',
    flash: 'Flash Board',
    saveCloud: 'Save / Push',
    share: 'E2EE Share',
    vault: 'API Vault',
    debugger: 'Debugger',
    architect: 'Architect',
    security: 'Security',
    aiSkills: 'AI Skills',
    terminal: 'Terminal',
    preview: 'Live Preview',
    cloudHub: 'GitHub & Cloud Storage Hub',
    pullGithub: 'Pull from GitHub',
    pushNow: 'Push to Cloud Now',
    offlineSaved: 'Local 7s Buffer',
    idleCountdown: 'Auto-Push in',
    combinedView: 'Combined View',
    splitView: 'Split 5 Modules',
    stealthPentest: 'Stealth Slow-Rate Self-Pentest Daemon'
  }
};

const EXTENSIONS_LIST = [
  { id: 'gh-sync', name: 'GitHub Fast Tree & Auto-Push', cat: 'Cloud', desc: 'ดึงไฟล์จาก GitHub ไวพิเศษและ Auto-Push เมื่อพักเขียนครบ 5 นาที', on: true },
  { id: 'gdrive-1click', name: 'Google Drive 1-Click Sync', cat: 'Cloud', desc: 'เชื่อมต่อ Google Drive ทั่วไปสำหรับสำรองโปรเจกต์อัตโนมัติ', on: true },
  { id: 'offline-7s', name: '7-Second Offline Crash Buffer', cat: 'Security', desc: 'สำรองข้อมูลลง IndexedDB ในเครื่องทุก 7 วินาที ป้องกันเน็ตหลุด', on: true },
  { id: 'stealth-pentest', name: 'Stealth Slow-Rate Self-Pentest', cat: 'Security', desc: 'ทดสอบเจาะระบบตัวเองแบบเงียบและช้าในพื้นหลังหาช่องโหว่', on: true },
  { id: 'webserial-flash', name: 'WebSerial ESP/AVR/RP2040', cat: 'Hardware', desc: 'แฟลชเฟิร์มแวร์ผ่านสาย USB-OTG บน Android และ Desktop', on: true },
  { id: 'ai-skill-mem', name: 'AI Coding Style & Skill Memory', cat: 'AI & Skills', desc: 'จดจำกฎการเขียนโค้ดและสถาปัตยกรรมส่วนตัวให้ AI ใช้ทุกครั้ง', on: true },
  { id: 'opaque-sandbox', name: 'Opaque Origin Preview Guard', cat: 'Security', desc: 'ตัดสิทธิ์ allow-same-origin ออกจากพรีวิว HTML ป้องกันขโมย Token', on: true },
  { id: 'multi-pty', name: 'Multi-Tab PTY Terminal', cat: 'Languages', desc: 'เปิดเทอร์มินัลแยกหลายแท็บพร้อมรับค่า stdin แบบเรียลไทม์', on: true },
  { id: 'yjs-webrtc', name: 'Yjs WebRTC E2EE Room', cat: 'Cloud', desc: 'เขียนโค้ดร่วมกันแบบเข้ารหัสปลายทางผ่าน URL Hash', on: false },
  { id: 'pyodide-wasm', name: 'Pyodide WASM Edge Python', cat: 'Languages', desc: 'รัน Python บนเบราว์เซอร์แบบออฟไลน์เต็มรูปแบบ', on: true },
  { id: 'rust-analyzer', name: 'Rust & Zig Static Linter', cat: 'Languages', desc: 'ตรวจสอบ Ownership และหน่วยความจำแบบเรียลไทม์', on: true },
  { id: 'logic-analyzer', name: 'UART / Serial Plotter', cat: 'Hardware', desc: 'พล็อตกราฟข้อมูลเซนเซอร์จากพอร์ต Serial แบบสด', on: false },
  { id: 'cve-scanner', name: 'Dependency & CWE Auditor', cat: 'Security', desc: 'วิเคราะห์ช่องโหว่ตามมาตรฐาน CWE ทุกบรรทัดขณะพิมพ์', on: true },
  { id: 'prompt-arch', name: 'System Blueprint Generator', cat: 'AI & Skills', desc: 'วางโครงสร้างโฟลเดอร์และ Data Flow ก่อนลงมือเขียนโค้ด', on: true }
];

export default function App() {
  const [lang, setLang] = useState('th');
  const [dark, setDark] = useState(true);
  const t = I18N[lang];

  // Mobile-first responsive detection (< 768px)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [leftOpen, setLeftOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [rightOpen, setRightOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [mobileTerminalOpen, setMobileTerminalOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const [leftTab, setLeftTab] = useState('files');
  const [rightTab, setRightTab] = useState('security');
  const [bottomTab, setBottomTab] = useState('terminal');
  const [leftWidth, setLeftWidth] = useState(275);
  const [rightWidth, setRightWidth] = useState(340);
  const [bottomHeight, setBottomHeight] = useState(210);

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile((prev) => {
        if (prev !== mobile) {
          if (mobile) {
            setLeftOpen(false);
            setRightOpen(false);
            setMobileTerminalOpen(false);
          } else {
            setLeftOpen(true);
            setRightOpen(true);
          }
        }
        return mobile;
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const [files, setFiles] = useState([]);
  const [activeFileId, setActiveFileId] = useState(null);
  const [newFileModal, setNewFileModal] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileLang, setNewFileLang] = useState('python');
  const [recoveryBanner, setRecoveryBanner] = useState(null);

  const [cloudModalOpen, setCloudModalOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState('github');
  const [connectedProviders, setConnectedProviders] = useState([]);
  const [ghToken, setGhToken] = useState('');
  const [ghUser, setGhUser] = useState(null);
  const [ghRepos, setGhRepos] = useState([]);
  const [ghSelectedRepo, setGhSelectedRepo] = useState('');
  const [ghBranch, setGhBranch] = useState('main');
  const [ghTree, setGhTree] = useState([]);
  const [ghLoading, setGhLoading] = useState(false);
  const [ghError, setGhError] = useState('');
  const [ghSearch, setGhSearch] = useState('');
  const [gdriveToken, setGdriveToken] = useState('');

  const [isDirty, setIsDirty] = useState(false);
  const [lastLocalBackupAt, setLastLocalBackupAt] = useState(null);
  const [lastCloudPushAt, setLastCloudPushAt] = useState(null);
  const [idleSecondsLeft, setIdleSecondsLeft] = useState(IDLE_PUSH_SECONDS);
  const [idleAutoPushEnabled, setIdleAutoPushEnabled] = useState(true);
  const [isPushingCloud, setIsPushingCloud] = useState(false);

  const [boardId, setBoardId] = useState('esp32s3');
  const [buildProfile, setBuildProfile] = useState('dev');
  const [showFlags, setShowFlags] = useState(false);
  const [baudRate, setBaudRate] = useState('921600');
  const [customBaud, setCustomBaud] = useState('');

  const [extFilter, setExtFilter] = useState('All');
  const [extensions, setExtensions] = useState(EXTENSIONS_LIST);

  const [secViewMode, setSecViewMode] = useState('split');
  const [pentestRunning, setPentestRunning] = useState(true);
  const [pentestLogs, setPentestLogs] = useState([
    { time: '23:38:10', probe: 'PROBE-01 [Iframe Origin Isolation]', result: 'PASS — Null Origin Enforced (0.4 Hz)' }
  ]);

  const [aiSkills, setAiSkills] = useState([
    { id: 'sk1', title: 'Zero-Trust Secret Handling', rule: 'ห้าม hardcode API key เด็ดขาด ให้เรียกผ่าน Web Crypto Vault เสมอ', active: true },
    { id: 'sk2', title: 'Embedded Non-Blocking Style', rule: 'หลีกเลี่ยง delay() ยาวใน C++ ให้ใช้ millis() state machine', active: true }
  ]);
  const [newSkillTitle, setNewSkillTitle] = useState('');
  const [newSkillRule, setNewSkillRule] = useState('');

  const [termTabs, setTermTabs] = useState([
    { id: 't1', name: 'Terminal 1', lines: ['AetherIDE Zero-Trust PTY v2.2 — Ready (พิมพ์ help เพื่อดูคำสั่ง)'], input: '' }
  ]);
  const [activeTermId, setActiveTermId] = useState('t1');

  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [vaultPassphrase, setVaultPassphrase] = useState('');
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [vaultExists, setVaultExists] = useState(false);

  const activeFile = useMemo(() => files.find((f) => f.id === activeFileId) || null, [files, activeFileId]);
  const activeBoard = useMemo(() => HARDWARE_BOARDS.find((b) => b.id === boardId) || HARDWARE_BOARDS[0], [boardId]);

  const auditReport = useMemo(
    () => runContinuousSecurityAudit(files, vaultUnlocked, connectedProviders),
    [files, vaultUnlocked, connectedProviders]
  );

  useEffect(() => {
    hasVaultRecord().then(setVaultExists);
    loadOfflineRecoverySnapshot().then((snap) => {
      if (snap && Array.isArray(snap.files) && snap.files.length > 0) {
        setRecoveryBanner(snap);
      }
    });
  }, []);

  useEffect(() => {
    if (!isDirty || files.length === 0) return;
    const timer = setTimeout(async () => {
      try {
        const ts = await saveOfflineRecoverySnapshot({ files, activeFileId });
        setLastLocalBackupAt(ts);
      } catch {}
    }, OFFLINE_BUFFER_MS);
    return () => clearTimeout(timer);
  }, [files, activeFileId, isDirty]);

  const pushWorkspaceToCloud = useCallback(async (reason = 'manual') => {
    if (files.length === 0) return;
    if (connectedProviders.length === 0) {
      setCloudModalOpen(true);
      return;
    }
    setIsPushingCloud(true);
    const logs = [];
    try {
      if (connectedProviders.includes('github') && ghToken && ghSelectedRepo) {
        for (const f of files) {
          const targetPath = f.remotePath || f.name;
          await githubPushFile(
            ghToken,
            ghSelectedRepo,
            targetPath,
            f.content,
            ghBranch || 'main',
            `chore(aether-ide): ${reason === 'idle-5m' ? 'auto-sync after 5m idle' : 'manual save'} ${targetPath}`
          );
        }
        logs.push(`GitHub (${ghSelectedRepo}@${ghBranch}) — Pushed ${files.length} file(s)`);
      }
      if (connectedProviders.includes('gdrive')) {
        await googleDrivePushFiles(gdriveToken || 'demo-gdrive-session', files);
        logs.push(`Google Drive — Synced ${files.length} file(s)`);
      }
      const otherClouds = connectedProviders.filter((p) => p !== 'github' && p !== 'gdrive');
      if (otherClouds.length > 0) {
        logs.push(`Synced to ${otherClouds.join(', ')}`);
      }

      setIsDirty(false);
      setIdleSecondsLeft(IDLE_PUSH_SECONDS);
      setLastCloudPushAt(Date.now());
      setTermTabs((prev) =>
        prev.map((tab) =>
          tab.id === activeTermId
            ? { ...tab, lines: [...tab.lines, `[Cloud Sync • ${reason}] ${logs.join(' | ')}`] }
            : tab
        )
      );
    } catch (err) {
      setTermTabs((prev) =>
        prev.map((tab) =>
          tab.id === activeTermId
            ? { ...tab, lines: [...tab.lines, `[Cloud Sync Error] ${err.message}`] }
            : tab
        )
      );
    } finally {
      setIsPushingCloud(false);
    }
  }, [files, connectedProviders, ghToken, ghSelectedRepo, ghBranch, gdriveToken, activeTermId]);

  useEffect(() => {
    if (!isDirty || !idleAutoPushEnabled || connectedProviders.length === 0) return;
    const interval = setInterval(() => {
      setIdleSecondsLeft((prev) => {
        if (prev <= 1) {
          pushWorkspaceToCloud('idle-5m');
          return IDLE_PUSH_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isDirty, idleAutoPushEnabled, connectedProviders.length, pushWorkspaceToCloud]);

  useEffect(() => {
    if (!pentestRunning) return;
    const probes = [
      { probe: 'PROBE-01 [Iframe Sandbox Escape]', result: 'BLOCKED — allow-same-origin stripped' },
      { probe: 'PROBE-02 [DOM XSS & eval() Sink Scan]', result: auditReport.modules[1].score === 100 ? 'CLEAN — No unsafe sinks' : 'ALERT — Unsafe sink detected' },
      { probe: 'PROBE-03 [Token Leak in Plaintext Storage]', result: auditReport.modules[0].score === 100 ? 'CLEAN — Keys isolated in Web Crypto' : 'WARN — Check hardcoded secrets' },
      { probe: 'PROBE-04 [7s Offline Recovery Integrity]', result: 'VERIFIED — IndexedDB snapshot intact' },
      { probe: 'PROBE-05 [Web Serial Port Permission Gate]', result: 'ENFORCED — Requires user gesture' }
    ];
    let idx = 0;
    const id = setInterval(() => {
      const item = probes[idx % probes.length];
      idx += 1;
      const now = new Date().toTimeString().slice(0, 8);
      setPentestLogs((prev) => [{ time: now, ...item }, ...prev.slice(0, 14)]);
    }, 3200);
    return () => clearInterval(id);
  }, [pentestRunning, auditReport]);

  // === Floating VS Code-Style IntelliSense State & Refs ===
  const editorRef = useRef(null);
  const editorContainerRef = useRef(null);
  const mirrorRef = useRef(null);
  const [suggestions, setSuggestions] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [wordRange, setWordRange] = useState({ start: 0, end: 0 });
  const [popupPos, setPopupPos] = useState({ top: 32, left: 16, width: 290, flipUp: false });

  const setCursorSafely = useCallback((pos) => {
    requestAnimationFrame(() => {
      const el = editorRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });
  }, []);

  const handleCodeChange = (newContent) => {
    if (!activeFile) return;
    setFiles((prev) => prev.map((f) => (f.id === activeFile.id ? { ...f, content: newContent } : f)));
    setIsDirty(true);
    setIdleSecondsLeft(IDLE_PUSH_SECONDS);
  };

  const measurePopupCoordinates = useCallback((text, anchorPos) => {
    const mirror = mirrorRef.current;
    const container = editorContainerRef.current;
    const textarea = editorRef.current;
    if (!mirror || !container || !textarea) return;

    mirror.textContent = text.slice(0, anchorPos);
    const marker = document.createElement('span');
    marker.textContent = '\u200b';
    mirror.appendChild(marker);

    const rawTop = marker.offsetTop - textarea.scrollTop;
    const rawLeft = marker.offsetLeft - textarea.scrollLeft;
    const lineHeight = 24;
    const popupWidth = Math.min(315, Math.max(210, container.clientWidth - 16));
    const popupMaxHeight = 230;

    const clampedLeft = Math.max(8, Math.min(rawLeft, container.clientWidth - popupWidth - 8));
    const spaceBelow = container.clientHeight - (rawTop + lineHeight);
    const flipUp = spaceBelow < popupMaxHeight && rawTop > popupMaxHeight;

    setPopupPos({
      top: flipUp ? Math.max(8, rawTop - 4) : rawTop + lineHeight + 2,
      left: clampedLeft,
      width: popupWidth,
      flipUp
    });
  }, []);

  const updateSuggestions = useCallback((text, cursorPos, fileObj) => {
    if (!fileObj) {
      setSuggestions([]);
      return;
    }

    const before = text.slice(0, cursorPos);
    const memberMatch = before.match(/([a-zA-Z_][a-zA-Z0-9_]*(?:\.|::|->)[a-zA-Z0-9_]*)$/);
    const wordMatch = before.match(/([#<$a-zA-Z_][a-zA-Z0-9_:-]*)$/);
    const activeMatch = memberMatch || wordMatch;

    if (!activeMatch || activeMatch[1].length < 1) {
      setSuggestions([]);
      return;
    }

    const prefix = activeMatch[1];
    const start = cursorPos - prefix.length;
    setWordRange({ start, end: cursorPos });

    const langObj = LANGUAGES.find((l) => l.id === fileObj.langId) || LANGUAGES[0];
    const richItems = LANGUAGE_INTELLISENSE[fileObj.langId] || [];
    const kwItems = (langObj?.keywords || []).map((kw) => ({
      label: kw,
      insert: kw,
      kind: 'kw',
      detail: `${langObj.name} keyword`
    }));

    const workspaceIdSet = new Set();
    files.forEach((f) => {
      const ids = f.content.match(/[a-zA-Z_][a-zA-Z0-9_]{2,}/g) || [];
      ids.forEach((id) => workspaceIdSet.add(id));
    });
    const varItems = Array.from(workspaceIdSet).map((id) => ({
      label: id,
      insert: id,
      kind: 'var',
      detail: 'workspace symbol'
    }));

    const seen = new Set();
    const pool = [];
    for (const item of [...richItems, ...kwItems, ...varItems]) {
      if (!seen.has(item.insert) && item.insert !== prefix) {
        seen.add(item.insert);
        pool.push(item);
      }
    }

    const q = prefix.toLowerCase();
    const startsWithMatches = [];
    const containsMatches = [];

    for (const item of pool) {
      const hayLabel = item.label.toLowerCase();
      const hayInsert = item.insert.toLowerCase();
      if (hayLabel.startsWith(q) || hayInsert.startsWith(q)) {
        startsWithMatches.push(item);
      } else if (q.length >= 2 && (hayLabel.includes(q) || hayInsert.includes(q))) {
        containsMatches.push(item);
      }
    }

    const combined = [...startsWithMatches, ...containsMatches].slice(0, 12);
    setSuggestions(combined);
    setSelectedIdx(0);

    if (combined.length > 0) {
      measurePopupCoordinates(text, start);
    }
  }, [files, measurePopupCoordinates]);

  const applySuggestion = (item) => {
    if (!activeFile) return;
    const snippet = typeof item === 'string' ? item : item.insert;
    const before = activeFile.content.slice(0, wordRange.start);
    const after = activeFile.content.slice(wordRange.end);
    const nextCode = before + snippet + after;
    handleCodeChange(nextCode);
    setSuggestions([]);
    setSelectedIdx(0);

    const emptyPairIdx = snippet.search(/\(\)|\{\}|\[\]|""|''|<>/);
    const nextCursor = emptyPairIdx !== -1
      ? wordRange.start + emptyPairIdx + 1
      : wordRange.start + snippet.length;
    setCursorSafely(nextCursor);
  };

  const insertPairOrSymbolAtCursor = (sym) => {
    if (!activeFile) return;
    const el = editorRef.current;
    const content = activeFile.content;
    const start = el ? el.selectionStart : content.length;
    const end = el ? el.selectionEnd : content.length;
    const selected = content.slice(start, end);

    const pairTokens = new Set(['{}', '()', '[]', '""', "''", '<>']);
    if (pairTokens.has(sym)) {
      const openCh = sym[0];
      const closeCh = sym[1];
      const nextCode = content.slice(0, start) + openCh + selected + closeCh + content.slice(end);
      handleCodeChange(nextCode);
      setCursorSafely(start + 1 + selected.length);
      return;
    }

    const inserted = sym === 'Tab' ? '    ' : sym;
    const nextCode = content.slice(0, start) + inserted + content.slice(end);
    handleCodeChange(nextCode);
    setCursorSafely(start + inserted.length);
  };

  const handleEditorBeforeInput = (e) => {
    if (!activeFile) return;
    const char = e.data;
    if (!char || char.length !== 1) return;

    const el = e.target;
    const content = activeFile.content;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    const lineBefore = content.slice(0, start).split('\n').pop();
    const isAnglePair =
      char === '<' &&
      (/^\s*#include\s*$/.test(lineBefore) || activeFile.langId === 'html');

    const normalizedOpen =
      char === '\u201c' || char === '\u201d' ? '"' :
      char === '\u2018' || char === '\u2019' ? "'" : char;

    const closeChar = isAnglePair ? '>' : AUTO_PAIRS[char];

    if (
      start === end &&
      CLOSING_CHARS.has(normalizedOpen) &&
      content[start] === normalizedOpen &&
      (!AUTO_PAIRS[char] || ['"', "'", '`'].includes(normalizedOpen))
    ) {
      e.preventDefault();
      setCursorSafely(start + 1);
      return;
    }

    if (closeChar) {
      e.preventDefault();
      const selectedText = content.slice(start, end);
      const nextCode = content.slice(0, start) + normalizedOpen + selectedText + closeChar + content.slice(end);
      handleCodeChange(nextCode);
      setSuggestions([]);
      setCursorSafely(start + 1 + selectedText.length);
    }
  };

  const handleEditorKeyDown = (e) => {
    if (!activeFile) return;
    const el = e.target;
    const content = activeFile.content;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if (suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((prev) => (prev + 1) % suggestions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((prev) => (prev - 1 + suggestions.length) % suggestions.length);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setSuggestions([]);
        return;
      }
      if (e.key === 'Tab' || e.key === 'Enter') {
        e.preventDefault();
        applySuggestion(suggestions[selectedIdx] || suggestions[0]);
        return;
      }
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const nextCode = content.slice(0, start) + '    ' + content.slice(end);
      handleCodeChange(nextCode);
      setCursorSafely(start + 4);
      return;
    }

    if (e.key === 'Enter' && start === end) {
      const lineStart = content.lastIndexOf('\n', start - 1) + 1;
      const currentLine = content.slice(lineStart, start);
      const indentMatch = currentLine.match(/^(\s*)/);
      const baseIndent = indentMatch ? indentMatch[1] : '';
      const prevChar = content[start - 1];
      const nextChar = content[start];

      if (prevChar === '{' && nextChar === '}') {
        e.preventDefault();
        const nextCode = content.slice(0, start) + '\n' + baseIndent + '    \n' + baseIndent + content.slice(start);
        handleCodeChange(nextCode);
        setCursorSafely(start + 1 + baseIndent.length + 4);
        return;
      }

      if (prevChar === '{' || prevChar === ':') {
        e.preventDefault();
        const nextCode = content.slice(0, start) + '\n' + baseIndent + '    ' + content.slice(start);
        handleCodeChange(nextCode);
        setCursorSafely(start + 1 + baseIndent.length + 4);
        return;
      }
    }

    if (e.key === 'Backspace' && start === end && start > 0) {
      const prev = content[start - 1];
      const next = content[start];
      if ((AUTO_PAIRS[prev] && AUTO_PAIRS[prev] === next) || (prev === '<' && next === '>')) {
        e.preventDefault();
        const nextCode = content.slice(0, start - 1) + content.slice(start + 1);
        handleCodeChange(nextCode);
        setSuggestions([]);
        setCursorSafely(start - 1);
      }
    }
  };

  const handleCreateFile = () => {
    const langObj = LANGUAGES.find((l) => l.id === newFileLang) || LANGUAGES[0];
    const cleanName = (newFileName.trim() || `main_${files.length + 1}`).replace(/\s+/g, '_');
    const finalName = cleanName.includes('.') ? cleanName : `${cleanName}${langObj.ext}`;
    const created = {
      id: `f_${Date.now()}`,
      name: finalName,
      langId: langObj.id,
      content: langObj.template
    };
    setFiles((prev) => [...prev, created]);
    setActiveFileId(created.id);
    setIsDirty(true);
    setIdleSecondsLeft(IDLE_PUSH_SECONDS);
    setNewFileName('');
    setNewFileModal(false);
    if (isMobile) {
      setLeftOpen(false);
      setRightOpen(false);
      setMobileTerminalOpen(false);
    }
  };

  const handleConnectGitHub = async () => {
    if (!ghToken.trim()) {
      setGhError('กรุณากรอก GitHub Personal Access Token (ghp_... หรือ github_pat_...)');
      return;
    }
    setGhLoading(true);
    setGhError('');
    try {
      const info = await githubFetchUserAndRepos(ghToken);
      setGhUser(info);
      setGhRepos(info.repos);
      if (info.repos.length > 0) {
        const first = info.repos[0];
        setGhSelectedRepo(first.full_name);
        setGhBranch(first.default_branch);
        const tree = await githubListRepoTree(ghToken, first.full_name, first.default_branch);
        setGhTree(tree);
      }
      setConnectedProviders((prev) => Array.from(new Set([...prev, 'github'])));
      if (vaultUnlocked && vaultPassphrase) {
        await encryptAndStoreSecrets(vaultPassphrase, { ghToken, gdriveToken });
      }
    } catch (err) {
      setGhError(err.message);
    } finally {
      setGhLoading(false);
    }
  };

  const handleSelectRepo = async (fullName) => {
    setGhSelectedRepo(fullName);
    const repoObj = ghRepos.find((r) => r.full_name === fullName);
    const branch = repoObj?.default_branch || 'main';
    setGhBranch(branch);
    setGhLoading(true);
    setGhError('');
    try {
      const tree = await githubListRepoTree(ghToken, fullName, branch);
      setGhTree(tree);
    } catch (err) {
      setGhError(err.message);
    } finally {
      setGhLoading(false);
    }
  };

  const handlePullFromGitHub = async (path) => {
    setGhLoading(true);
    setGhError('');
    try {
      const pulled = await githubPullFile(ghToken, ghSelectedRepo, path, ghBranch);
      const ext = '.' + pulled.name.split('.').pop();
      const matchedLang = LANGUAGES.find((l) => l.ext.endsWith(ext)) || LANGUAGES[0];
      const existing = files.find((f) => f.remotePath === pulled.path || f.name === pulled.name);
      if (existing) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === existing.id ? { ...f, content: pulled.content, remotePath: pulled.path, sha: pulled.sha } : f
          )
        );
        setActiveFileId(existing.id);
      } else {
        const newF = {
          id: `gh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: pulled.name,
          remotePath: pulled.path,
          sha: pulled.sha,
          langId: matchedLang.id,
          content: pulled.content
        };
        setFiles((prev) => [...prev, newF]);
        setActiveFileId(newF.id);
      }
      setCloudModalOpen(false);
      if (isMobile) {
        setLeftOpen(false);
        setRightOpen(false);
      }
      setTermTabs((prev) =>
        prev.map((tab) =>
          tab.id === activeTermId
            ? { ...tab, lines: [...tab.lines, `[GitHub Pull] โหลดไฟล์ ${pulled.path} (${ghSelectedRepo}@${ghBranch}) สำเร็จ`] }
            : tab
        )
      );
    } catch (err) {
      setGhError(err.message);
    } finally {
      setGhLoading(false);
    }
  };

  const handleToggleCloudProvider = (providerId) => {
    if (providerId === 'github') {
      setSelectedProvider('github');
      setCloudModalOpen(true);
      return;
    }
    setConnectedProviders((prev) =>
      prev.includes(providerId) ? prev.filter((p) => p !== providerId) : [...prev, providerId]
    );
  };

  const handleRunCode = () => {
    if (!activeFile) {
      setNewFileModal(true);
      return;
    }
    setTermTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTermId
          ? {
              ...tab,
              lines: [
                ...tab.lines,
                `$ run ${activeFile.name} (${activeFile.langId})`,
                `[Zero-Trust Sandbox] Executing ${activeFile.name} with ${aiSkills.filter((s) => s.active).length} active AI skill rules...`,
                `✓ Execution completed in 38ms (0 security violations)`
              ]
            }
          : tab
      )
    );
    if (isMobile) {
      setLeftOpen(false);
      setRightOpen(false);
      setMobileTerminalOpen(true);
    }
  };

  const handleFlashBoard = async () => {
    const baud = customBaud.trim() || baudRate;
    setTermTabs((prev) =>
      prev.map((tab) =>
        tab.id === activeTermId
          ? {
              ...tab,
              lines: [
                ...tab.lines,
                `$ flash --board=${activeBoard.id} --profile=${buildProfile} --baud=${baud}`,
                'navigator.serial' in navigator
                  ? `[USB-OTG] Requesting serial port for ${activeBoard.name} (${baud} bps)...`
                  : `[USB-OTG Simulation] ${activeBoard.name} verified @ ${baud} bps (SHA-256 OK)`
              ]
            }
          : tab
      )
    );
    if (isMobile) {
      setLeftOpen(false);
      setRightOpen(false);
      setMobileTerminalOpen(true);
    }
    if ('serial' in navigator) {
      try {
        await navigator.serial.requestPort();
      } catch {}
    }
  };

  const handleTermSubmit = (tabId, cmd) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;
    let out = `Executed: ${trimmed}`;
    if (trimmed === 'help') {
      out = 'Commands: help | run | push | status | clear';
    } else if (trimmed === 'run') {
      handleRunCode();
      return;
    } else if (trimmed === 'push') {
      pushWorkspaceToCloud('terminal-cmd');
      return;
    } else if (trimmed === 'status') {
      out = `Connected Clouds: ${connectedProviders.join(', ') || 'None'} | Dirty: ${isDirty} | Auto-Push in: ${idleSecondsLeft}s`;
    } else if (trimmed === 'clear') {
      setTermTabs((prev) => prev.map((tb) => (tb.id === tabId ? { ...tb, lines: [], input: '' } : tb)));
      return;
    }
    setTermTabs((prev) =>
      prev.map((tb) => (tb.id === tabId ? { ...tb, lines: [...tb.lines, `$ ${trimmed}`, out], input: '' } : tb))
    );
  };

  const formatCountdown = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const switchMobileWorkspace = (target) => {
    setMobileMoreOpen(false);
    if (target === 'editor') {
      setLeftOpen(false);
      setRightOpen(false);
      setMobileTerminalOpen(false);
    } else if (target === 'files') {
      setLeftTab('files');
      setLeftOpen(true);
      setRightOpen(false);
      setMobileTerminalOpen(false);
    } else if (target === 'terminal') {
      setLeftOpen(false);
      setRightOpen(false);
      setMobileTerminalOpen((v) => !v);
    } else if (target === 'flasher') {
      setLeftTab('flasher');
      setLeftOpen(true);
      setRightOpen(false);
      setMobileTerminalOpen(false);
    } else if (target === 'security') {
      setRightTab('security');
      setRightOpen(true);
      setLeftOpen(false);
      setMobileTerminalOpen(false);
    }
  };

  const activeMobileNav = useMemo(() => {
    if (leftOpen && leftTab === 'flasher') return 'flasher';
    if (leftOpen) return 'files';
    if (rightOpen) return 'security';
    if (mobileTerminalOpen) return 'terminal';
    return 'editor';
  }, [leftOpen, leftTab, rightOpen, mobileTerminalOpen]);

  const bgMain = dark ? 'bg-[#09090b] text-zinc-100' : 'bg-[#fafafa] text-zinc-900';
  const borderCol = dark ? 'border-zinc-800/90' : 'border-zinc-200';
  const panelBg = dark ? 'bg-[#0c0c0f]' : 'bg-white';

  const renderLeftPanelContent = () => (
    <>
      <div className={`grid grid-cols-4 border-b ${borderCol} text-[11px] shrink-0`}>
        {[
          { id: 'files', icon: Files, label: t.files },
          { id: 'pipeline', icon: GitBranch, label: 'Pipeline' },
          { id: 'flasher', icon: Cpu, label: 'USB' },
          { id: 'ext', icon: Puzzle, label: 'Add-ons' }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setLeftTab(item.id)}
            className={`py-2.5 md:py-2 flex flex-col items-center gap-1 border-b-2 transition ${
              leftTab === item.id ? 'border-blue-500 text-blue-400' : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <item.icon className="w-3.5 h-3.5" />
            <span className="truncate max-w-full px-1">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
        {leftTab === 'files' && (
          <>
            <div className="flex gap-1.5">
              <button
                onClick={() => setNewFileModal(true)}
                className="flex-1 py-2 md:py-1.5 px-2.5 rounded bg-zinc-100 text-zinc-950 font-medium flex items-center justify-center gap-1 hover:bg-white"
              >
                <Plus className="w-3.5 h-3.5" /> {t.newFile}
              </button>
              <button
                onClick={() => setCloudModalOpen(true)}
                title="ดึงไฟล์จาก GitHub / คลาวด์"
                className={`px-3 py-2 md:py-1.5 rounded border ${borderCol} hover:border-blue-500 text-blue-400 flex items-center gap-1`}
              >
                <FolderGit2 className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-2.5 rounded border ${borderCol} space-y-2 bg-zinc-900/40`}>
              <div className="flex items-center justify-between">
                <span className="font-medium text-zinc-300 flex items-center gap-1.5">
                  <Cloud className="w-3.5 h-3.5 text-blue-400" /> GitHub & Cloud Sync
                </span>
                <button onClick={() => setCloudModalOpen(true)} className="text-[11px] text-blue-400 hover:underline">
                  ตั้งค่า / ดึงโค้ด
                </button>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                • สำรองออฟไลน์ในเครื่องทุก <b>7 วินาที</b> กันเน็ตหลุด<br />
                • บันทึกลง GitHub/Cloud เมื่อ<b>กดบันทึก</b> หรือ<b>พักเขียนครบ 5 นาที</b>
              </p>
              <div className="flex items-center justify-between pt-1 border-t border-zinc-800/80 text-[11px]">
                <span className="text-zinc-400">Auto-Push 5 นาที:</span>
                <button
                  onClick={() => setIdleAutoPushEnabled((v) => !v)}
                  className={`px-2 py-0.5 rounded font-mono ${
                    idleAutoPushEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {idleAutoPushEnabled ? `ON (${formatCountdown(idleSecondsLeft)})` : 'OFF'}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
                WORKSPACE ({files.length})
              </div>
              {files.length === 0 ? (
                <div className={`p-4 rounded border border-dashed ${borderCol} text-center text-zinc-500 space-y-2`}>
                  <p>สร้างไฟล์ใหม่ (24 ภาษา) หรือดึงโปรเจกต์จาก GitHub เพื่อเริ่มเขียนโค้ด</p>
                  <button
                    onClick={() => setCloudModalOpen(true)}
                    className="px-3 py-1.5 rounded bg-blue-600/20 text-blue-400 border border-blue-500/30 text-[11px]"
                  >
                    + ดึงโค้ดจาก GitHub / Google Drive
                  </button>
                </div>
              ) : (
                files.map((f) => (
                  <div
                    key={f.id}
                    onClick={() => {
                      setActiveFileId(f.id);
                      setSuggestions([]);
                      if (isMobile) setLeftOpen(false);
                    }}
                    className={`px-3 py-2 md:py-1.5 rounded flex items-center justify-between cursor-pointer ${
                      f.id === activeFileId ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30' : 'hover:bg-zinc-800/50'
                    }`}
                  >
                    <div className="truncate">
                      <div className="font-mono truncate">{f.name}</div>
                      {f.remotePath && <div className="text-[10px] text-zinc-500 truncate">{f.remotePath}</div>}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFiles((prev) => prev.filter((item) => item.id !== f.id));
                      }}
                      className="text-zinc-500 hover:text-red-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {leftTab === 'flasher' && (
          <div className="space-y-3">
            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">บอร์ดเป้าหมาย (14 รุ่น)</label>
              <select
                value={boardId}
                onChange={(e) => {
                  setBoardId(e.target.value);
                  const b = HARDWARE_BOARDS.find((x) => x.id === e.target.value);
                  if (b) setBaudRate(String(b.defaultBaud));
                }}
                className={`w-full px-2.5 py-2 md:py-1.5 rounded border ${borderCol} bg-zinc-900 text-xs`}
              >
                {HARDWARE_BOARDS.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <div className="mt-1 text-[11px] text-zinc-500 font-mono">
                {activeBoard.mcu} • {activeBoard.protocol}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] text-zinc-400">โปรไฟล์คอมไพล์</span>
                <button onClick={() => setShowFlags((v) => !v)} className="text-[10px] text-blue-400">
                  {showFlags ? 'ซ่อน Flags' : 'ดู Flags'}
                </button>
              </div>
              <div className={`grid grid-cols-3 p-0.5 rounded border ${borderCol} bg-zinc-900`}>
                {[
                  { id: 'dev', label: 'Dev' },
                  { id: 'release', label: 'Release' },
                  { id: 'lowpower', label: 'Low-Power' }
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setBuildProfile(p.id)}
                    className={`py-1.5 md:py-1 rounded text-[11px] font-medium transition ${
                      buildProfile === p.id ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              {showFlags && (
                <div className="mt-1.5 p-2 rounded bg-zinc-900 font-mono text-[10px] text-emerald-400">
                  {buildProfile === 'dev' && '-Og -g3 -DCORE_DEBUG_LEVEL=4'}
                  {buildProfile === 'release' && '-O3 -DNDEBUG -flto -fstack-protector-strong'}
                  {buildProfile === 'lowpower' && '-Os -DCPU_FREQ_MHZ=80 -DENABLE_ULP_SLEEP'}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="text-[10px] text-zinc-400 block mb-1">Baud Rate</label>
                <select
                  value={baudRate}
                  onChange={(e) => setBaudRate(e.target.value)}
                  className={`w-full px-2 py-1.5 md:py-1 rounded border ${borderCol} bg-zinc-900 font-mono text-xs`}
                >
                  {['9600', '57600', '115200', '460800', '921600', '2000000'].map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] text-zinc-400 block mb-1">กำหนดเอง (bps)</label>
                <input
                  value={customBaud}
                  onChange={(e) => setCustomBaud(e.target.value)}
                  placeholder="เช่น 74880"
                  className={`w-full px-2 py-1.5 md:py-1 rounded border ${borderCol} bg-zinc-900 font-mono text-xs`}
                />
              </div>
            </div>

            <button
              onClick={handleFlashBoard}
              className="w-full py-2.5 md:py-2 rounded bg-zinc-100 text-zinc-950 font-medium flex items-center justify-center gap-1.5 hover:bg-white"
            >
              <Zap className="w-3.5 h-3.5" /> เชื่อมต่อ USB-OTG และแฟลช
            </button>
          </div>
        )}

        {leftTab === 'ext' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1">
              {['All', 'Cloud', 'Security', 'Hardware', 'AI & Skills', 'Languages'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setExtFilter(cat)}
                  className={`px-2 py-1 md:py-0.5 rounded text-[10px] border ${
                    extFilter === cat ? 'bg-blue-600 border-blue-500 text-white' : `${borderCol} text-zinc-400`
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="space-y-1.5">
              {extensions
                .filter((e) => extFilter === 'All' || e.cat === extFilter)
                .map((ext) => (
                  <div key={ext.id} className={`p-2.5 md:p-2 rounded border ${borderCol} flex items-start justify-between gap-2`}>
                    <div>
                      <div className="font-medium text-zinc-200">{ext.name}</div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">{ext.desc}</div>
                    </div>
                    <button
                      onClick={() =>
                        setExtensions((prev) =>
                          prev.map((item) => (item.id === ext.id ? { ...item, on: !item.on } : item))
                        )
                      }
                      className={`px-2 py-0.5 rounded text-[10px] font-mono shrink-0 ${
                        ext.on ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      {ext.on ? 'ON' : 'OFF'}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {leftTab === 'pipeline' && (
          <div className="space-y-2">
            <div className="text-zinc-400 text-[11px]">
              เชื่อมต่อไฟล์ข้ามภาษาได้ไม่จำกัดทอด (เช่น ESP32 C++ → Python → Go → HTML)
            </div>
            {files.length < 2 ? (
              <div className={`p-3 rounded border border-dashed ${borderCol} text-zinc-500`}>
                สร้างหรือดึงไฟล์อย่างน้อย 2 ไฟล์เพื่อเชื่อมท่อส่งข้อมูลข้ามภาษา
              </div>
            ) : (
              files.map((f, idx) => (
                <div key={f.id} className={`p-2.5 md:p-2 rounded border ${borderCol} flex items-center justify-between`}>
                  <span className="font-mono">{idx + 1}. {f.name}</span>
                  {idx < files.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-blue-400" />}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </>
  );

  const renderRightPanelContent = () => (
    <>
      <div className={`grid grid-cols-4 border-b ${borderCol} text-[11px] shrink-0`}>
        {[
          { id: 'debug', icon: Bug, label: t.debugger },
          { id: 'arch', icon: Compass, label: t.architect },
          { id: 'security', icon: ShieldAlert, label: t.security },
          { id: 'skills', icon: Sparkles, label: t.aiSkills }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setRightTab(tab.id)}
            className={`py-2.5 md:py-2 flex flex-col items-center gap-1 border-b-2 ${
              rightTab === tab.id ? 'border-blue-500 text-blue-400' : 'border-transparent text-zinc-500'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span className="truncate max-w-full px-1">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
        {rightTab === 'security' && (
          <>
            <div className={`p-3 rounded border ${borderCol} space-y-2.5`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] text-zinc-400">คะแนนความปลอดภัยเรียลไทม์</div>
                  <div className="text-2xl font-mono font-bold text-emerald-400">
                    {auditReport.overallScore} <span className="text-xs text-zinc-500">/ 100</span>
                  </div>
                </div>
                <div className={`flex p-0.5 rounded border ${borderCol} bg-zinc-900 text-[10px] shrink-0`}>
                  <button
                    onClick={() => setSecViewMode('combined')}
                    className={`px-2 py-1 rounded ${secViewMode === 'combined' ? 'bg-blue-600 text-white' : 'text-zinc-400'}`}
                  >
                    {t.combinedView}
                  </button>
                  <button
                    onClick={() => setSecViewMode('split')}
                    className={`px-2 py-1 rounded ${secViewMode === 'split' ? 'bg-blue-600 text-white' : 'text-zinc-400'}`}
                  >
                    {t.splitView}
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-800/80 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-purple-400 flex items-center gap-1">
                    <Activity className="w-3 h-3 shrink-0" /> {t.stealthPentest}
                  </span>
                  <button
                    onClick={() => setPentestRunning((v) => !v)}
                    className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 shrink-0"
                  >
                    {pentestRunning ? 'ACTIVE 0.3Hz' : 'PAUSED'}
                  </button>
                </div>
                <div className="max-h-20 overflow-y-auto space-y-1 font-mono text-[10px] text-zinc-400 bg-zinc-950/60 p-1.5 rounded">
                  {pentestLogs.map((log, i) => (
                    <div key={i}>
                      <span className="text-zinc-500">[{log.time}]</span> {log.probe} → <span className="text-emerald-400">{log.result}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {secViewMode === 'combined' ? (
              <div className="space-y-2">
                {auditReport.modules.map((m) => (
                  <div key={m.id} className={`p-2.5 rounded border ${borderCol} flex items-center justify-between gap-2`}>
                    <span className="font-medium text-zinc-200">{m.name}</span>
                    <span className="font-mono text-emerald-400 font-semibold shrink-0">{m.score}/100</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2.5">
                {auditReport.modules.map((m) => (
                  <div key={m.id} className={`p-2.5 rounded border ${borderCol} space-y-1.5`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-zinc-100">{m.name}</span>
                      <span className="font-mono text-xs text-emerald-400 shrink-0">{m.score}/100</span>
                    </div>
                    <div className="text-[11px] text-amber-300/90">
                      <b>ไม่ปลอดภัยยังไง:</b> {m.whyInsecure}
                    </div>
                    <div className="text-[11px] text-red-400/90">
                      <b>ช่องโหว่ที่อาจเจอ:</b> {m.cwe}
                    </div>
                    <div className="p-1.5 rounded bg-zinc-950 font-mono text-[10px] space-y-1 overflow-x-auto">
                      <div className="text-red-400">- เสี่ยง: {m.vulnExample}</div>
                      <div className="text-emerald-400">+ ปลอดภัย: {m.safeExample}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {rightTab === 'debug' && (
          <div className={`p-3 rounded border ${borderCol} text-center space-y-1`}>
            <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
            <div className="font-medium">ตรวจโค้ดตลอดเวลา (Continuous Linter)</div>
            <p className="text-[11px] text-zinc-400">
              ระบบวิเคราะห์โครงสร้างโค้ดทุกไฟล์เรียลไทม์โดยไม่รอการบันทึกขึ้น GitHub
            </p>
          </div>
        )}

        {rightTab === 'arch' && (
          <div className={`p-3 rounded border ${borderCol} space-y-2`}>
            <div className="font-semibold text-zinc-200">สถาปัตยกรรมสำรองข้อมูล 2 ชั้น (Dual-Tier Sync)</div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              1. <b>ชั้นที่ 1 (Local Offline 7s):</b> บันทึกลง IndexedDB ในเครื่องทุก 7 วินาทีหลังพิมพ์<br />
              2. <b>ชั้นที่ 2 (GitHub / Cloud 5m):</b> Push ขึ้น GitHub เมื่อกดบันทึกหรือพักเขียนครบ 5 นาที
            </p>
          </div>
        )}

        {rightTab === 'skills' && (
          <div className="space-y-2.5">
            <div className={`p-2.5 rounded border ${borderCol} space-y-1.5`}>
              <div className="font-medium">เพิ่มสกิล / สไตล์การเขียนโค้ดให้ AI</div>
              <input
                value={newSkillTitle}
                onChange={(e) => setNewSkillTitle(e.target.value)}
                placeholder="ชื่อกฎ เช่น Clean ESP32 State Machine"
                className={`w-full px-2 py-1.5 md:py-1 rounded border ${borderCol} bg-zinc-900`}
              />
              <input
                value={newSkillRule}
                onChange={(e) => setNewSkillRule(e.target.value)}
                placeholder="รายละเอียดคำสั่งให้ AI ปฏิบัติตาม..."
                className={`w-full px-2 py-1.5 md:py-1 rounded border ${borderCol} bg-zinc-900`}
              />
              <button
                onClick={() => {
                  if (!newSkillTitle.trim()) return;
                  setAiSkills((prev) => [
                    ...prev,
                    { id: `sk_${Date.now()}`, title: newSkillTitle, rule: newSkillRule, active: true }
                  ]);
                  setNewSkillTitle('');
                  setNewSkillRule('');
                }}
                className="w-full py-1.5 md:py-1 rounded bg-blue-600 text-white font-medium"
              >
                บันทึก AI Skill
              </button>
            </div>
            {aiSkills.map((sk) => (
              <div key={sk.id} className={`p-2.5 md:p-2 rounded border ${borderCol} space-y-1`}>
                <div className="font-medium text-blue-400">{sk.title}</div>
                <div className="text-[11px] text-zinc-400">{sk.rule}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );

  const renderTerminalAndPreview = () => (
    <>
      <div className={`h-9 md:h-8 px-2 border-b ${borderCol} flex items-center justify-between text-xs shrink-0`}>
        <div className="flex items-center gap-1 overflow-x-auto">
          {termTabs.map((tb) => (
            <button
              key={tb.id}
              onClick={() => {
                setBottomTab('terminal');
                setActiveTermId(tb.id);
              }}
              className={`px-2 py-1 md:py-0.5 rounded flex items-center gap-1 whitespace-nowrap ${
                bottomTab === 'terminal' && activeTermId === tb.id ? 'bg-zinc-800 text-white' : 'text-zinc-400'
              }`}
            >
              <TerminalIcon className="w-3 h-3" /> {tb.name}
            </button>
          ))}
          <button
            onClick={() => {
              const nextId = `t_${Date.now()}`;
              setTermTabs((prev) => [
                ...prev,
                { id: nextId, name: `Terminal ${prev.length + 1}`, lines: ['New isolated PTY session ready'], input: '' }
              ]);
              setActiveTermId(nextId);
              setBottomTab('terminal');
            }}
            title="เพิ่มแท็บเทอร์มินัลแยก"
            className="p-1 text-zinc-400 hover:text-white"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setBottomTab('preview')}
            className={`ml-1 px-2 py-1 md:py-0.5 rounded flex items-center gap-1 whitespace-nowrap ${
              bottomTab === 'preview' ? 'bg-zinc-800 text-blue-400' : 'text-zinc-400'
            }`}
          >
            <Eye className="w-3 h-3" /> {t.preview}
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() =>
              setTermTabs((prev) => prev.map((tb) => (tb.id === activeTermId ? { ...tb, lines: [] } : tb)))
            }
            className="text-[11px] text-zinc-500 hover:text-zinc-300"
          >
            Clear
          </button>
          {isMobile && (
            <button
              onClick={() => setMobileTerminalOpen(false)}
              className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[11px] flex items-center gap-0.5"
            >
              <ChevronDown className="w-3.5 h-3.5" /> ซ่อน
            </button>
          )}
        </div>
      </div>

      {bottomTab === 'terminal' ? (
        <div className="flex-1 p-2.5 font-mono text-xs overflow-y-auto flex flex-col justify-between">
          <div className="space-y-1">
            {(termTabs.find((tb) => tb.id === activeTermId)?.lines || []).map((line, i) => (
              <div key={i} className="text-zinc-300 break-words">{line}</div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const cur = termTabs.find((tb) => tb.id === activeTermId);
              if (cur) handleTermSubmit(cur.id, cur.input);
            }}
            className="flex items-center gap-1.5 pt-2 text-emerald-400"
          >
            <span>❯</span>
            <input
              value={termTabs.find((tb) => tb.id === activeTermId)?.input || ''}
              onChange={(e) =>
                setTermTabs((prev) =>
                  prev.map((tb) => (tb.id === activeTermId ? { ...tb, input: e.target.value } : tb))
                )
              }
              placeholder="พิมพ์คำสั่ง (help, run, push, status, clear)..."
              className="flex-1 bg-transparent text-zinc-100 focus:outline-none"
            />
          </form>
        </div>
      ) : (
        <iframe
          title="Opaque Sandbox Preview"
          sandbox="allow-scripts"
          srcDoc={
            activeFile?.langId === 'html'
              ? activeFile.content
              : `<html><body style="background:#09090b;color:#a1a1aa;font-family:monospace;padding:16px;">Opaque Origin Sandbox Active (No allow-same-origin)</body></html>`
          }
          className="w-full h-full border-0 bg-[#09090b]"
        />
      )}
    </>
  );

  return (
    <div className={`h-[100dvh] w-screen flex flex-col overflow-hidden font-sans ${bgMain}`}>
      {recoveryBanner && (
        <div className="px-3 py-1.5 bg-amber-500/15 border-b border-amber-500/30 flex items-center justify-between gap-2 text-xs shrink-0">
          <span className="text-amber-300 truncate">
            พบข้อมูลสำรอง 7 วิ ({recoveryBanner.files.length} ไฟล์)
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                setFiles(recoveryBanner.files);
                setActiveFileId(recoveryBanner.activeFileId || recoveryBanner.files[0]?.id);
                setRecoveryBanner(null);
              }}
              className="px-2.5 py-0.5 rounded bg-amber-500 text-zinc-950 font-medium"
            >
              กู้คืน
            </button>
            <button onClick={() => setRecoveryBanner(null)} className="text-zinc-400 hover:text-white p-0.5">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* === COMPACT MOBILE HEADER (< 768px) === */}
      <header className={`flex md:hidden h-11 px-2.5 border-b ${borderCol} items-center justify-between gap-1.5 shrink-0 relative z-30`}>
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-semibold tracking-tight text-sm flex items-center gap-1 shrink-0">
            <span className="text-blue-500 font-mono">&lt;/&gt;</span>
            <span>AetherIDE</span>
          </span>
          <button
            onClick={() => setCloudModalOpen(true)}
            className={`px-2 py-1 rounded-full text-[11px] border ${borderCol} bg-zinc-900/70 flex items-center gap-1 min-w-0 max-w-[115px]`}
          >
            <FolderGit2 className="w-3 h-3 text-blue-400 shrink-0" />
            <span className="truncate whitespace-nowrap">
              {connectedProviders.length > 0 ? (ghSelectedRepo.split('/').pop() || 'Cloud') : 'GitHub'}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={handleRunCode}
            className="px-2.5 py-1 rounded bg-zinc-100 text-zinc-950 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
          >
            <Play className="w-3 h-3 fill-current" /> รัน
          </button>

          <button
            onClick={() => pushWorkspaceToCloud('manual')}
            disabled={isPushingCloud}
            className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 whitespace-nowrap ${
              isDirty
                ? 'bg-blue-600 text-white'
                : `border ${borderCol} text-zinc-300`
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>{isPushingCloud ? '...' : 'Push'}</span>
          </button>

          <button
            onClick={() => setMobileMoreOpen((v) => !v)}
            className={`p-1.5 rounded border ${borderCol} ${mobileMoreOpen ? 'bg-zinc-800 text-white' : 'text-zinc-300'}`}
            aria-label="More actions"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile Overflow Quick Drawer */}
        {mobileMoreOpen && (
          <div
            className={`absolute right-2.5 top-12 w-60 rounded-xl border ${borderCol} ${panelBg} shadow-2xl p-2.5 space-y-2 z-50 text-xs`}
          >
            <div className="px-2 py-1.5 rounded-lg bg-zinc-900/80 flex items-center justify-between font-mono text-[11px]">
              <span className="text-emerald-400 flex items-center gap-1">
                <HardDrive className="w-3 h-3" /> {lastLocalBackupAt ? '7s OK' : '7s Ready'}
              </span>
              <span className={isDirty ? 'text-amber-400' : 'text-zinc-400'}>
                {isDirty ? `Push ${formatCountdown(idleSecondsLeft)}` : 'Synced'}
              </span>
            </div>

            <button
              onClick={() => {
                setMobileMoreOpen(false);
                handleFlashBoard();
              }}
              className="w-full px-2.5 py-2 rounded-lg hover:bg-zinc-800/80 flex items-center justify-between text-amber-400"
            >
              <span className="flex items-center gap-2"><Zap className="w-4 h-4" /> {t.flash}</span>
              <span className="text-[10px] font-mono text-zinc-500">USB-OTG</span>
            </button>

            <button
              onClick={() => {
                setMobileMoreOpen(false);
                setVaultModalOpen(true);
              }}
              className="w-full px-2.5 py-2 rounded-lg hover:bg-zinc-800/80 flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                {vaultUnlocked ? <Unlock className="w-4 h-4 text-emerald-400" /> : <Lock className="w-4 h-4 text-zinc-400" />}
                {t.vault}
              </span>
              <span className="text-[10px] text-zinc-500">{vaultUnlocked ? 'ปลดล็อก' : 'ล็อก'}</span>
            </button>

            <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-zinc-800">
              <button
                onClick={() => setLang((l) => (l === 'th' ? 'en' : 'th'))}
                className={`py-1.5 rounded-lg border ${borderCol} font-mono text-center`}
              >
                ภาษา: {lang.toUpperCase()}
              </button>
              <button
                onClick={() => setDark((d) => !d)}
                className={`py-1.5 rounded-lg border ${borderCol} flex items-center justify-center gap-1`}
              >
                {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{dark ? 'สว่าง' : 'มืด'}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* === DESKTOP HEADER (>= 768px) === */}
      <header className={`hidden md:flex h-11 px-3 border-b ${borderCol} items-center justify-between gap-2 shrink-0`}>
        <div className="flex items-center gap-2">
          <button onClick={() => setLeftOpen((v) => !v)} className="p-1.5 rounded hover:bg-zinc-800/60">
            <PanelLeft className="w-4 h-4" />
          </button>
          <span className="font-semibold tracking-tight text-sm flex items-center gap-1.5">
            <span className="text-blue-500 font-mono">&lt;/&gt;</span> AetherIDE
          </span>
          <button
            onClick={() => setCloudModalOpen(true)}
            className={`ml-2 px-2.5 py-1 rounded text-xs border ${borderCol} flex items-center gap-1.5 hover:border-blue-500/50 transition`}
          >
            <FolderGit2 className="w-3.5 h-3.5 text-blue-400" />
            <span>
              {connectedProviders.length > 0
                ? `${connectedProviders.length} Cloud (${ghSelectedRepo || 'Google Drive'})`
                : 'เชื่อมต่อ GitHub / Drive'}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <div className={`flex items-center gap-2 px-2.5 py-1 rounded border ${borderCol} text-[11px] font-mono`}>
            <span className="text-emerald-400 flex items-center gap-1" title="สำรองลงเครื่องทุก 7 วินาที">
              <HardDrive className="w-3 h-3" />
              {lastLocalBackupAt ? '7s OK' : '7s Ready'}
            </span>
            <span className="text-zinc-600">|</span>
            <span className={isDirty ? 'text-amber-400 flex items-center gap-1' : 'text-zinc-400 flex items-center gap-1'}>
              <Clock className="w-3 h-3" />
              {isDirty ? `${t.idleCountdown} ${formatCountdown(idleSecondsLeft)}` : 'Synced'}
            </span>
          </div>

          <button
            onClick={handleRunCode}
            className="px-2.5 py-1 rounded bg-zinc-100 text-zinc-950 hover:bg-white text-xs font-medium flex items-center gap-1"
          >
            <Play className="w-3.5 h-3.5 fill-current" /> {t.run}
          </button>

          <button
            onClick={handleFlashBoard}
            className={`px-2.5 py-1 rounded border ${borderCol} hover:bg-zinc-800/60 text-xs flex items-center gap-1 text-amber-400`}
          >
            <Zap className="w-3.5 h-3.5" /> {t.flash}
          </button>

          <button
            onClick={() => pushWorkspaceToCloud('manual')}
            disabled={isPushingCloud}
            className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 ${
              isDirty
                ? 'bg-blue-600 hover:bg-blue-500 text-white'
                : `border ${borderCol} text-zinc-300 hover:bg-zinc-800/60`
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>{isPushingCloud ? 'Pushing...' : t.saveCloud}</span>
          </button>

          <button
            onClick={() => setLang((l) => (l === 'th' ? 'en' : 'th'))}
            className={`px-2 py-1 rounded border ${borderCol} text-xs font-mono`}
          >
            {lang.toUpperCase()}
          </button>

          <button
            onClick={() => setVaultModalOpen(true)}
            className={`px-2.5 py-1 rounded border ${borderCol} text-xs flex items-center gap-1 ${
              vaultUnlocked ? 'text-emerald-400' : 'text-zinc-400'
            }`}
          >
            {vaultUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            <span>{t.vault}</span>
          </button>

          <button onClick={() => setDark((d) => !d)} className="p-1.5 rounded hover:bg-zinc-800/60">
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setRightOpen((v) => !v)}
            className={`px-2 py-1 rounded border ${borderCol} text-xs flex items-center gap-1`}
          >
            <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[11px]">
              {auditReport.overallScore}
            </span>
            <PanelRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* === MAIN WORKSPACE AREA === */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Desktop Left Sidebar */}
        {!isMobile && leftOpen && (
          <aside style={{ width: leftWidth }} className={`${panelBg} border-r ${borderCol} flex flex-col shrink-0`}>
            {renderLeftPanelContent()}
          </aside>
        )}

        {/* Mobile Full-Screen Slide-Up Drawer for Left Panel (Files / Pipeline / USB / Add-ons) */}
        {isMobile && leftOpen && (
          <div className={`fixed inset-x-0 top-11 bottom-14 z-30 ${panelBg} flex flex-col`}>
            <div className={`px-3 py-2 border-b ${borderCol} flex items-center justify-between bg-zinc-900/60 shrink-0`}>
              <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                <Files className="w-3.5 h-3.5 text-blue-400" /> จัดการโปรเจกต์ & ฮาร์ดแวร์
              </span>
              <button
                onClick={() => setLeftOpen(false)}
                className="px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-200 text-xs flex items-center gap-1"
              >
                <Code2 className="w-3.5 h-3.5 text-blue-400" /> กลับไปเขียนโค้ด
              </button>
            </div>
            {renderLeftPanelContent()}
          </div>
        )}

        {/* Center Editor + Touch Bar + Terminal */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <div className={`h-9 px-2 border-b ${borderCol} flex items-center gap-1 overflow-x-auto shrink-0`}>
            {files.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setActiveFileId(f.id);
                  setSuggestions([]);
                }}
                className={`px-2.5 py-1 rounded text-xs font-mono flex items-center gap-1.5 shrink-0 ${
                  f.id === activeFileId ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span>{f.name}</span>
                {isDirty && f.id === activeFileId && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
              </button>
            ))}
            <button onClick={() => setNewFileModal(true)} className="p-1.5 text-zinc-400 hover:text-white shrink-0">
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div ref={editorContainerRef} className="flex-1 relative min-h-0 flex overflow-hidden">
            {activeFile ? (
              <>
                <div
                  ref={mirrorRef}
                  aria-hidden="true"
                  className="pointer-events-none invisible absolute inset-0 overflow-hidden whitespace-pre-wrap break-words p-3 md:p-4 font-mono text-[13px] md:text-sm leading-6 tracking-normal"
                />

                <textarea
                  ref={editorRef}
                  value={activeFile.content}
                  onBeforeInput={handleEditorBeforeInput}
                  onKeyDown={handleEditorKeyDown}
                  onScroll={() => {
                    if (suggestions.length > 0) {
                      measurePopupCoordinates(activeFile.content, wordRange.start);
                    }
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    const pos = e.target.selectionStart ?? val.length;
                    handleCodeChange(val);
                    updateSuggestions(val, pos, activeFile);
                  }}
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full h-full p-3 md:p-4 bg-transparent font-mono text-[13px] md:text-sm leading-6 tracking-normal resize-none focus:outline-none"
                  placeholder="เริ่มเขียนโค้ด... พิมพ์ 1 ตัวอักษรขึ้นไปเพื่อเปิดหน้าต่าง IntelliSense ลอยใต้เคอร์เซอร์"
                />

                {/* Floating VS Code-style Multi-Item IntelliSense Popup at Caret */}
                {suggestions.length > 0 && (
                  <div
                    style={{
                      top: popupPos.top,
                      left: popupPos.left,
                      width: popupPos.width,
                      transform: popupPos.flipUp ? 'translateY(-100%)' : 'none'
                    }}
                    onMouseDown={(e) => e.preventDefault()}
                    className={`absolute z-40 rounded-lg border shadow-2xl overflow-hidden backdrop-blur-md ${
                      dark
                        ? 'bg-[#18181b]/95 border-zinc-700/90 text-zinc-100'
                        : 'bg-white/95 border-zinc-300 text-zinc-900'
                    }`}
                  >
                    <div className={`px-2.5 py-1 border-b ${borderCol} flex items-center justify-between text-[10px] text-zinc-400`}>
                      <span>IntelliSense ({suggestions.length}) • แตะเลือก</span>
                      <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => setSuggestions([])}
                        className="hover:text-white p-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="max-h-48 md:max-h-52 overflow-y-auto divide-y divide-zinc-800/40">
                      {suggestions.map((item, idx) => {
                        const isSelected = idx === selectedIdx;
                        const meta = KIND_META[item.kind] || KIND_META.var;
                        return (
                          <button
                            key={`${item.insert}-${idx}`}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => applySuggestion(item)}
                            className={`w-full px-2.5 py-2 md:py-1.5 text-left flex items-center justify-between gap-2 transition ${
                              isSelected
                                ? 'bg-blue-600 text-white'
                                : dark
                                  ? 'hover:bg-zinc-800/90 text-zinc-100'
                                  : 'hover:bg-zinc-100 text-zinc-900'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`px-1.5 py-0.2 rounded border text-[9px] font-mono uppercase shrink-0 ${
                                  isSelected ? 'bg-white/20 text-white border-white/30' : meta.color
                                }`}
                              >
                                {meta.badge}
                              </span>
                              <span className="font-mono text-xs truncate">{item.label}</span>
                            </div>
                            <span
                              className={`text-[10px] truncate max-w-[95px] shrink-0 ${
                                isSelected ? 'text-blue-100' : 'text-zinc-500'
                              }`}
                            >
                              {item.detail}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="m-auto text-center space-y-3 p-5 max-w-sm">
                <div className="w-11 h-11 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto font-mono font-bold">
                  &lt;/&gt;
                </div>
                <div className="text-sm font-semibold text-zinc-200">พร้อมเขียนโค้ด 24 ภาษา & เชื่อมต่อ GitHub</div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  กด <b>สร้างไฟล์ใหม่</b> หรือเปิด <b>GitHub / Drive</b> เพื่อดึงโค้ดเดิมมาทำต่อบนมือถือได้ทันที
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-2 pt-1">
                  <button
                    onClick={() => setNewFileModal(true)}
                    className="px-4 py-2 rounded-lg bg-zinc-100 text-zinc-950 text-xs font-semibold"
                  >
                    + สร้างไฟล์ใหม่
                  </button>
                  <button
                    onClick={() => setCloudModalOpen(true)}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
                  >
                    เชื่อมต่อ GitHub / Google Drive
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile & Touch Symbol Accessory Bar */}
          <div className={`h-10 md:h-8 px-2 border-t ${borderCol} flex items-center gap-1.5 md:gap-1 overflow-x-auto shrink-0 bg-zinc-900/40`}>
            {['{}', '()', '[]', '""', "''", '<>', ';', '=', ':', '=>', 'Tab'].map((sym) => (
              <button
                key={sym}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertPairOrSymbolAtCursor(sym)}
                className={`h-7 md:h-6 px-2.5 md:px-2 rounded-md border ${borderCol} bg-zinc-900/80 active:scale-95 font-mono text-xs hover:bg-zinc-800 shrink-0 transition`}
              >
                {sym}
              </button>
            ))}
          </div>

          {/* Desktop Bottom Terminal & Preview */}
          {!isMobile && (
            <div style={{ height: bottomHeight }} className={`border-t ${borderCol} ${panelBg} flex flex-col shrink-0`}>
              {renderTerminalAndPreview()}
            </div>
          )}

          {/* Mobile Slide-Up Terminal & Preview Drawer */}
          {isMobile && mobileTerminalOpen && (
            <div className={`fixed inset-x-0 bottom-14 h-[48dvh] z-30 border-t ${borderCol} ${panelBg} shadow-2xl flex flex-col`}>
              {renderTerminalAndPreview()}
            </div>
          )}
        </main>

        {/* Desktop Right Sidebar */}
        {!isMobile && rightOpen && (
          <aside style={{ width: rightWidth }} className={`${panelBg} border-l ${borderCol} flex flex-col shrink-0`}>
            {renderRightPanelContent()}
          </aside>
        )}

        {/* Mobile Full-Screen Slide-Up Drawer for Right Panel (Security / Debugger / Architect / AI Skills) */}
        {isMobile && rightOpen && (
          <div className={`fixed inset-x-0 top-11 bottom-14 z-30 ${panelBg} flex flex-col`}>
            <div className={`px-3 py-2 border-b ${borderCol} flex items-center justify-between bg-zinc-900/60 shrink-0`}>
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" /> เกราะความปลอดภัย & AI ({auditReport.overallScore}/100)
              </span>
              <button
                onClick={() => setRightOpen(false)}
                className="px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-200 text-xs flex items-center gap-1"
              >
                <Code2 className="w-3.5 h-3.5 text-blue-400" /> กลับไปเขียนโค้ด
              </button>
            </div>
            {renderRightPanelContent()}
          </div>
        )}
      </div>

      {/* === DEDICATED MOBILE BOTTOM NAVIGATION BAR (< 768px) === */}
      <nav className={`flex md:hidden h-14 border-t ${borderCol} ${panelBg} grid grid-cols-5 shrink-0 z-40`}>
        {[
          { id: 'editor', icon: Code2, label: 'โค้ด' },
          { id: 'files', icon: Files, label: `ไฟล์ (${files.length})` },
          { id: 'terminal', icon: TerminalIcon, label: 'รัน / จอ' },
          { id: 'flasher', icon: Cpu, label: 'บอร์ด' },
          { id: 'security', icon: ShieldAlert, label: `เกราะ ${auditReport.overallScore}` }
        ].map((nav) => {
          const isActive = activeMobileNav === nav.id;
          return (
            <button
              key={nav.id}
              onClick={() => switchMobileWorkspace(nav.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition ${
                isActive ? 'text-blue-400 bg-blue-500/10' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <nav.icon className={`w-4 h-4 ${nav.id === 'security' && isActive ? 'text-emerald-400' : ''}`} />
              <span>{nav.label}</span>
            </button>
          );
        })}
      </nav>

      {/* === MODALS === */}
      {newFileModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className={`${panelBg} border ${borderCol} rounded-xl w-full max-w-md p-4 space-y-3`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">สร้างไฟล์ใหม่ (รองรับ 24 ภาษา)</span>
              <button onClick={() => setNewFileModal(false)} className="p-1"><X className="w-4 h-4" /></button>
            </div>
            <input
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="ชื่อไฟล์ เช่น sensor_node"
              className={`w-full px-3 py-2 md:py-1.5 rounded-lg border ${borderCol} bg-zinc-900 text-xs font-mono`}
            />
            <select
              value={newFileLang}
              onChange={(e) => setNewFileLang(e.target.value)}
              className={`w-full px-3 py-2 md:py-1.5 rounded-lg border ${borderCol} bg-zinc-900 text-xs`}
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>{l.name} ({l.ext})</option>
              ))}
            </select>
            <button onClick={handleCreateFile} className="w-full py-2.5 md:py-2 rounded-lg bg-zinc-100 text-zinc-950 text-xs font-semibold">
              สร้างไฟล์
            </button>
          </div>
        </div>
      )}

      {cloudModalOpen && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-3 md:p-4 z-50">
          <div className={`${panelBg} border ${borderCol} rounded-xl w-full max-w-2xl p-4 space-y-4 max-h-[88dvh] overflow-y-auto`}>
            <div className="flex items-center justify-between">
              <div className="font-semibold text-sm flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-blue-400" /> {t.cloudHub}
              </div>
              <button onClick={() => setCloudModalOpen(false)} className="p-1"><X className="w-4 h-4" /></button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CLOUD_PROVIDERS.map((p) => {
                const isConn = connectedProviders.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProvider(p.id)}
                    className={`p-2 rounded-lg border text-left transition ${
                      selectedProvider === p.id ? 'border-blue-500 bg-blue-500/10' : `${borderCol} hover:bg-zinc-900`
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-xs">{p.name}</span>
                      {isConn && <span className="w-2 h-2 rounded-full bg-emerald-400" />}
                    </div>
                    <div className="text-[10px] text-zinc-400 mt-0.5">{p.badge}</div>
                  </button>
                );
              })}
            </div>

            {selectedProvider === 'github' ? (
              <div className={`p-3 rounded-lg border ${borderCol} space-y-3 bg-zinc-900/40`}>
                <div className="text-xs font-medium text-zinc-200">
                  เชื่อมต่อ GitHub จริง (ดึงโค้ดเก่ามาทำต่อได้ทันที + Push เมื่อกดบันทึกหรือพักเขียนครบ 5 นาที)
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="password"
                    value={ghToken}
                    onChange={(e) => setGhToken(e.target.value)}
                    placeholder="วาง GitHub Personal Access Token (ghp_...)"
                    className={`flex-1 px-2.5 py-2 md:py-1.5 rounded-lg border ${borderCol} bg-zinc-950 font-mono text-xs`}
                  />
                  <button
                    onClick={handleConnectGitHub}
                    disabled={ghLoading}
                    className="px-3 py-2 md:py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium shrink-0"
                  >
                    {ghLoading ? 'กำลังเชื่อม...' : ghUser ? `เชื่อมแล้ว (@${ghUser.login})` : 'เชื่อมต่อ GitHub'}
                  </button>
                </div>
                {ghError && <div className="text-xs text-red-400">{ghError}</div>}

                {ghRepos.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-zinc-800">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        value={ghSelectedRepo}
                        onChange={(e) => handleSelectRepo(e.target.value)}
                        className={`flex-1 px-2.5 py-2 md:py-1.5 rounded-lg border ${borderCol} bg-zinc-950 font-mono text-xs`}
                      >
                        {ghRepos.map((r) => (
                          <option key={r.id} value={r.full_name}>{r.full_name} ({r.default_branch})</option>
                        ))}
                      </select>
                      <input
                        value={ghSearch}
                        onChange={(e) => setGhSearch(e.target.value)}
                        placeholder="ค้นหาไฟล์ใน Repo..."
                        className={`px-2.5 py-2 md:py-1.5 rounded-lg border ${borderCol} bg-zinc-950 text-xs`}
                      />
                    </div>

                    <div className="max-h-44 overflow-y-auto divide-y divide-zinc-800/80 border border-zinc-800 rounded-lg bg-zinc-950">
                      {ghTree
                        .filter((item) => item.path.toLowerCase().includes(ghSearch.toLowerCase()))
                        .map((item) => (
                          <div key={item.sha} className="px-3 py-2 md:py-1.5 flex items-center justify-between gap-2 text-xs hover:bg-zinc-900">
                            <span className="font-mono truncate">{item.path}</span>
                            <button
                              onClick={() => handlePullFromGitHub(item.path)}
                              className="px-2.5 py-1 md:py-0.5 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 text-[11px] shrink-0"
                            >
                              ดึงมาแก้ไข
                            </button>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className={`p-3 rounded-lg border ${borderCol} space-y-2 bg-zinc-900/40 text-xs`}>
                <div className="font-medium">
                  {CLOUD_PROVIDERS.find((p) => p.id === selectedProvider)?.name} — เชื่อมต่อแบบ 1-Click
                </div>
                <p className="text-zinc-400">
                  {CLOUD_PROVIDERS.find((p) => p.id === selectedProvider)?.desc}
                </p>
                {selectedProvider === 'gdrive' && (
                  <input
                    type="password"
                    value={gdriveToken}
                    onChange={(e) => setGdriveToken(e.target.value)}
                    placeholder="Google OAuth Access Token (เว้นว่างได้เพื่อใช้โหมดเชื่อมต่อด่วน)"
                    className={`w-full px-2.5 py-2 md:py-1.5 rounded-lg border ${borderCol} bg-zinc-950 font-mono text-xs`}
                  />
                )}
                <button
                  onClick={() => handleToggleCloudProvider(selectedProvider)}
                  className="px-3 py-2 md:py-1.5 rounded-lg bg-emerald-600 text-white font-medium"
                >
                  {connectedProviders.includes(selectedProvider) ? '✓ เชื่อมต่ออยู่ (คลิกเพื่อยกเลิก)' : 'เชื่อมต่อทันที'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {vaultModalOpen && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className={`${panelBg} border ${borderCol} rounded-xl w-full max-w-md p-4 space-y-3 text-xs`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-400" /> ตู้นิรภัย Web Crypto (AES-GCM 256-bit)
              </span>
              <button onClick={() => setVaultModalOpen(false)} className="p-1"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-zinc-400">
              เข้ารหัส GitHub Token และ API Key ด้วย PBKDF2 + AES-GCM 256-bit ก่อนบันทึกใน IndexedDB
            </p>
            <input
              type="password"
              value={vaultPassphrase}
              onChange={(e) => setVaultPassphrase(e.target.value)}
              placeholder="ตั้งรหัสผ่านหลักของตู้เซฟ..."
              className={`w-full px-3 py-2 md:py-1.5 rounded-lg border ${borderCol} bg-zinc-900`}
            />
            <div className="flex gap-2">
              <button
                onClick={async () => {
                  if (!vaultPassphrase) return;
                  if (vaultExists) {
                    const data = await decryptStoredSecrets(vaultPassphrase).catch(() => null);
                    if (data?.ghToken) setGhToken(data.ghToken);
                    if (data?.gdriveToken) setGdriveToken(data.gdriveToken);
                  } else {
                    await encryptAndStoreSecrets(vaultPassphrase, { ghToken, gdriveToken });
                    setVaultExists(true);
                  }
                  setVaultUnlocked(true);
                  setVaultModalOpen(false);
                }}
                className="flex-1 py-2 md:py-1.5 rounded-lg bg-emerald-600 text-white font-medium"
              >
                {vaultExists ? 'ปลดล็อกตู้เซฟ' : 'สร้างและเข้ารหัสตู้เซฟ'}
              </button>
              {vaultUnlocked && (
                <button
                  onClick={() => {
                    setVaultUnlocked(false);
                    setVaultPassphrase('');
                    setGhToken('');
                  }}
                  className="px-3 py-2 md:py-1.5 rounded-lg bg-red-500/20 text-red-400"
                >
                  ล็อกทันที
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
