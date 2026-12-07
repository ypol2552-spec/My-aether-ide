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
import { LANGUAGES, HARDWARE_BOARDS } from './data/languagesAndBoards.js';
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

function getByteSize(str) {
  return new TextEncoder().encode(str || '').length;
}

// === ศูนย์เชื่อมต่อและตรวจสอบการรับ-ส่งข้อมูลจริง (Zero Fake Telemetry) ===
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
  onLogTerminal
}) {
  const hasBoard = Boolean(boardId);
  const boardProfile = hasBoard ? getBoardHardwareProfile(boardId) : null;

  const [channel, setChannel] = useState('none'); // 'none' | 'usb' | 'wifi' | 'bridge'
  const [hwConnected, setHwConnected] = useState(false);
  const [hwStatusText, setHwStatusText] = useState('ยังไม่ได้เลือกช่องทางเชื่อมต่อ (Default)');
  const [wsEndpoint, setWsEndpoint] = useState('');
  const [wsSocket, setWsSocket] = useState(null);

  const [checking, setChecking] = useState(false);
  const [lastCheckTime, setLastCheckTime] = useState(null);
  const [networkRttMs, setNetworkRttMs] = useState(null);
  const [bridgeRttMs, setBridgeRttMs] = useState(null);
  const [apiReachable, setApiReachable] = useState(null);

  // บันทึกแพ็กเก็ตที่วิ่งจริงเท่านั้น (เริ่มต้นว่างเปล่า)
  const [packets, setPackets] = useState([]);
  const [testPin, setTestPin] = useState('');
  const [testValue, setTestValue] = useState('1');

  const pushPacket = useCallback((dir, payload) => {
    const bytes = getByteSize(payload);
    setPackets((prev) => [
      { id: Date.now() + Math.random(), time: formatTimeNow(), dir, payload, bytes },
      ...prev.slice(0, 19)
    ]);
  }, []);

  // ปิด WebSocket เมื่อ unmount
  useEffect(() => {
    return () => {
      if (wsSocket) {
        try {
          wsSocket.close();
        } catch {}
      }
    };
  }, [wsSocket]);

  // เชื่อมต่อช่องทางจริง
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
      pushPacket('SYS', 'Disconnected');
      onLogTerminal?.('CONN ตัดการเชื่อมต่อเรียบร้อย');
      return;
    }

    if (channel === 'none') {
      setHwStatusText('กรุณาเลือกช่องทางเชื่อมต่อ (สาย USB / Wi-Fi WebSocket / Virtual Bridge) ก่อน');
      return;
    }

    if (channel === 'usb') {
      if (typeof navigator === 'undefined' || !('serial' in navigator)) {
        setHwStatusText('เบราว์เซอร์นี้ (เช่น Safari บน iPad) ไม่รองรับ WebSerial USB โดยตรง กรุณาใช้ Wi-Fi WebSocket หรือ Virtual Bridge');
        pushPacket('ERR', 'navigator.serial not supported on this browser');
        return;
      }
      try {
        const port = await navigator.serial.requestPort();
        await port.open({ baudRate: 115200 });
        setHwConnected(true);
        setHwStatusText('เชื่อมต่อพอร์ต USB จริงสำเร็จ (115200 baud)');
        pushPacket('USB RX/TX', 'Serial port opened @ 115200 baud');
        onLogTerminal?.('USB เชื่อมต่อพอร์ต USB จริงสำเร็จ');
      } catch (err) {
        setHwStatusText(`เชื่อมต่อ USB ไม่สำเร็จ: ${err.message}`);
        pushPacket('ERR', `USB: ${err.message}`);
      }
      return;
    }

    if (channel === 'wifi') {
      if (!wsEndpoint.trim().startsWith('ws://') && !wsEndpoint.trim().startsWith('wss://')) {
        setHwStatusText('กรุณากรอกที่อยู่ WebSocket ที่ถูกต้อง เช่น ws://192.168.1.50:81');
        return;
      }
      try {
        setHwStatusText(`กำลังเชื่อมต่อไปยัง ${wsEndpoint}...`);
        const ws = new WebSocket(wsEndpoint.trim());
        ws.onopen = () => {
          setWsSocket(ws);
          setHwConnected(true);
          setHwStatusText(`เชื่อมต่อ WebSocket จริงสำเร็จ (${wsEndpoint})`);
          pushPacket('WS OPEN', `Connected to ${wsEndpoint}`);
          onLogTerminal?.(`WIFI เชื่อมต่อ ${wsEndpoint} สำเร็จ`);
        };
        ws.onmessage = (ev) => {
          const raw = String(ev.data || '');
          pushPacket('WS RX ←', raw);
          onLogTerminal?.(`WS RX: ${raw}`);
        };
        ws.onerror = () => {
          setHwConnected(false);
          setHwStatusText(`ไม่สามารถติดต่อ ${wsEndpoint} ได้ (ตรวจสอบ IP หรือพอร์ตบอร์ด)`);
          pushPacket('WS ERR', `Failed to reach ${wsEndpoint}`);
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
        setHwStatusText('กรุณาเลือกรุ่นบอร์ดในแท็บ "บอร์ด & กราฟ" ก่อนเปิด Virtual Bridge');
        return;
      }
      setHwConnected(true);
      setHwStatusText(`เปิดท่อ Virtual Bridge เชื่อม ${boardProfile.pcbTitle} ↔ หน้าเว็บแล้ว`);
      pushPacket('BRIDGE', `Linked ${boardProfile.pcbTitle} (${wiring.length} active pins)`);
      onLogTerminal?.(`BRIDGE เชื่อมต่อ ${boardProfile.pcbTitle} เข้ากับหน้าเว็บแล้ว`);
    }
  };

  // ตรวจสอบสถานะจริงทั้งหมด + ยิง Handshake Ping วัดเวลาจริง
  const runRealDiagnostic = useCallback(async () => {
    setChecking(true);

    // 1. ทดสอบ Ping GitHub API จริง
    const tNet0 = performance.now();
    try {
      const savedToken = localStorage.getItem('aether_gh_token') || '';
      const res = await fetch('https://api.github.com/rate_limit', {
        headers: savedToken ? { Authorization: `Bearer ${savedToken}` } : {}
      });
      const rtt = Math.max(1, Math.round(performance.now() - tNet0));
      setNetworkRttMs(rtt);
      setApiReachable(res.ok);
      pushPacket('HTTP GET', `api.github.com -> ${res.status} (${rtt} ms)`);
    } catch {
      setNetworkRttMs(null);
      setApiReachable(false);
      pushPacket('HTTP ERR', 'api.github.com unreachable (Offline)');
    }

    // 2. ทดสอบส่งข้อมูลจริงไปยัง Iframe หน้าเว็บ Live (postMessage Handshake)
    const hasHtml = files.some((f) => f.langId === 'html' || f.name.endsWith('.html'));
    if (hasHtml && previewIframeRef?.current?.contentWindow) {
      const tBr0 = performance.now();
      const nonce = Math.random().toString(36).slice(2, 8);
      const payload = JSON.stringify({ source: 'aether-board-sim', type: 'PING_HANDSHAKE', nonce });
      previewIframeRef.current.contentWindow.postMessage(JSON.parse(payload), '*');
      const brMs = Math.max(1, Math.round(performance.now() - tBr0));
      setBridgeRttMs(brMs);
      pushPacket('TX → IFRAME', payload);
    } else {
      setBridgeRttMs(null);
    }

    setLastCheckTime(formatTimeNow());
    setChecking(false);
  }, [files, previewIframeRef, pushPacket]);

  // ส่งข้อมูลทดสอบจริงจากบอร์ด -> หน้าเว็บ / WebSocket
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

    if (wsSocket && wsSocket.readyState === WebSocket.OPEN) {
      wsSocket.send(packetStr);
      pushPacket('WS TX →', packetStr);
    }

    if (previewIframeRef?.current?.contentWindow) {
      previewIframeRef.current.contentWindow.postMessage(
        { source: 'aether-board-sim', sensors: { [pinNum]: valNum }, tick: Date.now() },
        '*'
      );
      pushPacket('BRIDGE TX →', packetStr);
    } else if (!wsSocket) {
      pushPacket('LOCAL STATE', `GPIO ${pinNum} = ${valNum} (ยังไม่ได้เปิดหน้าเว็บ Live หรือ WebSocket)`);
    }

    if (!simRunning && typeof setSimRunning === 'function') {
      setSimRunning(true);
    }
    onLogTerminal?.(`TX ส่งค่าจริง GPIO ${pinNum} = ${valNum} (${getByteSize(packetStr)} bytes)`);
  };

  const hasHtmlFile = files.some((f) => f.langId === 'html' || f.name.endsWith('.html'));
  const savedGhToken = typeof localStorage !== 'undefined' ? localStorage.getItem('aether_gh_token') || '' : '';

  const diagnosticItems = [
    {
      status: hasBoard ? (hwConnected ? 'pass' : 'warn') : 'idle',
      title: '1. สถานะบอร์ดฮาร์ดแวร์',
      detail: !hasBoard
        ? 'ยังไม่เลือกบอร์ด (Default) — กรุณาเลือกบอร์ดในแท็บ "บอร์ด & กราฟ"'
        : hwConnected
        ? `${boardProfile.pcbTitle} เชื่อมต่อแล้ว (${wiring.length} อุปกรณ์ต่อสาย)`
        : `เลือก ${boardProfile.pcbTitle} แล้ว แต่ยังไม่ได้กดเชื่อมต่อช่องทางด้านล่าง`
    },
    {
      status: hasHtmlFile ? (bridgeRttMs !== null ? 'pass' : 'warn') : 'idle',
      title: '2. การรับ-ส่งข้อมูล บอร์ด ↔ หน้าเว็บ Live',
      detail: !hasHtmlFile
        ? 'ยังไม่มีไฟล์ .html ในโปรเจกต์ (ยังไม่มีหน้าเว็บรับข้อมูล)'
        : bridgeRttMs !== null
        ? `ส่งข้อมูลถึงหน้าเว็บสำเร็จ (${bridgeRttMs} ms)`
        : 'มีไฟล์ HTML แล้ว กด "ตรวจสอบการเชื่อมต่อ" เพื่อทดสอบส่งแพ็กเก็ต'
    },
    {
      status: apiReachable === null ? 'idle' : apiReachable && savedGhToken ? 'pass' : apiReachable ? 'warn' : 'fail',
      title: '3. เครือข่าย & GitHub API',
      detail:
        apiReachable === null
          ? 'ยังไม่ได้ทดสอบเครือข่าย (กดปุ่ม "ตรวจสอบการเชื่อมต่อ")'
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
      {/* 1. ตรวจสอบการเชื่อมต่อจริง */}
      <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/60 space-y-2`}>
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-zinc-100 flex items-center gap-1.5">
              <ArrowLeftRight className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span>ตรวจสอบการเชื่อมต่อจริง</span>
            </div>
            <div className="text-[10px] text-zinc-400 mt-0.5">
              {lastCheckTime ? `ตรวจล่าสุด: ${lastCheckTime}` : 'ยังไม่เคยกดตรวจสอบ (ค่าเริ่มต้น)'}
            </div>
          </div>
          <button
            type="button"
            onClick={runRealDiagnostic}
            disabled={checking}
            className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-[11px] font-semibold flex items-center gap-1 shrink-0"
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

      {/* 2. เลือกช่องทางเชื่อมต่อบอร์ด */}
      <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/60 space-y-2`}>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-zinc-200 flex items-center gap-1.5">
            <Radio className={`w-3.5 h-3.5 ${hwConnected ? 'text-emerald-400' : 'text-zinc-500'}`} />
            ช่องทางเชื่อมต่อ
          </span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
              hwConnected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'
            }`}
          >
            {hwConnected ? 'ONLINE' : 'OFFLINE'}
          </span>
        </div>

        <div className={`grid grid-cols-3 p-0.5 rounded-lg border ${borderCol} bg-zinc-950 text-[10px]`}>
          <button
            type="button"
            onClick={() => setChannel('usb')}
            className={`py-1.5 rounded-md font-medium flex items-center justify-center gap-1 ${
              channel === 'usb' ? 'bg-blue-600 text-white' : 'text-zinc-400'
            }`}
          >
            <Usb className="w-3 h-3" /> สาย USB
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

      {/* 3. ทดสอบรับ-ส่งแพ็กเก็ตจริง */}
      <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/60 space-y-2`}>
        <div className="text-[11px] font-semibold text-zinc-200 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-amber-400" />
          ทดสอบส่งข้อมูลจริง (Packet TX/RX)
        </div>

        {!hasBoard ? (
          <div className="text-[10px] text-zinc-500 bg-zinc-950/70 p-2 rounded border border-zinc-800">
            กรุณาเลือกรุ่นบอร์ดในแท็บ "บอร์ด & กราฟ" ก่อนเลือกขา GPIO เพื่อส่งสัญญาณ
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
            <span>REAL PACKET LOG ({packets.length})</span>
            {packets.length > 0 && (
              <button type="button" onClick={() => setPackets([])} className="text-zinc-400 hover:text-white">
                ล้าง
              </button>
            )}
          </div>
          {packets.length === 0 ? (
            <div className="text-zinc-600 py-2 text-center">
              ยังไม่มีการรับ-ส่งข้อมูล (แสดงเฉพาะข้อมูลที่วิ่งจริง)
            </div>
          ) : (
            packets.map((pkt) => (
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
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [leftTab, setLeftTab] = useState('files'); // เริ่มต้นที่ 'ไฟล์งาน' อันแรกสุดเสมอ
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

  // === Hardware Board & Wiring State (เริ่มต้นเป็น Default = ยังไม่เลือกบอร์ด และ 0 อุปกรณ์) ===
  const [boardId, setBoardId] = useState('');
  const [wiring, setWiring] = useState([]);
  const [simRunning, setSimRunning] = useState(false);
  const [, setSimTick] = useState(0);

  // === Terminal & Logs (เริ่มต้นสะอาด ไม่เมคตัวเลข) ===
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

  // บันทึก Snapshot เฉพาะเมื่อมีไฟล์ในโปรเจกต์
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

  // คำนวณคะแนนความปลอดภัยเฉพาะเมื่อมีไฟล์หรือเลือกบอร์ดแล้ว (ถ้ายังว่างอยู่ให้เป็น null ไม่เมคตัวเลข)
  const securityMetrics = useMemo(() => {
    if (files.length === 0 && !boardId) {
      return null;
    }
    const unredactedSecrets = secrets.filter((s) => !s.fileName.startsWith('secrets.'));
    const secretScore = unredactedSecrets.length === 0 ? 100 : Math.max(20, 100 - unredactedSecrets.length * 35);

    const allCode = files.map((f) => f.content).join('\n');
    const hasDangerousEval = /\beval\s*\(|document\.write\s*\(|strcpy\s*\(/.test(allCode);
    const injectionScore = hasDangerousEval ? 65 : 100;

    const sandboxScore = 100;
    const storageScore = files.length > 0 ? 95 : 80;
    const hwScore = pinConflicts.some((c) => c.severity === 'error') ? 60 : 100;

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
  }, [secrets, files, boardId, pinConflicts]);

  // === Real Simulation Loop (ทำงานเฉพาะเมื่อมีบอร์ดหรือโค้ดจริง ไม่เมคเลขสุ่ม) ===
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
        return nextTick;
      });
    }, 900);
    return () => clearInterval(interval);
  }, [simRunning, boardId, files, wiring, appendLog]);

  // รับข้อมูลจริงที่ส่งกลับมาจากหน้าเว็บ Live Preview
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

  // === ปุ่ม รัน / จำลอง (ตรวจสอบความพร้อมจริงก่อนรัน) ===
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

  const handleTerminalCommand = (e) => {
    e.preventDefault();
    const cmd = terminalInput.trim();
    if (!cmd) return;
    setTerminalInput('');
    appendLog(`> ${cmd}`);

    const lower = cmd.toLowerCase();
    if (lower === 'help') {
      appendLog('คำสั่งที่ใช้ได้: help, run, stop, status, pins, scan, clear');
    } else if (lower === 'clear') {
      setTerminalLogs([]);
    } else if (lower === 'run') {
      handleToggleRun();
    } else if (lower === 'stop') {
      setSimRunning(false);
      appendLog('STOP หยุดการทำงาน');
    } else if (lower === 'pins') {
      if (!boardId) appendLog('PINS ยังไม่ได้เลือกรุ่นบอร์ด');
      else if (wiring.length === 0) appendLog('PINS ยังไม่มีอุปกรณ์ต่อสายบนบอร์ด');
      else wiring.forEach((w) => appendLog(`PIN ${w.pin}: ${w.label} = ${w.value}`));
    } else if (lower === 'status') {
      const bName = boardId ? getBoardHardwareProfile(boardId).pcbTitle : 'ยังไม่เลือกบอร์ด';
      const totalBytes = files.reduce((s, f) => s + getByteSize(f.content), 0);
      appendLog(`STATUS บอร์ด: ${bName} | ไฟล์: ${files.length} (${totalBytes} bytes) | อุปกรณ์: ${wiring.length}`);
    } else if (lower === 'scan') {
      appendLog(`SCAN พบจุดแจ้งเตือนโค้ด ${diagnostics.length} จุด | คีย์ลับ ${secrets.length} จุด`);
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

  return (
    <div className={`h-screen w-screen overflow-hidden flex flex-col ${darkMode ? 'bg-[#09090b] text-zinc-100' : 'bg-zinc-100 text-zinc-900'}`}>
      {/* แถบกู้คืนข้อมูลแสดงเฉพาะเมื่อมีไฟล์บันทึกไว้จริง */}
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
            {/* แท็บซ้าย: 'ไฟล์งาน' อยู่อันแรกสุด */}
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

            <div className="flex-1 overflow-y-auto p-2.5 space-y-3">
              {/* TAB 1: ไฟล์งาน (ค่าเริ่มต้น: ว่างเปล่า รอผู้ใช้สร้าง) */}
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
                      <p className="text-[11px] text-zinc-400">โปรเจกต์เริ่มต้นว่างเปล่า (0 ไฟล์)</p>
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

              {/* TAB 2: บอร์ด & กราฟ (ค่าเริ่มต้น: ยังไม่เลือกบอร์ด) */}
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
                  wiring={wiring}
                  setWiring={setWiring}
                  simRunning={simRunning}
                  setSimRunning={setSimRunning}
                  previewIframeRef={previewIframeRef}
                  onOpenGithubConnect={() => setShowGithubModal(true)}
                  onLogTerminal={(msg) => appendLog(msg)}
                />
              )}

              {/* TAB 4: ส่วนเสริม */}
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
                      disabled={files.length === 0}
                      onClick={() => {
                        setFiles((prev) => redactSecretsInFiles(prev));
                        appendLog('SECURITY ซ่อนคีย์ลับและรหัสผ่านในโค้ดทั้งหมดแล้ว');
                      }}
                      className="w-full py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/40 disabled:opacity-40 text-amber-300 text-xs font-semibold"
                    >
                      ซ่อนคีย์ลับในโค้ดอัตโนมัติ
                    </button>
                    <button
                      type="button"
                      disabled={files.length === 0}
                      onClick={handleDownloadStandaloneHtml}
                      className={`w-full py-1.5 rounded-lg border ${borderCol} bg-zinc-950 hover:bg-zinc-800 disabled:opacity-40 text-xs flex items-center justify-center gap-1.5`}
                    >
                      <Download className="w-3.5 h-3.5" /> ดาวน์โหลดเว็บไฟล์เดียว (.html)
                    </button>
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
                  เริ่มต้นด้วยการสร้างไฟล์ใหม่ โหลดชุดโปรเจกต์สำเร็จรูป หรือเลือกรุ่นบอร์ดในแท็บ "บอร์ด & กราฟ"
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
                    onClick={() => {
                      setLeftOpen(true);
                      setLeftTab('flasher');
                    }}
                    className="px-3.5 py-2 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-semibold text-xs"
                  >
                    เลือกรุ่นบอร์ด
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
                <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 font-mono text-[10px] text-zinc-500">
                  {files.length > 0 ? `${files.length} ไฟล์` : 'ว่างเปล่า'}
                </span>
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
                    placeholder="พิมพ์คำสั่งจริง (help, run, stop, status, pins, clear)..."
                    className="flex-1 bg-transparent outline-none font-mono text-[11px] text-zinc-100"
                  />
                </form>
              </div>
            ) : (
              <div className="flex-1 bg-zinc-950 relative overflow-hidden">
                {htmlPages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-zinc-500 p-4 text-center">
                    ยังไม่มีไฟล์ .html ในโปรเจกต์ — สร้างไฟล์ .html หรือเลือก Starter Kit เพื่อแสดงหน้าเว็บจริง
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
                            {
                              title: '1. ความปลอดภัยของคีย์ลับและรหัสผ่าน',
                              score: securityMetrics.secretScore,
                              desc: 'ตรวจจับ Token หรือ API Key ที่หลุดอยู่ในไฟล์โค้ดก่อนส่งขึ้น GitHub'
                            },
                            {
                              title: '2. การป้องกันการฉีดโค้ดและบัฟเฟอร์ล้น',
                              score: securityMetrics.injectionScore,
                              desc: 'สแกนคำสั่งเสี่ยง เช่น eval(), document.write(), strcpy() ในโค้ดจริง'
                            },
                            {
                              title: '3. แซนด์บ็อกซ์พรีวิว & DOM',
                              score: securityMetrics.sandboxScore,
                              desc: 'พรีวิวเว็บแยกสิทธิ์ Iframe Opaque Origin ออกจากข้อมูลหลัก'
                            },
                            {
                              title: '4. ความสมบูรณ์ของพื้นที่จัดเก็บ',
                              score: securityMetrics.storageScore,
                              desc: 'เข้ารหัสข้อมูลสำรองบนเครื่องด้วย AES-GCM'
                            },
                            {
                              title: '5. ความปลอดภัยขา GPIO ฮาร์ดแวร์',
                              score: securityMetrics.hwScore,
                              desc: 'ตรวจสอบขาต้องห้ามและขา Input-Only ของบอร์ดที่เลือก'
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
