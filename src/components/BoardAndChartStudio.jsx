import React, { useState, useEffect } from 'react';
import {
  Wifi, Bluetooth, Zap, AlertTriangle, ChevronDown, X,
  BarChart3, Activity, Globe, Plus, ShieldCheck
} from 'lucide-react';
import { HARDWARE_BOARDS } from '../data/languagesAndBoards.js';
import {
  PERIPHERAL_TYPES,
  PERIPHERAL_WEB_TEMPLATES,
  getBoardHardwareProfile,
  generateWifiBleCodeBundle
} from '../services/wokwiBoardEngine.js';

export default function BoardAndChartStudio({
  borderCol,
  boardId,
  setBoardId,
  wiring,
  setWiring,
  simRunning,
  setSimRunning,
  pinConflicts,
  memoryEstimate,
  activeFile,
  onInjectCodeAndSecrets,
  onAddPeripheralWithWeb,
  onFlashWithSafetyGate
}) {
  const [subTab, setSubTab] = useState('pcb'); // 'pcb' | 'wireless' | 'charts'
  const [langGuideExpanded, setLangGuideExpanded] = useState(false);
  const [newPeriType, setNewPeriType] = useState('led');
  const [newPeriPin, setNewPeriPin] = useState(2);

  // G1/G2: Wi-Fi & Bluetooth Builder State
  const [wirelessMode, setWirelessMode] = useState('wifi');
  const [wifiSsid, setWifiSsid] = useState('MyHome_WiFi');
  const [wifiPass, setWifiPass] = useState('');
  const [bleName, setBleName] = useState('AetherESP32');
  const [uploadTransport, setUploadTransport] = useState('usb'); // 'usb' | 'ota' | 'ble'
  const [wifiConnectedSim, setWifiConnectedSim] = useState(false);
  const [bleConnectedSim, setBleConnectedSim] = useState(false);

  // F2 + General Data Chart Builder State
  const [sensorHistory, setSensorHistory] = useState([1200, 1450, 1890, 2100, 1950, 2400, 2750, 2600]);
  const [chartType, setChartType] = useState('line'); // 'line' | 'bar'
  const [customLabels, setCustomLabels] = useState('จ., อ., พ., พฤ., ศ.');
  const [customValues, setCustomValues] = useState('45, 72, 60, 95, 84');

  // Flash Hardware Settings
  const [buildProfile, setBuildProfile] = useState('dev');
  const [baudRate, setBaudRate] = useState('921600');

  const boardProfile = getBoardHardwareProfile(boardId);

  useEffect(() => {
    if (!simRunning) return;
    const id = setInterval(() => {
      const analogItem = wiring.find((w) => w.type === 'pot' || w.type === 'dht22');
      const nextVal = analogItem
        ? Number(analogItem.value) + Math.round((Math.random() - 0.5) * 40)
        : Math.round(1200 + Math.sin(Date.now() / 600) * 800);
      setSensorHistory((prev) => [...prev.slice(-15), Math.max(0, nextVal)]);
    }, 900);
    return () => clearInterval(id);
  }, [simRunning, wiring]);

  const parsedLabels = customLabels.split(',').map((s) => s.trim()).filter(Boolean);
  const parsedValues = customValues.split(',').map((s) => Number(s.trim()) || 0);
  const maxCustomVal = Math.max(1, ...parsedValues);

  const handleInsertChartWeb = () => {
    const html = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>กราฟวิเคราะห์ข้อมูล (Interactive Chart)</title>
  <style>
    body { background:#09090b; color:#f4f4f5; font-family:system-ui,sans-serif; padding:20px; margin:0; display:flex; justify-content:center; }
    .card { background:#18181b; border:1px solid #27272a; border-radius:16px; padding:18px; width:100%; max-width:440px; }
    canvas { width:100%; height:220px; background:#09090b; border-radius:12px; border:1px solid #27272a; }
  </style>
</head>
<body>
  <div class="card">
    <h3 style="margin:0 0 12px;">กราฟแสดงผลข้อมูล (${chartType.toUpperCase()})</h3>
    <canvas id="dataCanvas" width="400" height="220"></canvas>
  </div>
  <script>
    const labels = ${JSON.stringify(parsedLabels)};
    const values = ${JSON.stringify(parsedValues)};
    const type = ${JSON.stringify(chartType)};
    const cvs = document.getElementById('dataCanvas');
    const ctx = cvs.getContext('2d');
    const maxV = Math.max(1, ...values);
    ctx.clearRect(0, 0, cvs.width, cvs.height);

    if (type === 'bar') {
      const barW = (cvs.width - 40) / values.length - 12;
      values.forEach((v, i) => {
        const h = (v / maxV) * (cvs.height - 50);
        const x = 24 + i * (barW + 12);
        const y = cvs.height - h - 25;
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(x, y, barW, h);
        ctx.fillStyle = '#a1a1aa';
        ctx.font = '11px sans-serif';
        ctx.fillText(labels[i] || '', x, cvs.height - 8);
      });
    } else {
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3; ctx.beginPath();
      values.forEach((v, i) => {
        const x = 24 + (i / Math.max(1, values.length - 1)) * (cvs.width - 48);
        const y = cvs.height - (v / maxV) * (cvs.height - 50) - 25;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
  </script>
</body>
</html>`;
    onAddPeripheralWithWeb({
      peripheral: null,
      cppSnippet: '',
      webPageName: 'data_chart.html',
      webHtml: html
    });
  };

  return (
    <div className="space-y-3">
      {/* Board Selector */}
      <div>
        <label className="text-[11px] text-zinc-400 block mb-1">เลือกรุ่นบอร์ด (จำลองภาพ PCB + การต่อสาย)</label>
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

        {/* Expandable Language Guide */}
        <div className={`mt-1.5 rounded-lg border ${borderCol} bg-zinc-900/60 overflow-hidden`}>
          <button
            type="button"
            onClick={() => setLangGuideExpanded((v) => !v)}
            className="w-full px-2.5 py-1.5 flex items-center justify-between text-left hover:bg-zinc-800/50"
          >
            <span className="text-[11px] text-emerald-400 font-semibold truncate">
              ภาษาแนะนำ: {boardProfile.bestLang}
            </span>
            <span className="text-[10px] text-blue-400 flex items-center gap-0.5 shrink-0">
              {langGuideExpanded ? 'ย่อ' : 'รายละเอียด'}
              <ChevronDown className={`w-3 h-3 transition-transform ${langGuideExpanded ? 'rotate-180' : ''}`} />
            </span>
          </button>
          {langGuideExpanded && (
            <div className="px-2.5 pb-2 pt-1 border-t border-zinc-800 space-y-1.5 text-[11px]">
              {boardProfile.supportedLanguages.map((l, idx) => (
                <div key={idx} className="flex justify-between bg-zinc-950/70 px-2 py-1 rounded">
                  <span className="font-mono">{l.name}</span>
                  <span className="text-emerald-400 text-[10px]">{l.level}</span>
                </div>
              ))}
              <p className="text-zinc-300 leading-relaxed">{boardProfile.whyBest}</p>
            </div>
          )}
        </div>
      </div>

      {/* Sub-Navigation Pills: Visual PCB | Wi-Fi/BLE | Graphs */}
      <div className={`grid grid-cols-3 p-0.5 rounded-lg border ${borderCol} bg-zinc-950 text-[11px]`}>
        <button
          type="button"
          onClick={() => setSubTab('pcb')}
          className={`py-1.5 rounded-md font-medium ${subTab === 'pcb' ? 'bg-blue-600 text-white' : 'text-zinc-400'}`}
        >
          ภาพบอร์ด & สายไฟ
        </button>
        <button
          type="button"
          onClick={() => setSubTab('wireless')}
          className={`py-1.5 rounded-md font-medium ${subTab === 'wireless' ? 'bg-blue-600 text-white' : 'text-zinc-400'}`}
        >
          Wi-Fi / BLE
        </button>
        <button
          type="button"
          onClick={() => setSubTab('charts')}
          className={`py-1.5 rounded-md font-medium ${subTab === 'charts' ? 'bg-blue-600 text-white' : 'text-zinc-400'}`}
        >
          กราฟข้อมูล
        </button>
      </div>

      {/* === TAB 1: F1 VISUAL SVG PCB BOARD + JUMPER WIRES === */}
      {subTab === 'pcb' && (
        <div className="space-y-2.5">
          <div className={`p-2.5 rounded-xl border ${borderCol} bg-[#07080a] space-y-2`}>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-blue-400">
                {boardProfile.pcbTitle} ({boardProfile.voltage})
              </span>
              <button
                type="button"
                onClick={() => setSimRunning((v) => !v)}
                className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                  simRunning ? 'bg-emerald-500 text-zinc-950 font-bold' : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                {simRunning ? '● SIM ON' : '▶ RUN SIM'}
              </button>
            </div>

            {/* Interactive Realistic Vector PCB SVG + Colored Jumper Wires */}
            <svg viewBox="0 0 320 215" className="w-full h-48 rounded-lg bg-[#0c0e12] border border-zinc-800/80">
              {/* USB Connector */}
              <rect x="138" y="4" width="44" height="18" rx="3" fill="#94a3b8" />
              <rect x="144" y="7" width="32" height="10" rx="1" fill="#334155" />

              {/* Main PCB Body */}
              <rect x="78" y="18" width="164" height="186" rx="10" fill={boardProfile.pcbColor} stroke="#3f3f46" strokeWidth="2" />

              {/* Wi-Fi / BLE Antenna Trace (for ESP32/Pico W) */}
              {boardProfile.hasWifi && (
                <g>
                  <rect x="122" y="24" width="76" height="16" rx="2" fill="#27272a" />
                  <path d="M130 35 H140 V28 H150 V35 H160 V28 H170 V35 H188" stroke="#eab308" strokeWidth="1.5" fill="none" />
                </g>
              )}

              {/* Microcontroller Silicon Chip */}
              <rect x="124" y="64" width="72" height="64" rx="6" fill="#111827" stroke="#64748b" strokeWidth="1.5" />
              <text x="160" y="92" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace" fontWeight="bold">
                {boardProfile.chipLabel}
              </text>
              <text x="160" y="106" textAnchor="middle" fill="#38bdf8" fontSize="7" fontFamily="monospace">
                {boardProfile.flashKB >= 1024 ? `${boardProfile.flashKB / 1024}MB` : `${boardProfile.flashKB}KB`} FLASH
              </text>

              {/* Live Wi-Fi & BLE Status Indicators on PCB */}
              <circle cx="134" cy="146" r="4" fill={wifiConnectedSim ? '#10b981' : '#3f3f46'} />
              <text x="142" y="149" fill={wifiConnectedSim ? '#34d399' : '#71717a'} fontSize="7" fontFamily="monospace">
                {wifiConnectedSim ? 'WIFI:192.168.1.108' : 'WIFI:OFF'}
              </text>
              <circle cx="134" cy="160" r="4" fill={bleConnectedSim ? '#3b82f6' : '#3f3f46'} />
              <text x="142" y="163" fill={bleConnectedSim ? '#60a5fa' : '#71717a'} fontSize="7" fontFamily="monospace">
                {bleConnectedSim ? `BLE:${bleName}` : 'BLE:IDLE'}
              </text>

              {/* Onboard Power LED */}
              <circle cx="222" cy="186" r="4.5" fill="#ef4444" />
              <text x="205" y="189" fill="#fca5a5" fontSize="7" fontFamily="monospace">PWR</text>

              {/* Gold Header Pins + Curved Jumper Wires to Peripherals */}
              {boardProfile.pins.map((p) => {
                const isLeft = p.side === 'left';
                const pinX = isLeft ? 86 : 234;
                const pinY = 46 + p.idx * 24;
                const wireX = isLeft ? 18 : 302;
                const wireY = 36 + p.idx * 28;
                const attached = wiring.find((w) => Number(w.pin) === p.pin);
                const meta = attached ? PERIPHERAL_TYPES.find((t) => t.id === attached.type) : null;
                const isHigh = attached && Number(attached.value) > 0;

                return (
                  <g key={p.pin} onClick={() => setNewPeriPin(p.pin)} style={{ cursor: 'pointer' }}>
                    {/* Gold Pin Pad */}
                    <circle
                      cx={pinX}
                      cy={pinY}
                      r="4.5"
                      fill={!p.safe ? '#ef4444' : isHigh ? '#34d399' : '#fbbf24'}
                      stroke="#09090b"
                      strokeWidth="1"
                    />
                    <text
                      x={isLeft ? pinX + 8 : pinX - 8}
                      y={pinY + 3}
                      textAnchor={isLeft ? 'start' : 'end'}
                      fill="#e4e4e7"
                      fontSize="7.5"
                      fontFamily="monospace"
                    >
                      {p.label}
                    </text>

                    {/* Colored Jumper Wire & Peripheral Node */}
                    {attached && (
                      <>
                        <path
                          d={`M ${pinX} ${pinY} C ${(pinX + wireX) / 2} ${pinY}, ${(pinX + wireX) / 2} ${wireY}, ${wireX} ${wireY}`}
                          stroke={meta?.wireColor || '#38bdf8'}
                          strokeWidth="2.5"
                          fill="none"
                        />
                        <circle
                          cx={wireX}
                          cy={wireY}
                          r="11"
                          fill={isHigh ? (meta?.wireColor || '#fbbf24') : '#18181b'}
                          stroke={meta?.wireColor || '#38bdf8'}
                          strokeWidth="2"
                        />
                        <text x={wireX} y={wireY + 3.5} textAnchor="middle" fontSize="10">
                          {meta?.icon || '⚡'}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Wire Peripheral Controls */}
            <div className="flex gap-1">
              <select
                value={newPeriType}
                onChange={(e) => setNewPeriType(e.target.value)}
                className={`flex-1 px-2 py-1 rounded border ${borderCol} bg-zinc-900 text-[11px]`}
              >
                {PERIPHERAL_TYPES.map((pt) => (
                  <option key={pt.id} value={pt.id}>{pt.icon} {pt.name}</option>
                ))}
              </select>
              <select
                value={newPeriPin}
                onChange={(e) => setNewPeriPin(Number(e.target.value))}
                className={`w-24 px-1.5 py-1 rounded border ${borderCol} bg-zinc-900 font-mono text-[11px]`}
              >
                {boardProfile.pins.map((p) => (
                  <option key={p.pin} value={p.pin}>{p.label}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  const meta = PERIPHERAL_TYPES.find((x) => x.id === newPeriType) || PERIPHERAL_TYPES[0];
                  setWiring((prev) => [
                    ...prev,
                    {
                      id: `w_${Date.now()}`,
                      type: meta.id,
                      pin: Number(newPeriPin),
                      label: `${meta.name} (${newPeriPin})`,
                      value: meta.id === 'dht22' ? 28 : meta.id === 'pot' ? 1800 : 0
                    }
                  ]);
                }}
                className="px-2.5 py-1 rounded bg-blue-600 text-white font-semibold text-xs"
              >
                + ต่อสาย
              </button>
            </div>

            {/* Active Connected Components List */}
            {wiring.map((w) => {
              const meta = PERIPHERAL_TYPES.find((x) => x.id === w.type) || PERIPHERAL_TYPES[0];
              const isOn = Number(w.value) > 0;
              return (
                <div key={w.id} className={`p-2 rounded border ${borderCol} bg-zinc-900/90 space-y-1`}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium">{meta.icon} {w.label}</span>
                    <button
                      type="button"
                      onClick={() => setWiring((prev) => prev.filter((x) => x.id !== w.id))}
                      className="text-zinc-500 hover:text-red-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  {w.type === 'button' ? (
                    <button
                      type="button"
                      onMouseDown={() => setWiring((prev) => prev.map((x) => (x.id === w.id ? { ...x, value: 1 } : x)))}
                      onMouseUp={() => setWiring((prev) => prev.map((x) => (x.id === w.id ? { ...x, value: 0 } : x)))}
                      onTouchStart={() => setWiring((prev) => prev.map((x) => (x.id === w.id ? { ...x, value: 1 } : x)))}
                      onTouchEnd={() => setWiring((prev) => prev.map((x) => (x.id === w.id ? { ...x, value: 0 } : x)))}
                      className={`w-full py-1 rounded font-mono text-[11px] font-bold ${
                        isOn ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-200'
                      }`}
                    >
                      {isOn ? 'กำลังกดปุ่ม (HIGH)' : 'กดค้างเพื่อส่งสัญญาณ'}
                    </button>
                  ) : w.type === 'led' || w.type === 'relay' ? (
                    <div className="text-[11px] flex justify-between">
                      <span className={isOn ? 'text-amber-400 font-bold' : 'text-zinc-500'}>
                        {isOn ? '● ทำงาน ON (HIGH)' : '○ ปิด OFF (LOW)'}
                      </span>
                      <span className="font-mono text-zinc-400">GPIO {w.pin}</span>
                    </div>
                  ) : (
                    <input
                      type="range"
                      min={w.type === 'servo' ? 0 : w.type === 'dht22' ? -10 : 0}
                      max={w.type === 'servo' ? 180 : w.type === 'dht22' ? 60 : 4095}
                      value={w.value}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setWiring((prev) => prev.map((x) => (x.id === w.id ? { ...x, value: val } : x)));
                      }}
                      className="w-full accent-blue-500"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* I1: Add Peripheral + Auto-Create Linked Web Page */}
          <div className={`p-2.5 rounded-lg border ${borderCol} bg-zinc-900/40 space-y-1.5`}>
            <div className="text-[11px] font-semibold text-emerald-400">
              + เพิ่มอุปกรณ์พร้อมสร้างหน้าเว็บเชื่อมต่ออัตโนมัติ (I1)
            </div>
            {PERIPHERAL_WEB_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onAddPeripheralWithWeb(tpl)}
                className={`w-full p-2 rounded border ${borderCol} bg-zinc-950/70 hover:border-emerald-500 text-left transition`}
              >
                <div className="font-semibold text-[11px] text-zinc-100">{tpl.title}</div>
                <div className="text-[10px] text-zinc-400">{tpl.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* === TAB 2: G1/G2 WI-FI & BLUETOOTH BUILDER + H1 SECRET ISOLATION === */}
      {subTab === 'wireless' && (
        <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/50 space-y-2.5`}>
          <div className="flex items-center justify-between">
            <span className="font-semibold text-blue-400 flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5" /> เชื่อมต่อ Wi-Fi / Bluetooth อัตโนมัติ
            </span>
            <div className="flex gap-1 text-[10px]">
              <button
                type="button"
                onClick={() => setWirelessMode('wifi')}
                className={`px-2 py-0.5 rounded ${wirelessMode === 'wifi' ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}
              >
                Wi-Fi
              </button>
              <button
                type="button"
                onClick={() => setWirelessMode('ble')}
                className={`px-2 py-0.5 rounded ${wirelessMode === 'ble' ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}
              >
                Bluetooth
              </button>
            </div>
          </div>

          {wirelessMode === 'wifi' ? (
            <div className="space-y-2">
              <input
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                placeholder="ชื่อเครือข่าย Wi-Fi (SSID)"
                className={`w-full px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-xs`}
              />
              <input
                type="password"
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
                placeholder="รหัสผ่าน Wi-Fi (แยกเก็บลงตู้เซฟ secrets.h)"
                className={`w-full px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-xs`}
              />
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const bundle = generateWifiBleCodeBundle({
                      mode: 'wifi',
                      langId: activeFile?.langId || 'cpp',
                      ssid: wifiSsid,
                      password: wifiPass
                    });
                    setWifiConnectedSim(true);
                    onInjectCodeAndSecrets(bundle);
                  }}
                  className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs"
                >
                  + แทรกโค้ด Wi-Fi & แยกรหัสลงตู้เซฟ
                </button>
              </div>
              <div className="text-[10px] text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                ระบบจะสร้างไฟล์ secrets.h แยกต่างหากและบล็อกไม่ให้ Push รหัสผ่านขึ้น GitHub
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <input
                value={bleName}
                onChange={(e) => setBleName(e.target.value)}
                placeholder="ชื่ออุปกรณ์ Bluetooth (เช่น AetherESP32)"
                className={`w-full px-2.5 py-1.5 rounded border ${borderCol} bg-zinc-950 font-mono text-xs`}
              />
              <button
                type="button"
                onClick={() => {
                  const bundle = generateWifiBleCodeBundle({
                    mode: 'ble',
                    langId: activeFile?.langId || 'cpp',
                    bleName
                  });
                  setBleConnectedSim(true);
                  onInjectCodeAndSecrets(bundle);
                }}
                className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5"
              >
                <Bluetooth className="w-3.5 h-3.5" /> + แทรกโค้ดเชื่อมต่อ Bluetooth
              </button>
            </div>
          )}
        </div>
      )}

      {/* === TAB 3: F2 SENSOR PLOTTER & GENERAL DATA CHART BUILDER === */}
      {subTab === 'charts' && (
        <div className="space-y-2.5">
          {/* Live Sensor Oscilloscope Plotter (F2) */}
          <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-950 space-y-1.5`}>
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-emerald-400 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5" /> กราฟค่าเซนเซอร์สด (Live Plotter)
              </span>
              <span className="font-mono text-zinc-400">
                {sensorHistory[sensorHistory.length - 1]}
              </span>
            </div>
            <svg viewBox="0 0 260 75" className="w-full h-20 rounded bg-zinc-900/90 border border-zinc-800">
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                points={sensorHistory
                  .map((v, i) => {
                    const x = (i / Math.max(1, sensorHistory.length - 1)) * 244 + 8;
                    const y = 67 - (Math.min(4095, v) / 4095) * 58;
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />
            </svg>
          </div>

          {/* General Data Chart Builder */}
          <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/50 space-y-2`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-blue-400 flex items-center gap-1">
                <BarChart3 className="w-3.5 h-3.5" /> ตัวสร้างกราฟโปรเจกต์
              </span>
              <div className="flex gap-1 text-[10px]">
                <button
                  type="button"
                  onClick={() => setChartType('line')}
                  className={`px-2 py-0.5 rounded ${chartType === 'line' ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}
                >
                  กราฟเส้น
                </button>
                <button
                  type="button"
                  onClick={() => setChartType('bar')}
                  className={`px-2 py-0.5 rounded ${chartType === 'bar' ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-zinc-400'}`}
                >
                  กราฟแท่ง
                </button>
              </div>
            </div>

            <input
              value={customLabels}
              onChange={(e) => setCustomLabels(e.target.value)}
              placeholder="ป้ายชื่อแกน X คั่นด้วยลูกน้ำ เช่น ม.ค., ก.พ., มี.ค."
              className={`w-full px-2 py-1 rounded border ${borderCol} bg-zinc-950 text-[11px]`}
            />
            <input
              value={customValues}
              onChange={(e) => setCustomValues(e.target.value)}
              placeholder="ตัวเลขข้อมูล เช่น 45, 72, 60, 95"
              className={`w-full px-2 py-1 rounded border ${borderCol} bg-zinc-950 font-mono text-[11px]`}
            />

            {/* Mini Live Chart Preview */}
            <svg viewBox="0 0 260 80" className="w-full h-20 rounded bg-zinc-950 border border-zinc-800">
              {chartType === 'bar'
                ? parsedValues.map((v, i) => {
                    const bw = 220 / Math.max(1, parsedValues.length) - 8;
                    const bh = (v / maxCustomVal) * 58;
                    const bx = 20 + i * (bw + 8);
                    const by = 72 - bh;
                    return <rect key={i} x={bx} y={by} width={Math.max(6, bw)} height={bh} rx="2" fill="#3b82f6" />;
                  })
                : (
                  <polyline
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                    points={parsedValues
                      .map((v, i) => {
                        const x = 16 + (i / Math.max(1, parsedValues.length - 1)) * 228;
                        const y = 70 - (v / maxCustomVal) * 56;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                )}
            </svg>

            <button
              type="button"
              onClick={handleInsertChartWeb}
              className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> สร้างหน้าเว็บกราฟนี้ลงโปรเจกต์
            </button>
          </div>
        </div>
      )}

      {/* === H3: PRE-FLASH HARDWARE SAFETY GATE & WIRELESS/USB UPLOAD === */}
      <div className={`p-2.5 rounded-xl border ${borderCol} bg-zinc-900/60 space-y-2`}>
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-zinc-200">ส่งโค้ดลงบอร์ด (Pre-Flash Guard)</span>
          <span className="font-mono text-[10px] text-zinc-400">
            RAM {memoryEstimate.sramPct}% • Flash {memoryEstimate.flashPct}%
          </span>
        </div>

        {/* Upload Transport Selector: USB-OTG / Wi-Fi OTA / Web Bluetooth */}
        <div className={`grid grid-cols-3 p-0.5 rounded border ${borderCol} bg-zinc-950 text-[10px]`}>
          {[
            { id: 'usb', label: 'สาย USB-OTG' },
            { id: 'ota', label: 'Wi-Fi OTA' },
            { id: 'ble', label: 'Bluetooth' }
          ].map((tr) => (
            <button
              key={tr.id}
              type="button"
              onClick={() => setUploadTransport(tr.id)}
              className={`py-1 rounded font-medium ${
                uploadTransport === tr.id ? 'bg-zinc-800 text-amber-400' : 'text-zinc-500'
              }`}
            >
              {tr.label}
            </button>
          ))}
        </div>

        {pinConflicts.length > 0 && (
          <div className="p-2 rounded border border-red-500/40 bg-red-500/10 text-[10px] text-red-200 space-y-0.5">
            <div className="font-bold text-red-400 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> บล็อกการแฟลชชั่วคราว ({pinConflicts.length} จุดเสี่ยง):
            </div>
            {pinConflicts.map((c, i) => (
              <div key={i}>• {c.message}</div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => onFlashWithSafetyGate({ transport: uploadTransport, baudRate, buildProfile })}
          className={`w-full py-2 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 transition ${
            pinConflicts.some((c) => c.severity === 'error') || memoryEstimate.sramDanger
              ? 'bg-red-600/80 text-white'
              : 'bg-zinc-100 text-zinc-950 hover:bg-white'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          {pinConflicts.some((c) => c.severity === 'error')
            ? 'ตรวจพบขาผิดพลาด (กดดูรายละเอียด)'
            : `อัปโหลดลงบอร์ดผ่าน ${uploadTransport.toUpperCase()}`}
        </button>
      </div>
    </div>
  );
}
