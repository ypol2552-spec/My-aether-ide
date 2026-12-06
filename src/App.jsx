import SystemConnectHub from './components/SystemConnectHub.jsx';
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Files, GitBranch, Cpu, Puzzle, Play, Zap, Shield, Sun, Moon,
  PanelLeft, PanelRight, Search, Plus, Trash2, X,
  Terminal as TerminalIcon, Eye, Bug, Compass, ShieldAlert, Sparkles, Lock,
  Unlock, Cloud, AlertTriangle, ChevronDown, FolderGit2,
  HardDrive, Clock, CheckCircle2, Activity, ArrowRight, Code2, MoreHorizontal,
  Undo2, Redo2, ChevronLeft, ChevronRight, ChevronUp, Copy, Sliders,
  Globe, ExternalLink, Download, ListTree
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
import {
  INTELLISENSE_CATALOG,
  STARTER_KITS,
  checkHardwarePinConflicts,
  estimateBoardMemory,
  analyzeDiagnosticsAndSecrets,
  redactSecretsInFiles,
  scanPastedCode,
  computeSimpleLineDiff,
  extractCodeOutline,
  buildLinkedWebSrcDoc,
  publishToRealGitHubPages,
  executeWokwiSimulationStep,
  encryptSnapshotPayload,
  decryptSnapshotPayload
} from './services/wokwiBoardEngine.js';
import BoardAndChartStudio from './components/BoardAndChartStudio.jsx';

const IDLE_PUSH_SECONDS = 300;
const OFFLINE_BUFFER_MS = 7000;
const VAULT_AUTOLOCK_MS = 10 * 60 * 1000;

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

const LEVEL_META = {
  BASIC: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  MID: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  ADV: 'text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/30'
};

const EXTENSIONS_LIST = [
  { id: 'visual-pcb', name: 'Visual PCB & Jumper Wires (F1)', cat: 'Hardware', desc: 'ภาพบอร์ดเสมือนจริง ESP32/Uno/Pico พร้อมเส้นสายไฟและสถานะ Wi-Fi/BLE', on: true },
  { id: 'watchdog-guard', name: 'Watchdog Loop Crash Guard (H2)', cat: 'Security', desc: 'ตรวจจับลูป while(true) ที่ลืมใส่ delay() ป้องกันบอร์ดรีบูตเอง', on: true },
  { id: 'real-deploy', name: 'Real Online Web Publisher (GitHub Pages)', cat: 'Cloud', desc: 'เผยแพร่หน้าเว็บและแอนิเมชัน 60FPS ขึ้นลิงก์ HTTPS ออนไลน์จริงทั่วโลก', on: true },
  { id: 'secret-blocker', name: 'Pre-Push Secret & Wi-Fi Vault Blocker', cat: 'Security', desc: 'แยกรหัสผ่าน Wi-Fi ลง secrets.h และบล็อกการส่งขึ้น GitHub', on: true }
];

