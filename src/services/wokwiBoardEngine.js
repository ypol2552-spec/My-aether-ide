// Wokwi-Style Visual PCB Engine, Full-Pin ESP32-S3 Dev Module, Wi-Fi/BLE Builder,
// Watchdog Crash Guard, Function Outline Extractor & Real GitHub Pages Deploy

export const INTELLISENSE_CATALOG = {
  cpp: [
    { label: 'std::cout << "" << std::endl;', insert: 'std::cout << "" << std::endl;', kind: 'fn', level: 'BASIC', detail: 'แสดงข้อความออกหน้าจอ' },
    { label: 'std::cin >> ;', insert: 'std::cin >> ;', kind: 'fn', level: 'BASIC', detail: 'รับค่าจากคีย์บอร์ด' },
    { label: 'printf("\\n");', insert: 'printf("");', kind: 'fn', level: 'BASIC', detail: 'แสดงผลแบบจัดรูปแบบ' },
    { label: 'int  = 0;', insert: 'int  = 0;', kind: 'kw', level: 'BASIC', detail: 'ตัวแปรจำนวนเต็ม' },
    { label: 'float  = 0.0f;', insert: 'float  = 0.0f;', kind: 'kw', level: 'BASIC', detail: 'ตัวแปรทศนิยม' },
    { label: 'bool  = true;', insert: 'bool  = true;', kind: 'kw', level: 'BASIC', detail: 'ค่าจริง/เท็จ' },
    { label: 'if () { ... }', insert: 'if () {\n    \n}', kind: 'snip', level: 'BASIC', detail: 'เงื่อนไข if' },
    { label: 'for (int i = 0; i < n; i++)', insert: 'for (int i = 0; i < n; i++) {\n    \n}', kind: 'snip', level: 'BASIC', detail: 'วนลูปตามจำนวนรอบ' },
    { label: 'while () { delay(10); }', insert: 'while () {\n    \n    delay(10);\n}', kind: 'snip', level: 'BASIC', detail: 'วนลูปปลอดภัยพร้อม delay' },
    { label: 'pinMode(, OUTPUT);', insert: 'pinMode(, OUTPUT);', kind: 'hw', level: 'MID', detail: 'ตั้งโหมดขา GPIO' },
    { label: 'digitalWrite(, HIGH);', insert: 'digitalWrite(, HIGH);', kind: 'hw', level: 'MID', detail: 'สั่งจ่ายไฟ HIGH/LOW' },
    { label: 'digitalRead()', insert: 'digitalRead()', kind: 'hw', level: 'MID', detail: 'อ่านค่าปุ่ม/ลอจิก' },
    { label: 'analogRead()', insert: 'analogRead()', kind: 'hw', level: 'MID', detail: 'อ่านค่าเซนเซอร์ ADC' },
    { label: 'Serial.begin(115200);', insert: 'Serial.begin(115200);', kind: 'hw', level: 'MID', detail: 'เปิดพอร์ต Serial' },
    { label: 'Serial.println();', insert: 'Serial.println();', kind: 'hw', level: 'MID', detail: 'ส่งข้อความขึ้นจอ' },
    { label: 'WiFi.begin(WIFI_SSID, WIFI_PASS);', insert: 'WiFi.begin(WIFI_SSID, WIFI_PASS);', kind: 'hw', level: 'MID', detail: 'เชื่อมต่อ Wi-Fi จากตู้เซฟ' },
    { label: 'neopixelWrite(48, 0, 64, 255);', insert: 'neopixelWrite(48, 0, 64, 255);', kind: 'hw', level: 'MID', detail: 'สั่งไฟ RGB บนบอร์ด ESP32-S3 (GPIO 48)' },
    { label: 'delay(500);', insert: 'delay(500);', kind: 'hw', level: 'MID', detail: 'หน่วงเวลา (ป้องกัน Watchdog)' },
    { label: 'vTaskDelay(pdMS_TO_TICKS(10));', insert: 'vTaskDelay(pdMS_TO_TICKS(10));', kind: 'hw', level: 'ADV', detail: 'คืนเวลาให้ FreeRTOS Watchdog' }
  ],
  python: [
    { label: 'print()', insert: 'print()', kind: 'fn', level: 'BASIC', detail: 'แสดงข้อความออกหน้าจอ' },
    { label: 'if :', insert: 'if :\n    ', kind: 'snip', level: 'BASIC', detail: 'เงื่อนไข if' },
    { label: 'for i in range():', insert: 'for i in range():\n    ', kind: 'snip', level: 'BASIC', detail: 'วนลูป for' },
    { label: 'def ():', insert: 'def ():\n    ', kind: 'snip', level: 'BASIC', detail: 'สร้างฟังก์ชัน' }
  ],
  micropython: [
    { label: 'from machine import Pin, ADC, PWM', insert: 'from machine import Pin, ADC, PWM', kind: 'hw', level: 'BASIC', detail: 'นำเข้าตัวคุมขาบอร์ด' },
    { label: 'import network', insert: 'import network', kind: 'hw', level: 'MID', detail: 'โมดูลเชื่อมต่อ Wi-Fi' },
    { label: 'led = Pin(2, Pin.OUT)', insert: 'led = Pin(2, Pin.OUT)', kind: 'hw', level: 'BASIC', detail: 'ตั้งขา GPIO Output' },
    { label: 'led.value(1)', insert: 'led.value(1)', kind: 'hw', level: 'BASIC', detail: 'เปิดไฟ (1) / ปิดไฟ (0)' },
    { label: 'time.sleep_ms(50)', insert: 'time.sleep_ms(50)', kind: 'hw', level: 'BASIC', detail: 'หน่วงเวลาป้องกันบอร์ดค้าง' }
  ],
  javascript: [
    { label: 'console.log()', insert: 'console.log();', kind: 'fn', level: 'BASIC', detail: 'แสดงค่าในคอนโซล' },
    { label: 'requestAnimationFrame(loop)', insert: 'function animate(t) {\n  requestAnimationFrame(animate);\n}\nrequestAnimationFrame(animate);', kind: 'snip', level: 'MID', detail: 'ลูปแอนิเมชัน 60 FPS ลื่นไหล' },
    { label: 'window.AetherBoard.setPin(2, 1)', insert: 'window.AetherBoard?.setPin(2, 1);', kind: 'hw', level: 'MID', detail: 'สั่งเปิด/ปิดขาบอร์ดจากเว็บ' }
  ],
  html: [
    { label: '<!DOCTYPE html>', insert: '<!DOCTYPE html>\n<html lang="th">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>Live Web App</title>\n</head>\n<body>\n  \n</body>\n</html>', kind: 'snip', level: 'BASIC', detail: 'โครงสร้างเว็บ HTML5' }
  ],
  css: [
    { label: 'display: flex;', insert: 'display: flex;\nalign-items: center;\njustify-content: center;', kind: 'snip', level: 'BASIC', detail: 'จัดกึ่งกลาง Flexbox' }
  ]
};

export const PERIPHERAL_TYPES = [
  { id: 'led', name: 'หลอดไฟ LED', icon: '💡', mode: 'OUTPUT', defaultPin: 2, wireColor: '#f59e0b', unit: 'HIGH/LOW', desc: 'สว่างเมื่อขาส่งค่า HIGH' },
  { id: 'button', name: 'ปุ่มกด (Push Button)', icon: '🔘', mode: 'INPUT', defaultPin: 4, wireColor: '#38bdf8', unit: '0 / 1', desc: 'จำลองการกดปุ่มส่งสัญญาณเข้าขา' },
  { id: 'pot', name: 'ตัวต้านทานปรับค่า (Pot)', icon: '🎛️', mode: 'ADC', defaultPin: 1, wireColor: '#a855f7', unit: '0–4095', desc: 'หมุนปรับค่าแอนะล็อกจำลองเซนเซอร์' },
  { id: 'dht22', name: 'เซนเซอร์ DHT22 (Temp)', icon: '🌡️', mode: 'SENSOR', defaultPin: 15, wireColor: '#10b981', unit: '°C', desc: 'จำลองอุณหภูมิส่งเข้าบอร์ด' },
  { id: 'oled', name: 'จอ OLED I2C (128x64)', icon: '🖥️', mode: 'I2C', defaultPin: 8, wireColor: '#06b6d4', unit: 'Text', desc: 'แสดงข้อความล่าสุดจากบอร์ด' },
  { id: 'servo', name: 'เซอร์โวมอเตอร์ (Servo)', icon: '⚙️', mode: 'PWM', defaultPin: 18, wireColor: '#f97316', unit: '0–180°', desc: 'หมุนองศาตามสัญญาณ PWM' },
  { id: 'relay', name: 'โมดูลรีเลย์ (Relay 5V)', icon: '🔌', mode: 'OUTPUT', defaultPin: 5, wireColor: '#ef4444', unit: 'ON/OFF', desc: 'สวิตช์ตัดต่อไฟอุปกรณ์กำลังสูง' }
];

