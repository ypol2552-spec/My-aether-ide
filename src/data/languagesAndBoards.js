export const LANGUAGES = [
  {
    id: 'cpp',
    name: 'C++ (Arduino / ESP-IDF)',
    ext: '.cpp',
    keywords: ['void', 'int', 'float', 'double', 'bool', 'char', 'const', 'if', 'else', 'for', 'while', 'return', 'pinMode', 'digitalWrite', 'digitalRead', 'analogRead', 'Serial', 'delay', 'millis'],
    template: `#include <Arduino.h>\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(2, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(2, HIGH);\n  delay(500);\n  digitalWrite(2, LOW);\n  delay(500);\n}\n`
  },
  {
    id: 'micropython',
    name: 'MicroPython (ESP32 / Pico)',
    ext: '.py',
    keywords: ['from', 'import', 'def', 'class', 'if', 'elif', 'else', 'for', 'while', 'True', 'False', 'None', 'Pin', 'ADC', 'PWM', 'time'],
    template: `from machine import Pin\nimport time\n\nled = Pin(2, Pin.OUT)\n\nwhile True:\n    led.value(1)\n    time.sleep(0.5)\n    led.value(0)\n    time.sleep(0.5)\n`
  },
  {
    id: 'python',
    name: 'Python 3',
    ext: '.py',
    keywords: ['def', 'class', 'if', 'elif', 'else', 'for', 'while', 'return', 'import', 'from', 'print', 'input', 'len', 'range'],
    template: `def main():\n    print("Hello AetherIDE!")\n\nif __name__ == "__main__":\n    main()\n`
  },
  {
    id: 'html',
    name: 'HTML5 Web Page',
    ext: '.html',
    keywords: ['<!DOCTYPE html>', '<html>', '<head>', '<body>', '<div>', '<canvas>', '<button>', '<script>', '<style>'],
    template: `<!DOCTYPE html>\n<html lang="th">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>Aether Live App</title>\n</head>\n<body>\n  <h1>สวัสดี AetherIDE</h1>\n</body>\n</html>\n`
  },
  {
    id: 'css',
    name: 'CSS3 Stylesheet',
    ext: '.css',
    keywords: ['display', 'flex', 'grid', 'color', 'background', 'border', 'padding', 'margin', '@keyframes'],
    template: `body {\n  background: #09090b;\n  color: #f4f4f5;\n  font-family: system-ui, sans-serif;\n}\n`
  },
  {
    id: 'javascript',
    name: 'JavaScript (ES2026)',
    ext: '.js',
    keywords: ['const', 'let', 'function', 'return', 'async', 'await', 'fetch', 'document', 'window', 'console'],
    template: `console.log("AetherIDE JS Ready");\n`
  },
  {
    id: 'c',
    name: 'Embedded C',
    ext: '.c',
    keywords: ['int', 'void', 'char', 'float', 'if', 'else', 'for', 'while', 'return', 'printf', 'sizeof'],
    template: `#include <stdio.h>\n\nint main(void) {\n    printf("Hello Embedded C\\n");\n    return 0;\n}\n`
  }
];

export const HARDWARE_BOARDS = [
  // Flagship Multi-Pin ESP32-S3 Dev Modules
  { id: 'esp32s3-devkitc1', name: 'ESP32-S3 Dev Module (DevKitC-1 N16R8 • 44 ขา)', defaultBaud: 921600 },
  { id: 'esp32s3-devkitm', name: 'ESP32-S3-DevKitM-1 (Mini Module)', defaultBaud: 921600 },
  { id: 'xiao-esp32s3', name: 'Seeed Studio XIAO ESP32S3', defaultBaud: 921600 },
  // Other ESP32 / ESP8266 Variants
  { id: 'esp32-devkitv1', name: 'ESP32 DevKit V1 (38 ขา)', defaultBaud: 921600 },
  { id: 'esp32-s2', name: 'ESP32-S2 Saola-1 (43 ขา)', defaultBaud: 921600 },
  { id: 'esp32-c3', name: 'ESP32-C3 SuperMini (RISC-V)', defaultBaud: 460800 },
  { id: 'esp32-c6', name: 'ESP32-C6 DevKitC (Wi-Fi 6 + Zigbee)', defaultBaud: 921600 },
  { id: 'esp32-cam', name: 'ESP32-CAM (AI-Thinker OV2640)', defaultBaud: 115200 },
  { id: 'esp8266-nodemcu', name: 'ESP8266 NodeMCU V3', defaultBaud: 115200 },
  // Arduino Family
  { id: 'arduino-mega2560', name: 'Arduino Mega 2560 Rev3 (54 ขา)', defaultBaud: 115200 },
  { id: 'arduino-uno-r4', name: 'Arduino Uno R4 WiFi (RA4M1 + ESP32-S3)', defaultBaud: 115200 },
  { id: 'arduino-uno-r3', name: 'Arduino Uno R3 (ATmega328P)', defaultBaud: 115200 },
  { id: 'arduino-nano', name: 'Arduino Nano (ATmega328P)', defaultBaud: 57600 },
  // Raspberry Pi Pico, Teensy & STM32
  { id: 'pico-w', name: 'Raspberry Pi Pico W (RP2040 + Wi-Fi)', defaultBaud: 115200 },
  { id: 'pico-2', name: 'Raspberry Pi Pico 2 (RP2350 Dual)', defaultBaud: 115200 },
  { id: 'teensy-41', name: 'Teensy 4.1 (ARM Cortex-M7 600MHz)', defaultBaud: 921600 },
  { id: 'stm32-blackpill', name: 'STM32F411 BlackPill (ARM Cortex-M4)', defaultBaud: 115200 },
  { id: 'stm32-bluepill', name: 'STM32F103 BluePill', defaultBaud: 115200 }
];