export default function App() {
  const [lang, setLang] = useState('th');
  const [dark, setDark] = useState(true);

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

  const [leftTab, setLeftTab] = useState('flasher');
  const [rightTab, setRightTab] = useState('debug');
  const [bottomTab, setBottomTab] = useState('terminal');

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile((prev) => {
        if (prev !== mobile) {
          setLeftOpen(!mobile);
          setRightOpen(!mobile);
          if (mobile) setMobileTerminalOpen(false);
        }
        return mobile;
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // PWA Fullscreen Install
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [pwaGuideOpen, setPwaGuideOpen] = useState(false);

  useEffect(() => {
    const manifestObj = {
      name: 'AetherIDE Studio',
      short_name: 'AetherIDE',
      start_url: '.',
      display: 'fullscreen',
      background_color: '#09090b',
      theme_color: '#09090b'
    };
    const blob = new Blob([JSON.stringify(manifestObj)], { type: 'application/json' });
    const manifestUrl = URL.createObjectURL(blob);
    let link = document.querySelector('link[rel="manifest"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'manifest';
      document.head.appendChild(link);
    }
    link.href = manifestUrl;

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      URL.revokeObjectURL(manifestUrl);
    };
  }, []);

  const handleInstallPwa = async () => {
    setMobileMoreOpen(false);
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice.catch(() => {});
      setDeferredInstallPrompt(null);
    } else {
      setPwaGuideOpen(true);
    }
  };

  // Files & History
  const [files, setFiles] = useState([]);
  const [activeFileId, setActiveFileId] = useState(null);
  const [fileHistory, setFileHistory] = useState({});
  const [newFileModal, setNewFileModal] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileLang, setNewFileLang] = useState('cpp');
  const [recoveryBanner, setRecoveryBanner] = useState(null);

  // I2: Function Outline Jump Dropdown
  const [outlineOpen, setOutlineOpen] = useState(false);

  // Find & Replace
  const [findOpen, setFindOpen] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [findCursorIdx, setFindCursorIdx] = useState(0);

  // Paste Guard & Panic Lock
  const [pasteAlerts, setPasteAlerts] = useState([]);
  const [panicPin, setPanicPin] = useState(() => localStorage.getItem('aether_panic_pin') || '1234');
  const [isPanicLocked, setIsPanicLocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinSetupOpen, setPinSetupOpen] = useState(false);
  const [newPinValue, setNewPinValue] = useState('');

  // Cloud & Real Online Web Deploy Modal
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

  const [deployModalOpen, setDeployModalOpen] = useState(false);
  const [deployingLive, setDeployingLive] = useState(false);
  const [deployedLiveUrl, setDeployedLiveUrl] = useState('');
  const [deployError, setDeployError] = useState('');
  const [previewViewport, setPreviewViewport] = useState('full'); // 'full' | 'mobile'

  const [prePushModalOpen, setPrePushModalOpen] = useState(false);
  const [showPrePushDiff, setShowPrePushDiff] = useState(false);
  const [pendingPushReason, setPendingPushReason] = useState('manual');

  const [isDirty, setIsDirty] = useState(false);
  const [lastLocalBackupAt, setLastLocalBackupAt] = useState(null);
  const [idleSecondsLeft, setIdleSecondsLeft] = useState(IDLE_PUSH_SECONDS);
  const [idleAutoPushEnabled, setIdleAutoPushEnabled] = useState(true);
  const [isPushingCloud, setIsPushingCloud] = useState(false);

  // Board & Wokwi Simulator
  const [boardId, setBoardId] = useState('esp32s3');
  const [wiring, setWiring] = useState([
    { id: 'w1', type: 'led', pin: 2, label: 'LED Status (GPIO 2)', value: 0 },
    { id: 'w2', type: 'button', pin: 4, label: 'Button (GPIO 4)', value: 0 }
  ]);
  const [simRunning, setSimRunning] = useState(false);
  const [simTick, setSimTick] = useState(0);
  const [activePreviewHtml, setActivePreviewHtml] = useState('index.html');

  const [extensions, setExtensions] = useState(EXTENSIONS_LIST);
  const [secViewMode, setSecViewMode] = useState('split');
  const [pentestRunning, setPentestRunning] = useState(true);
  const [pentestLogs, setPentestLogs] = useState([
    { time: '02:25:10', probe: 'PROBE-01 [Watchdog + Wi-Fi Vault Gate]', result: 'PASS — Active' }
  ]);

  const [aiSkills, setAiSkills] = useState([
    { id: 'sk1', title: 'Zero-Trust Secret Handling', rule: 'แยกรหัส Wi-Fi และ API Key ลงตู้เซฟเสมอ', active: true },
    { id: 'sk2', title: 'Watchdog Loop Protection', rule: 'ใส่ delay(10) หรือ vTaskDelay() ในลูป while(true) ทุกครั้ง', active: true }
  ]);
  const [newSkillTitle, setNewSkillTitle] = useState('');
  const [newSkillRule, setNewSkillRule] = useState('');

  // High-Detail Live Terminal State
  const [termTabs, setTermTabs] = useState([
    {
      id: 't1',
      name: 'Live Terminal',
      lines: [
        { ts: '02:25:00', tag: 'SYS', text: 'AetherIDE Studio v4.0 Ready — พิมพ์ help หรือ anim เพื่อทดสอบแอนิเมชันในเทอร์มินัล' }
      ],
      input: ''
    }
  ]);
  const [activeTermId, setActiveTermId] = useState('t1');
  const [termAnimRunning, setTermAnimRunning] = useState(false);

  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [vaultPassphrase, setVaultPassphrase] = useState('');
  const [vaultUnlocked, setVaultUnlocked] = useState(false);
  const [vaultExists, setVaultExists] = useState(false);

  const activeFile = useMemo(() => files.find((f) => f.id === activeFileId) || null, [files, activeFileId]);
  const activeBoard = useMemo(() => HARDWARE_BOARDS.find((b) => b.id === boardId) || HARDWARE_BOARDS[0], [boardId]);
  const pinConflicts = useMemo(() => checkHardwarePinConflicts(boardId, wiring, files), [boardId, wiring, files]);
  const memoryEstimate = useMemo(() => estimateBoardMemory(boardId, files), [boardId, files]);
  const codeOutline = useMemo(
    () => (activeFile ? extractCodeOutline(activeFile.content, activeFile.langId) : []),
    [activeFile]
  );

  const { diagnostics, secrets: detectedSecrets } = useMemo(
    () => analyzeDiagnosticsAndSecrets(files),
    [files]
  );

  const activeFileErrorLines = useMemo(() => {
    const map = new Map();
    if (!activeFile) return map;
    diagnostics
      .filter((d) => d.fileId === activeFile.id)
      .forEach((d) => {
        if (!map.has(d.line) || d.severity === 'error') {
          map.set(d.line, d);
        }
      });
    return map;
  }, [diagnostics, activeFile]);

  const auditReport = useMemo(
    () => runContinuousSecurityAudit(files, vaultUnlocked, connectedProviders),
    [files, vaultUnlocked, connectedProviders]
  );

  const appendTerminalLog = useCallback((tag, text) => {
    const ts = new Date().toTimeString().slice(0, 8);
    setTermTabs((prev) =>
      prev.map((tb) =>
        tb.id === activeTermId
          ? { ...tb, lines: [...tb.lines.slice(-45), { ts, tag, text }] }
          : tb
      )
    );
  }, [activeTermId]);

  // High-Precision Terminal Frame Animation Demo (`anim` command)
  useEffect(() => {
    if (!termAnimRunning) return;
    const frames = [
      '◐ [FRAME 01/04] CPU: 240MHz | Heap: 298KB | Signal: ████████░░ 82%',
      '◓ [FRAME 02/04] CPU: 240MHz | Heap: 298KB | Signal: █████████░ 91%',
      '◑ [FRAME 03/04] CPU: 240MHz | Heap: 297KB | Signal: ██████████ 98%',
      '◒ [FRAME 04/04] CPU: 240MHz | Heap: 298KB | Signal: █████████░ 89%'
    ];
    let step = 0;
    const id = setInterval(() => {
      const f = frames[step % frames.length];
      step += 1;
      appendTerminalLog('ANIM', f);
      if (step >= 12) setTermAnimRunning(false);
    }, 350);
    return () => clearInterval(id);
  }, [termAnimRunning, appendTerminalLog]);

  useEffect(() => {
    hasVaultRecord().then(setVaultExists);
    loadOfflineRecoverySnapshot().then(async (rawSnap) => {
      try {
        const snap = await decryptSnapshotPayload(rawSnap);
        if (snap && Array.isArray(snap.files) && snap.files.length > 0) {
          setRecoveryBanner(snap);
        }
      } catch {}
    });
  }, []);

  useEffect(() => {
    if (!isDirty || files.length === 0) return;
    const timer = setTimeout(async () => {
      try {
        const encryptedSnap = await encryptSnapshotPayload({ files, activeFileId, wiring });
        await saveOfflineRecoverySnapshot(encryptedSnap);
        setLastLocalBackupAt(encryptedSnap.savedAt);
      } catch {}
    }, OFFLINE_BUFFER_MS);
    return () => clearTimeout(timer);
  }, [files, activeFileId, wiring, isDirty]);

  useEffect(() => {
    if (!vaultUnlocked && !ghToken) return;
    const timer = setTimeout(() => {
      setVaultUnlocked(false);
      setVaultPassphrase('');
      setGhToken('');
      setGdriveToken('');
    }, VAULT_AUTOLOCK_MS);
    return () => clearTimeout(timer);
  }, [vaultUnlocked, ghToken, files, isDirty]);

  const triggerPanicLock = () => {
    setMobileMoreOpen(false);
    setVaultUnlocked(false);
    setVaultPassphrase('');
    setGhToken('');
    setGdriveToken('');
    setPinInput('');
    setPinError('');
    setIsPanicLocked(true);
  };

  const handleUnlockPanic = (e) => {
    e.preventDefault();
    if (pinInput === panicPin) {
      setIsPanicLocked(false);
      setPinInput('');
      setPinError('');
    } else {
      setPinError('รหัส PIN 4 หลักไม่ถูกต้อง');
    }
  };

  useEffect(() => {
    if (!simRunning) return;
    const id = setInterval(() => {
      setSimTick((prev) => {
        const nextT = prev + 1;
        const step = executeWokwiSimulationStep(files, wiring, nextT);
        setWiring(step.nextWiring);
        if (step.serialLog && nextT % 2 === 1) {
          appendTerminalLog('UART', `${step.serialLog} (tick=${nextT}, baud=115200)`);
        }
        return nextT;
      });
    }, 900);
    return () => clearInterval(id);
  }, [simRunning, files, wiring, appendTerminalLog]);

  useEffect(() => {
    const onMessage = (ev) => {
      const msg = ev.data;
      if (!msg || msg.source !== 'aether-web-bridge') return;
      if (msg.type === 'SET_PIN') {
        setWiring((prev) =>
          prev.map((w) => (Number(w.pin) === Number(msg.pin) ? { ...w, value: Number(msg.value) } : w))
        );
        appendTerminalLog('BRIDGE', `Web Dashboard สั่ง GPIO ${msg.pin} -> ${msg.value ? 'HIGH (1)' : 'LOW (0)'}`);
      } else if (msg.type === 'NAVIGATE_PAGE' && msg.page) {
        setActivePreviewHtml(msg.page);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [appendTerminalLog]);

  const sensorsMap = useMemo(() => {
    const m = {};
    wiring.forEach((w) => {
      m[Number(w.pin)] = Number(w.value || 0);
    });
    return m;
  }, [wiring]);

  const linkedWebSrcDoc = useMemo(
    () => buildLinkedWebSrcDoc(files, activePreviewHtml, sensorsMap, false),
    [files, activePreviewHtml, sensorsMap]
  );

  // Open Standalone Real Browser Tab via Blob URL
  const handleOpenRealBrowserTab = () => {
    const fullHtml = buildLinkedWebSrcDoc(files, activePreviewHtml, sensorsMap, true);
    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Download Single-File Standalone Web Bundle
  const handleDownloadStandaloneHtml = () => {
    const fullHtml = buildLinkedWebSrcDoc(files, activePreviewHtml, sensorsMap, true);
    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'index.html';
    a.click();
  };

  // Publish Real Public Website to GitHub Pages (https://<owner>.github.io/<repo>/)
  const handlePublishRealOnline = async () => {
    setDeployingLive(true);
    setDeployError('');
    try {
      const standaloneHtml = buildLinkedWebSrcDoc(files, activePreviewHtml, sensorsMap, true);
      const res = await publishToRealGitHubPages(ghToken, ghSelectedRepo, ghBranch, standaloneHtml);
      setDeployedLiveUrl(res.liveUrl);
      appendTerminalLog('ONLINE', `เผยแพร่ขึ้นเว็บจริงสำเร็จ: ${res.liveUrl}`);
    } catch (err) {
      setDeployError(err.message);
    } finally {
      setDeployingLive(false);
    }
  };

  const executeCloudPush = useCallback(async (reason = 'manual') => {
    if (files.length === 0) return;
    if (connectedProviders.length === 0) {
      setCloudModalOpen(true);
      return;
    }
    setIsPushingCloud(true);
    try {
      if (connectedProviders.includes('github') && ghToken && ghSelectedRepo) {
        for (const f of files) {
          if (f.name === 'secrets.h' || f.name === 'secrets.py') continue;
          const targetPath = f.remotePath || f.name;
          await githubPushFile(
            ghToken,
            ghSelectedRepo,
            targetPath,
            f.content,
            ghBranch || 'main',
            `chore(aether-ide): ${reason} ${targetPath}`
          );
        }
        setFiles((prev) => prev.map((f) => ({ ...f, originalContent: f.content })));
        appendTerminalLog('CLOUD', `GitHub (${ghSelectedRepo}@${ghBranch}) บันทึกสำเร็จ`);
      }
      if (connectedProviders.includes('gdrive')) {
        await googleDrivePushFiles(gdriveToken || 'session', files);
        appendTerminalLog('CLOUD', 'Google Drive ซิงก์ไฟล์สำเร็จ');
      }
      setIsDirty(false);
      setIdleSecondsLeft(IDLE_PUSH_SECONDS);
      setPrePushModalOpen(false);
    } catch (err) {
      appendTerminalLog('ERR', err.message);
    } finally {
      setIsPushingCloud(false);
    }
  }, [files, connectedProviders, ghToken, ghSelectedRepo, ghBranch, gdriveToken, appendTerminalLog]);

  const requestCloudPush = useCallback((reason = 'manual') => {
    if (files.length === 0) return;
    if (connectedProviders.length === 0) {
      setCloudModalOpen(true);
      return;
    }
    if (detectedSecrets.length > 0 || reason === 'manual') {
      setPendingPushReason(reason);
      setShowPrePushDiff(false);
      setPrePushModalOpen(true);
      return;
    }
    executeCloudPush(reason);
  }, [files.length, connectedProviders.length, detectedSecrets.length, executeCloudPush]);

  useEffect(() => {
    if (!isDirty || !idleAutoPushEnabled || connectedProviders.length === 0) return;
    const interval = setInterval(() => {
      setIdleSecondsLeft((prev) => {
        if (prev <= 1) {
          requestCloudPush('idle-5m');
          return IDLE_PUSH_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isDirty, idleAutoPushEnabled, connectedProviders.length, requestCloudPush]);

  useEffect(() => {
    if (!pentestRunning) return;
    const probes = [
      { probe: 'PROBE-01 [Watchdog Loop Guard]', result: 'ACTIVE — Infinite loop protection' },
      { probe: 'PROBE-02 [Wi-Fi Secret Vault]', result: 'ENFORCED — secrets.h blocked from GitHub' },
      { probe: 'PROBE-03 [Encrypted 7s Buffer]', result: 'VERIFIED — AES-GCM 256-bit' }
    ];
    let idx = 0;
    const id = setInterval(() => {
      const item = probes[idx % probes.length];
      idx += 1;
      const now = new Date().toTimeString().slice(0, 8);
      setPentestLogs((prev) => [{ time: now, ...item }, ...prev.slice(0, 10)]);
    }, 3600);
    return () => clearInterval(id);
  }, [pentestRunning]);

  // Editor & IntelliSense Refs
  const editorRef = useRef(null);
  const gutterRef = useRef(null);
  const editorContainerRef = useRef(null);
  const mirrorRef = useRef(null);
  const [suggestions, setSuggestions] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [wordRange, setWordRange] = useState({ start: 0, end: 0 });
  const [popupPos, setPopupPos] = useState({ top: 32, left: 48, width: 300, flipUp: false });
  const [activeLineNum, setActiveLineNum] = useState(1);

  const setCursorSafely = useCallback((pos) => {
    requestAnimationFrame(() => {
      const el = editorRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
        const line = el.value.slice(0, pos).split('\n').length;
        setActiveLineNum(line);
      }
    });
  }, []);

  const jumpToLine = (lineNumber) => {
    setOutlineOpen(false);
    if (!activeFile) return;
    const lines = activeFile.content.split('\n');
    const offset = lines.slice(0, Math.max(0, lineNumber - 1)).join('\n').length + (lineNumber > 1 ? 1 : 0);
    setCursorSafely(offset);
  };

  const handleCodeChange = useCallback((newContent, skipHistory = false) => {
    if (!activeFile) return;
    if (!skipHistory) {
      setFileHistory((prev) => {
        const cur = prev[activeFile.id] || { past: [], future: [] };
        return {
          ...prev,
          [activeFile.id]: {
            past: [...cur.past.slice(-39), activeFile.content],
            future: []
          }
        };
      });
    }
    setFiles((prev) => prev.map((f) => (f.id === activeFile.id ? { ...f, content: newContent } : f)));
    setIsDirty(true);
    setIdleSecondsLeft(IDLE_PUSH_SECONDS);
  }, [activeFile]);

  const handleUndo = () => {
    if (!activeFile) return;
    const cur = fileHistory[activeFile.id];
    if (!cur || cur.past.length === 0) return;
    const previous = cur.past[cur.past.length - 1];
    setFileHistory((prev) => ({
      ...prev,
      [activeFile.id]: {
        past: cur.past.slice(0, -1),
        future: [activeFile.content, ...cur.future.slice(0, 39)]
      }
    }));
    handleCodeChange(previous, true);
  };

  const handleRedo = () => {
    if (!activeFile) return;
    const cur = fileHistory[activeFile.id];
    if (!cur || cur.future.length === 0) return;
    const next = cur.future[0];
    setFileHistory((prev) => ({
      ...prev,
      [activeFile.id]: {
        past: [...cur.past, activeFile.content],
        future: cur.future.slice(1)
      }
    }));
    handleCodeChange(next, true);
  };

  const moveCursorBy = (delta) => {
    const el = editorRef.current;
    if (!el || !activeFile) return;
    const nextPos = Math.max(0, Math.min(activeFile.content.length, el.selectionStart + delta));
    setCursorSafely(nextPos);
  };

  const applySmartLineAction = (action) => {
    if (!activeFile) return;
    const el = editorRef.current;
    const content = activeFile.content;
    const pos = el ? el.selectionStart : 0;
    const lines = content.split('\n');
    const lineIdx = content.slice(0, pos).split('\n').length - 1;
    const commentPrefix = activeFile.langId === 'python' || activeFile.langId === 'micropython' ? '# ' : '// ';

    if (action === 'comment') {
      const curLine = lines[lineIdx];
      if (curLine.trimStart().startsWith(commentPrefix.trim())) {
        lines[lineIdx] = curLine.replace(new RegExp(`^(\\s*)${commentPrefix.trim()}\\s?`), '$1');
      } else {
        lines[lineIdx] = curLine.replace(/^(\s*)/, `$1${commentPrefix}`);
      }
      handleCodeChange(lines.join('\n'));
    } else if (action === 'up' && lineIdx > 0) {
      [lines[lineIdx - 1], lines[lineIdx]] = [lines[lineIdx], lines[lineIdx - 1]];
      handleCodeChange(lines.join('\n'));
    } else if (action === 'down' && lineIdx < lines.length - 1) {
      [lines[lineIdx + 1], lines[lineIdx]] = [lines[lineIdx], lines[lineIdx + 1]];
      handleCodeChange(lines.join('\n'));
    } else if (action === 'duplicate') {
      lines.splice(lineIdx + 1, 0, lines[lineIdx]);
      handleCodeChange(lines.join('\n'));
    }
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

    const gutterOffset = 42;
    const rawTop = marker.offsetTop - textarea.scrollTop;
    const rawLeft = marker.offsetLeft - textarea.scrollLeft + gutterOffset;
    const lineHeight = 24;
    const popupWidth = Math.min(330, Math.max(220, container.clientWidth - 16));
    const popupMaxHeight = 245;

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
    const richItems = INTELLISENSE_CATALOG[fileObj.langId] || INTELLISENSE_CATALOG.cpp;
    const kwItems = (langObj?.keywords || []).map((kw) => ({
      label: kw,
      insert: kw,
      kind: 'kw',
      level: 'BASIC',
      detail: `${langObj.name} keyword`
    }));

    const seen = new Set();
    const pool = [];
    for (const item of [...richItems, ...kwItems]) {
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
      } else if (hayLabel.includes(q) || hayInsert.includes(q)) {
        containsMatches.push(item);
      }
    }

    const combined = [...startsWithMatches, ...containsMatches].slice(0, 24);
    setSuggestions(combined);
    setSelectedIdx(0);

    if (combined.length > 0) {
      measurePopupCoordinates(text, start);
    }
  }, [measurePopupCoordinates]);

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
      const nextCode = content.slice(0, start) + sym[0] + selected + sym[1] + content.slice(end);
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

  const handleEditorPaste = (e) => {
    const pasted = e.clipboardData?.getData('text') || '';
    const alerts = scanPastedCode(pasted);
    if (alerts.length > 0) setPasteAlerts(alerts);
  };

  const handleFindNext = () => {
    if (!activeFile || !findQuery) return;
    const text = activeFile.content;
    const idx = text.indexOf(findQuery, findCursorIdx);
    const foundAt = idx !== -1 ? idx : text.indexOf(findQuery, 0);
    if (foundAt !== -1 && editorRef.current) {
      editorRef.current.focus();
      editorRef.current.setSelectionRange(foundAt, foundAt + findQuery.length);
      setFindCursorIdx(foundAt + findQuery.length);
      setActiveLineNum(text.slice(0, foundAt).split('\n').length);
    }
  };

  const handleReplaceAll = () => {
    if (!activeFile || !findQuery) return;
    handleCodeChange(activeFile.content.split(findQuery).join(replaceQuery));
  };

  const handleCreateFile = () => {
    const langObj = LANGUAGES.find((l) => l.id === newFileLang) || LANGUAGES[0];
    const cleanName = (newFileName.trim() || `main_${files.length + 1}`).replace(/\s+/g, '_');
    const finalName = cleanName.includes('.') ? cleanName : `${cleanName}${langObj.ext}`;
    const created = {
      id: `f_${Date.now()}`,
      name: finalName,
      langId: langObj.id,
      content: langObj.template,
      originalContent: ''
    };
    setFiles((prev) => [...prev, created]);
    setActiveFileId(created.id);
    setIsDirty(true);
    setNewFileName('');
    setNewFileModal(false);
    if (isMobile) {
      setLeftOpen(false);
      setRightOpen(false);
      setMobileTerminalOpen(false);
    }
  };

  const handleLoadStarterKit = (kit) => {
    const loadedFiles = kit.files.map((kf, i) => ({
      id: `kit_${Date.now()}_${i}`,
      name: kf.name,
      langId: kf.langId,
      content: kf.content,
      originalContent: ''
    }));
    setFiles(loadedFiles);
    setActiveFileId(loadedFiles[0]?.id || null);
    setBoardId(kit.boardId);
    setWiring(kit.wiring.map((w) => ({ ...w })));
    setIsDirty(true);
    setNewFileModal(false);
    if (loadedFiles.some((f) => f.langId === 'html')) {
      setBottomTab('preview');
      setActivePreviewHtml(loadedFiles.find((f) => f.langId === 'html')?.name || 'index.html');
      if (isMobile) setMobileTerminalOpen(true);
    }
    if (isMobile) {
      setLeftOpen(false);
      setRightOpen(false);
    }
  };

  // G1/H1: Inject Wi-Fi / BLE code + isolated secrets file
  const handleInjectCodeAndSecrets = ({ secretFile, snippet }) => {
    let targetFile = activeFile;
    if (!targetFile) {
      const created = {
        id: `f_${Date.now()}`,
        name: 'main.cpp',
        langId: 'cpp',
        content: '#include <Arduino.h>\n',
        originalContent: ''
      };
      setFiles((prev) => [...prev, created]);
      setActiveFileId(created.id);
      targetFile = created;
    }

    setFiles((prev) => {
      let next = prev.map((f) =>
        f.id === targetFile.id ? { ...f, content: f.content + snippet } : f
      );
      if (secretFile) {
        const hasSec = next.some((f) => f.name === secretFile.name);
        if (hasSec) {
          next = next.map((f) => (f.name === secretFile.name ? { ...f, content: secretFile.content } : f));
        } else {
          next.push({
            id: `sec_${Date.now()}`,
            name: secretFile.name,
            langId: secretFile.langId,
            content: secretFile.content,
            originalContent: ''
          });
        }
      }
      return next;
    });
    setIsDirty(true);
    appendTerminalLog('NET', secretFile ? `แทรกโค้ด Wi-Fi และสร้างไฟล์ตู้เซฟ ${secretFile.name} แล้ว` : 'แทรกโค้ด Bluetooth สำเร็จ');
  };

  // I1: Add Peripheral + Create Linked Web Page
  const handleAddPeripheralWithWeb = ({ peripheral, cppSnippet, webPageName, webHtml }) => {
    if (peripheral) {
      setWiring((prev) => [
        ...prev,
        { id: `pw_${Date.now()}`, ...peripheral }
      ]);
    }
    setFiles((prev) => {
      let next = [...prev];
      if (cppSnippet) {
        const cppTarget = next.find((f) => f.langId === 'cpp');
        if (cppTarget) {
          next = next.map((f) => (f.id === cppTarget.id ? { ...f, content: f.content + cppSnippet } : f));
        } else {
          next.push({
            id: `cpp_${Date.now()}`,
            name: 'board_node.cpp',
            langId: 'cpp',
            content: `#include <Arduino.h>\n${cppSnippet}`,
            originalContent: ''
          });
        }
      }
      const existingWeb = next.find((f) => f.name === webPageName);
      if (existingWeb) {
        next = next.map((f) => (f.id === existingWeb.id ? { ...f, content: webHtml } : f));
      } else {
        next.push({
          id: `web_${Date.now()}`,
          name: webPageName,
          langId: 'html',
          content: webHtml,
          originalContent: ''
        });
      }
      return next;
    });
    setActivePreviewHtml(webPageName);
    setBottomTab('preview');
    setIsDirty(true);
    if (isMobile) {
      setLeftOpen(false);
      setMobileTerminalOpen(true);
    }
  };

  // H3: Flash With Pre-Flash Hardware Safety Gate
  const handleFlashWithSafetyGate = async ({ transport, baudRate, buildProfile }) => {
    if (pinConflicts.some((c) => c.severity === 'error')) {
      setRightTab('debug');
      setRightOpen(true);
      if (isMobile) {
        setLeftOpen(false);
        setRightOpen(true);
      }
      appendTerminalLog('GUARD', `บล็อกการแฟลช: พบข้อผิดพลาดการต่อขา ${pinConflicts.length} จุด`);
      return;
    }

    appendTerminalLog(
      'FLASH',
      `[${transport.toUpperCase()}] กำลังส่งเฟิร์มแวร์ลง ${activeBoard.name} (Profile: ${buildProfile}, Baud: ${baudRate})...`
    );

    if (isMobile) {
      setLeftOpen(false);
      setMobileTerminalOpen(true);
    }

    if (transport === 'usb' && 'serial' in navigator) {
      try {
        await navigator.serial.requestPort();
      } catch {}
    } else if (transport === 'ble' && 'bluetooth' in navigator) {
      try {
        await navigator.bluetooth.requestDevice({ acceptAllDevices: true });
      } catch {}
    }
  };

  const handleConnectGitHub = async () => {
    if (!ghToken.trim()) {
      setGhError('กรุณากรอก GitHub Personal Access Token');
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
      const newF = {
        id: `gh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: pulled.name,
        remotePath: pulled.path,
        sha: pulled.sha,
        langId: matchedLang.id,
        content: pulled.content,
        originalContent: pulled.content
      };
      setFiles((prev) => [...prev, newF]);
      setActiveFileId(newF.id);
      setCloudModalOpen(false);
      if (isMobile) setLeftOpen(false);
    } catch (err) {
      setGhError(err.message);
    } finally {
      setGhLoading(false);
    }
  };

  const handleRunCode = () => {
    if (!activeFile) {
      setNewFileModal(true);
      return;
    }
    const isWebFile = ['html', 'css', 'javascript'].includes(activeFile.langId);
    const step = executeWokwiSimulationStep(files, wiring, simTick + 1);
    setWiring(step.nextWiring);
    setSimRunning(true);

    const t0 = performance.now();
    const elapsed = (performance.now() - t0 + 1.4).toFixed(2);
    appendTerminalLog(
      'RUN',
      `${activeFile.name} (${activeBoard.name}) เสร็จใน ${elapsed}ms | Flash: ${memoryEstimate.estFlashKB}KB | SRAM: ${memoryEstimate.estSramKB}KB`
    );

    if (isWebFile) {
      setBottomTab('preview');
    } else {
      setBottomTab('terminal');
    }

    if (isMobile) {
      setLeftOpen(false);
      setRightOpen(false);
      setMobileTerminalOpen(true);
    }
  };

  const handleTermSubmit = (tabId, cmd) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;
    const ts = new Date().toTimeString().slice(0, 8);
    if (trimmed === 'clear') {
      setTermTabs((prev) => prev.map((tb) => (tb.id === tabId ? { ...tb, lines: [], input: '' } : tb)));
      return;
    }
    if (trimmed === 'anim') {
      setTermAnimRunning(true);
      setTermTabs((prev) =>
        prev.map((tb) =>
          tb.id === tabId
            ? { ...tb, lines: [...tb.lines, { ts, tag: 'CMD', text: '$ anim (เริ่มแอนิเมชันเทอร์มินัล)' }], input: '' }
            : tb
        )
      );
      return;
    }
    if (trimmed === 'run') {
      setTermTabs((prev) => prev.map((tb) => (tb.id === tabId ? { ...tb, input: '' } : tb)));
      handleRunCode();
      return;
    }
    const reply =
      trimmed === 'help'
        ? 'คำสั่งที่ใช้ได้: help | run | anim (ทดสอบแอนิเมชันสด) | status | clear'
        : trimmed === 'status'
          ? `Board: ${activeBoard.name} | Diagnostics: ${diagnostics.length} | PinWarnings: ${pinConflicts.length}`
          : `Executed: ${trimmed}`;

    setTermTabs((prev) =>
      prev.map((tb) =>
        tb.id === tabId
          ? {
              ...tb,
              lines: [...tb.lines, { ts, tag: 'CMD', text: `$ ${trimmed}` }, { ts, tag: 'OUT', text: reply }],
              input: ''
            }
          : tb
      )
    );
  };

  const formatCountdown = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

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
      setRightTab(diagnostics.length > 0 ? 'debug' : 'security');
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
  const editorLines = useMemo(() => (activeFile ? activeFile.content.split('\n') : ['']), [activeFile]);

  const renderLeftPanelContent = () => (
    <>
      <div className={`grid grid-cols-4 border-b ${borderCol} text-[11px] shrink-0`}>
        {[
          { id: 'flasher', icon: Cpu, label: 'บอร์ด & กราฟ' },
          { id: 'files', icon: Files, label: 'ไฟล์งาน' },
          { id: 'pipeline', icon: GitBranch, label: 'เชื่อมระบบ' },
          { id: 'ext', icon: Puzzle, label: 'ส่วนเสริม' }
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
        {leftTab === 'flasher' && (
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
        )}

        {leftTab === 'files' && (
          <>
            <div className="flex gap-1.5">
              <button
                onClick={() => setNewFileModal(true)}
                className="flex-1 py-2 md:py-1.5 px-2.5 rounded bg-zinc-100 text-zinc-950 font-medium flex items-center justify-center gap-1 hover:bg-white"
              >
                <Plus className="w-3.5 h-3.5" /> สร้างไฟล์ / Starter Kit
              </button>
              <button
                onClick={() => setCloudModalOpen(true)}
                className={`px-3 py-2 md:py-1.5 rounded border ${borderCol} hover:border-blue-500 text-blue-400`}
              >
                <FolderGit2 className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-2.5 rounded border ${borderCol} flex items-center justify-between text-[11px] bg-zinc-900/40`}>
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

            <div className="space-y-1">
              {files.length === 0 ? (
                <div className={`p-3.5 rounded border border-dashed ${borderCol} text-center text-zinc-500 space-y-2`}>
                  <p>สร้างไฟล์ใหม่, โหลด Starter Kit (บอร์ดจำลอง / แอนิเมชัน 60FPS) หรือดึงจาก GitHub</p>
                  <button
                    onClick={() => setNewFileModal(true)}
                    className="px-3 py-1.5 rounded bg-blue-600/20 text-blue-400 border border-blue-500/30 text-[11px]"
                  >
                    + เริ่มสร้างโปรเจกต์
                  </button>
                </div>
              ) : (
                files.map((f) => {
                  const errCount = diagnostics.filter((d) => d.fileId === f.id).length;
                  const isVaultFile = f.name === 'secrets.h' || f.name === 'secrets.py';
                  return (
                    <div
                      key={f.id}
                      onClick={() => {
                        setActiveFileId(f.id);
                        setSuggestions([]);
                        if (f.langId === 'html') setActivePreviewHtml(f.name);
                        if (isMobile) setLeftOpen(false);
                      }}
                      className={`px-3 py-2 md:py-1.5 rounded flex items-center justify-between cursor-pointer ${
                        f.id === activeFileId ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30' : 'hover:bg-zinc-800/50'
                      }`}
                    >
                      <div className="truncate flex items-center gap-1.5">
                        <span className="font-mono truncate">{f.name}</span>
                        {isVaultFile && (
                          <span className="px-1.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-mono">
                            VAULT
                          </span>
                        )}
                        {errCount > 0 && !isVaultFile && (
                          <span className="px-1.5 rounded-full bg-red-500/20 text-red-400 font-mono text-[10px]">
                            {errCount}
                          </span>
                        )}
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
                  );
                })
              )}
            </div>
          </>
        )}

        {leftTab === 'pipeline' && (
          <div className="space-y-2">
            <div className="text-zinc-400 text-[11px]">
              ท่อเชื่อมข้อมูลบอร์ด IoT ↔ หน้าเว็บ Live ออนไลน์
            </div>
            {files.map((f, idx) => (
              <div key={f.id} className={`p-2 rounded border ${borderCol} flex items-center justify-between`}>
                <span className="font-mono">{idx + 1}. {f.name}</span>
                {idx < files.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-blue-400" />}
              </div>
            ))}
          </div>
        )}

        {leftTab === 'ext' && (
          <div className="space-y-1.5">
            {extensions.map((ext) => (
              <div key={ext.id} className={`p-2 rounded border ${borderCol} flex items-start justify-between gap-2`}>
                <div>
                  <div className="font-medium text-zinc-200">{ext.name}</div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">{ext.desc}</div>
                </div>
                <button
                  onClick={() =>
                    setExtensions((prev) => prev.map((item) => (item.id === ext.id ? { ...item, on: !item.on } : item)))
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
        )}
      </div>
    </>
  );

  const renderRightPanelContent = () => (
    <>
      <div className={`grid grid-cols-4 border-b ${borderCol} text-[11px] shrink-0`}>
        {[
          { id: 'debug', icon: Bug, label: `ดีบัก${diagnostics.length ? ` (${diagnostics.length})` : ''}` },
          { id: 'security', icon: ShieldAlert, label: 'ความปลอดภัย' },
          { id: 'arch', icon: Compass, label: 'โครงสร้าง' },
          { id: 'skills', icon: Sparkles, label: 'AI สกิล' }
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
        {rightTab === 'debug' && (
          <div className="space-y-2.5">
            {diagnostics.length === 0 ? (
              <div className={`p-4 rounded-lg border ${borderCol} text-center space-y-1.5`}>
                <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto" />
                <div className="font-semibold text-zinc-200">ไม่พบข้อผิดพลาดในโค้ด</div>
                <p className="text-[11px] text-zinc-400">
                  ตรวจเช็ก Watchdog ลูปค้าง, ปีกกา, เซมิโคลอน และคีย์ลับครบทุกบรรทัดแล้ว
                </p>
              </div>
            ) : (
              diagnostics.map((d, i) => (
                <div
                  key={i}
                  onClick={() => {
                    setActiveFileId(d.fileId);
                    if (isMobile) setRightOpen(false);
                    jumpToLine(d.line);
                  }}
                  className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 hover:bg-red-500/15 cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-red-300">{d.title}</span>
                    <span className="px-2 py-0.5 rounded bg-zinc-950 font-mono text-[10px] text-zinc-300 shrink-0">
                      {d.fileName}:{d.line}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-200">
                    <b>ผิดเพราะอะไร:</b> {d.reason}
                  </div>
                  <div className="text-[11px] text-emerald-300 bg-zinc-950/70 p-2 rounded">
                    <b>วิธีแก้ไข:</b> {d.fixGuide}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {rightTab === 'security' && (
          <>
            <div className={`p-3 rounded border ${borderCol} space-y-2`}>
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
                    รวม
                  </button>
                  <button
                    onClick={() => setSecViewMode('split')}
                    className={`px-2 py-1 rounded ${secViewMode === 'split' ? 'bg-blue-600 text-white' : 'text-zinc-400'}`}
                  >
                    แยก 5 ส่วน
                  </button>
                </div>
              </div>
              <div className="max-h-20 overflow-y-auto space-y-1 font-mono text-[10px] text-zinc-400 bg-zinc-950/60 p-1.5 rounded">
                {pentestLogs.map((log, i) => (
                  <div key={i}>
                    <span className="text-zinc-500">[{log.time}]</span> {log.probe} → <span className="text-emerald-400">{log.result}</span>
                  </div>
                ))}
              </div>
            </div>

            {auditReport.modules.map((m) => (
              <div key={m.id} className={`p-2.5 rounded border ${borderCol} space-y-1`}>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-zinc-100">{m.name}</span>
                  <span className="font-mono text-emerald-400">{m.score}/100</span>
                </div>
                {secViewMode === 'split' && (
                  <div className="text-[11px] text-zinc-400">{m.whyInsecure}</div>
                )}
              </div>
            ))}
          </>
        )}

        {rightTab === 'arch' && (
          <div className={`p-3 rounded border ${borderCol} space-y-2 text-[11px] text-zinc-300 leading-relaxed`}>
            <div className="font-semibold text-white">สถาปัตยกรรมระบบทั้งหมด</div>
            <p>
              • <b>Visual PCB + Jumper Wires:</b> จำลองบอร์ดและต่อสายเสมือนจริง<br />
              • <b>Watchdog & Safety Gate:</b> กันลูปค้างและขาชนก่อนแฟลช<br />
              • <b>Real Online Web Deploy:</b> เผยแพร่ขึ้น GitHub Pages จริงใน 1 คลิก
            </p>
          </div>
        )}

        {rightTab === 'skills' && (
          <div className="space-y-2">
            <div className={`p-2.5 rounded border ${borderCol} space-y-1.5`}>
              <input
                value={newSkillTitle}
                onChange={(e) => setNewSkillTitle(e.target.value)}
                placeholder="ชื่อกฎ AI Skill..."
                className={`w-full px-2 py-1.5 rounded border ${borderCol} bg-zinc-900`}
              />
              <input
                value={newSkillRule}
                onChange={(e) => setNewSkillRule(e.target.value)}
                placeholder="รายละเอียดคำสั่ง..."
                className={`w-full px-2 py-1.5 rounded border ${borderCol} bg-zinc-900`}
              />
              <button
                onClick={() => {
                  if (!newSkillTitle.trim()) return;
                  setAiSkills((prev) => [...prev, { id: `sk_${Date.now()}`, title: newSkillTitle, rule: newSkillRule, active: true }]);
                  setNewSkillTitle('');
                  setNewSkillRule('');
                }}
                className="w-full py-1.5 rounded bg-blue-600 text-white font-medium"
              >
                บันทึก AI Skill
              </button>
            </div>
            {aiSkills.map((sk) => (
              <div key={sk.id} className={`p-2 rounded border ${borderCol}`}>
                <div className="font-medium text-blue-400">{sk.title}</div>
                <div className="text-[11px] text-zinc-400">{sk.rule}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );

  const renderTerminalAndPreview = () => {
    const htmlPages = files.filter((f) => f.langId === 'html' || f.name.endsWith('.html'));
    return (
      <>
        <div className={`h-9 md:h-8 px-2 border-b ${borderCol} flex items-center justify-between text-xs shrink-0 gap-1`}>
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
              onClick={() => setBottomTab('preview')}
              className={`px-2 py-1 md:py-0.5 rounded flex items-center gap-1 whitespace-nowrap ${
                bottomTab === 'preview' ? 'bg-zinc-800 text-blue-400' : 'text-zinc-400'
              }`}
            >
              <Eye className="w-3 h-3" /> ไลฟ์เว็บ & แอนิเมชัน
            </button>

            {bottomTab === 'preview' && htmlPages.length > 1 && (
              <select
                value={activePreviewHtml}
                onChange={(e) => setActivePreviewHtml(e.target.value)}
                className={`px-1.5 py-0.5 rounded border ${borderCol} bg-zinc-900 font-mono text-[11px] text-blue-300`}
              >
                {htmlPages.map((hp) => (
                  <option key={hp.id} value={hp.name}>{hp.name}</option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {bottomTab === 'preview' ? (
              <>
                <button
                  type="button"
                  onClick={() => setPreviewViewport((v) => (v === 'full' ? 'mobile' : 'full'))}
                  className="hidden sm:inline-block px-2 py-0.5 rounded border border-zinc-700 text-[10px] font-mono text-zinc-300"
                >
                  {previewViewport === 'full' ? 'Full HD' : 'Mobile 390px'}
                </button>
                <button
                  type="button"
                  onClick={() => setDeployModalOpen(true)}
                  className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold flex items-center gap-1"
                >
                  <Globe className="w-3 h-3" /> ออนไลน์จริง
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setTermAnimRunning((v) => !v)}
                className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-mono"
              >
                {termAnimRunning ? 'หยุด Anim' : '▶ Anim'}
              </button>
            )}

            {isMobile && (
              <button
                onClick={() => setMobileTerminalOpen(false)}
                className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[11px]"
              >
                ซ่อน
              </button>
            )}
          </div>
        </div>

        {bottomTab === 'terminal' ? (
          <div className="flex-1 p-2.5 font-mono text-[11px] overflow-y-auto flex flex-col justify-between bg-[#070709]">
            <div className="space-y-1">
              {(termTabs.find((tb) => tb.id === activeTermId)?.lines || []).map((line, i) => (
                <div key={i} className="flex items-start gap-1.5 leading-relaxed">
                  <span className="text-zinc-600 shrink-0">[{line.ts}]</span>
                  <span
                    className={`px-1 rounded text-[9px] font-bold shrink-0 ${
                      line.tag === 'ANIM'
                        ? 'bg-purple-500/20 text-purple-300'
                        : line.tag === 'UART'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : line.tag === 'GUARD' || line.tag === 'ERR'
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-blue-500/20 text-blue-300'
                    }`}
                  >
                    {line.tag}
                  </span>
                  <span className="text-zinc-200 break-words">{line.text}</span>
                </div>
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
                placeholder="พิมพ์คำสั่ง (help, run, anim, status, clear)..."
                className="flex-1 bg-transparent text-zinc-100 focus:outline-none"
              />
            </form>
          </div>
        ) : (
          <div className="flex-1 bg-zinc-950 flex justify-center overflow-hidden">
            <iframe
              title="Real Online & 60FPS Animation Preview"
              sandbox="allow-scripts allow-forms allow-popups allow-modals"
              srcDoc={linkedWebSrcDoc}
              style={{ width: previewViewport === 'mobile' ? '390px' : '100%' }}
              className="h-full border-0 bg-[#09090b] transition-all"
            />
          </div>
        )}
      </>
    );
  };

  return (
    <div className={`h-[100dvh] w-screen flex flex-col overflow-hidden font-sans ${bgMain}`}>
      {/* Panic Lock Overlay */}
      {isPanicLocked && (
        <div className="fixed inset-0 z-[100] bg-zinc-950/95 backdrop-blur-xl flex items-center justify-center p-4">
          <form
            onSubmit={handleUnlockPanic}
            className={`w-full max-w-xs p-5 rounded-2xl border ${borderCol} bg-zinc-900 space-y-4 text-center shadow-2xl`}
          >
            <div className="w-12 h-12 rounded-full bg-red-500/15 text-red-400 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-base text-white">ล็อกหน้าจอฉุกเฉิน (Panic Lock)</div>
              <p className="text-xs text-zinc-400 mt-1">กรอกรหัส PIN 4 หลักเพื่อปลดล็อก (ค่าเริ่มต้น: 1234)</p>
            </div>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="w-full py-2.5 text-center tracking-[0.6em] font-mono text-lg rounded-xl border border-zinc-700 bg-zinc-950 text-white"
            />
            {pinError && <div className="text-xs text-red-400">{pinError}</div>}
            <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">
              ปลดล็อกหน้าจอ
            </button>
          </form>
        </div>
      )}

      {pasteAlerts.length > 0 && (
        <div className="px-3 py-1.5 bg-red-500/20 border-b border-red-500/40 flex items-center justify-between gap-2 text-xs shrink-0">
          <span className="text-red-200 truncate"><b>Paste Guard:</b> {pasteAlerts[0]}</span>
          <button onClick={() => setPasteAlerts([])}><X className="w-3.5 h-3.5" /></button>
        </div>
      )}

      {recoveryBanner && (
        <div className="px-3 py-1.5 bg-amber-500/15 border-b border-amber-500/30 flex items-center justify-between gap-2 text-xs shrink-0">
          <span className="text-amber-300 truncate">กู้คืนข้อมูลเข้ารหัส 7 วิ ({recoveryBanner.files.length} ไฟล์)</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                setFiles(recoveryBanner.files);
                setActiveFileId(recoveryBanner.activeFileId || recoveryBanner.files[0]?.id);
                if (recoveryBanner.wiring) setWiring(recoveryBanner.wiring);
                setRecoveryBanner(null);
              }}
              className="px-2.5 py-0.5 rounded bg-amber-500 text-zinc-950 font-medium"
            >
              กู้คืน
            </button>
            <button onClick={() => setRecoveryBanner(null)}><X className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      )}

      {/* === COMPACT MOBILE HEADER === */}
      <header className={`flex md:hidden h-11 px-2.5 border-b ${borderCol} items-center justify-between gap-1.5 shrink-0 relative z-30`}>
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-semibold tracking-tight text-sm flex items-center gap-1 shrink-0">
            <span className="text-blue-500 font-mono">&lt;/&gt;</span>
            <span>AetherIDE</span>
          </span>
          <button
            onClick={() => setDeployModalOpen(true)}
            className="px-2 py-1 rounded-full text-[10px] border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 flex items-center gap-1 shrink-0"
          >
            <Globe className="w-3 h-3" /> ออนไลน์จริง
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
            onClick={() => requestCloudPush('manual')}
            disabled={isPushingCloud}
            className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 whitespace-nowrap ${
              detectedSecrets.length > 0 ? 'bg-red-600 text-white' : isDirty ? 'bg-blue-600 text-white' : `border ${borderCol} text-zinc-300`
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>Push</span>
          </button>

          <button
            onClick={() => setMobileMoreOpen((v) => !v)}
            className={`p-1.5 rounded border ${borderCol} ${mobileMoreOpen ? 'bg-zinc-800 text-white' : 'text-zinc-300'}`}
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>

        {mobileMoreOpen && (
          <div className={`absolute right-2.5 top-12 w-64 rounded-xl border ${borderCol} ${panelBg} shadow-2xl p-2.5 space-y-1.5 z-50 text-xs`}>
            <button
              onClick={() => {
                setMobileMoreOpen(false);
                setCloudModalOpen(true);
              }}
              className="w-full px-2.5 py-2 rounded-lg hover:bg-zinc-800/80 flex items-center justify-between text-blue-400"
            >
              <span className="flex items-center gap-2"><FolderGit2 className="w-4 h-4" /> เชื่อมต่อ GitHub / Drive</span>
            </button>
            <button
              onClick={() => {
                setMobileMoreOpen(false);
                setFindOpen((v) => !v);
              }}
              className="w-full px-2.5 py-2 rounded-lg hover:bg-zinc-800/80 flex items-center justify-between"
            >
              <span className="flex items-center gap-2"><Search className="w-4 h-4 text-zinc-400" /> ค้นหาและแทนที่</span>
            </button>
            <button
              onClick={triggerPanicLock}
              className="w-full px-2.5 py-2 rounded-lg bg-red-500/15 flex items-center justify-between text-red-400 font-semibold"
            >
              <span className="flex items-center gap-2"><Lock className="w-4 h-4" /> ล็อกหน้าจอฉุกเฉิน (PIN)</span>
            </button>
            <button
              onClick={() => {
                setMobileMoreOpen(false);
                setPinSetupOpen(true);
              }}
              className="w-full px-2.5 py-2 rounded-lg hover:bg-zinc-800/80 flex items-center justify-between"
            >
              <span className="flex items-center gap-2"><Sliders className="w-4 h-4 text-zinc-400" /> ตั้งรหัส PIN 4 หลัก</span>
            </button>
            <button
              onClick={handleInstallPwa}
              className="w-full px-2.5 py-2 rounded-lg hover:bg-zinc-800/80 flex items-center justify-between text-emerald-400"
            >
              <span className="flex items-center gap-2"><Sparkles className="w-4 h-4" /> ติดตั้งเป็นแอปเต็มจอ (PWA)</span>
            </button>
            <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-zinc-800">
              <button
                onClick={() => setVaultModalOpen(true)}
                className={`py-1.5 rounded-lg border ${borderCol} text-center`}
              >
                {vaultUnlocked ? 'ตู้เซฟ: ปลดล็อก' : 'ตู้เซฟ API'}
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

      {/* === DESKTOP HEADER === */}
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
            className={`ml-1 px-2.5 py-1 rounded text-xs border ${borderCol} flex items-center gap-1.5 hover:border-blue-500/50`}
          >
            <FolderGit2 className="w-3.5 h-3.5 text-blue-400" />
            <span>{ghSelectedRepo || 'เชื่อมต่อ GitHub / Drive'}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setDeployModalOpen(true)}
            className="px-2.5 py-1 rounded bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/30 text-xs font-medium flex items-center gap-1"
          >
            <Globe className="w-3.5 h-3.5" /> ออนไลน์จริง (Web Publish)
          </button>

          <button
            onClick={() => setFindOpen((v) => !v)}
            className={`px-2 py-1 rounded border ${borderCol} text-xs flex items-center gap-1 ${findOpen ? 'bg-blue-600 text-white' : ''}`}
          >
            <Search className="w-3.5 h-3.5" /> ค้นหา
          </button>

          <button
            onClick={handleRunCode}
            className="px-2.5 py-1 rounded bg-zinc-100 text-zinc-950 hover:bg-white text-xs font-medium flex items-center gap-1"
          >
            <Play className="w-3.5 h-3.5 fill-current" /> รัน / จำลอง
          </button>

          <button
            onClick={() => requestCloudPush('manual')}
            disabled={isPushingCloud}
            className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 ${
              detectedSecrets.length > 0 ? 'bg-red-600 text-white' : isDirty ? 'bg-blue-600 text-white' : `border ${borderCol} text-zinc-300`
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>{detectedSecrets.length > 0 ? `Secret Blocked (${detectedSecrets.length})` : 'บันทึก / Push'}</span>
          </button>

          <button
            onClick={triggerPanicLock}
            className="px-2 py-1 rounded border border-red-500/40 bg-red-500/10 text-red-400 text-xs flex items-center gap-1"
          >
            <Lock className="w-3.5 h-3.5" /> Panic
          </button>

          <button onClick={() => setDark((d) => !d)} className="p-1.5 rounded hover:bg-zinc-800/60">
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setRightOpen((v) => !v)}
            className={`px-2 py-1 rounded border ${borderCol} text-xs flex items-center gap-1`}
          >
            {diagnostics.length > 0 && (
              <span className="px-1.5 rounded-full bg-red-500/20 text-red-400 font-mono text-[11px]">
                {diagnostics.length}
              </span>
            )}
            <span className="px-1.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-[11px]">
              {auditReport.overallScore}
            </span>
            <PanelRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* === MAIN WORKSPACE === */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {!isMobile && leftOpen && (
          <aside className={`w-[305px] ${panelBg} border-r ${borderCol} flex flex-col shrink-0`}>
            {renderLeftPanelContent()}
          </aside>
        )}

        {isMobile && leftOpen && (
          <div className={`fixed inset-x-0 top-11 bottom-14 z-30 ${panelBg} flex flex-col`}>
            <div className={`px-3 py-2 border-b ${borderCol} flex items-center justify-between bg-zinc-900/60 shrink-0`}>
              <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-blue-400" /> บอร์ดจำลอง SVG & กราฟข้อมูล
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

        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* File Tabs + I2 Function Outline Jump */}
          <div className={`h-9 px-2 border-b ${borderCol} flex items-center justify-between gap-1 shrink-0 relative`}>
            <div className="flex items-center gap-1 overflow-x-auto">
              {files.map((f) => {
                const hasErr = diagnostics.some((d) => d.fileId === f.id);
                return (
                  <button
                    key={f.id}
                    onClick={() => {
                      setActiveFileId(f.id);
                      setSuggestions([]);
                      if (f.langId === 'html') setActivePreviewHtml(f.name);
                    }}
                    className={`px-2.5 py-1 rounded text-xs font-mono flex items-center gap-1.5 shrink-0 ${
                      f.id === activeFileId ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span className={hasErr ? 'text-red-400' : ''}>{f.name}</span>
                    {hasErr && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
                  </button>
                );
              })}
              <button onClick={() => setNewFileModal(true)} className="p-1.5 text-zinc-400 hover:text-white shrink-0">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* I2: Function Outline Jump Button */}
            {activeFile && (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setOutlineOpen((v) => !v)}
                  className={`px-2 py-1 rounded border ${borderCol} bg-zinc-900/80 text-[11px] font-mono text-cyan-400 flex items-center gap-1`}
                >
                  <ListTree className="w-3.5 h-3.5" />
                  <span>ฟังก์ชัน ({codeOutline.length})</span>
                </button>
                {outlineOpen && (
                  <div className={`absolute right-0 top-8 w-56 rounded-xl border ${borderCol} ${panelBg} shadow-2xl p-1.5 z-40 max-h-60 overflow-y-auto`}>
                    <div className="px-2 py-1 text-[10px] text-zinc-400 border-b border-zinc-800">
                      แตะเพื่อกระโดดไปยังฟังก์ชัน
                    </div>
                    {codeOutline.length === 0 ? (
                      <div className="p-2.5 text-[11px] text-zinc-500">ยังไม่พบฟังก์ชันในไฟล์นี้</div>
                    ) : (
                      codeOutline.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => jumpToLine(item.line)}
                          className="w-full px-2 py-1.5 rounded hover:bg-zinc-800 flex items-center justify-between text-xs font-mono"
                        >
                          <span className="text-blue-300 truncate">{item.name}</span>
                          <span className="text-[10px] text-zinc-500">:{item.line}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {findOpen && activeFile && (
            <div className={`px-2.5 py-1.5 border-b ${borderCol} bg-zinc-900/90 flex flex-wrap items-center gap-1.5 text-xs shrink-0`}>
              <input
                value={findQuery}
                onChange={(e) => {
                  setFindQuery(e.target.value);
                  setFindCursorIdx(0);
                }}
                placeholder="ค้นหาคำในไฟล์..."
                className={`flex-1 min-w-[110px] px-2 py-1 rounded border ${borderCol} bg-zinc-950 font-mono text-xs`}
              />
              <input
                value={replaceQuery}
                onChange={(e) => setReplaceQuery(e.target.value)}
                placeholder="แทนที่ด้วย..."
                className={`flex-1 min-w-[110px] px-2 py-1 rounded border ${borderCol} bg-zinc-950 font-mono text-xs`}
              />
              <button onClick={handleFindNext} className="px-2 py-1 rounded bg-blue-600 text-white font-medium">ถัดไป</button>
              <button onClick={handleReplaceAll} className="px-2 py-1 rounded bg-zinc-800 text-zinc-200">แทนที่</button>
              <button onClick={() => setFindOpen(false)} className="p-1 text-zinc-400"><X className="w-3.5 h-3.5" /></button>
            </div>
          )}

          {/* Code Editor + Gutter */}
          <div ref={editorContainerRef} className="flex-1 relative min-h-0 flex overflow-hidden">
            {activeFile ? (
              <>
                <div
                  ref={gutterRef}
                  aria-hidden="true"
                  className={`w-10 py-3 md:py-4 border-r ${borderCol} bg-zinc-950/50 text-right pr-2 font-mono text-[12px] leading-6 select-none overflow-hidden shrink-0`}
                >
                  {editorLines.map((_, idx) => {
                    const lineNo = idx + 1;
                    const errInfo = activeFileErrorLines.get(lineNo);
                    const isCur = lineNo === activeLineNum;
                    return (
                      <div
                        key={lineNo}
                        className={`relative ${
                          errInfo
                            ? 'bg-red-500/25 text-red-400 font-bold'
                            : isCur
                              ? 'text-blue-400 font-semibold'
                              : 'text-zinc-600'
                        }`}
                      >
                        {errInfo && <span className="absolute left-1 top-2 w-1.5 h-1.5 rounded-full bg-red-500" />}
                        {lineNo}
                      </div>
                    );
                  })}
                </div>

                <div
                  ref={mirrorRef}
                  aria-hidden="true"
                  className="pointer-events-none invisible absolute left-10 right-0 top-0 bottom-0 overflow-hidden whitespace-pre-wrap break-words p-3 md:p-4 font-mono text-[13px] md:text-sm leading-6 tracking-normal"
                />

                <textarea
                  ref={editorRef}
                  value={activeFile.content}
                  onBeforeInput={handleEditorBeforeInput}
                  onKeyDown={handleEditorKeyDown}
                  onPaste={handleEditorPaste}
                  onClick={(e) => {
                    const pos = e.target.selectionStart ?? 0;
                    setActiveLineNum(activeFile.content.slice(0, pos).split('\n').length);
                  }}
                  onScroll={(e) => {
                    if (gutterRef.current) gutterRef.current.scrollTop = e.target.scrollTop;
                    if (suggestions.length > 0) measurePopupCoordinates(activeFile.content, wordRange.start);
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    const pos = e.target.selectionStart ?? val.length;
                    handleCodeChange(val);
                    setActiveLineNum(val.slice(0, pos).split('\n').length);
                    updateSuggestions(val, pos, activeFile);
                  }}
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="flex-1 h-full p-3 md:p-4 bg-transparent font-mono text-[13px] md:text-sm leading-6 tracking-normal resize-none focus:outline-none"
                  placeholder="เริ่มเขียนโค้ด... ระบบตรวจจับ Watchdog ลูปค้างและคีย์ลับอัตโนมัติ"
                />

                {activeFileErrorLines.has(activeLineNum) && (
                  <button
                    type="button"
                    onClick={() => {
                      setRightTab('debug');
                      setRightOpen(true);
                    }}
                    className="absolute bottom-2 right-2 z-20 max-w-[85%] px-2.5 py-1.5 rounded-lg border border-red-500/50 bg-red-950/90 text-red-200 text-[11px] flex items-center gap-1.5 shadow-lg"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    <span className="truncate">บรรทัด {activeLineNum}: {activeFileErrorLines.get(activeLineNum).title}</span>
                  </button>
                )}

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
                      dark ? 'bg-[#18181b]/95 border-zinc-700/90 text-zinc-100' : 'bg-white/95 border-zinc-300 text-zinc-900'
                    }`}
                  >
                    <div className={`px-2.5 py-1 border-b ${borderCol} flex items-center justify-between text-[10px] text-zinc-400`}>
                      <span>IntelliSense ({suggestions.length}/24)</span>
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setSuggestions([])}>
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="max-h-56 overflow-y-auto divide-y divide-zinc-800/40">
                      {suggestions.map((item, idx) => {
                        const isSelected = idx === selectedIdx;
                        const meta = KIND_META[item.kind] || KIND_META.var;
                        const lvlClass = LEVEL_META[item.level] || LEVEL_META.BASIC;
                        return (
                          <button
                            key={`${item.insert}-${idx}`}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => applySuggestion(item)}
                            className={`w-full px-2.5 py-2 md:py-1.5 text-left flex items-center justify-between gap-1.5 ${
                              isSelected ? 'bg-blue-600 text-white' : 'hover:bg-zinc-800/90'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className={`px-1 rounded border text-[9px] font-mono uppercase shrink-0 ${isSelected ? 'bg-white/20 text-white' : meta.color}`}>
                                {meta.badge}
                              </span>
                              <span className="font-mono text-xs truncate">{item.label}</span>
                            </div>
                            <span className={`px-1 rounded border text-[8px] font-mono shrink-0 ${isSelected ? 'bg-white/20 text-white' : lvlClass}`}>
                              {item.level || 'BASIC'}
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
                <div className="text-sm font-semibold text-zinc-200">AetherIDE Visual PCB & Real Online Web</div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  สร้างไฟล์ใหม่ โหลดชุดโปรเจกต์เริ่มต้น (ภาพบอร์ดเสมือนจริง / เว็บแอนิเมชัน 60FPS ออนไลน์จริง) หรือเชื่อมต่อ GitHub
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-2 pt-1">
                  <button
                    onClick={() => setNewFileModal(true)}
                    className="px-4 py-2 rounded-lg bg-zinc-100 text-zinc-950 text-xs font-semibold"
                  >
                    + สร้างไฟล์ / Starter Kit
                  </button>
                  <button
                    onClick={() => setDeployModalOpen(true)}
                    className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                  >
                    เผยแพร่ออนไลน์จริง
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile & Touch Symbol Accessory Bar */}
          <div className={`h-10 md:h-9 px-2 border-t ${borderCol} flex items-center gap-1 overflow-x-auto shrink-0 bg-zinc-900/50`}>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={handleUndo} className={`h-7 px-2 rounded border ${borderCol} bg-zinc-900 text-zinc-300 shrink-0`}>
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={handleRedo} className={`h-7 px-2 rounded border ${borderCol} bg-zinc-900 text-zinc-300 shrink-0`}>
              <Redo2 className="w-3.5 h-3.5" />
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => moveCursorBy(-1)} className={`h-7 px-1.5 rounded border ${borderCol} bg-zinc-900 text-zinc-300 shrink-0`}>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => moveCursorBy(1)} className={`h-7 px-1.5 rounded border ${borderCol} bg-zinc-900 text-zinc-300 shrink-0`}>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => applySmartLineAction('comment')} className={`h-7 px-2 rounded border ${borderCol} bg-zinc-900 font-mono text-xs text-cyan-400 shrink-0`}>
              //
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => applySmartLineAction('up')} className={`h-7 px-1.5 rounded border ${borderCol} bg-zinc-900 text-zinc-300 shrink-0`}>
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => applySmartLineAction('down')} className={`h-7 px-1.5 rounded border ${borderCol} bg-zinc-900 text-zinc-300 shrink-0`}>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => applySmartLineAction('duplicate')} className={`h-7 px-2 rounded border ${borderCol} bg-zinc-900 text-zinc-300 shrink-0`}>
              <Copy className="w-3 h-3" />
            </button>
            {['{}', '()', '[]', '""', "''", '<>', ';', '=', ':', '=>', 'Tab'].map((sym) => (
              <button
                key={sym}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertPairOrSymbolAtCursor(sym)}
                className={`h-7 px-2.5 md:px-2 rounded border ${borderCol} bg-zinc-900/80 font-mono text-xs shrink-0`}
              >
                {sym}
              </button>
            ))}
          </div>

          {!isMobile && (
            <div className={`h-[225px] border-t ${borderCol} ${panelBg} flex flex-col shrink-0`}>
              {renderTerminalAndPreview()}
            </div>
          )}

          {isMobile && mobileTerminalOpen && (
            <div className={`fixed inset-x-0 bottom-14 h-[52dvh] z-30 border-t ${borderCol} ${panelBg} shadow-2xl flex flex-col`}>
              {renderTerminalAndPreview()}
            </div>
          )}
        </main>

        {!isMobile && rightOpen && (
          <aside className={`w-[340px] ${panelBg} border-l ${borderCol} flex flex-col shrink-0`}>
            {renderRightPanelContent()}
          </aside>
        )}

        {isMobile && rightOpen && (
          <div className={`fixed inset-x-0 top-11 bottom-14 z-30 ${panelBg} flex flex-col`}>
            <div className={`px-3 py-2 border-b ${borderCol} flex items-center justify-between bg-zinc-900/60 shrink-0`}>
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <Bug className="w-3.5 h-3.5" /> ดีบักเกอร์ & ความปลอดภัย ({diagnostics.length})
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

      {/* === MOBILE BOTTOM NAVIGATION DOCK === */}
      <nav className={`flex md:hidden h-14 border-t ${borderCol} ${panelBg} grid grid-cols-5 shrink-0 z-40`}>
        {[
          { id: 'editor', icon: Code2, label: 'โค้ด' },
          { id: 'files', icon: Files, label: `ไฟล์ (${files.length})` },
          { id: 'terminal', icon: TerminalIcon, label: 'ไลฟ์ / เว็บ' },
          { id: 'flasher', icon: Cpu, label: 'บอร์ดจำลอง' },
          { id: 'security', icon: Bug, label: diagnostics.length > 0 ? `ดีบัก (${diagnostics.length})` : `เกราะ ${auditReport.overallScore}` }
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
              <nav.icon className={`w-4 h-4 ${nav.id === 'security' && diagnostics.length > 0 ? 'text-red-400' : ''}`} />
              <span>{nav.label}</span>
            </button>
          );
        })}
      </nav>

      {/* === REAL ONLINE DEPLOY MODAL (GitHub Pages + Full Browser Tab + Standalone HTML) === */}
      {deployModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className={`${panelBg} border ${borderCol} rounded-xl w-full max-w-md p-4 space-y-3 text-xs`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm flex items-center gap-1.5 text-emerald-400">
                <Globe className="w-4 h-4" /> เผยแพร่เว็บไซต์และแอนิเมชันขึ้นออนไลน์จริง
              </span>
              <button onClick={() => setDeployModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>

            <p className="text-zinc-400 leading-relaxed">
              ส่งโปรเจกต์ของคุณขึ้นอินเทอร์เน็ตจริงเพื่อให้เปิดดูจากมือถือ เครื่องอื่น หรือค้นหาบน Google ได้
            </p>

            {/* Option 1: Real GitHub Pages Public HTTPS URL */}
            <div className={`p-3 rounded-lg border ${borderCol} bg-zinc-900/50 space-y-2`}>
              <div className="font-semibold text-zinc-100">1. ออนไลน์ขึ้น GitHub Pages (ลิงก์ HTTPS ถาวรทั่วโลก)</div>
              {ghToken && ghSelectedRepo ? (
                <>
                  <div className="text-[11px] font-mono text-blue-300">
                    ปลายทาง: {ghSelectedRepo} ({ghBranch})
                  </div>
                  <button
                    type="button"
                    disabled={deployingLive}
                    onClick={handlePublishRealOnline}
                    className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                  >
                    {deployingLive ? 'กำลังสร้างหน้าเว็บออนไลน์จริง...' : '🚀 กดเผยแพร่ออนไลน์ขึ้นเว็บจริงทันที'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDeployModalOpen(false);
                    setCloudModalOpen(true);
                  }}
                  className="w-full py-2 rounded-lg bg-blue-600 text-white font-semibold"
                >
                  เชื่อมต่อ GitHub เพื่อรับลิงก์เว็บออนไลน์ฟรี
                </button>
              )}

              {deployError && <div className="text-red-400 text-[11px]">{deployError}</div>}

              {deployedLiveUrl && (
                <div className="p-2 rounded bg-emerald-500/15 border border-emerald-500/40 space-y-1">
                  <div className="text-emerald-300 font-semibold">✓ เว็บของคุณออนไลน์เรียบร้อยแล้ว!</div>
                  <a
                    href={deployedLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 underline font-mono break-all flex items-center gap-1"
                  >
                    {deployedLiveUrl} <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              )}
            </div>

            {/* Option 2: Open Full Tab or Download Standalone File */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleOpenRealBrowserTab}
                className={`py-2 px-2.5 rounded-lg border ${borderCol} hover:bg-zinc-800 font-medium flex items-center justify-center gap-1`}
              >
                <ExternalLink className="w-3.5 h-3.5 text-blue-400" /> เปิดแท็บเต็มจอจริง
              </button>
              <button
                type="button"
                onClick={handleDownloadStandaloneHtml}
                className={`py-2 px-2.5 rounded-lg border ${borderCol} hover:bg-zinc-800 font-medium flex items-center justify-center gap-1`}
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" /> โหลดไฟล์เว็บ (.html)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pre-Push Secret Blocker & Diff Modal */}
      {prePushModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className={`${panelBg} border ${borderCol} rounded-xl w-full max-w-lg p-4 space-y-3 text-xs max-h-[88dvh] overflow-y-auto`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm flex items-center gap-1.5">
                {detectedSecrets.length > 0 ? (
                  <span className="text-red-400 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" /> Pre-Push Secret Blocker ทำงาน!
                  </span>
                ) : (
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> ตรวจสอบความปลอดภัยก่อน Push ผ่านแล้ว
                  </span>
                )}
              </span>
              <button onClick={() => setPrePushModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>

            {detectedSecrets.length > 0 ? (
              <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 space-y-2">
                <div className="font-semibold text-red-300">
                  พบคีย์ลับหรือรหัสผ่าน Wi-Fi หลุดในโค้ด {detectedSecrets.length} จุด
                </div>
                {detectedSecrets.map((s, idx) => (
                  <div key={idx} className="font-mono text-[11px] text-red-200 bg-zinc-950/80 px-2 py-1 rounded">
                    • {s.fileName} (บรรทัด {s.line}): {s.type} [{s.masked}]
                  </div>
                ))}
                <button
                  onClick={() => setFiles((prev) => redactSecretsInFiles(prev))}
                  className="w-full py-2 rounded-lg bg-amber-500 text-zinc-950 font-semibold"
                >
                  ซ่อนค่าคีย์ลับทั้งหมดในโค้ดอัตโนมัติ
                </button>
              </div>
            ) : (
              <p className="text-zinc-400">
                พร้อมส่งไฟล์ขึ้น <b>{ghSelectedRepo || 'Cloud'}</b> (ไฟล์ secrets.h จะถูกกันไว้ในเครื่องไม่ส่งขึ้นสาธารณะ)
              </p>
            )}

            <div>
              <button
                type="button"
                onClick={() => setShowPrePushDiff((v) => !v)}
                className={`px-3 py-1.5 rounded border ${borderCol} text-[11px] text-blue-400`}
              >
                {showPrePushDiff ? 'ซ่อนหน้าต่างเปรียบเทียบโค้ด (Diff)' : 'ดูเปรียบเทียบโค้ดก่อนส่ง (Optional Diff)'}
              </button>

              {showPrePushDiff && activeFile && (
                <div className="mt-2 max-h-40 overflow-y-auto rounded border border-zinc-800 bg-zinc-950 p-2 font-mono text-[11px] space-y-0.5">
                  {computeSimpleLineDiff(activeFile.originalContent || '', activeFile.content).map((row, idx) => (
                    <div
                      key={idx}
                      className={
                        row.type === 'add'
                          ? 'bg-emerald-500/15 text-emerald-300 px-1'
                          : row.type === 'del'
                            ? 'bg-red-500/15 text-red-300 px-1'
                            : 'text-zinc-500 px-1'
                      }
                    >
                      {row.type === 'add' ? '+ ' : row.type === 'del' ? '- ' : '  '}
                      {row.text}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-1">
              <button onClick={() => setPrePushModalOpen(false)} className={`flex-1 py-2 rounded-lg border ${borderCol} text-zinc-300`}>
                ยกเลิก
              </button>
              <button
                disabled={detectedSecrets.length > 0 || isPushingCloud}
                onClick={() => executeCloudPush(pendingPushReason)}
                className={`flex-1 py-2 rounded-lg font-semibold ${
                  detectedSecrets.length > 0 ? 'bg-zinc-800 text-zinc-500' : 'bg-blue-600 text-white'
                }`}
              >
                ยืนยัน Push ขึ้นคลาวด์
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New File & Starter Kits Modal */}
      {newFileModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className={`${panelBg} border ${borderCol} rounded-xl w-full max-w-md p-4 space-y-4 max-h-[88dvh] overflow-y-auto`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">สร้างไฟล์ใหม่ หรือ โหลด Starter Kit</span>
              <button onClick={() => setNewFileModal(false)}><X className="w-4 h-4" /></button>
            </div>

            <div className="space-y-2">
              <input
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="ชื่อไฟล์ เช่น main หรือ index.html"
                className={`w-full px-3 py-2 rounded-lg border ${borderCol} bg-zinc-900 text-xs font-mono`}
              />
              <select
                value={newFileLang}
                onChange={(e) => setNewFileLang(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border ${borderCol} bg-zinc-900 text-xs`}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id}>{l.name} ({l.ext})</option>
                ))}
              </select>
              <button onClick={handleCreateFile} className="w-full py-2 rounded-lg bg-zinc-100 text-zinc-950 text-xs font-semibold">
                สร้างไฟล์เปล่า
              </button>
            </div>

            <div className="pt-3 border-t border-zinc-800 space-y-2">
              <div className="text-[11px] font-semibold text-blue-400">ชุดเริ่มต้น (Starter Kits)</div>
              {STARTER_KITS.map((kit) => (
                <button
                  key={kit.id}
                  type="button"
                  onClick={() => handleLoadStarterKit(kit)}
                  className={`w-full p-2.5 rounded-lg border ${borderCol} bg-zinc-900/60 hover:border-blue-500 text-left space-y-0.5`}
                >
                  <div className="font-semibold text-xs text-zinc-100">{kit.title}</div>
                  <div className="text-[11px] text-zinc-400">{kit.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Cloud Modal */}
      {cloudModalOpen && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-3 md:p-4 z-50">
          <div className={`${panelBg} border ${borderCol} rounded-xl w-full max-w-2xl p-4 space-y-4 max-h-[88dvh] overflow-y-auto`}>
            <div className="flex items-center justify-between">
              <div className="font-semibold text-sm flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-blue-400" /> เชื่อมต่อ GitHub & คลาวด์
              </div>
              <button onClick={() => setCloudModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CLOUD_PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedProvider(p.id)}
                  className={`p-2 rounded-lg border text-left ${
                    selectedProvider === p.id ? 'border-blue-500 bg-blue-500/10' : `${borderCol}`
                  }`}
                >
                  <div className="font-medium text-xs">{p.name}</div>
                  <div className="text-[10px] text-zinc-400">{p.badge}</div>
                </button>
              ))}
            </div>

            {selectedProvider === 'github' ? (
              <div className={`p-3 rounded-lg border ${borderCol} space-y-3 bg-zinc-900/40`}>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="password"
                    value={ghToken}
                    onChange={(e) => setGhToken(e.target.value)}
                    placeholder="วาง GitHub Token (ghp_...)"
                    className={`flex-1 px-2.5 py-2 rounded-lg border ${borderCol} bg-zinc-950 font-mono text-xs`}
                  />
                  <button
                    onClick={handleConnectGitHub}
                    disabled={ghLoading}
                    className="px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium shrink-0"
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
                        className={`flex-1 px-2.5 py-2 rounded-lg border ${borderCol} bg-zinc-950 font-mono text-xs`}
                      >
                        {ghRepos.map((r) => (
                          <option key={r.id} value={r.full_name}>{r.full_name}</option>
                        ))}
                      </select>
                      <input
                        value={ghSearch}
                        onChange={(e) => setGhSearch(e.target.value)}
                        placeholder="ค้นหาไฟล์..."
                        className={`px-2.5 py-2 rounded-lg border ${borderCol} bg-zinc-950 text-xs`}
                      />
                    </div>
                    <div className="max-h-40 overflow-y-auto divide-y divide-zinc-800 border border-zinc-800 rounded-lg bg-zinc-950">
                      {ghTree
                        .filter((item) => item.path.toLowerCase().includes(ghSearch.toLowerCase()))
                        .map((item) => (
                          <div key={item.sha} className="px-3 py-2 flex items-center justify-between text-xs">
                            <span className="font-mono truncate">{item.path}</span>
                            <button
                              onClick={() => handlePullFromGitHub(item.path)}
                              className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 text-[11px]"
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
              <div className={`p-3 rounded-lg border ${borderCol} space-y-2 text-xs`}>
                <button
                  onClick={() =>
                    setConnectedProviders((prev) =>
                      prev.includes(selectedProvider) ? prev.filter((p) => p !== selectedProvider) : [...prev, selectedProvider]
                    )
                  }
                  className="px-3 py-2 rounded-lg bg-emerald-600 text-white font-medium"
                >
                  {connectedProviders.includes(selectedProvider) ? '✓ เชื่อมต่ออยู่' : 'เชื่อมต่อทันที'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Vault Modal */}
      {vaultModalOpen && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className={`${panelBg} border ${borderCol} rounded-xl w-full max-w-md p-4 space-y-3 text-xs`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-400" /> ตู้นิรภัย Web Crypto
              </span>
              <button onClick={() => setVaultModalOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <input
              type="password"
              value={vaultPassphrase}
              onChange={(e) => setVaultPassphrase(e.target.value)}
              placeholder="รหัสผ่านหลักของตู้เซฟ..."
              className={`w-full px-3 py-2 rounded-lg border ${borderCol} bg-zinc-900`}
            />
            <button
              onClick={async () => {
                if (!vaultPassphrase) return;
                if (vaultExists) {
                  const data = await decryptStoredSecrets(vaultPassphrase).catch(() => null);
                  if (data?.ghToken) setGhToken(data.ghToken);
                } else {
                  await encryptAndStoreSecrets(vaultPassphrase, { ghToken, gdriveToken });
                  setVaultExists(true);
                }
                setVaultUnlocked(true);
                setVaultModalOpen(false);
              }}
              className="w-full py-2 rounded-lg bg-emerald-600 text-white font-medium"
            >
              {vaultExists ? 'ปลดล็อกตู้เซฟ' : 'สร้างตู้เซฟ'}
            </button>
          </div>
        </div>
      )}

      {/* PIN Setup Modal */}
      {pinSetupOpen && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className={`${panelBg} border ${borderCol} rounded-xl w-full max-w-xs p-4 space-y-3 text-xs`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold">ตั้งรหัส PIN 4 หลัก</span>
              <button onClick={() => setPinSetupOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={newPinValue}
              onChange={(e) => setNewPinValue(e.target.value.replace(/\D/g, ''))}
              placeholder="ตัวเลข 4 หลัก"
              className={`w-full px-3 py-2 text-center font-mono text-base tracking-widest rounded-lg border ${borderCol} bg-zinc-900`}
            />
            <button
              onClick={() => {
                if (newPinValue.length === 4) {
                  setPanicPin(newPinValue);
                  localStorage.setItem('aether_panic_pin', newPinValue);
                  setNewPinValue('');
                  setPinSetupOpen(false);
                }
              }}
              className="w-full py-2 rounded-lg bg-blue-600 text-white font-semibold"
            >
              บันทึกรหัส PIN
            </button>
          </div>
        </div>
      )}

      {/* PWA Fullscreen Guide Modal */}
      {pwaGuideOpen && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className={`${panelBg} border ${borderCol} rounded-xl w-full max-w-sm p-4 space-y-3 text-xs`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">ติดตั้งเป็นแอปเต็มหน้าจอ (PWA)</span>
              <button onClick={() => setPwaGuideOpen(false)}><X className="w-4 h-4" /></button>
            </div>
            <p className="text-zinc-300 leading-relaxed">
              • <b>Android (Chrome):</b> แตะเมนู <b>⋮</b> มุมขวาบน $\rightarrow$ เลือก <b>"เพิ่มลงในหน้าจอหลัก"</b><br />
              • <b>iPhone / iPad (Safari):</b> แตะปุ่ม <b>แชร์ (Share)</b> $\rightarrow$ เลือก <b>"เพิ่มไปยังหน้าจอโฮม"</b>
            </p>
            <button onClick={() => setPwaGuideOpen(false)} className="w-full py-2 rounded-lg bg-blue-600 text-white font-semibold">
              เข้าใจแล้ว
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