export const PERIPHERAL_WEB_TEMPLATES = [
  {
    id: 'peri-web-led-ctrl',
    title: 'เพิ่มหลอด LED + สร้างเว็บปุ่มควบคุมเปิด-ปิดไฟ',
    desc: 'เพิ่มโค้ดคุม LED บนบอร์ด พร้อมสร้างหน้าเว็บปุ่มกดสั่งเปิด-ปิดไฟแบบเรียลไทม์',
    peripheral: { type: 'led', pin: 2, label: 'Smart LED (GPIO 2)', value: 0 },
    cppSnippet: `\n// [Auto-Added] Smart LED Control\nconst int SMART_LED_PIN = 2;\nvoid initSmartLed() { pinMode(SMART_LED_PIN, OUTPUT); }\nvoid setSmartLed(bool on) { digitalWrite(SMART_LED_PIN, on ? HIGH : LOW); Serial.println(on ? "WEB -> LED ON" : "WEB -> LED OFF"); }\n`,
    webPageName: 'led_control.html',
    webHtml: `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ควบคุมไฟ LED บนบอร์ด</title>
  <style>
    body { background:#09090b; color:#f4f4f5; font-family:system-ui,sans-serif; display:flex; justify-content:center; align-items:center; min-height:100vh; margin:0; }
    .box { background:#18181b; border:1px solid #27272a; border-radius:16px; padding:24px; text-align:center; width:300px; }
    .bulb { width:56px; height:56px; border-radius:50%; margin:0 auto 14px; background:#27272a; transition:0.25s; }
    .bulb.on { background:#fbbf24; box-shadow:0 0 28px #f59e0b; }
    button { width:100%; padding:12px; border-radius:10px; border:none; font-weight:700; cursor:pointer; background:#2563eb; color:white; margin-top:8px; }
  </style>
</head>
<body>
  <div class="box">
    <div id="bulb" class="bulb"></div>
    <h3>แผงควบคุม LED (GPIO 2)</h3>
    <p id="status">สถานะ: ปิดไฟ (LOW)</p>
    <button id="btnToggle">สลับเปิด / ปิดไฟบนบอร์ด</button>
  </div>
  <script>
    let isOn = false;
    document.getElementById('btnToggle').onclick = () => {
      isOn = !isOn;
      document.getElementById('bulb').className = isOn ? 'bulb on' : 'bulb';
      document.getElementById('status').textContent = isOn ? 'สถานะ: เปิดไฟ (HIGH)' : 'สถานะ: ปิดไฟ (LOW)';
      window.AetherBoard?.setPin(2, isOn ? 1 : 0);
    };
  </script>
</body>
</html>`
  },
  {
    id: 'peri-web-sensor-chart',
    title: 'เพิ่มเซนเซอร์ DHT22 + สร้างเว็บกราฟอุณหภูมิสด',
    desc: 'เพิ่มโค้ดอ่านค่าเซนเซอร์บนบอร์ด พร้อมสร้างหน้าเว็บพล็อตกราฟเส้นแบบเรียลไทม์',
    peripheral: { type: 'dht22', pin: 15, label: 'DHT22 Sensor (GPIO 15)', value: 29 },
    cppSnippet: `\n// [Auto-Added] DHT22 Telemetry Stream\nconst int DHT_PIN = 15;\nvoid readTelemetrySensor() {\n  int val = analogRead(DHT_PIN);\n  Serial.print("DHT22_TEMP:");\n  Serial.println(val);\n}\n`,
    webPageName: 'sensor_graph.html',
    webHtml: `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>กราฟเซนเซอร์เรียลไทม์</title>
  <style>
    body { background:#09090b; color:#f4f4f5; font-family:system-ui,sans-serif; padding:16px; margin:0; }
    .card { background:#18181b; border:1px solid #27272a; border-radius:16px; padding:16px; max-width:420px; margin:auto; }
    canvas { width:100%; height:180px; background:#09090b; border-radius:10px; border:1px solid #27272a; }
  </style>
</head>
<body>
  <div class="card">
    <h3 style="margin:0 0 6px;">กราฟอุณหภูมิสดจากบอร์ด (GPIO 15)</h3>
    <div id="readout" style="color:#34d399; font-weight:700; margin-bottom:10px;">ค่าปัจจุบัน: 29 °C</div>
    <canvas id="chart" width="380" height="180"></canvas>
  </div>
  <script>
    const pts = [27, 28, 28, 29, 30, 29, 29];
    const cvs = document.getElementById('chart');
    const ctx = cvs.getContext('2d');
    function draw() {
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3; ctx.beginPath();
      pts.forEach((v, i) => {
        const x = (i / (pts.length - 1)) * (cvs.width - 24) + 12;
        const y = cvs.height - ((v + 10) / 70) * (cvs.height - 24) - 12;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
    draw();
    window.addEventListener('aether-board-data', (e) => {
      const t = e.detail?.sensors?.[15];
      if (t !== undefined) {
        pts.push(Number(t)); if (pts.length > 20) pts.shift();
        document.getElementById('readout').textContent = 'ค่าปัจจุบัน: ' + t + ' °C';
        draw();
      }
    });
  </script>
</body>
</html>`
  }
];

export const STARTER_KITS = [
  {
    id: 'esp32-led-btn',
    title: 'ESP32-S3 Dev Module (44 ขา) + ปุ่มกดคุมไฟ LED',
    desc: 'บอร์ด ESP32-S3 รุ่นหลักขาครบ กดปุ่มจำลองเพื่อเปิด-ปิดหลอด LED พร้อมเส้นสายไฟ',
    boardId: 'esp32s3-devkitc1',
    wiring: [
      { id: 'w1', type: 'led', pin: 2, label: 'LED Status (GPIO 2)', value: 0 },
      { id: 'w2', type: 'button', pin: 4, label: 'User Button (GPIO 4)', value: 0 }
    ],
    files: [
      {
        name: 'main.cpp',
        langId: 'cpp',
        content: `#include <Arduino.h>

const int LED_PIN = 2;
const int BTN_PIN = 4;

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BTN_PIN, INPUT_PULLUP);
  Serial.println("ESP32-S3 DevKitC-1 (44-Pin) Ready!");
}

void loop() {
  int btnState = digitalRead(BTN_PIN);
  if (btnState == HIGH) {
    digitalWrite(LED_PIN, HIGH);
    Serial.println("Button Pressed -> LED ON");
  } else {
    digitalWrite(LED_PIN, LOW);
    Serial.println("Idle -> LED OFF");
  }
  delay(200);
}`
      }
    ]
  },
  {
    id: 'live-animation-chart-web',
    title: 'เว็บแอนิเมชัน 60FPS + กราฟข้อมูลสด (พร้อมออนไลน์จริง)',
    desc: 'ตัวอย่างแอนิเมชันความละเอียดสูงบน Canvas คู่กับกราฟข้อมูล กด Deploy ขึ้นเว็บจริงได้ทันที',
    boardId: 'esp32s3-devkitc1',
    wiring: [],
    files: [
      {
        name: 'index.html',
        langId: 'html',
        content: `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Aether Live 60FPS Animation & Graph</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div class="container">
    <h2>Live 60FPS Orbit Animation & Telemetry</h2>
    <canvas id="animCanvas" width="360" height="220"></canvas>
    <div class="controls">
      <button id="speedBtn">เพิ่มความเร็ววงโคจร</button>
      <span id="fpsLabel">60 FPS • Retina HD</span>
    </div>
  </div>
  <script src="app.js"></script>
</body>
</html>`
      },
      {
        name: 'style.css',
        langId: 'css',
        content: `body { background:#09090b; color:#f4f4f5; font-family:system-ui,sans-serif; margin:0; padding:16px; display:flex; justify-content:center; }
.container { width:100%; max-width:400px; background:#18181b; border:1px solid #27272a; border-radius:16px; padding:16px; text-align:center; }
canvas { width:100%; height:220px; background:#050507; border-radius:12px; border:1px solid #27272a; display:block; }
.controls { display:flex; justify-content:space-between; align-items:center; margin-top:12px; font-size:12px; color:#34d399; }
button { background:#2563eb; color:white; border:none; padding:8px 12px; border-radius:8px; font-weight:600; cursor:pointer; }`
      },
      {
        name: 'app.js',
        langId: 'javascript',
        content: `const canvas = document.getElementById('animCanvas');
const ctx = canvas.getContext('2d');
let speed = 1;
let angle = 0;

document.getElementById('speedBtn').onclick = () => {
  speed = speed >= 4 ? 1 : speed + 1;
};

function render() {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = 'rgba(5, 5, 7, 0.22)';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;

  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fill();

  for (let i = 0; i < 3; i++) {
    const r = 42 + i * 24;
    const a = angle * (1 + i * 0.35) + i * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = ['#34d399', '#fbbf24', '#a855f7'][i];
    ctx.fill();
  }

  angle += 0.025 * speed;
  requestAnimationFrame(render);
}
render();`
      }
    ]
  }
];

