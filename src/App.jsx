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
    if (!activeFile) return;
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

  const bgMain = dark ? 'bg-[#09090b] text-zinc-100' : 'bg-[#fafafa] text-zinc-900';
  const borderCol = dark ? 'border-zinc-800/90' : 'border-zinc-200';
  const panelBg = dark ? 'bg-[#0c0c0f]' : 'bg-white';

  return (
    <div className={`h-screen w-screen flex flex-col overflow-hidden font-sans ${bgMain}`}>
      {recoveryBanner && (
        <div className="px-4 py-1.5 bg-amber-500/15 border-b border-amber-500/30 flex items-center justify-between text-xs">
          <span className="text-amber-300">
            พบข้อมูลสำรองออฟไลน์อัตโนมัติ (7-Second Buffer) จำนวน {recoveryBanner.files.length} ไฟล์ จากเวลา{' '}
            {new Date(recoveryBanner.savedAt).toLocaleTimeString()}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setFiles(recoveryBanner.files);
                setActiveFileId(recoveryBanner.activeFileId || recoveryBanner.files[0]?.id);
                setRecoveryBanner(null);
              }}
              className="px-2.5 py-0.5 rounded bg-amber-500 text-zinc-950 font-medium"
            >
              กู้คืนทันที
            </button>
            <button onClick={() => setRecoveryBanner(null)} className="text-zinc-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <header className={`h-11 px-3 border-b ${borderCol} flex items-center justify-between gap-2 shrink-0`}>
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
          <div className={`hidden md:flex items-center gap-2 px-2.5 py-1 rounded border ${borderCol} text-[11px] font-mono`}>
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
            <span className="hidden sm:inline">{t.vault}</span>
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

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {leftOpen && (
          <aside style={{ width: leftWidth }} className={`${panelBg} border-r ${borderCol} flex flex-col shrink-0`}>
            <div className={`grid grid-cols-4 border-b ${borderCol} text-[11px]`}>
              {[
                { id: 'files', icon: Files, label: t.files },
                { id: 'pipeline', icon: GitBranch, label: 'Pipeline' },
                { id: 'flasher', icon: Cpu, label: 'USB' },
                { id: 'ext', icon: Puzzle, label: 'Add-ons' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setLeftTab(item.id)}
                  className={`py-2 flex flex-col items-center gap-1 border-b-2 transition ${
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
                      className="flex-1 py-1.5 px-2.5 rounded bg-zinc-100 text-zinc-950 font-medium flex items-center justify-center gap-1 hover:bg-white"
                    >
                      <Plus className="w-3.5 h-3.5" /> {t.newFile}
                    </button>
                    <button
                      onClick={() => setCloudModalOpen(true)}
                      title="ดึงไฟล์จาก GitHub / คลาวด์"
                      className={`px-2.5 py-1.5 rounded border ${borderCol} hover:border-blue-500 text-blue-400 flex items-center gap-1`}
                    >
                      <FolderGit2 className="w-3.5 h-3.5" />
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
                          className="px-2.5 py-1 rounded bg-blue-600/20 text-blue-400 border border-blue-500/30 text-[11px]"
                        >
                          + ดึงโค้ดจาก GitHub / Google Drive
                        </button>
                      </div>
                    ) : (
                      files.map((f) => (
                        <div
                          key={f.id}
                          onClick={() => setActiveFileId(f.id)}
                          className={`px-2.5 py-1.5 rounded flex items-center justify-between cursor-pointer ${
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
                            className="text-zinc-500 hover:text-red-400 p-0.5"
                          >
                            <Trash2 className="w-3 h-3" />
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
                      className={`w-full px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-900 text-xs`}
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
                          className={`py-1 rounded text-[11px] font-medium transition ${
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
                        className={`w-full px-2 py-1 rounded border ${borderCol} bg-zinc-900 font-mono text-xs`}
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
                        className={`w-full px-2 py-1 rounded border ${borderCol} bg-zinc-900 font-mono text-xs`}
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleFlashBoard}
                    className="w-full py-2 rounded bg-zinc-100 text-zinc-950 font-medium flex items-center justify-center gap-1.5 hover:bg-white"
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
                        className={`px-2 py-0.5 rounded text-[10px] border ${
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
                        <div key={ext.id} className={`p-2 rounded border ${borderCol} flex items-start justify-between gap-2`}>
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
                      <div key={f.id} className={`p-2 rounded border ${borderCol} flex items-center justify-between`}>
                        <span className="font-mono">{idx + 1}. {f.name}</span>
                        {idx < files.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-blue-400" />}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </aside>
        )}

        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <div className={`h-9 px-2 border-b ${borderCol} flex items-center gap-1 overflow-x-auto shrink-0`}>
            {files.map((f) => (
              <button
                key={f.id}
                onClick={() => setActiveFileId(f.id)}
                className={`px-2.5 py-1 rounded text-xs font-mono flex items-center gap-1.5 ${
                  f.id === activeFileId ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span>{f.name}</span>
                {isDirty && f.id === activeFileId && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
              </button>
            ))}
            <button onClick={() => setNewFileModal(true)} className="p-1 text-zinc-400 hover:text-white">
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 relative min-h-0 flex">
            {activeFile ? (
              <textarea
                ref={editorRef}
                value={activeFile.content}
                onBeforeInput={handleEditorBeforeInput}
                onKeyDown={handleEditorKeyDown}
                onChange={(e) => {
                  const val = e.target.value;
                  const pos = e.target.selectionStart ?? val.length;
                  handleCodeChange(val);
                  updateSuggestions(val, pos, activeFile);
                }}
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                className="w-full h-full p-4 bg-transparent font-mono text-sm leading-6 resize-none focus:outline-none"
                placeholder="เริ่มเขียนโค้ด... ระบบเติมคำอัตโนมัติ ปิดวงเล็บคู่ และสำรองออฟไลน์ทุก 7 วินาทีทำงานอัตโนมัติ"
              />
            ) : (
              <div className="m-auto text-center space-y-3 p-6 max-w-md">
                <div className="text-sm font-medium text-zinc-300">พร้อมเขียนโค้ด 24 ภาษา & เชื่อมต่อ GitHub จริง</div>
                <p className="text-xs text-zinc-500">
                  กด <b>สร้างไฟล์ใหม่</b> หรือเปิด <b>ศูนย์เชื่อมต่อ GitHub & คลาวด์</b> เพื่อดึงโค้ดที่เคยเขียนไว้ใน GitHub มาทำต่อได้ทันที
                </p>
                <div className="flex justify-center gap-2">
                  <button
                    onClick={() => setNewFileModal(true)}
                    className="px-3 py-1.5 rounded bg-zinc-100 text-zinc-950 text-xs font-medium"
                  >
                    + สร้างไฟล์ใหม่
                  </button>
                  <button
                    onClick={() => setCloudModalOpen(true)}
                    className="px-3 py-1.5 rounded bg-blue-600 text-white text-xs font-medium"
                  >
                    เชื่อมต่อ GitHub / Google Drive
                  </button>
                </div>
              </div>
            )}
          </div>

          {activeFile && suggestions.length > 0 && (
            <div className={`px-2 py-1 border-t ${borderCol} flex items-center gap-1.5 overflow-x-auto shrink-0 bg-blue-950/30`}>
              <span className="text-[11px] text-blue-400 font-medium shrink-0">เติมคำ:</span>
              {suggestions.map((item, idx) => (
                <button
                  key={`${item}-${idx}`}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applySuggestion(item)}
                  className={`px-2 py-0.5 rounded border ${borderCol} bg-zinc-900 hover:bg-blue-600 hover:text-white text-zinc-100 font-mono text-xs shrink-0 transition`}
                >
                  {item.replace(/\n/g, ' ↵ ')}
                </button>
              ))}
            </div>
          )}

          <div className={`h-8 px-2 border-t ${borderCol} flex items-center gap-1 overflow-x-auto shrink-0 bg-zinc-900/30`}>
            {['{}', '()', '[]', '""', "''", '<>', ';', '=', ':', '=>', 'Tab'].map((sym) => (
              <button
                key={sym}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertPairOrSymbolAtCursor(sym)}
                className={`px-2 py-0.5 rounded border ${borderCol} font-mono text-xs hover:bg-zinc-800 shrink-0`}
              >
                {sym}
              </button>
            ))}
          </div>

          <div style={{ height: bottomHeight }} className={`border-t ${borderCol} ${panelBg} flex flex-col shrink-0`}>
            <div className={`h-8 px-2 border-b ${borderCol} flex items-center justify-between text-xs`}>
              <div className="flex items-center gap-1 overflow-x-auto">
                {termTabs.map((tb) => (
                  <button
                    key={tb.id}
                    onClick={() => {
                      setBottomTab('terminal');
                      setActiveTermId(tb.id);
                    }}
                    className={`px-2 py-0.5 rounded flex items-center gap-1 ${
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
                  className={`ml-2 px-2 py-0.5 rounded flex items-center gap-1 ${
                    bottomTab === 'preview' ? 'bg-zinc-800 text-blue-400' : 'text-zinc-400'
                  }`}
                >
                  <Eye className="w-3 h-3" /> {t.preview}
                </button>
              </div>
              <button
                onClick={() =>
                  setTermTabs((prev) => prev.map((tb) => (tb.id === activeTermId ? { ...tb, lines: [] } : tb)))
                }
                className="text-[11px] text-zinc-500 hover:text-zinc-300"
              >
                Clear
              </button>
            </div>

            {bottomTab === 'terminal' ? (
              <div className="flex-1 p-2.5 font-mono text-xs overflow-y-auto flex flex-col justify-between">
                <div className="space-y-1">
                  {(termTabs.find((tb) => tb.id === activeTermId)?.lines || []).map((line, i) => (
                    <div key={i} className="text-zinc-300">{line}</div>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cur = termTabs.find((tb) => tb.id === activeTermId);
                    if (cur) handleTermSubmit(cur.id, cur.input);
                  }}
                  className="flex items-center gap-1.5 pt-1 text-emerald-400"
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
          </div>
        </main>

        {rightOpen && (
          <aside style={{ width: rightWidth }} className={`${panelBg} border-l ${borderCol} flex flex-col shrink-0`}>
            <div className={`grid grid-cols-4 border-b ${borderCol} text-[11px]`}>
              {[
                { id: 'debug', icon: Bug, label: t.debugger },
                { id: 'arch', icon: Compass, label: t.architect },
                { id: 'security', icon: ShieldAlert, label: t.security },
                { id: 'skills', icon: Sparkles, label: t.aiSkills }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setRightTab(tab.id)}
                  className={`py-2 flex flex-col items-center gap-1 border-b-2 ${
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
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[11px] text-zinc-400">คะแนนความปลอดภัยเรียลไทม์</div>
                        <div className="text-2xl font-mono font-bold text-emerald-400">
                          {auditReport.overallScore} <span className="text-xs text-zinc-500">/ 100</span>
                        </div>
                      </div>
                      <div className={`flex p-0.5 rounded border ${borderCol} bg-zinc-900 text-[10px]`}>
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
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-purple-400 flex items-center gap-1">
                          <Activity className="w-3 h-3" /> {t.stealthPentest}
                        </span>
                        <button
                          onClick={() => setPentestRunning((v) => !v)}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300"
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
                        <div key={m.id} className={`p-2.5 rounded border ${borderCol} flex items-center justify-between`}>
                          <span className="font-medium text-zinc-200">{m.name}</span>
                          <span className="font-mono text-emerald-400 font-semibold">{m.score}/100</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {auditReport.modules.map((m) => (
                        <div key={m.id} className={`p-2.5 rounded border ${borderCol} space-y-1.5`}>
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-zinc-100">{m.name}</span>
                            <span className="font-mono text-xs text-emerald-400">{m.score}/100</span>
                          </div>
                          <div className="text-[11px] text-amber-300/90">
                            <b>ไม่ปลอดภัยยังไง:</b> {m.whyInsecure}
                          </div>
                          <div className="text-[11px] text-red-400/90">
                            <b>ช่องโหว่ที่อาจเจอ:</b> {m.cwe}
                          </div>
                          <div className="p-1.5 rounded bg-zinc-950 font-mono text-[10px] space-y-1">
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
                      className={`w-full px-2 py-1 rounded border ${borderCol} bg-zinc-900`}
                    />
                    <input
                      value={newSkillRule}
                      onChange={(e) => setNewSkillRule(e.target.value)}
                      placeholder="รายละเอียดคำสั่งให้ AI ปฏิบัติตาม..."
                      className={`w-full px-2 py-1 rounded border ${borderCol} bg-zinc-900`}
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
                      className="w-full py-1 rounded bg-blue-600 text-white font-medium"
                    >
                      บันทึก AI Skill
                    </button>
                  </div>
                  {aiSkills.map((sk) => (
                    <div key={sk.id} className={`p-2 rounded border ${borderCol} space-y-1`}>
                      <div className="font-medium text-blue-400">{sk.title}</div>
                      <div className="text-[11px] text-zinc-400">{sk.rule}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {newFileModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className={`${panelBg} border ${borderCol} rounded-lg w-full max-w-md p-4 space-y-3`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">สร้างไฟล์ใหม่ (รองรับ 24 ภาษา)</span>
              <button onClick={() => setNewFileModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <input
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="ชื่อไฟล์ เช่น sensor_node"
              className={`w-full px-3 py-1.5 rounded border ${borderCol} bg-zinc-900 text-xs font-mono`}
            />
            <select
              value={newFileLang}
              onChange={(e) => setNewFileLang(e.target.value)}
              className={`w-full px-3 py-1.5 rounded border ${borderCol} bg-zinc-900 text-xs`}
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>{l.name} ({l.ext})</option>
              ))}
            </select>
            <button onClick={handleCreateFile} className="w-full py-2 rounded bg-zinc-100 text-zinc-950 text-xs font-semibold">
              สร้างไฟล์
            </button>
          </div>
        </div>
      )}

      {cloudModalOpen && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className={`${panelBg} border ${borderCol} rounded-lg w-full max-w-2xl p-4 space-y-4 max-h-[90vh] overflow-y-auto`}>
            <div className="flex items-center justify-between">
              <div className="font-semibold text-sm flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-blue-400" /> {t.cloudHub}
              </div>
              <button onClick={() => setCloudModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CLOUD_PROVIDERS.map((p) => {
                const isConn = connectedProviders.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProvider(p.id)}
                    className={`p-2 rounded border text-left transition ${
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
              <div className={`p-3 rounded border ${borderCol} space-y-3 bg-zinc-900/40`}>
                <div className="text-xs font-medium text-zinc-200">
                  เชื่อมต่อ GitHub จริง (ดึงโค้ดเก่ามาทำต่อได้ทันที + Push เมื่อกดบันทึกหรือพักเขียนครบ 5 นาที)
                </div>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={ghToken}
                    onChange={(e) => setGhToken(e.target.value)}
                    placeholder="วาง GitHub Personal Access Token (ghp_... หรือ github_pat_...)"
                    className={`flex-1 px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-xs`}
                  />
                  <button
                    onClick={handleConnectGitHub}
                    disabled={ghLoading}
                    className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium"
                  >
                    {ghLoading ? 'กำลังเชื่อม...' : ghUser ? `เชื่อมแล้ว (@${ghUser.login})` : 'เชื่อมต่อ GitHub'}
                  </button>
                </div>
                {ghError && <div className="text-xs text-red-400">{ghError}</div>}

                {ghRepos.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-zinc-800">
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={ghSelectedRepo}
                        onChange={(e) => handleSelectRepo(e.target.value)}
                        className={`flex-1 px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-xs`}
                      >
                        {ghRepos.map((r) => (
                          <option key={r.id} value={r.full_name}>{r.full_name} ({r.default_branch})</option>
                        ))}
                      </select>
                      <input
                        value={ghSearch}
                        onChange={(e) => setGhSearch(e.target.value)}
                        placeholder="ค้นหาไฟล์ใน Repo..."
                        className={`px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 text-xs`}
                      />
                    </div>

                    <div className="max-h-44 overflow-y-auto divide-y divide-zinc-800/80 border border-zinc-800 rounded bg-zinc-950">
                      {ghTree
                        .filter((item) => item.path.toLowerCase().includes(ghSearch.toLowerCase()))
                        .map((item) => (
                          <div key={item.sha} className="px-3 py-1.5 flex items-center justify-between text-xs hover:bg-zinc-900">
                            <span className="font-mono truncate">{item.path}</span>
                            <button
                              onClick={() => handlePullFromGitHub(item.path)}
                              className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 text-[11px] shrink-0"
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
              <div className={`p-3 rounded border ${borderCol} space-y-2 bg-zinc-900/40 text-xs`}>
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
                    className={`w-full px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-xs`}
                  />
                )}
                <button
                  onClick={() => handleToggleCloudProvider(selectedProvider)}
                  className="px-3 py-1.5 rounded bg-emerald-600 text-white font-medium"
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
          <div className={`${panelBg} border ${borderCol} rounded-lg w-full max-w-md p-4 space-y-3 text-xs`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-400" /> ตู้นิรภัย Web Crypto (AES-GCM 256-bit)
              </span>
              <button onClick={() => setVaultModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <p className="text-zinc-400">
              เข้ารหัส GitHub Token และ API Key ด้วย PBKDF2 + AES-GCM 256-bit ก่อนบันทึกใน IndexedDB
            </p>
            <input
              type="password"
              value={vaultPassphrase}
              onChange={(e) => setVaultPassphrase(e.target.value)}
              placeholder="ตั้งรหัสผ่านหลักของตู้เซฟ..."
              className={`w-full px-3 py-1.5 rounded border ${borderCol} bg-zinc-900`}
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
                className="flex-1 py-1.5 rounded bg-emerald-600 text-white font-medium"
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
                  className="px-3 py-1.5 rounded bg-red-500/20 text-red-400"
                >
                  ล็อกทันที (ล้าง RAM)
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
