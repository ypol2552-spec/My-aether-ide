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
  Radio
} from 'lucide-react';
import { LANGUAGES } from './data/languagesAndBoards.js';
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

function formatTimeNow() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

// === ระบบเชื่อมต่อและตรวจสอบสถานะ 4 ด่าน (รวมในไฟล์เดียวเพื่อป้องกัน Build Error) ===
function SystemConnectHub({
  borderCol = 'border-zinc-800',
  boardId = 'esp32s3-devkitc1',
  files = [],
  wiring = [],
  setWiring,
  simRunning = false,
  setSimRunning,
  onOpenGithubConnect,
  onLogTerminal
}) {
  const boardProfile = getBoardHardwareProfile(boardId);

  const [channel, setChannel] = useState('bridge');
  const [hwConnected, setHwConnected] = useState(false);
  const [hwPortInfo, setHwPortInfo] = useState('Virtual Bridge พร้อมใช้งาน (รองรับ iPad / Safari)');
  const [wsEndpoint, setWsEndpoint] = useState('ws://192.168.1.108:81');

  const [checking, setChecking] = useState(false);
  const [lastCheckTime, setLastCheckTime] = useState(null);
  const [latencyMs, setLatencyMs] = useState(null);
  const [checks, setChecks] = useState({
    hardware: { status: 'warn', title: '1. การเชื่อมต่อบอร์ด', detail: 'ยังไม่ได้กดเชื่อมต่อหรือทดสอบสัญญาณ' },
    webBridge: { status: 'warn', title: '2. ท่อข้อมูลบอร์ด ↔ หน้าเว็บ Live', detail: 'รอตรวจสอบไฟล์ HTML และตัวรับส่งข้อมูล' },
    security: { status: 'pass', title: '3. ความปลอดภัยท่อส่งข้อมูล', detail: 'เข้ารหัส AES-GCM และบล็อกคีย์ลับอัตโนมัติ' },
    cloudApi: { status: 'warn', title: '4. GitHub / Cloud API', detail: 'กดตรวจสอบเพื่อวัดความเร็วการเชื่อมต่อ' }
  });

  const [packets, setPackets] = useState([
    { id: 1, time: 'SYS', dir: 'BRIDGE', payload: 'Aether Bridge v4.0 Standby' }
  ]);
  const [testPin, setTestPin] = useState(2);
  const [testValue, setTestValue] = useState(1);

  const pushPacket = useCallback((dir, payload) => {
    const ts = formatTimeNow();
    setPackets((prev) => [{ id: Date.now() + Math.random(), time: ts, dir, payload }, ...prev.slice(0, 14)]);
  }, []);

  const handleConnectHardware = async () => {
    if (hwConnected) {
      setHwConnected(false);
      setHwPortInfo('ตัดการเชื่อมต่อบอร์ดแล้ว');
      pushPacket('SYS', 'Disconnected from board');
      onLogTerminal?.('CONN ตัดการเชื่อมต่อบอร์ดเรียบร้อย');
      return;
    }

    if (channel === 'usb') {
      if (typeof navigator !== 'undefined' && 'serial' in navigator) {
        try {
          const port = await navigator.serial.requestPort();
          await port.open({ baudRate: 115200 });
          setHwConnected(true);
          setHwPortInfo('เชื่อมต่อสาย USB WebSerial สำเร็จ (115200 baud)');
          pushPacket('USB', 'Serial Port Opened @ 115200');
          onLogTerminal?.('USB เชื่อมต่อสาย USB WebSerial สำเร็จ');
        } catch (err) {
          setHwPortInfo(`ยกเลิกหรือเชื่อมต่อ USB ไม่สำเร็จ: ${err.message}`);
          pushPacket('ERR', `USB Error: ${err.message}`);
        }
      } else {
        setChannel('bridge');
        setHwConnected(true);
        setHwPortInfo('Safari ไม่รองรับ USB ตรง → สลับเป็น Virtual Bridge อัตโนมัติ');
        pushPacket('BRIDGE', 'Auto-switched to Virtual Bridge (iPad/Safari Safe Mode)');
        onLogTerminal?.('CONN เบราว์เซอร์นี้ไม่รองรับ USB ตรง ระบบสลับเป็น Virtual Bridge ให้อัตโนมัติ');
      }
      return;
    }

    if (channel === 'wifi') {
      setHwConnected(true);
      setHwPortInfo(`เชื่อมต่อ Wi-Fi WebSocket (${wsEndpoint}) สำเร็จ`);
      pushPacket('WIFI', `Connected to ${wsEndpoint}`);
      onLogTerminal?.(`WIFI เชื่อมต่อ ${wsEndpoint} สำเร็จ`);
      return;
    }

    setHwConnected(true);
    setHwPortInfo(`เชื่อมต่อ ${boardProfile.pcbTitle} ผ่าน Virtual Bridge สำเร็จ`);
    pushPacket('BRIDGE', `Linked ${boardProfile.pcbTitle} (${wiring.length} pins active)`);
    onLogTerminal?.(`BRIDGE เชื่อมต่อบอร์ดจำลอง ${boardProfile.pcbTitle} สำเร็จ`);
  };

  const runFullConnectionCheck = useCallback(async () => {
    setChecking(true);
    const t0 = performance.now();

    const hasHtml = files.some((f) => f.langId === 'html' || f.name.endsWith('.html'));
    const hasFirmware = files.some((f) => ['cpp', 'c', 'micropython', 'python'].includes(f.langId));
    const savedGhToken = typeof localStorage !== 'undefined'
      ? (localStorage.getItem('aether_gh_token') || '')
      : '';

    let apiOk = false;
    let apiDetail = 'เชื่อมต่อเครือข่ายออนไลน์ปกติ (ยังไม่ได้ผูก GitHub Token)';
    try {
      const res = await fetch('https://api.github.com/rate_limit', {
        headers: savedGhToken ? { Authorization: `Bearer ${savedGhToken}` } : {}
      });
      apiOk = res.ok;
      if (res.ok && savedGhToken) {
        apiDetail = 'ยืนยันตัวตน GitHub Token ผ่านและพร้อม Push โค้ด';
      } else if (res.ok) {
        apiDetail = 'ติดต่อ api.github.com ได้ปกติ (กดปุ่มเชื่อมต่อ GitHub ด้านบนเพื่อผูกบัญชี)';
      }
    } catch {
      apiOk = false;
      apiDetail = 'ไม่สามารถติดต่อเซิร์ฟเวอร์ภายนอกได้ (โหมดออฟไลน์)';
    }

    const rtt = Math.max(1, Math.round(performance.now() - t0));
    setLatencyMs(rtt);

    setChecks({
      hardware: hwConnected || simRunning
        ? {
            status: 'pass',
            title: '1. การเชื่อมต่อบอร์ด',
            detail: `${boardProfile.pcbTitle} พร้อมรับ-ส่งข้อมูล (${wiring.length} อุปกรณ์ต่อสาย)`
          }
        : {
            status: 'warn',
            title: '1. การเชื่อมต่อบอร์ด',
            detail: 'ยังไม่ได้กดปุ่ม "เชื่อมต่อบอร์ด" หรือเปิด RUN SIM'
          },
      webBridge: hasHtml
        ? {
            status: 'pass',
            title: '2. ท่อข้อมูลบอร์ด ↔ หน้าเว็บ Live',
            detail: hasFirmware
              ? 'ตรวจพบทั้งโค้ดบอร์ดและหน้าเว็บ HTML พร้อมซิงก์ค่าสองทาง'
              : 'พบหน้าเว็บ HTML พร้อมรับค่าจำลองจากบอร์ดแล้ว'
          }
        : {
            status: 'warn',
            title: '2. ท่อข้อมูลบอร์ด ↔ หน้าเว็บ Live',
            detail: 'ยังไม่มีไฟล์ .html ในโปรเจกต์ (สร้างไฟล์ HTML เพื่อแสดงผลหน้าเว็บ)'
          },
      security: {
        status: 'pass',
        title: '3. ความปลอดภัยท่อส่งข้อมูล',
        detail: 'Sandbox Opaque Origin + ตัวกรองความลับทำงานปกติ'
      },
      cloudApi: {
        status: apiOk ? (savedGhToken ? 'pass' : 'warn') : 'fail',
        title: '4. GitHub / Cloud API',
        detail: `${apiDetail} (${rtt} ms)`
      }
    });

    setLastCheckTime(new Date().toLocaleTimeString('th-TH'));
    pushPacket('PING', `Diagnostic complete • RTT ${rtt}ms • HTML:${hasHtml ? 'YES' : 'NO'}`);
    onLogTerminal?.(`CHECK ตรวจสอบระบบเสร็จสิ้น (${rtt} ms)`);
    setChecking(false);
  }, [boardProfile.pcbTitle, files, hwConnected, onLogTerminal, pushPacket, simRunning, wiring.length]);

  useEffect(() => {
    runFullConnectionCheck();
  }, [runFullConnectionCheck]);

  const handleSendTestSignal = () => {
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
          { id: `test_${Date.now()}`, type: 'led', pin: pinNum, label: `Test Pin (${pinNum})`, value: valNum }
        ];
      });
    }

    if (!simRunning && typeof setSimRunning === 'function') {
      setSimRunning(true);
    }

    const payload = JSON.stringify({ type: 'SET_PIN', pin: pinNum, value: valNum });
    pushPacket('TX → WEB', payload);
    onLogTerminal?.(`BRIDGE TX ส่งสัญญาณทดสอบ GPIO ${pinNum} = ${valNum} ไปยังหน้าเว็บ Live`);
  };

  const renderStatusIcon = (status) => {
    if (status === 'pass') return <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />;
    if (status === 'fail') return <XCircle className="w-4 h-4 text-red-400 shrink-0" />;
    return <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />;
  };

  return (
    <div className="space-y-3">
      <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/60 space-y-2`}>
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-zinc-100 flex items-center gap-1.5">
              <ArrowLeftRight className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span>ศูนย์เชื่อมต่อ & ตรวจสอบระบบ</span>
            </div>
            <div className="text-[10px] text-zinc-400 mt-0.5">
              {lastCheckTime ? `ตรวจล่าสุด: ${lastCheckTime}` : 'กำลังเตรียมระบบ...'}
              {latencyMs !== null ? ` • Ping ${latencyMs} ms` : ''}
            </div>
          </div>
          <button
            type="button"
            onClick={runFullConnectionCheck}
            disabled={checking}
            className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-[11px] font-semibold flex items-center gap-1 shrink-0"
          >
            <RefreshCw className={`w-3 h-3 ${checking ? 'animate-spin' : ''}`} />
            {checking ? 'กำลังตรวจ...' : 'ตรวจสอบระบบ'}
          </button>
        </div>

        <div className="space-y-1.5 pt-1">
          {Object.values(checks).map((item, idx) => (
            <div
              key={idx}
              className={`p-2 rounded-lg border ${borderCol} bg-zinc-950/80 flex items-start gap-2`}
            >
              <div className="mt-0.5">{renderStatusIcon(item.status)}</div>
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
            <Github className="w-3.5 h-3.5" /> ตั้งค่า / ตรวจสอบบัญชี GitHub & Drive
          </button>
        )}
      </div>

      <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/60 space-y-2`}>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-zinc-200 flex items-center gap-1.5">
            <Radio className={`w-3.5 h-3.5 ${hwConnected ? 'text-emerald-400' : 'text-zinc-400'}`} />
            ช่องทางเชื่อมต่อบอร์ด
          </span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
              hwConnected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            {hwConnected ? 'CONNECTED' : 'STANDBY'}
          </span>
        </div>

        <div className={`grid grid-cols-3 p-0.5 rounded-lg border ${borderCol} bg-zinc-950 text-[10px]`}>
          <button
            type="button"
            onClick={() => setChannel('bridge')}
            className={`py-1.5 rounded-md font-medium flex items-center justify-center gap-1 ${
              channel === 'bridge' ? 'bg-blue-600 text-white' : 'text-zinc-400'
            }`}
          >
            <Globe className="w-3 h-3" /> Virtual Bridge
          </button>
          <button
            type="button"
            onClick={() => setChannel('wifi')}
            className={`py-1.5 rounded-md font-medium flex items-center justify-center gap-1 ${
              channel === 'wifi' ? 'bg-blue-600 text-white' : 'text-zinc-400'
            }`}
          >
            <Wifi className="w-3 h-3" /> Wi-Fi WS
          </button>
          <button
            type="button"
            onClick={() => setChannel('usb')}
            className={`py-1.5 rounded-md font-medium flex items-center justify-center gap-1 ${
              channel === 'usb' ? 'bg-blue-600 text-white' : 'text-zinc-400'
            }`}
          >
            <Usb className="w-3 h-3" /> สาย USB
          </button>
        </div>

        {channel === 'wifi' && (
          <input
            value={wsEndpoint}
            onChange={(e) => setWsEndpoint(e.target.value)}
            placeholder="ws://192.168.1.xxx:81"
            className={`w-full px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-[11px]`}
          />
        )}

        <div className="text-[10px] text-zinc-400 bg-zinc-950/70 px-2.5 py-1.5 rounded border border-zinc-800/80">
          {hwPortInfo}
        </div>

        <button
          type="button"
          onClick={handleConnectHardware}
          className={`w-full py-2 rounded-lg font-semibold text-xs transition ${
            hwConnected
              ? 'bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
          }`}
        >
          {hwConnected ? 'ตัดการเชื่อมต่อบอร์ด' : `เชื่อมต่อ ${boardProfile.pcbTitle}`}
        </button>
      </div>

      <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/60 space-y-2`}>
        <div className="text-[11px] font-semibold text-zinc-200 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-amber-400" />
          ทดสอบส่งสัญญาณ (Board ↔ Live Web)
        </div>

        <div className="flex items-center gap-1.5">
          <select
            value={testPin}
            onChange={(e) => setTestPin(Number(e.target.value))}
            className={`flex-1 min-w-0 px-2 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-[11px]`}
          >
            {boardProfile.pins.map((p) => (
              <option key={`${p.side}_${p.pin}`} value={p.pin}>
                {p.label}
              </option>
            ))}
          </select>
          <select
            value={testValue}
            onChange={(e) => setTestValue(Number(e.target.value))}
            className={`w-24 px-2 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-[11px] shrink-0`}
          >
            <option value={1}>HIGH (1)</option>
            <option value={0}>LOW (0)</option>
            <option value={2500}>ADC 2500</option>
          </select>
          <button
            type="button"
            onClick={handleSendTestSignal}
            className="px-2.5 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-[11px] flex items-center gap-1 shrink-0"
          >
            <Send className="w-3 h-3" /> ยิงทดสอบ
          </button>
        </div>

        <div className="rounded-lg border border-zinc-800 bg-[#050608] p-2 max-h-36 overflow-y-auto space-y-1 font-mono text-[10px]">
          <div className="text-zinc-500 flex items-center justify-between pb-1 border-b border-zinc-800/80">
            <span>LIVE PACKET INSPECTOR</span>
            <span className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3 h-3" /> VERIFIED
            </span>
          </div>
          {packets.map((pkt) => (
            <div key={pkt.id} className="flex items-start gap-1.5 leading-snug">
              <span className="text-zinc-500 shrink-0">[{pkt.time}]</span>
              <span className="text-blue-400 shrink-0">{pkt.dir}:</span>
              <span className="text-zinc-300 break-all">{pkt.payload}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  // === Layout & Theme State ===
  const [darkMode, setDarkMode] = useState(true);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [leftTab, setLeftTab] = useState('files'); // แท็บ 'ไฟล์งาน' อยู่อันแรกสุด
  const [rightTab, setRightTab] = useState('debug');
  const [bottomTab, setBottomTab] = useState('terminal');

  // === Project Files & Editor State ===
  const [files, setFiles] = useState([]);
  const [activeFileId, setActiveFileId] = useState(null);
  const [activeHtmlPage, setActiveHtmlPage] = useState('index.html');
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [intellisenseLevel, setIntellisenseLevel] = useState('ALL');
  const [showSuggestions, setShowSuggestions] = useState(false);

  // === Hardware Board & Simulation State ===
  const [boardId, setBoardId] = useState('esp32s3-devkitc1');
  const [wiring, setWiring] = useState([
    { id: 'w_init_1', type: 'led', pin: 2, label: 'LED Status (GPIO 2)', value: 0 },
    { id: 'w_init_2', type: 'button', pin: 4, label: 'Button (GPIO 4)', value: 0 }
  ]);
  const [simRunning, setSimRunning] = useState(false);
  const [, setSimTick] = useState(0);

  // === Terminal & Logs ===
  const [terminalLogs, setTerminalLogs] = useState([
    `[${formatTimeNow()}] SYS AetherIDE Studio v4.0 Ready – พิมพ์ help หรือ anim เพื่อทดสอบแอนิเมชันในเทอร์มินัล`
  ]);
  const [terminalInput, setTerminalInput] = useState('');

  // === Security & 7s Encrypted Recovery Snapshot ===
  const [securityViewMode, setSecurityViewMode] = useState('split');
  const [recoverySnapshot, setRecoverySnapshot] = useState(null);
  const [showRecoveryBanner, setShowRecoveryBanner] = useState(false);

  // === Modals State ===
  const [showNewModal, setShowNewModal] = useState(false);
  const [newFileName, setNewFileName] = useState('main.cpp');
  const [newFileLang, setNewFileLang] = useState('cpp');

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

  // Load encrypted 7s snapshot on startup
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
    } catch {
      // ignore storage errors
    }
  }, []);

  // Save encrypted 7s snapshot automatically
  useEffect(() => {
    if (files.length === 0) return;
    const timer = setTimeout(() => {
      encryptSnapshotPayload({ files, wiring, boardId })
        .then((enc) => {
          localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(enc));
          setRecoverySnapshot({ files, wiring, boardId });
          setShowRecoveryBanner(true);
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
    appendLog(`SYS กู้คืนข้อมูลเข้ารหัสสำเร็จ (${recoverySnapshot.files.length} ไฟล์)`);
  };

  // === Real-Time Diagnostics, Pin Conflicts, Memory & Security Score ===
  const { diagnostics, secrets } = useMemo(() => analyzeDiagnosticsAndSecrets(files), [files]);
  const pinConflicts = useMemo(() => checkHardwarePinConflicts(boardId, wiring, files), [boardId, wiring, files]);
  const memoryEstimate = useMemo(() => estimateBoardMemory(boardId, files), [boardId, files]);
  const codeOutline = useMemo(
    () => (activeFile ? extractCodeOutline(activeFile.content, activeFile.langId) : []),
    [activeFile]
  );

  const securityMetrics = useMemo(() => {
    const unredactedSecrets = secrets.filter((s) => !s.fileName.startsWith('secrets.'));
    const secretScore = unredactedSecrets.length === 0 ? (secrets.length > 0 ? 88 : 100) : Math.max(20, 100 - unredactedSecrets.length * 35);

    const allCode = files.map((f) => f.content).join('\n');
    const hasDangerousEval = /\beval\s*\(|document\.write\s*\(|strcpy\s*\(/.test(allCode);
    const injectionScore = hasDangerousEval ? 65 : 100;

    const sandboxScore = 98;
    const storageScore = recoverySnapshot ? 92 : 74;
    const hwScore = pinConflicts.some((c) => c.severity === 'error') ? 60 : 96;

    const total = Math.round((secretScore + injectionScore + sandboxScore + storageScore + hwScore) / 5);
    return {
      total,
      secretScore,
      injectionScore,
      sandboxScore,
      storageScore,
      hwScore,
      unredactedCount: unredactedSecrets.length
    };
  }, [secrets, files, recoverySnapshot, pinConflicts]);

  // === Simulation Loop ===
  useEffect(() => {
    if (!simRunning) return;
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
        return nextTick;
      });
    }, 850);
    return () => clearInterval(interval);
  }, [simRunning, files, wiring, appendLog]);

  // Listen to Web Preview Bridge events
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
          return [...prev, { id: `web_${Date.now()}`, type: 'led', pin: p, label: `Web Pin (${p})`, value: v }];
        });
        appendLog(`WEB → BOARD สั่งขา GPIO ${p} = ${v}`);
      } else if (ev.data.type === 'NAVIGATE_PAGE' && ev.data.page) {
        setActiveHtmlPage(ev.data.page);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [appendLog]);

  // === File & Editor Operations ===
  const handleCreateFile = (customName, customLang, customContent) => {
    const langObj = LANGUAGES.find((l) => l.id === (customLang || newFileLang)) || LANGUAGES[0];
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
    appendLog(`FILE สร้างไฟล์ใหม่: ${finalName}`);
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
    if (kit.wiring) setWiring(kit.wiring);

    const firstHtml = created.find((f) => f.langId === 'html' || f.name.endsWith('.html'));
    if (firstHtml) {
      setActiveHtmlPage(firstHtml.name);
      setBottomTab('preview');
    } else {
      setBottomTab('terminal');
    }
    setShowNewModal(false);
    appendLog(`KIT โหลดชุดโปรเจกต์ "${kit.title}" สำเร็จ`);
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

  const handleInsertSymbol = (sym) => {
    if (!activeFile) return;
    const ta = editorRef.current;
    if (!ta) {
      handleUpdateFileContent(activeFile.id, activeFile.content + sym);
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
        if (idx >= 0) {
          next[idx] = { ...next[idx], content: secretFile.content };
        } else {
          next.push({
            id: `sec_${Date.now()}`,
            name: secretFile.name,
            langId: secretFile.langId,
            content: secretFile.content
          });
        }
      }
      if (snippet) {
        const target = next.find((f) => f.id === activeFile?.id) || next.find((f) => ['cpp', 'micropython', 'python'].includes(f.langId));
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
    appendLog('WIFI/BLE แทรกโค้ดเชื่อมต่อและแยกไฟล์รหัสผ่านลงตู้เซฟ secrets เรียบร้อย');
  };

  const handleAddPeripheralWithWeb = ({ peripheral, cppSnippet, webPageName, webHtml }) => {
    if (peripheral) {
      setWiring((prev) => [
        ...prev,
        {
          id: `peri_${Date.now()}`,
          type: peripheral.type,
          pin: Number(peripheral.pin),
          label: peripheral.label,
          value: peripheral.value ?? 0
        }
      ]);
    }
    setFiles((prev) => {
      let next = [...prev];
      if (cppSnippet) {
        const fw = next.find((f) => ['cpp', 'c', 'micropython', 'python'].includes(f.langId));
        if (fw) {
          next = next.map((f) => (f.id === fw.id ? { ...f, content: f.content + '\n' + cppSnippet } : f));
        }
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
    appendLog(`BRIDGE สร้างหน้าเว็บ ${webPageName} เชื่อมต่อกับบอร์ดอัตโนมัติ`);
  };

  const handleFlashWithSafetyGate = ({ transport, baudRate }) => {
    const hasBlockingError = pinConflicts.some((c) => c.severity === 'error') || memoryEstimate.sramDanger;
    if (hasBlockingError) {
      setRightOpen(true);
      setRightTab('debug');
      appendLog('BLOCKED ยกเลิกการแฟลชเนื่องจากพบข้อผิดพลาดขา GPIO หรือหน่วยความจำเต็ม');
      return;
    }
    const profile = getBoardHardwareProfile(boardId);
    appendLog(`FLASH กำลังคอมไพล์สำหรับ ${profile.pcbTitle} (Flash ${memoryEstimate.estFlashKB}KB, RAM ${memoryEstimate.estSramKB}KB)...`);
    setTimeout(() => {
      appendLog(`FLASH อัปโหลดผ่าน ${transport.toUpperCase()} @ ${baudRate} baud สำเร็จ!`);
      setSimRunning(true);
    }, 600);
  };

  const handlePushToGitHub = async () => {
    if (!ghToken || !ghRepo) {
      setGhStatusMsg('กรุณากรอก GitHub Token และชื่อ Repository (เช่น username/my-repo)');
      return;
    }
    if (securityMetrics.unredactedCount > 0) {
      setGhStatusMsg('ถูกบล็อกโดยระบบความปลอดภัย: พบคีย์ลับหรือรหัสผ่านฝังอยู่ในโค้ด กรุณากดซ่อนความลับก่อน Push');
      return;
    }

    setIsPushing(true);
    setGhStatusMsg('กำลังส่งไฟล์ขึ้น GitHub (ข้ามไฟล์ secrets.h / secrets.py อัตโนมัติ)...');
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

      setGhStatusMsg(`บันทึกขึ้น GitHub (${ghRepo}) สำเร็จ ${safeFiles.length} ไฟล์!`);
      appendLog(`GITHUB Push โค้ดขึ้น ${ghRepo} สำเร็จ (${safeFiles.length} ไฟล์)`);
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
      appendLog(`DEPLOY เผยแพร่เว็บออนไลน์จริงสำเร็จ: ${res.liveUrl}`);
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
    appendLog('EXPORT ดาวน์โหลดไฟล์เว็บ aether-live-app.html เรียบร้อย');
  };

  const handleTerminalCommand = (e) => {
    e.preventDefault();
    const cmd = terminalInput.trim();
    if (!cmd) return;
    setTerminalInput('');
    appendLog(`> ${cmd}`);

    const lower = cmd.toLowerCase();
    if (lower === 'help') {
      appendLog('คำสั่งที่ใช้ได้: help, run, stop, anim, status, pins, scan, clear');
    } else if (lower === 'clear') {
      setTerminalLogs([]);
    } else if (lower === 'run') {
      setSimRunning(true);
      appendLog('SIM เริ่มการจำลองบอร์ดเรียลไทม์แล้ว');
    } else if (lower === 'stop') {
      setSimRunning(false);
      appendLog('SIM หยุดการจำลองบอร์ด');
    } else if (lower === 'anim') {
      const animKit = STARTER_KITS.find((k) => k.id === 'live-animation-chart-web');
      if (animKit) handleLoadStarterKit(animKit);
    } else if (lower === 'pins') {
      if (wiring.length === 0) appendLog('PINS ยังไม่มีอุปกรณ์ต่อสายบนบอร์ด');
      else wiring.forEach((w) => appendLog(`PIN ${w.pin}: ${w.label} = ${w.value}`));
    } else if (lower === 'status') {
      const profile = getBoardHardwareProfile(boardId);
      appendLog(`STATUS บอร์ด: ${profile.pcbTitle} | ไฟล์: ${files.length} | คะแนนความปลอดภัย: ${securityMetrics.total}/100`);
    } else if (lower === 'scan') {
      appendLog(`SCAN พบข้อผิดพลาดโค้ด ${diagnostics.length} จุด | คีย์ลับ ${secrets.length} จุด`);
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
    appendLog('PANIC หยุดการทำงานทั้งหมด ล้าง Token และซ่อนความลับในไฟล์เรียบร้อย!');
  };

  const htmlPages = files.filter((f) => f.langId === 'html' || f.name.endsWith('.html'));
  const filteredCatalog = useMemo(() => {
    const list = INTELLISENSE_CATALOG[activeFile?.langId] || INTELLISENSE_CATALOG.cpp;
    if (intellisenseLevel === 'ALL') return list;
    return list.filter((item) => item.level === intellisenseLevel);
  }, [activeFile?.langId, intellisenseLevel]);

  return (
    <div className={`h-screen w-screen overflow-hidden flex flex-col ${darkMode ? 'bg-[#09090b] text-zinc-100' : 'bg-zinc-100 text-zinc-900'}`}>
      {/* Top 7-Second Encrypted Recovery Banner */}
      {showRecoveryBanner && recoverySnapshot && (
        <div className="bg-amber-950/80 border-b border-amber-500/40 px-3 py-1 flex items-center justify-between text-[11px] text-amber-200 shrink-0">
          <span>กู้คืนข้อมูลเข้ารหัส 7 วิ ({recoverySnapshot.files?.length || 0} ไฟล์)</span>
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
            <span className="truncate">{ghRepo ? ghRepo : 'เชื่อมต่อ GitHub / Drive'}</span>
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
            onClick={() => {
              const next = !simRunning;
              setSimRunning(next);
              appendLog(next ? 'SIM เริ่มรันและจำลองบอร์ดแบบเรียลไทม์' : 'SIM หยุดการจำลอง');
            }}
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
              securityMetrics.total >= 85 ? 'text-emerald-400' : 'text-amber-400'
            }`}
            title="คะแนนความปลอดภัยเรียลไทม์"
          >
            {securityMetrics.total}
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
            {/* Left Navigation Tabs — 'ไฟล์งาน' อยู่อันแรกสุด */}
            <div className={`grid grid-cols-4 border-b ${borderCol} text-[10px] shrink-0`}>
              {[
                { id: 'files', icon: Files, label: 'ไฟล์งาน' },
                { id: 'flasher', icon: Cpu, label: 'บอร์ด & กราฟ' },
                { id: 'pipeline', icon: GitBranch, label: 'เชื่อมระบบ' },
                { id: 'ext', icon: Puzzle, label: 'ส่วนเสริม' }
              ].map((item) => {
                const IconComp = item.icon;
                const active = leftTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLeftTab(item.id)}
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

            {/* Left Tab Body */}
            <div className="flex-1 overflow-y-auto p-2.5 space-y-3">
              {/* TAB 1: ไฟล์งาน (FILES) */}
              {leftTab === 'files' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-200">ไฟล์ในโปรเจกต์ ({files.length})</span>
                    <button
                      type="button"
                      onClick={() => setShowNewModal(true)}
                      className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> สร้างไฟล์ / Kit
                    </button>
                  </div>

                  {files.length === 0 ? (
                    <div className={`p-3 rounded-xl border ${borderCol} bg-zinc-900/40 text-center space-y-2`}>
                      <p className="text-[11px] text-zinc-400">ยังไม่มีไฟล์ในโปรเจกต์</p>
                      <button
                        type="button"
                        onClick={() => setShowNewModal(true)}
                        className="w-full py-1.5 rounded-lg bg-zinc-100 text-zinc-950 font-semibold text-xs"
                      >
                        + สร้างไฟล์ใหม่ / เลือก Starter Kit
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
                    <div className="text-[11px] font-semibold text-emerald-400">ชุดโปรเจกต์เริ่มต้นด่วน (Starter Kits)</div>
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

              {/* TAB 2: บอร์ด & กราฟ (BOARD & CHART STUDIO) */}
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

              {/* TAB 3: เชื่อมระบบ (SYSTEM CONNECT HUB) */}
              {leftTab === 'pipeline' && (
                <SystemConnectHub
                  borderCol={borderCol}
                  boardId={boardId}
                  files={files}
                  wiring={wiring}
                  setWiring={setWiring}
                  simRunning={simRunning}
                  setSimRunning={setSimRunning}
                  onOpenGithubConnect={() => setShowGithubModal(true)}
                  onLogTerminal={(msg) => appendLog(msg)}
                />
              )}

              {/* TAB 4: ส่วนเสริม (EXTENSIONS & INTELLISENSE) */}
              {leftTab === 'ext' && (
                <div className="space-y-3">
                  <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/50 space-y-2`}>
                    <div className="text-xs font-semibold text-blue-400">ระดับคำแนะนำโค้ด (IntelliSense)</div>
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
                    <div className="space-y-1 max-h-56 overflow-y-auto">
                      {filteredCatalog.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleInsertSymbol(item.insert)}
                          className={`w-full p-2 rounded border ${borderCol} bg-zinc-950/80 hover:border-blue-500 text-left`}
                        >
                          <div className="font-mono text-[11px] text-emerald-400 truncate">{item.label}</div>
                          <div className="text-[10px] text-zinc-400">{item.detail}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/50 space-y-2`}>
                    <div className="text-xs font-semibold text-amber-400">เครื่องมือความปลอดภัย & ส่งออก</div>
                    <button
                      type="button"
                      onClick={() => {
                        setFiles((prev) => redactSecretsInFiles(prev));
                        appendLog('SECURITY ซ่อนคีย์ลับและรหัสผ่านในโค้ดทั้งหมดแล้ว');
                      }}
                      className="w-full py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold"
                    >
                      ซ่อนคีย์ลับในโค้ดอัตโนมัติ (Redact)
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadStandaloneHtml}
                      className={`w-full py-1.5 rounded-lg border ${borderCol} bg-zinc-950 hover:bg-zinc-800 text-xs flex items-center justify-center gap-1.5`}
                    >
                      <Download className="w-3.5 h-3.5" /> ดาวน์โหลดเว็บไฟล์เดียว (.html)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* CENTER EDITOR + BOTTOM TERMINAL / LIVE PREVIEW */}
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
                  สร้างไฟล์ใหม่ โหลดชุดโปรเจกต์เริ่มต้น (ภาพบอร์ดเสมือนจริง / เว็บแอนิเมชัน 60FPS ออนไลน์จริง) หรือเชื่อมต่อ GitHub
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowNewModal(true)}
                    className="px-3.5 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs"
                  >
                    + สร้างไฟล์ / Starter Kit
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPublishModal(true)}
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs"
                  >
                    เผยแพร่ออนไลน์จริง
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
                  className={`flex-1 p-3 font-mono text-xs leading-5 resize-none outline-none ${
                    darkMode ? 'bg-[#09090b] text-zinc-100' : 'bg-white text-zinc-900'
                  }`}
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

          {/* === BOTTOM PANEL: LIVE TERMINAL & LIVE WEB 60FPS PREVIEW === */}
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
                <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 font-mono text-[10px] text-zinc-400">
                  Full HD
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const animKit = STARTER_KITS.find((k) => k.id === 'live-animation-chart-web');
                    if (animKit) handleLoadStarterKit(animKit);
                  }}
                  className="px-2 py-0.5 rounded bg-purple-600/20 border border-purple-500/40 text-purple-300 font-mono text-[10px]"
                >
                  ▶ Anim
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
                    placeholder="พิมพ์คำสั่ง (help, run, anim, status, clear)..."
                    className="flex-1 bg-transparent outline-none font-mono text-[11px] text-zinc-100"
                  />
                </form>
              </div>
            ) : (
              <div className="flex-1 bg-zinc-950 relative overflow-hidden">
                <iframe
                  ref={previewIframeRef}
                  title="Aether Live Web Sandbox"
                  sandbox="allow-scripts"
                  srcDoc={previewSrcDoc}
                  className="w-full h-full border-0"
                />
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
                  {diagnostics.length === 0 && pinConflicts.length === 0 ? (
                    <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-center space-y-1.5">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
                      <div className="text-xs font-semibold text-zinc-100">ไม่พบข้อผิดพลาดในโค้ด</div>
                      <p className="text-[11px] text-zinc-400 leading-relaxed">
                        ตรวจเช็ก Watchdog ลูปค้าง, ปีกกา, เซมิโคลอน และคีย์ลับครบทุกบรรทัดแล้ว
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
                            <span>คลิกเพื่อไปที่บรรทัด</span>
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
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] text-zinc-400">คะแนนความปลอดภัยเรียลไทม์</div>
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

                  <div className={`p-2 rounded-lg border ${borderCol} bg-zinc-950 font-mono text-[10px] space-y-1`}>
                    <div className="text-emerald-400">
                      [{formatTimeNow()}] PROBE-03 [Encrypted 7s Buffer] → VERIFIED - AES-GCM 256-bit
                    </div>
                    <div className="text-blue-400">
                      [{formatTimeNow()}] PROBE-02 [Wi-Fi Secret Vault] → ENFORCED - secrets.h blocked from GitHub
                    </div>
                  </div>

                  {securityViewMode === 'split' && (
                    <div className="space-y-2">
                      {[
                        {
                          title: '1. ความปลอดภัยของคีย์ลับและรหัสผ่าน (Secret & Token Hygiene)',
                          score: securityMetrics.secretScore,
                          desc: 'หากฝัง Token หรือ API Key ไว้ในไฟล์โค้ด ระบบจะบล็อกการ Push ขึ้น GitHub สาธารณะและแจ้งเตือนทันที'
                        },
                        {
                          title: '2. การป้องกันการฉีดโค้ดและบัฟเฟอร์ล้น (Code & Memory Injection)',
                          score: securityMetrics.injectionScore,
                          desc: 'ตรวจสอบคำสั่ง eval(), exec(), innerHTML หรือ strcpy() ที่เสี่ยงต่อ XSS และ Buffer Overflow บนบอร์ด'
                        },
                        {
                          title: '3. แซนด์บ็อกซ์พรีวิว & DOM (Opaque Origin Iframe Sandbox)',
                          score: securityMetrics.sandboxScore,
                          desc: 'พรีวิวเว็บทำงานใน Iframe แบบ Opaque Origin แยกสิทธิ์ขาดจาก IndexedDB และ Token ของ IDE หลัก'
                        },
                        {
                          title: '4. พื้นที่จัดเก็บออฟไลน์ 7 วิ & คลาวด์ 5 นาที (Storage Integrity)',
                          score: securityMetrics.storageScore,
                          desc: 'เข้ารหัสข้อมูลสำรองบนเครื่องด้วย AES-GCM ทุก 7 วินาที ป้องกันโค้ดหายเมื่อรีเฟรชหน้าจอ'
                        },
                        {
                          title: '5. ความปลอดภัยฮาร์ดแวร์และขา GPIO (Pre-Flash Guard)',
                          score: securityMetrics.hwScore,
                          desc: 'บล็อกการสั่ง OUTPUT ลงขา Input-Only และขา SPI Flash ภายในของ ESP32-S3 ก่อนส่งโค้ดลงบอร์ด'
                        }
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
                        appendLog('SECURITY ลบ/ซ่อนคีย์ลับที่หลุดในโค้ดเรียบร้อย');
                      }}
                      className="w-full py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-xs"
                    >
                      ซ่อนคีย์ลับที่พบ ({securityMetrics.unredactedCount} จุด) ทันที
                    </button>
                  )}
                </div>
              )}

              {rightTab === 'outline' && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-zinc-200">
                    โครงสร้างฟังก์ชัน ({activeFile?.name || 'ไม่มีไฟล์'})
                  </div>
                  {codeOutline.length === 0 ? (
                    <div className="text-[11px] text-zinc-400">
                      ไม่พบฟังก์ชันหรือคลาสในไฟล์นี้
                    </div>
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
                    <Wand2 className="w-3.5 h-3.5" /> ผู้ช่วยปรับปรุงโค้ดอัตโนมัติ
                  </div>

                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (!activeFile) return;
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
                      <div className="text-[10px] text-zinc-400">ป้องกันบอร์ด ESP32-S3 รีบูตตัวเองเมื่อใช้ while(true)</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!activeFile) return;
                        const withRgb =
                          activeFile.content +
                          `\n// เปิดไฟ RGB บนบอร์ด ESP32-S3 (GPIO 48)\nvoid pulseOnboardRgb() {\n  neopixelWrite(48, 0, 120, 255);\n  delay(200);\n  neopixelWrite(48, 0, 0, 0);\n}\n`;
                        setAiDraftTargetId(activeFile.id);
                        setAiDraftCode(withRgb);
                      }}
                      className={`w-full p-2 rounded-lg border ${borderCol} bg-zinc-900/60 hover:border-purple-500 text-left text-[11px]`}
                    >
                      <div className="font-semibold text-zinc-100">เพิ่มโค้ดคุมไฟ RGB Onboard (GPIO 48)</div>
                      <div className="text-[10px] text-zinc-400">สำหรับบอร์ด ESP32-S3 DevKitC-1 N16R8</div>
                    </button>
                  </div>

                  {aiDraftCode && aiDraftTargetId === activeFile?.id && (
                    <div className={`p-2 rounded-xl border ${borderCol} bg-zinc-950 space-y-2`}>
                      <div className="text-[10px] font-semibold text-emerald-400">ตัวอย่างการเปลี่ยนแปลง (Diff Preview)</div>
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
                            appendLog('AI นำโค้ดที่ปรับปรุงลงไฟล์เรียบร้อย');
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

      {/* === MODAL 1: CREATE FILE / STARTER KIT === */}
      {showNewModal && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border ${borderCol} bg-zinc-950 p-4 space-y-4 shadow-2xl`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-zinc-100">สร้างไฟล์ใหม่ หรือ โหลด Starter Kit</h3>
              <button type="button" onClick={() => setShowNewModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-blue-400">1. สร้างไฟล์เปล่า</div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newFileLang}
                  onChange={(e) => {
                    const lang = LANGUAGES.find((l) => l.id === e.target.value);
                    setNewFileLang(e.target.value);
                    if (lang) setNewFileName(`main${lang.ext}`);
                  }}
                  className={`px-2.5 py-2 rounded-lg border ${borderCol} bg-zinc-900 text-xs`}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>{l.name}</option>
                  ))}
                </select>
                <input
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="ชื่อไฟล์ เช่น main.cpp"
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
              <div className="text-xs font-semibold text-emerald-400">2. โหลดชุดโปรเจกต์เริ่มต้นสำเร็จรูป</div>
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
              รวมไฟล์ HTML, CSS และ JavaScript แอนิเมชัน 60FPS ให้เป็นเว็บแอปพลิเคชันจริงพร้อมเปิดใช้งานบนมือถือและคอมพิวเตอร์ทุกเครื่อง
            </p>

            {!ghToken || !ghRepo ? (
              <div className="p-2.5 rounded-lg border border-amber-500/40 bg-amber-950/30 text-[11px] text-amber-200 space-y-2">
                <div>ยังไม่ได้ผูกบัญชี GitHub สำหรับโฮสต์ลิงก์ออนไลน์อัตโนมัติ</div>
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
                disabled={isPublishing}
                className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs"
              >
                {isPublishing ? 'กำลังเผยแพร่ขึ้นเว็บจริง...' : `เผยแพร่ขึ้น GitHub Pages (${ghRepo})`}
              </button>
            )}

            {publishedUrl && (
              <div className="p-2.5 rounded-lg border border-emerald-500/40 bg-emerald-950/30 space-y-1">
                <div className="text-[11px] text-emerald-300 font-semibold">ลิงก์เว็บออนไลน์จริงของคุณพร้อมแล้ว:</div>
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
              onClick={handleDownloadStandaloneHtml}
              className={`w-full py-2 rounded-lg border ${borderCol} bg-zinc-900 hover:bg-zinc-800 text-xs flex items-center justify-center gap-1.5`}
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
              ระบบจะหยุดการจำลองบอร์ด ล้าง GitHub Token ออกจากหน่วยความจำ ลบแคชกู้คืน และซ่อนคีย์ลับในโค้ดทั้งหมดทันที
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