// F1: Full Board Hardware Profiles with Accurate PCB Layout & Multi-Pin Headers
export function getBoardHardwareProfile(boardId = 'esp32s3-devkitc1') {
  const id = String(boardId).toLowerCase();

  // 1. Flagship ESP32-S3 Dev Module (DevKitC-1 N16R8 - 44 Pins / 28 Usable GPIOs)
  if (id.includes('esp32s3') || id.includes('esp32-s3')) {
    const isXiao = id.includes('xiao');
    return {
      family: 'esp32s3',
      pcbTitle: isXiao ? 'XIAO ESP32S3' : 'ESP32-S3 DEV MODULE (44-PIN)',
      chipLabel: 'ESP32-S3-WROOM-1',
      pcbColor: '#18181b',
      dualUsb: !isXiao,
      hasRgbLed: !isXiao,
      flashKB: isXiao ? 8192 : 16384,
      sramKB: isXiao ? 512 : 8192,
      voltage: '3.3V Logic',
      hasWifi: true,
      hasBle: true,
      supportedLanguages: [
        { name: 'C++ (Arduino / ESP-IDF)', level: 'แนะนำอันดับ 1 (เร็วสูงสุด + USB OTG)', recommended: true },
        { name: 'MicroPython (ESP32-S3)', level: 'แนะนำอันดับ 2 (เขียนง่าย จบไว)', recommended: true }
      ],
      bestLang: 'C++ (Arduino) และ MicroPython',
      whyBest: 'รุ่นหลัก ESP32-S3-DevKitC-1 มีขา GPIO ให้ใช้งานจริงถึง 28 ขา พร้อม PSRAM 8MB, Wi-Fi, Bluetooth 5 LE และ USB-OTG ในตัว',
      tradeoff: 'หลีกเลี่ยง GPIO 19/20 หากใช้งาน USB Native และห้ามใช้ขา Flash/PSRAM ภายใน (GPIO 26–32)',
      pins: isXiao
        ? [
            { pin: 1, label: 'D0/GPIO1', role: 'ADC1 / Touch', side: 'left', idx: 0, safe: true },
            { pin: 2, label: 'D1/GPIO2', role: 'ADC1 / LED', side: 'left', idx: 1, safe: true },
            { pin: 3, label: 'D2/GPIO3', role: 'ADC1 / PWM', side: 'left', idx: 2, safe: true },
            { pin: 4, label: 'D3/GPIO4', role: 'ADC1 / Touch', side: 'left', idx: 3, safe: true },
            { pin: 5, label: 'D4/SDA', role: 'I2C SDA (GPIO5)', side: 'left', idx: 4, safe: true },
            { pin: 6, label: 'D5/SCL', role: 'I2C SCL (GPIO6)', side: 'left', idx: 5, safe: true },
            { pin: 43, label: 'D6/TX', role: 'UART TX (GPIO43)', side: 'right', idx: 0, safe: true },
            { pin: 44, label: 'D7/RX', role: 'UART RX (GPIO44)', side: 'right', idx: 1, safe: true },
            { pin: 7, label: 'D8/SCK', role: 'SPI SCK (GPIO7)', side: 'right', idx: 2, safe: true },
            { pin: 8, label: 'D9/MISO', role: 'SPI MISO (GPIO8)', side: 'right', idx: 3, safe: true },
            { pin: 9, label: 'D10/MOSI', role: 'SPI MOSI (GPIO9)', side: 'right', idx: 4, safe: true }
          ]
        : [
            // Left Header (14 Pins)
            { pin: 4, label: 'GPIO 4', role: 'ADC1 / Touch4', side: 'left', idx: 0, safe: true },
            { pin: 5, label: 'GPIO 5', role: 'ADC1 / Touch5', side: 'left', idx: 1, safe: true },
            { pin: 6, label: 'GPIO 6', role: 'ADC1 / Touch6', side: 'left', idx: 2, safe: true },
            { pin: 7, label: 'GPIO 7', role: 'ADC1 / Touch7', side: 'left', idx: 3, safe: true },
            { pin: 15, label: 'GPIO 15', role: 'ADC2 / DHT22', side: 'left', idx: 4, safe: true },
            { pin: 16, label: 'GPIO 16', role: 'ADC2 / PWM', side: 'left', idx: 5, safe: true },
            { pin: 17, label: 'GPIO 17', role: 'UART1 TX', side: 'left', idx: 6, safe: true },
            { pin: 18, label: 'GPIO 18', role: 'Servo PWM', side: 'left', idx: 7, safe: true },
            { pin: 8, label: 'GPIO 8', role: 'I2C SDA', side: 'left', idx: 8, safe: true },
            { pin: 9, label: 'GPIO 9', role: 'I2C SCL', side: 'left', idx: 9, safe: true },
            { pin: 10, label: 'GPIO 10', role: 'SPI CS', side: 'left', idx: 10, safe: true },
            { pin: 11, label: 'GPIO 11', role: 'SPI MOSI', side: 'left', idx: 11, safe: true },
            { pin: 12, label: 'GPIO 12', role: 'SPI SCK', side: 'left', idx: 12, safe: true },
            { pin: 13, label: 'GPIO 13', role: 'SPI MISO', side: 'left', idx: 13, safe: true },
            // Right Header (14 Pins)
            { pin: 1, label: 'GPIO 1', role: 'ADC1_CH0', side: 'right', idx: 0, safe: true },
            { pin: 2, label: 'GPIO 2', role: 'LED / ADC1', side: 'right', idx: 1, safe: true },
            { pin: 42, label: 'GPIO 42', role: 'JTAG MTMS', side: 'right', idx: 2, safe: true },
            { pin: 41, label: 'GPIO 41', role: 'JTAG MTDI', side: 'right', idx: 3, safe: true },
            { pin: 40, label: 'GPIO 40', role: 'JTAG MTDO', side: 'right', idx: 4, safe: true },
            { pin: 39, label: 'GPIO 39', role: 'JTAG MTCK', side: 'right', idx: 5, safe: true },
            { pin: 38, label: 'GPIO 38', role: 'GPIO / PWM', side: 'right', idx: 6, safe: true },
            { pin: 37, label: 'GPIO 37', role: 'GPIO / PWM', side: 'right', idx: 7, safe: true },
            { pin: 36, label: 'GPIO 36', role: 'GPIO / PWM', side: 'right', idx: 8, safe: true },
            { pin: 35, label: 'GPIO 35', role: 'GPIO / PWM', side: 'right', idx: 9, safe: true },
            { pin: 48, label: 'GPIO 48', role: 'Onboard RGB LED', side: 'right', idx: 10, safe: true },
            { pin: 47, label: 'GPIO 47', role: 'GPIO / PWM', side: 'right', idx: 11, safe: true },
            { pin: 21, label: 'GPIO 21', role: 'GPIO Digital', side: 'right', idx: 12, safe: true },
            { pin: 0, label: 'GPIO 0', role: 'BOOT Button', side: 'right', idx: 13, safe: false, warning: 'ปุ่ม BOOT Strapping: ห้ามดึงลง GND ตอนเปิดเครื่อง' }
          ]
    };
  }

  // 2. Arduino Mega 2560 (Expanded Multi-Pin Header)
  if (id.includes('mega')) {
    return {
      family: 'mega',
      pcbTitle: 'ARDUINO MEGA 2560',
      chipLabel: 'ATmega2560',
      pcbColor: '#0f4c81',
      flashKB: 256,
      sramKB: 8,
      voltage: '5V Logic',
      hasWifi: false,
      hasBle: false,
      supportedLanguages: [
        { name: 'C++ (Arduino Framework)', level: 'แนะนำอันดับ 1', recommended: true },
        { name: 'Embedded C (AVR-GCC)', level: 'รองรับเต็มรูปแบบ', recommended: false }
      ],
      bestLang: 'C++ (Arduino)',
      whyBest: 'มีขา Digital ถึง 54 ขา, Analog 16 ช่อง และ Hardware Serial 4 พอร์ต เหมาะกับโปรเจกต์คุมมอเตอร์หรือเซนเซอร์จำนวนมาก',
      tradeoff: 'ไม่มี Wi-Fi ในตัว และทำงานที่ระดับแรงดัน 5V',
      pins: [
        { pin: 2, label: 'D2 (PWM)', role: 'INT4 / PWM', side: 'right', idx: 0, safe: true },
        { pin: 3, label: 'D3 (PWM)', role: 'INT5 / PWM', side: 'right', idx: 1, safe: true },
        { pin: 4, label: 'D4 (PWM)', role: 'Digital / PWM', side: 'right', idx: 2, safe: true },
        { pin: 5, label: 'D5 (PWM)', role: 'Digital / PWM', side: 'right', idx: 3, safe: true },
        { pin: 9, label: 'D9 (PWM)', role: 'Servo / PWM', side: 'right', idx: 4, safe: true },
        { pin: 13, label: 'D13 (LED)', role: 'Onboard LED', side: 'right', idx: 5, safe: true },
        { pin: 18, label: 'D18 (TX1)', role: 'Serial1 TX', side: 'right', idx: 6, safe: true },
        { pin: 19, label: 'D19 (RX1)', role: 'Serial1 RX', side: 'right', idx: 7, safe: true },
        { pin: 20, label: 'D20 (SDA)', role: 'I2C SDA', side: 'right', idx: 8, safe: true },
        { pin: 21, label: 'D21 (SCL)', role: 'I2C SCL', side: 'right', idx: 9, safe: true },
        { pin: 54, label: 'A0', role: 'Analog In 0', side: 'left', idx: 0, safe: true },
        { pin: 55, label: 'A1', role: 'Analog In 1', side: 'left', idx: 1, safe: true },
        { pin: 56, label: 'A2', role: 'Analog In 2', side: 'left', idx: 2, safe: true },
        { pin: 57, label: 'A3', role: 'Analog In 3', side: 'left', idx: 3, safe: true },
        { pin: 58, label: 'A4', role: 'Analog In 4', side: 'left', idx: 4, safe: true },
        { pin: 59, label: 'A5', role: 'Analog In 5', side: 'left', idx: 5, safe: true },
        { pin: 50, label: 'D50 (MISO)', role: 'SPI MISO', side: 'left', idx: 6, safe: true },
        { pin: 51, label: 'D51 (MOSI)', role: 'SPI MOSI', side: 'left', idx: 7, safe: true },
        { pin: 52, label: 'D52 (SCK)', role: 'SPI SCK', side: 'left', idx: 8, safe: true },
        { pin: 53, label: 'D53 (SS)', role: 'SPI CS', side: 'left', idx: 9, safe: true }
      ]
    };
  }

  // 3. Arduino Uno R3 / R4 WiFi / Nano
  if (id.includes('uno') || id.includes('nano')) {
    const isR4 = id.includes('r4');
    const isNano = id.includes('nano');
    return {
      family: isNano ? 'nano' : 'uno',
      pcbTitle: isR4 ? 'ARDUINO UNO R4 WIFI' : isNano ? 'ARDUINO NANO' : 'ARDUINO UNO R3',
      chipLabel: isR4 ? 'RA4M1 + ESP32-S3' : 'ATmega328P',
      pcbColor: isNano ? '#1e3a8a' : '#0f4c81',
      flashKB: isR4 ? 256 : 32,
      sramKB: isR4 ? 32 : 2,
      voltage: '5V Logic',
      hasWifi: isR4,
      hasBle: isR4,
      supportedLanguages: [
        { name: 'C++ (Arduino Framework)', level: 'แนะนำอันดับ 1', recommended: true },
        { name: 'Embedded C', level: 'รองรับเต็มรูปแบบ', recommended: false }
      ],
      bestLang: 'C++ (Arduino)',
      whyBest: isR4
        ? 'Uno R4 WiFi อัปเกรดชิป 32-bit พร้อม Wi-Fi/BLE และ LED Matrix บนบอร์ด'
        : 'คอมไพล์ขนาดเล็กและเสถียรสูง ใช้ไลบรารีมาตรฐาน Arduino ได้ทันที',
      tradeoff: isR4 ? 'แรงดัน GPIO 5V (ระวังเมื่อต่อกับเซนเซอร์ 3.3V)' : 'RAM 2 KB และไม่มี Wi-Fi ในตัว',
      pins: [
        { pin: 2, label: 'D2', role: 'GPIO / INT0', side: 'right', idx: 0, safe: true },
        { pin: 3, label: 'D3~', role: 'GPIO / PWM', side: 'right', idx: 1, safe: true },
        { pin: 4, label: 'D4', role: 'GPIO Digital', side: 'right', idx: 2, safe: true },
        { pin: 5, label: 'D5~', role: 'GPIO / PWM', side: 'right', idx: 3, safe: true },
        { pin: 6, label: 'D6~', role: 'GPIO / PWM', side: 'right', idx: 4, safe: true },
        { pin: 9, label: 'D9~', role: 'Servo / PWM', side: 'right', idx: 5, safe: true },
        { pin: 10, label: 'D10~', role: 'SPI CS / PWM', side: 'right', idx: 6, safe: true },
        { pin: 13, label: 'D13', role: 'Onboard LED', side: 'right', idx: 7, safe: true },
        { pin: 14, label: 'A0', role: 'Analog In', side: 'left', idx: 0, safe: true },
        { pin: 15, label: 'A1', role: 'Analog In', side: 'left', idx: 1, safe: true },
        { pin: 16, label: 'A2', role: 'Analog In', side: 'left', idx: 2, safe: true },
        { pin: 17, label: 'A3', role: 'Analog In', side: 'left', idx: 3, safe: true },
        { pin: 18, label: 'A4 (SDA)', role: 'I2C SDA', side: 'left', idx: 4, safe: true },
        { pin: 19, label: 'A5 (SCL)', role: 'I2C SCL', side: 'left', idx: 5, safe: true }
      ]
    };
  }

  // 4. Raspberry Pi Pico W / Pico 2 (RP2040 / RP2350)
  if (id.includes('rp2040') || id.includes('rp2350') || id.includes('pico')) {
    const isPico2 = id.includes('pico-2') || id.includes('2350');
    return {
      family: 'pico',
      pcbTitle: isPico2 ? 'RASPBERRY PI PICO 2' : 'RASPBERRY PI PICO W',
      chipLabel: isPico2 ? 'RP2350 Dual' : 'RP2040 Dual',
      pcbColor: '#065f46',
      flashKB: isPico2 ? 4096 : 2048,
      sramKB: isPico2 ? 520 : 264,
      voltage: '3.3V Logic',
      hasWifi: !isPico2,
      hasBle: !isPico2,
      supportedLanguages: [
        { name: 'MicroPython / CircuitPython', level: 'แนะนำสำหรับเริ่มต้นไว', recommended: true },
        { name: 'C++ (Pico SDK / Arduino)', level: 'แนะนำสำหรับความเร็วสูง', recommended: true }
      ],
      bestLang: 'MicroPython หรือ C++',
      whyBest: 'Dual-Core ARM พร้อม Programmable I/O (PIO) รัน MicroPython และ C++ ได้ลื่นไหล',
      tradeoff: 'แรงดันขา GPIO รับได้สูงสุด 3.3V เท่านั้น',
      pins: [
        { pin: 2, label: 'GP2', role: 'GPIO / PWM', side: 'left', idx: 0, safe: true },
        { pin: 3, label: 'GP3', role: 'GPIO / PWM', side: 'left', idx: 1, safe: true },
        { pin: 4, label: 'GP4', role: 'I2C0 SDA', side: 'left', idx: 2, safe: true },
        { pin: 5, label: 'GP5', role: 'I2C0 SCL', side: 'left', idx: 3, safe: true },
        { pin: 14, label: 'GP14', role: 'GPIO / PWM', side: 'left', idx: 4, safe: true },
        { pin: 15, label: 'GP15', role: 'GPIO / DHT22', side: 'left', idx: 5, safe: true },
        { pin: 16, label: 'GP16', role: 'SPI0 RX', side: 'right', idx: 0, safe: true },
        { pin: 18, label: 'GP18', role: 'Servo PWM', side: 'right', idx: 1, safe: true },
        { pin: 25, label: 'GP25', role: 'Onboard LED', side: 'right', idx: 2, safe: true },
        { pin: 26, label: 'GP26', role: 'ADC0 Analog', side: 'right', idx: 3, safe: true },
        { pin: 27, label: 'GP27', role: 'ADC1 Analog', side: 'right', idx: 4, safe: true },
        { pin: 28, label: 'GP28', role: 'ADC2 Analog', side: 'right', idx: 5, safe: true }
      ]
    };
  }

  // 5. Teensy 4.1 & STM32 BlackPill / BluePill
  if (id.includes('teensy') || id.includes('stm32')) {
    const isTeensy = id.includes('teensy');
    return {
      family: isTeensy ? 'teensy' : 'stm32',
      pcbTitle: isTeensy ? 'TEENSY 4.1 (600MHz)' : id.includes('black') ? 'STM32F411 BLACKPILL' : 'STM32F103 BLUEPILL',
      chipLabel: isTeensy ? 'i.MX RT1062' : id.includes('black') ? 'STM32F411CE' : 'STM32F103C8',
      pcbColor: isTeensy ? '#14532d' : id.includes('black') ? '#18181b' : '#1d4ed8',
      flashKB: isTeensy ? 8192 : id.includes('black') ? 512 : 64,
      sramKB: isTeensy ? 1024 : id.includes('black') ? 128 : 20,
      voltage: '3.3V Logic',
      hasWifi: false,
      hasBle: false,
      supportedLanguages: [
        { name: 'C++ (Arduino / PlatformIO)', level: 'แนะนำอันดับ 1', recommended: true },
        { name: 'Embedded C (STM32 HAL)', level: 'ระดับอุตสาหกรรม', recommended: false }
      ],
      bestLang: 'C++ (Arduino / PlatformIO)',
      whyBest: isTeensy
        ? 'ความเร็วสูงถึง 600MHz พร้อม DSP ประมวลผลเสียงและหุ่นยนต์ระดับเรียลไทม์'
        : 'ชิป ARM Cortex-M ประสิทธิภาพสูง ราคาประหยัด เหมาะกับงานควบคุมอุตสาหกรรม',
      tradeoff: 'ไม่มี Wi-Fi/Bluetooth ในตัว ต้องต่อโมดูลเสริม',
      pins: [
        { pin: 0, label: 'P0 / RX1', role: 'UART RX', side: 'left', idx: 0, safe: true },
        { pin: 1, label: 'P1 / TX1', role: 'UART TX', side: 'left', idx: 1, safe: true },
        { pin: 2, label: 'P2 / PWM', role: 'GPIO / PWM', side: 'left', idx: 2, safe: true },
        { pin: 3, label: 'P3 / PWM', role: 'GPIO / PWM', side: 'left', idx: 3, safe: true },
        { pin: 4, label: 'P4 / PWM', role: 'GPIO / PWM', side: 'left', idx: 4, safe: true },
        { pin: 5, label: 'P5 / PWM', role: 'GPIO / PWM', side: 'left', idx: 5, safe: true },
        { pin: 13, label: 'P13 / LED', role: 'Onboard LED', side: 'right', idx: 0, safe: true },
        { pin: 14, label: 'A0 / P14', role: 'ADC Input', side: 'right', idx: 1, safe: true },
        { pin: 15, label: 'A1 / P15', role: 'ADC Input', side: 'right', idx: 2, safe: true },
        { pin: 18, label: 'A4 / SDA', role: 'I2C SDA', side: 'right', idx: 3, safe: true },
        { pin: 19, label: 'A5 / SCL', role: 'I2C SCL', side: 'right', idx: 4, safe: true },
        { pin: 20, label: 'A6 / PWM', role: 'Servo PWM', side: 'right', idx: 5, safe: true }
      ]
    };
  }

  // 6. Standard ESP32 DevKit V1 / C3 / C6 / S2 / CAM / ESP8266
  const isC3 = id.includes('c3');
  const isC6 = id.includes('c6');
  const is8266 = id.includes('8266');
  return {
    family: 'esp32',
    pcbTitle: isC3 ? 'ESP32-C3 SUPERMINI' : isC6 ? 'ESP32-C6 WIFI 6' : is8266 ? 'ESP8266 NODEMCU' : 'ESP32 DEVKIT V1 (38-PIN)',
    chipLabel: isC3 ? 'ESP32-C3 RISC-V' : isC6 ? 'ESP32-C6 WiFi6' : is8266 ? 'ESP8266EX' : 'ESP32-WROOM-32',
    pcbColor: '#18181b',
    flashKB: 4096,
    sramKB: 520,
    voltage: '3.3V Logic',
    hasWifi: true,
    hasBle: !is8266,
    supportedLanguages: [
      { name: 'C++ (Arduino / ESP-IDF)', level: 'แนะนำอันดับ 1 (เร็วสูงสุด)', recommended: true },
      { name: 'MicroPython', level: 'แนะนำอันดับ 2 (เขียนง่าย จบไว)', recommended: true }
    ],
    bestLang: 'C++ (Arduino) และ MicroPython',
    whyBest: 'มี Wi-Fi + Bluetooth ในตัว เชื่อมต่อคลาวด์และเว็บได้ทันที',
    tradeoff: 'ห้ามใช้ขา Flash SPI (GPIO 6) และระวัง Strapping Pin (GPIO 12)',
    pins: [
      { pin: 2, label: 'GPIO 2', role: 'LED / PWM', side: 'right', idx: 0, safe: true },
      { pin: 4, label: 'GPIO 4', role: 'Button / Touch', side: 'right', idx: 1, safe: true },
      { pin: 5, label: 'GPIO 5', role: 'Relay / CS', side: 'right', idx: 2, safe: true },
      { pin: 15, label: 'GPIO 15', role: 'DHT22 / PWM', side: 'right', idx: 3, safe: true },
      { pin: 18, label: 'GPIO 18', role: 'Servo PWM', side: 'right', idx: 4, safe: true },
      { pin: 19, label: 'GPIO 19', role: 'SPI MISO', side: 'right', idx: 5, safe: true },
      { pin: 21, label: 'GPIO 21', role: 'I2C SDA', side: 'right', idx: 6, safe: true },
      { pin: 22, label: 'GPIO 22', role: 'I2C SCL', side: 'right', idx: 7, safe: true },
      { pin: 23, label: 'GPIO 23', role: 'SPI MOSI', side: 'right', idx: 8, safe: true },
      { pin: 36, label: 'GPIO 36 (VP)', role: 'ADC1 Input', side: 'left', idx: 0, safe: true, inputOnly: true },
      { pin: 39, label: 'GPIO 39 (VN)', role: 'ADC1 Input', side: 'left', idx: 1, safe: true, inputOnly: true },
      { pin: 34, label: 'GPIO 34', role: 'ADC1 Input', side: 'left', idx: 2, safe: true, inputOnly: true },
      { pin: 35, label: 'GPIO 35', role: 'ADC1 Input', side: 'left', idx: 3, safe: true, inputOnly: true },
      { pin: 32, label: 'GPIO 32', role: 'ADC1 / Touch', side: 'left', idx: 4, safe: true },
      { pin: 33, label: 'GPIO 33', role: 'ADC1 / Touch', side: 'left', idx: 5, safe: true },
      { pin: 25, label: 'GPIO 25', role: 'DAC1 / PWM', side: 'left', idx: 6, safe: true },
      { pin: 26, label: 'GPIO 26', role: 'DAC2 / PWM', side: 'left', idx: 7, safe: true },
      { pin: 27, label: 'GPIO 27', role: 'GPIO / PWM', side: 'left', idx: 8, safe: true }
    ]
  };
}

