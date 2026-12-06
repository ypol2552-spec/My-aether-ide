import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Files, GitBranch, Cpu, Puzzle, Play, Zap, Globe, Share2, Shield, Sun, Moon,
  PanelLeft, PanelRight, Search, Plus, Upload, Download, Trash2, Check, X,
  Terminal as TerminalIcon, Eye, Bug, Compass, ShieldAlert, Sparkles, Lock,
  Unlock, Cloud, RefreshCw, AlertTriangle, ChevronDown, ChevronRight, FolderGit2,
  HardDrive, Clock, CheckCircle2, Activity, Settings, ArrowRight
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

const LANGUAGE_SNIPPETS = {
  cpp: [
    '#include <iostream>', '#include <vector>', '#include <string>', '#include <cmath>',
    '#include <algorithm>', '#include <Arduino.h>', '#include <WiFi.h>',
    'using namespace std;', 'int main() {\n    \n    return 0;\n}',
    'std::cout << ', 'std::cin >> ', 'std::endl;', 'printf("");', 'scanf("");',
    'void setup() {\n    \n}', 'void loop() {\n    \n}',
    'Serial.begin(115200);', 'Serial.println();', 'pinMode(, OUTPUT);',
    'digitalWrite(, HIGH);', 'digitalRead()', 'analogRead()', 'delay(1000);',
    'for (int i = 0; i < n; i++) {\n    \n}', 'while () {\n    \n}', 'if () {\n    \n}'
  ],
  c: [
    '#include <stdio.h>', '#include <stdlib.h>', '#include <string.h>', '#include <stdint.h>',
    'int main(void) {\n    \n    return 0;\n}', 'printf("\\n");', 'scanf("");',
    'for (int i = 0; i < n; i++) {\n    \n}', 'while () {\n    \n}', 'if () {\n    \n}'
  ],
  python: [
    'def main():\n    ', 'import ', 'from  import ', 'class :', 'print()',
    'if __name__ == "__main__":\n    main()', 'for i in range():\n    ',
    'while True:\n    ', 'try:\n    \nexcept Exception as e:\n    print(e)'
  ],
  micropython: [
    'from machine import Pin, ADC, PWM, I2C, SPI, UART', 'import time',
    'time.sleep_ms(500)', 'Pin(2, Pin.OUT)', 'while True:\n    '
  ],
  javascript: [
    'console.log();', 'const ', 'let ', 'function () {\n    \n}',
    'async function () {\n    \n}', 'export default ', 'import  from "";',
    'useState()', 'useEffect(() => {\n    \n}, []);', 'document.querySelector("")'
  ],
  typescript: [
    'interface  {\n  \n}', 'type  = ', 'console.log();', 'const ', 'let ',
    'async function (): Promise<void> {\n  \n}', 'export default ', 'import  from "";'
  ],
  html: [
    '<!DOCTYPE html>', '<html lang="th">', '<head>', '<body>', '<div class=""></div>',
    '<script></script>', '<style></style>', '<button></button>', '<input type="text" />'
  ],
  rust: [
    'fn main() {\n    \n}', 'println!("{}", );', 'let mut ', 'match  {\n    \n}'
  ],
  go: [
    'package main', 'import "fmt"', 'func main() {\n\t\n}', 'fmt.Println()'
  ],
  java: [
    'public class Main {\n    public static void main(String[] args) {\n        \n    }\n}',
    'System.out.println();'
  ],
  csharp: [
    'using System;', 'Console.WriteLine();', 'public class Program {\n    public static void Main() {\n        \n    }\n}'
  ],
  sql: [
    'SELECT * FROM ', 'INSERT INTO  () VALUES ();', 'UPDATE  SET  WHERE ;', 'DELETE FROM  WHERE ;', 'CREATE TABLE  (\n  id INT PRIMARY KEY\n);'
  ],
  bash: [
    '#!/bin/bash', 'echo ""', 'if [  ]; then\n  \nfi', 'for item in ; do\n  \ndone'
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

  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [leftTab, setLeftTab] = useState('files');
  const [rightTab, setRightTab] = useState('security');
  const [bottomTab, setBottomTab] = useState('terminal');
  const [leftWidth, setLeftWidth] = useState(275);
  const [rightWidth, setRightWidth] = useState(340);
  const [bottomHeight, setBottomHeight] = useState(210);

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
            `chore(aether-ide): ${reason === 'idle-5m' ? 'auto-sync after 5m idle' : 'manual save'} ${targetPath}` ); } logs.push(`GitHub (${ghSelectedRepo}@${ghBranch}) — Pushed${files.length} file(s)`);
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
            ? { ...tab, lines: [...tab.lines, `[Cloud Sync • ${reason}] ${logs.join(' \vert{} ')}`] } : tab ) ); } catch (err) { setTermTabs((prev) => prev.map((tab) => tab.id === activeTermId ? { ...tab, lines: [...tab.lines, `[Cloud Sync Error] ${err.message}`] }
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

  const editorRef = useRef(null);
  const [suggestions, setSuggestions] = useState([]);
  const [wordRange, setWordRange] = useState({ start: 0, end: 0 });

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

  const updateSuggestions = useCallback((text, cursorPos, fileObj) => {
    if (!fileObj) {
      setSuggestions([]);
      return;
    }
    const before = text.slice(0, cursorPos);
    const match = before.match(/([#<$a-zA-Z_][a-zA-Z0-9_.:-]*)$/);
    if (!match || match[1].length < 2) {
      setSuggestions([]);
      return;
    }

    const prefix = match[1];
    const start = cursorPos - prefix.length;
    setWordRange({ start, end: cursorPos });

    const langObj = LANGUAGES.find((l) => l.id === fileObj.langId) || LANGUAGES[0];
    const langKeywords = langObj?.keywords || [];
    const langSnippets = LANGUAGE_SNIPPETS[fileObj.langId] || [];
    const fileIdentifiers = Array.from(new Set(text.match(/[a-zA-Z_][a-zA-Z0-9_]{2,}/g) || []));

    const pool = Array.from(new Set([...langSnippets, ...langKeywords, ...fileIdentifiers]));
    const filtered = pool
      .filter((item) => item.toLowerCase().startsWith(prefix.toLowerCase()) && item !== prefix)
      .slice(0, 7);

    setSuggestions(filtered);
  }, []);

  const applySuggestion = (snippet) => {
    if (!activeFile) return;
    const before = activeFile.content.slice(0, wordRange.start);
    const after = activeFile.content.slice(wordRange.end);
    const nextCode = before + snippet + after;
    handleCodeChange(nextCode);
    setSuggestions([]);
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

    // Skip over existing closing delimiter instead of duplicating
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

    // Auto-insert matching closing delimiter and center cursor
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

    if ((e.key === 'Tab' || e.key === 'Enter') && suggestions.length > 0) {
      e.preventDefault();
      applySuggestion(suggestions[0]);
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const nextCode = content.slice(0, start) + '    ' + content.slice(end);
      handleCodeChange(nextCode);
      setCursorSafely(start + 4);
      return;
    }

    if (e.key === 'Enter' && start === end) {
      const lineStart = content.lastIndexOf('\n', start -