// G1 + H1: Generate Wi-Fi & Bluetooth Code + Isolated Secret File
export function generateWifiBleCodeBundle({
  mode = 'wifi',
  langId = 'cpp',
  ssid = 'MyHomeWiFi',
  password = '',
  bleName = 'AetherESP32'
}) {
  const isPython = langId === 'python' || langId === 'micropython';

  if (mode === 'ble') {
    if (isPython) {
      return {
        secretFile: null,
        snippet: `\n# [Bluetooth BLE Beacon - MicroPython]\nimport bluetooth\nble = bluetooth.BLE()\nble.active(True)\nble.config(gap_name="${bleName}")\nprint("BLE Active:", "${bleName}")\n`
      };
    }
    return {
      secretFile: null,
      snippet: `\n// [Bluetooth Serial / BLE - ESP32]\n#include <BluetoothSerial.h>\nBluetoothSerial SerialBT;\n\nvoid setupBluetooth() {\n  SerialBT.begin("${bleName}");\n  Serial.println("Bluetooth Ready: ${bleName}");\n}\n`
    };
  }

  if (isPython) {
    return {
      secretFile: {
        name: 'secrets.py',
        langId: 'micropython',
        content: `# ไฟล์เก็บความลับ Wi-Fi (ถูกบล็อกไม่ให้ Push ขึ้น GitHub อัตโนมัติ)\nWIFI_SSID = "${ssid}"\nWIFI_PASS = "${password || 'CHANGE_ME_WIFI_PASS'}"\n`
      },
      snippet: `\n# [Wi-Fi Auto-Connect - MicroPython]\nimport network, time\nfrom secrets import WIFI_SSID, WIFI_PASS\n\ndef connect_wifi():\n    wlan = network.WLAN(network.STA_IF)\n    wlan.active(True)\n    wlan.connect(WIFI_SSID, WIFI_PASS)\n    while not wlan.isconnected():\n        time.sleep_ms(200)\n    print("Wi-Fi IP:", wlan.ifconfig()[0])\n`
    };
  }

  return {
    secretFile: {
      name: 'secrets.h',
      langId: 'cpp',
      content: `#pragma once\n// ไฟล์เก็บความลับ Wi-Fi (ถูกบล็อกไม่ให้ Push ขึ้น GitHub อัตโนมัติ)\n#define WIFI_SSID "${ssid}"\n#define WIFI_PASS "${password || 'CHANGE_ME_WIFI_PASS'}"\n`
    },
    snippet: `\n// [Wi-Fi Auto-Connect - ESP32]\n#include <WiFi.h>\n#include "secrets.h"\n\nvoid setupWiFi() {\n  WiFi.begin(WIFI_SSID, WIFI_PASS);\n  while (WiFi.status() != WL_CONNECTED) {\n    delay(250);\n  }\n  Serial.print("Wi-Fi Connected IP: ");\n  Serial.println(WiFi.localIP());\n}\n`
  };
}

// E1 + H3: Hardware Pin Conflict & Pre-Flash Safety Gate
export function checkHardwarePinConflicts(boardId, wiring = [], files = []) {
  const profile = getBoardHardwareProfile(boardId);
  const warnings = [];
  const usedPins = new Map();

  for (const item of wiring) {
    const pinNum = Number(item.pin);
    if (usedPins.has(pinNum)) {
      warnings.push({
        severity: 'error',
        pin: pinNum,
        message: `ขา GPIO ${pinNum} ถูกต่อซ้ำซ้อนระหว่าง "${usedPins.get(pinNum)}" กับ "${item.label}"`
      });
    } else {
      usedPins.set(pinNum, item.label);
    }

    const pinSpec = profile.pins.find((p) => p.pin === pinNum);
    if (pinSpec?.forbidden) {
      warnings.push({
        severity: 'error',
        pin: pinNum,
        message: `อันตราย: ขา GPIO ${pinNum} (${pinSpec.role}) ${pinSpec.warning}`
      });
    } else if (pinSpec && !pinSpec.safe && pinSpec.warning) {
      warnings.push({
        severity: 'warn',
        pin: pinNum,
        message: `ข้อควรระวังขา GPIO ${pinNum}: ${pinSpec.warning}`
      });
    }

    if (pinSpec?.inputOnly && (item.type === 'led' || item.type === 'relay' || item.type === 'servo')) {
      warnings.push({
        severity: 'error',
        pin: pinNum,
        message: `ขา GPIO ${pinNum} เป็น Input-Only ไม่สามารถจ่ายไฟขับ "${item.label}" ได้`
      });
    }
  }

  const allCode = files.map((f) => f.content).join('\n');
  const outputMatches = allCode.matchAll(/pinMode\s*\(\s*(\d+)\s*,\s*OUTPUT\s*\)/g);
  for (const m of outputMatches) {
    const pinNum = Number(m[1]);
    const pinSpec = profile.pins.find((p) => p.pin === pinNum);
    if (pinSpec?.inputOnly) {
      warnings.push({
        severity: 'error',
        pin: pinNum,
        message: `โค้ดสั่ง pinMode(${pinNum}, OUTPUT) แต่ GPIO ${pinNum} บนบอร์ดนี้เป็นขา Input-Only`
      });
    }
    if (pinSpec?.forbidden) {
      warnings.push({
        severity: 'error',
        pin: pinNum,
        message: `โค้ดสั่งใช้งาน GPIO ${pinNum} ซึ่งเป็นขา SPI Flash ภายใน (บอร์ดจะค้างทันที)`
      });
    }
  }

  return warnings;
}

export function estimateBoardMemory(boardId, files = []) {
  const profile = getBoardHardwareProfile(boardId);
  const totalChars = files.reduce((acc, f) => acc + (f.content?.length || 0), 0);
  const baseOverheadKB = profile.flashKB <= 64 ? 4.2 : 240;
  const estFlashKB = Math.min(profile.flashKB, +(baseOverheadKB + totalChars * 0.018).toFixed(1));

  let extraSramBytes = 256;
  for (const f of files) {
    const arrMatches = f.content.matchAll(/(?:int|float|double|char|uint8_t)\s+\w+\s*\[\s*(\d+)\s*\]/g);
    for (const m of arrMatches) {
      extraSramBytes += Number(m[1]) * 4;
    }
  }
  const estSramKB = Math.min(profile.sramKB, +(extraSramBytes / 1024).toFixed(2));
  const flashPct = Math.min(100, Math.round((estFlashKB / profile.flashKB) * 100));
  const sramPct = Math.min(100, Math.round((estSramKB / profile.sramKB) * 100));

  return {
    flashKB: profile.flashKB,
    sramKB: profile.sramKB,
    estFlashKB,
    estSramKB,
    flashPct,
    sramPct,
    sramDanger: sramPct >= 80
  };
}

const SECRET_PATTERNS = [
  { name: 'GitHub Personal Access Token', regex: /\b(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g },
  { name: 'OpenAI / AI Provider API Key', regex: /\b(sk-[A-Za-z0-9_-]{20,})\b/g },
  { name: 'Google / Firebase API Key', regex: /\b(AIza[0-9A-Za-z_-]{25,})\b/g },
  { name: 'Wi-Fi Password / Secret File', regex: /(?:#define\s+WIFI_PASS|WIFI_PASS\s*=|password|passwd|api_key|secret_key|auth_token)\s*[:=]?\s*["']([^"'\s]{4,})["']/gi }
];

export function analyzeDiagnosticsAndSecrets(files = []) {
  const diagnostics = [];
  const secrets = [];

  for (const file of files) {
    const lines = (file.content || '').split('\n');
    let braceBalance = 0;
    let parenBalance = 0;

    if (file.name === 'secrets.h' || file.name === 'secrets.py') {
      secrets.push({
        fileId: file.id,
        fileName: file.name,
        line: 1,
        type: 'Isolated Wi-Fi Secret Vault File',
        raw: file.name,
        masked: `${file.name} (Isolated)`
      });
    }

    lines.forEach((lineText, idx) => {
      const lineNum = idx + 1;
      const trimmed = lineText.trim();

      for (const pat of SECRET_PATTERNS) {
        pat.regex.lastIndex = 0;
        let match;
        while ((match = pat.regex.exec(lineText)) !== null) {
          const rawVal = match[1] || match[0];
          if (rawVal === 'VAULT_SECRET_REDACTED' || rawVal === 'CHANGE_ME_WIFI_PASS') continue;
          const masked = rawVal.length > 6 ? `${rawVal.slice(0, 3)}••••${rawVal.slice(-3)}` : '••••••';
          secrets.push({
            fileId: file.id,
            fileName: file.name,
            line: lineNum,
            type: pat.name,
            raw: rawVal,
            masked
          });
          diagnostics.push({
            fileId: file.id,
            fileName: file.name,
            line: lineNum,
            severity: 'error',
            title: `ตรวจพบความลับหลุดในโค้ด (${pat.name})`,
            reason: `พบค่า "${masked}" ฝังอยู่ในไฟล์ ซึ่งจะถูกบล็อกไม่ให้ Push ขึ้น GitHub`,
            fixGuide: 'เก็บค่านี้ไว้ในตู้เซฟ API หรือไฟล์ secrets.h ที่ถูกกันออกจาก GitHub'
          });
        }
      }

      if (/^(?:while\s*\(\s*(?:true|1)\s*\)|for\s*\(\s*;\s*;\s*\))/.test(trimmed)) {
        const blockLookahead = lines.slice(idx, idx + 12).join('\n');
        const hasYield = /\b(?:delay|vTaskDelay|yield|sleep|sleep_ms|break|return)\b/.test(blockLookahead);
        if (!hasYield) {
          diagnostics.push({
            fileId: file.id,
            fileName: file.name,
            line: lineNum,
            severity: 'error',
            title: 'เสี่ยงบอร์ดค้าง & รีบูตเอง (Watchdog Timer Reset)',
            reason: 'เขียนลูปไม่รู้จบ while(true) / for(;;) โดยไม่มีคำสั่งหน่วงเวลาหรือคืน CPU ทำให้ระบบ Watchdog ของ ESP32 สั่งรีบูตบอร์ดซ้ำๆ',
            fixGuide: 'เติม delay(10); หรือ vTaskDelay(10); ไว้ภายในลูปเพื่อคืนรอบประมวลผลให้ระบบ'
          });
        }
      }

      for (const ch of lineText) {
        if (ch === '{') braceBalance++;
        if (ch === '}') braceBalance--;
        if (ch === '(') parenBalance++;
        if (ch === ')') parenBalance--;
      }
      if (braceBalance < 0) {
        diagnostics.push({
          fileId: file.id,
          fileName: file.name,
          line: lineNum,
          severity: 'error',
          title: 'ปีกกาปิด } เกินจำนวนเปิด',
          reason: 'มีเครื่องหมายปีกกาปิด } ที่ไม่มีคู่เปิด { รองรับ',
          fixGuide: 'ลบปีกกาปิด } ส่วนเกินออก หรือเติม { ตรงจุดเริ่มบล็อก'
        });
        braceBalance = 0;
      }

      if (['cpp', 'c', 'javascript'].includes(file.langId)) {
        const isCodeStatement =
          trimmed.length > 0 &&
          !trimmed.startsWith('//') &&
          !trimmed.startsWith('/*') &&
          !trimmed.startsWith('*') &&
          !trimmed.startsWith('#') &&
          !trimmed.endsWith('{') &&
          !trimmed.endsWith('}') &&
          !trimmed.endsWith(';') &&
          !trimmed.endsWith(',') &&
          !trimmed.endsWith(':');

        if (isCodeStatement && /^(std::cout|std::cin|printf|scanf|Serial\.|digitalWrite|pinMode|delay|return|int\s+|float\s+|bool\s+|const\s+|let\s+)/.test(trimmed)) {
          diagnostics.push({
            fileId: file.id,
            fileName: file.name,
            line: lineNum,
            severity: 'error',
            title: 'ลืมเครื่องหมายเซมิโคลอน ( ; ) ท้ายคำสั่ง',
            reason: `คำสั่ง "${trimmed.slice(0, 32)}" ต้องปิดท้ายประโยคด้วย ;`,
            fixGuide: 'เติมเครื่องหมาย ; ต่อท้ายสุดของบรรทัดนี้'
          });
        }
      }

      if (file.langId === 'python' || file.langId === 'micropython') {
        if (/^(if|elif|else|for|while|def|class|try|except)\b/.test(trimmed) && !trimmed.startsWith('#') && !trimmed.endsWith(':')) {
          diagnostics.push({
            fileId: file.id,
            fileName: file.name,
            line: lineNum,
            severity: 'error',
            title: 'ลืมเครื่องหมายโคลอน ( : ) ท้ายบล็อก Python',
            reason: `คำสั่ง "${trimmed}" ต้องลงท้ายด้วย : ก่อนขึ้นบรรทัดใหม่`,
            fixGuide: 'เติมเครื่องหมาย : ต่อท้ายบรรทัดนี้'
          });
        }
      }
    });

    if (braceBalance > 0) {
      diagnostics.push({
        fileId: file.id,
        fileName: file.name,
        line: lines.length,
        severity: 'error',
        title: `ปีกกาเปิด { ยังไม่ถูกปิดครบ (ขาด } อีก ${braceBalance} ตัว)`,
        reason: 'เปิดบล็อกฟังก์ชันหรือลูปไว้แต่ยังไม่มีปีกกาปิดครบคู่',
        fixGuide: `เติมเครื่องหมาย } ให้ครบอีก ${braceBalance} ตัวตรงท้ายบล็อก`
      });
    }
    if (parenBalance !== 0) {
      diagnostics.push({
        fileId: file.id,
        fileName: file.name,
        line: lines.length,
        severity: 'error',
        title: 'วงเล็บเปิด-ปิด ( ) ไม่สมดุลกัน',
        reason: 'จำนวนวงเล็บเปิดและวงเล็บปิดในไฟล์นี้ไม่เท่ากัน',
        fixGuide: 'ตรวจสอบวงเล็บในฟังก์ชันหรือเงื่อนไข if/for ให้ครบคู่'
      });
    }
  }

  return { diagnostics, secrets };
}

export function redactSecretsInFiles(files = []) {
  return files.map((file) => {
    let updated = file.content || '';
    for (const pat of SECRET_PATTERNS) {
      updated = updated.replace(pat.regex, (full, captured) => {
        if (captured && full !== captured) {
          return full.replace(captured, 'VAULT_SECRET_REDACTED');
        }
        return '"VAULT_SECRET_REDACTED"';
      });
    }
    return { ...file, content: updated };
  });
}

export function extractCodeOutline(content = '', langId = 'cpp') {
  const lines = content.split('\n');
  const items = [];

  lines.forEach((raw, idx) => {
    const lineNum = idx + 1;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#')) return;

    if (langId === 'cpp' || langId === 'c') {
      const fnMatch = trimmed.match(/^(?:void|int|float|double|bool|String|std::string|char|auto|template\s*<[^>]+>)\s+([a-zA-Z_]\w*)\s*\([^;]*\)\s*\{?/);
      if (fnMatch && !['if', 'for', 'while', 'switch'].includes(fnMatch[1])) {
        items.push({ line: lineNum, name: `${fnMatch[1]}()`, kind: 'fn' });
      }
      const clsMatch = trimmed.match(/^(?:class|struct)\s+([a-zA-Z_]\w*)/);
      if (clsMatch) {
        items.push({ line: lineNum, name: clsMatch[1], kind: 'class' });
      }
    } else if (langId === 'python' || langId === 'micropython') {
      const pyMatch = trimmed.match(/^(def|class|async\s+def)\s+([a-zA-Z_]\w*)/);
      if (pyMatch) {
        items.push({
          line: lineNum,
          name: pyMatch[1].includes('def') ? `${pyMatch[2]}()` : pyMatch[2],
          kind: pyMatch[1] === 'class' ? 'class' : 'fn'
        });
      }
    } else if (langId === 'javascript' || langId === 'typescript') {
      const jsFn = trimmed.match(/^(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z_$]\w*)/);
      const jsArrow = trimmed.match(/^(?:const|let)\s+([a-zA-Z_$]\w*)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/);
      if (jsFn) items.push({ line: lineNum, name: `${jsFn[1]}()`, kind: 'fn' });
      else if (jsArrow) items.push({ line: lineNum, name: `${jsArrow[1]}()`, kind: 'fn' });
    } else if (langId === 'html') {
      const idMatch = trimmed.match(/<(section|div|canvas|header|main|form)[^>]*id=["']([^"']+)["']/i);
      if (idMatch) {
        items.push({ line: lineNum, name: `#${idMatch[2]} <${idMatch[1]}>`, kind: 'dom' });
      }
    }
  });

  return items;
}

export function scanPastedCode(pastedText = '') {
  const alerts = [];
  if (/\beval\s*\(\s*atob\s*\(/i.test(pastedText)) {
    alerts.push('ตรวจพบโค้ดอำพรางตัว eval(atob(...)) ซึ่งมักใช้ซ่อนมัลแวร์');
  }
  if (/String\.fromCharCode\s*\((?:\s*\d+\s*,){6,}/i.test(pastedText)) {
    alerts.push('ตรวจพบการต่อรหัสตัวอักษรอำพรางคำสั่ง (fromCharCode)');
  }
  if (/document\.cookie|localStorage\.getItem\s*\(\s*['"](?:token|gh|key)/i.test(pastedText)) {
    alerts.push('ตรวจพบความพยายามอ่าน Cookie หรือ Token จากเบราว์เซอร์');
  }
  return alerts;
}

export function computeSimpleLineDiff(oldText = '', newText = '') {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');
  const maxLen = Math.max(oldLines.length, newLines.length);
  const diff = [];

  for (let i = 0; i < maxLen; i++) {
    const a = oldLines[i];
    const b = newLines[i];
    if (a === b) {
      if (a !== undefined) diff.push({ type: 'same', line: i + 1, text: a });
    } else {
      if (a !== undefined) diff.push({ type: 'del', line: i + 1, text: a });
      if (b !== undefined) diff.push({ type: 'add', line: i + 1, text: b });
    }
  }
  return diff;
}

export function buildLinkedWebSrcDoc(files = [], activeHtmlName = 'index.html', sensorsMap = {}, standaloneMode = false) {
  const htmlFiles = files.filter((f) => f.langId === 'html' || f.name.endsWith('.html'));
  const targetHtml =
    htmlFiles.find((f) => f.name === activeHtmlName) ||
    htmlFiles.find((f) => f.name === 'index.html') ||
    htmlFiles[0];

  if (!targetHtml) {
    return `<!DOCTYPE html><html><body style="background:#09090b;color:#a1a1aa;font-family:system-ui,sans-serif;padding:24px;">สร้างไฟล์ .html หรือเลือก Starter Kit เพื่อแสดงหน้าเว็บและแอนิเมชัน 60FPS</body></html>`;
  }

  const cssBundle = files
    .filter((f) => f.langId === 'css' || f.name.endsWith('.css'))
    .map((f) => `/* ${f.name} */\n${f.content}`)
    .join('\n\n');

  const jsBundle = files
    .filter((f) => f.langId === 'javascript' || f.name.endsWith('.js'))
    .map((f) => `// ${f.name}\n${f.content}`)
    .join('\n\n');

  const pagesDict = {};
  htmlFiles.forEach((hf) => {
    pagesDict[hf.name] = hf.content;
  });

  const bridgeScript = `
<script>
  window.__AETHER_PAGES__ = ${JSON.stringify(pagesDict)};
  window.AetherBoard = {
    sensors: ${JSON.stringify(sensorsMap)},
    setPin: function(pin, val) {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ source: 'aether-web-bridge', type: 'SET_PIN', pin: Number(pin), value: Number(val) }, '*');
      }
    }
  };
  window.addEventListener('message', function(ev) {
    if (ev.data && ev.data.source === 'aether-board-sim') {
      window.AetherBoard.sensors = ev.data.sensors || {};
      window.dispatchEvent(new CustomEvent('aether-board-data', { detail: ev.data }));
    }
  });
  ${standaloneMode ? '' : `
  document.addEventListener('click', function(e) {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (href && window.__AETHER_PAGES__[href]) {
      e.preventDefault();
      window.parent.postMessage({ source: 'aether-web-bridge', type: 'NAVIGATE_PAGE', page: href }, '*');
    }
  });`}
</script>`;

  let doc = targetHtml.content;
  if (cssBundle) {
    doc = doc.includes('</head>')
      ? doc.replace('</head>', `<style>${cssBundle}</style>\n</head>`)
      : `<style>${cssBundle}</style>\n` + doc;
  }
  const combinedScripts = `${bridgeScript}\n<script>\ntry {\n${jsBundle}\n} catch (e) { console.error(e); }\n</script>`;
  doc = doc.includes('</body>')
    ? doc.replace('</body>', `${combinedScripts}\n</body>`)
    : doc + `\n${combinedScripts}`;

  return doc;
}

export async function publishToRealGitHubPages(token, repoFullName, branch = 'main', standaloneHtml = '') {
  if (!token || !repoFullName) {
    throw new Error('กรุณาเชื่อมต่อ GitHub และเลือก Repository ก่อนเผยแพร่ขึ้นเว็บจริง');
  }
  const [owner, repo] = repoFullName.split('/');
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json'
  };

  let existingSha;
  const getRes = await fetch(`https://api.github.com/repos/${repoFullName}/contents/index.html?ref=${branch}`, { headers });
  if (getRes.ok) {
    const existingData = await getRes.json();
    existingSha = existingData.sha;
  }

  const bytes = new TextEncoder().encode(standaloneHtml);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const contentBase64 = btoa(bin);

  const putRes = await fetch(`https://api.github.com/repos/${repoFullName}/contents/index.html`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: 'deploy(aether-ide): publish live website online',
      content: contentBase64,
      branch,
      ...(existingSha ? { sha: existingSha } : {})
    })
  });

  if (!putRes.ok) {
    const errObj = await putRes.json().catch(() => ({}));
    throw new Error(errObj.message || 'ไม่สามารถอัปโหลด index.html ขึ้น GitHub ได้');
  }

  await fetch(`https://api.github.com/repos/${repoFullName}/pages`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      source: { branch, path: '/' }
    })
  }).catch(() => {});

  return {
    liveUrl: `https://${owner}.github.io/${repo}/`,
    repoUrl: `https://github.com/${repoFullName}`
  };
}

export function executeWokwiSimulationStep(files = [], wiring = [], tick = 0) {
  const firmwareFiles = files.filter((f) => ['cpp', 'c', 'micropython', 'python'].includes(f.langId));
  const code = firmwareFiles.map((f) => f.content).join('\n');
  const serialLogs = [];

  const sensorReadings = {};
  wiring.forEach((w) => {
    sensorReadings[Number(w.pin)] = Number(w.value || 0);
  });

  const pinVars = {};
  for (const m of code.matchAll(/(?:const\s+)?int\s+([a-zA-Z_]\w*)\s*=\s*(\d+)\s*;/g)) {
    pinVars[m[1]] = Number(m[2]);
  }
  const resolvePin = (token) => {
    const t = String(token).trim();
    if (/^\d+$/.test(t)) return Number(t);
    return pinVars[t] ?? -1;
  };

  const intVars = { ...pinVars };
  for (const m of code.matchAll(/int\s+([a-zA-Z_]\w*)\s*=\s*analogRead\s*\(\s*([^)]+)\s*\)/g)) {
    const p = resolvePin(m[2]);
    intVars[m[1]] = sensorReadings[p] ?? 0;
  }
  for (const m of code.matchAll(/int\s+([a-zA-Z_]\w*)\s*=\s*digitalRead\s*\(\s*([^)]+)\s*\)/g)) {
    const p = resolvePin(m[2]);
    intVars[m[1]] = sensorReadings[p] ? 1 : 0;
  }

  const activePinWrites = {};
  const ifBlocks = code.matchAll(/if\s*\(\s*([a-zA-Z_]\w*)\s*(==|!=|>|<|>=|<=)\s*([a-zA-Z0-9_]+)\s*\)\s*\{([\s\S]*?)\}(?:\s*else\s*\{([\s\S]*?)\})?/g);
  for (const blk of ifBlocks) {
    const lhs = intVars[blk[1]] ?? 0;
    const op = blk[2];
    const rhsRaw = blk[3];
    const rhs = rhsRaw === 'HIGH' ? 1 : rhsRaw === 'LOW' ? 0 : Number(rhsRaw);
    let cond = false;
    if (op === '==') cond = lhs === rhs;
    if (op === '!=') cond = lhs !== rhs;
    if (op === '>') cond = lhs > rhs;
    if (op === '<') cond = lhs < rhs;
    if (op === '>=') cond = lhs >= rhs;
    if (op === '<=') cond = lhs <= rhs;

    const chosenBranch = cond ? blk[4] : (blk[5] || '');
    for (const dw of chosenBranch.matchAll(/digitalWrite\s*\(\s*([^,]+)\s*,\s*(HIGH|LOW|1|0)\s*\)/g)) {
      const targetPin = resolvePin(dw[1]);
      activePinWrites[targetPin] = dw[2] === 'HIGH' || dw[2] === '1' ? 1 : 0;
    }
    for (const sp of chosenBranch.matchAll(/Serial\.println\s*\(\s*"([^"]*)"\s*\)/g)) {
      serialLogs.push(sp[1]);
    }
  }

  if (Object.keys(activePinWrites).length === 0) {
    const allWrites = Array.from(code.matchAll(/digitalWrite\s*\(\s*([^,]+)\s*,\s*(HIGH|LOW|1|0)\s*\)/g));
    if (allWrites.length >= 2) {
      const pick = allWrites[tick % allWrites.length];
      activePinWrites[resolvePin(pick[1])] = pick[2] === 'HIGH' || pick[2] === '1' ? 1 : 0;
    } else if (allWrites.length === 1) {
      const single = allWrites[0];
      activePinWrites[resolvePin(single[1])] = single[2] === 'HIGH' || single[2] === '1' ? 1 : 0;
    }
  }

  if (serialLogs.length === 0) {
    for (const sp of code.matchAll(/Serial\.println\s*\(\s*"([^"]*)"\s*\)/g)) {
      serialLogs.push(sp[1]);
      break;
    }
  }

  const nextWiring = wiring.map((w) => {
    const p = Number(w.pin);
    if (activePinWrites[p] !== undefined) {
      return { ...w, value: activePinWrites[p] };
    }
    return w;
  });

  return {
    nextWiring,
    serialLog: serialLogs[0] || null
  };
}

async function getDeviceSessionCryptoKey() {
  const rawSeed = new TextEncoder().encode('AetherIDE-Local-7s-ZeroTrust-Key-2026');
  const hash = await crypto.subtle.digest('SHA-256', rawSeed);
  return crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

export async function encryptSnapshotPayload(payload) {
  const key = await getDeviceSessionCryptoKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return {
    encrypted: true,
    iv: Array.from(iv),
    cipher: Array.from(new Uint8Array(cipherBuf)),
    savedAt: Date.now()
  };
}

export async function decryptSnapshotPayload(record) {
  if (!record) return null;
  if (!record.encrypted) return record;
  const key = await getDeviceSessionCryptoKey();
  const iv = new Uint8Array(record.iv);
  const cipher = new Uint8Array(record.cipher);
  const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
  return JSON.parse(new TextDecoder().decode(plainBuf));
}
