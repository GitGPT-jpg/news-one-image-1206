// SPDX-License-Identifier: MIT
// Today's News in One Image: Sunday 6 December 2026
// A newspaper front page drawn entirely in code: a hand-written 5x7 bitmap
// font, a software rasteriser, and a PNG encoder (node:zlib). No network,
// deterministic output. Writes $MAKEFUN_OUTPUT_DIR/entry.png (1024x1024).
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// ---------- 5x7 bitmap font (rows of 5 bits, "#" = on) ----------
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  a: ["00000", "00000", "01110", "00001", "01111", "10001", "01111"],
  b: ["10000", "10000", "11110", "10001", "10001", "10001", "11110"],
  c: ["00000", "00000", "01110", "10001", "10000", "10001", "01110"],
  d: ["00001", "00001", "01111", "10001", "10001", "10001", "01111"],
  e: ["00000", "00000", "01110", "10001", "11111", "10000", "01110"],
  f: ["00110", "01001", "01000", "11110", "01000", "01000", "01000"],
  g: ["00000", "01111", "10001", "10001", "01111", "00001", "01110"],
  h: ["10000", "10000", "11110", "10001", "10001", "10001", "10001"],
  i: ["00100", "00000", "01100", "00100", "00100", "00100", "01110"],
  j: ["00010", "00000", "00110", "00010", "00010", "10010", "01100"],
  k: ["10000", "10000", "10010", "10100", "11000", "10100", "10010"],
  l: ["01100", "00100", "00100", "00100", "00100", "00100", "01110"],
  m: ["00000", "00000", "11010", "10101", "10101", "10101", "10101"],
  n: ["00000", "00000", "11110", "10001", "10001", "10001", "10001"],
  o: ["00000", "00000", "01110", "10001", "10001", "10001", "01110"],
  p: ["00000", "00000", "11110", "10001", "11110", "10000", "10000"],
  q: ["00000", "00000", "01111", "10001", "01111", "00001", "00001"],
  r: ["00000", "00000", "10110", "11001", "10000", "10000", "10000"],
  s: ["00000", "00000", "01111", "10000", "01110", "00001", "11110"],
  t: ["01000", "01000", "11100", "01000", "01000", "01001", "00110"],
  u: ["00000", "00000", "10001", "10001", "10001", "10011", "01101"],
  v: ["00000", "00000", "10001", "10001", "10001", "01010", "00100"],
  w: ["00000", "00000", "10001", "10101", "10101", "10101", "01010"],
  x: ["00000", "00000", "10001", "01010", "00100", "01010", "10001"],
  y: ["00000", "00000", "10001", "10001", "01111", "00001", "01110"],
  z: ["00000", "00000", "11111", "00010", "00100", "01000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00010", "00100", "00000", "00100"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "00000", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
  "@": ["01110", "10001", "10111", "10101", "10110", "10000", "01110"],
  "<": ["00010", "00100", "01000", "10000", "01000", "00100", "00010"],
  ">": ["01000", "00100", "00010", "00001", "00010", "00100", "01000"],
};

// ---------- canvas ----------
const W = 1024;
const H = 1024;
const buf = new Uint8Array(W * H * 3).fill(255);

type RGB = [number, number, number];
const BLACK: RGB = [0, 0, 0];
const GRAY: RGB = [96, 96, 96];
const LIGHT: RGB = [214, 214, 214];
const RED: RGB = [178, 34, 34];
const BLUE: RGB = [32, 72, 140];
const SKY: RGB = [214, 232, 245];
const GOLD: RGB = [214, 164, 48];
const ORANGE: RGB = [224, 102, 22];
const GREEN: RGB = [52, 120, 66];
const BROWN: RGB = [122, 82, 40];

function px(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0];
  buf[i + 1] = c[1];
  buf[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c);
}
function hline(x: number, y: number, w: number, c: RGB, t = 1): void {
  rect(x, y, w, t, c);
}
function vline(x: number, y: number, h: number, c: RGB, t = 1): void {
  rect(x, y, t, h, c);
}
function line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    px(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}
function circle(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) px(cx + x, cy + y, c);
}
function tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
  const minY = Math.min(y0, y1, y2);
  const maxY = Math.max(y0, y1, y2);
  const edges: [number, number, number, number][] = [
    [x0, y0, x1, y1],
    [x1, y1, x2, y2],
    [x2, y2, x0, y0],
  ];
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    for (const [ax, ay, bx, by] of edges) {
      if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
    }
    if (xs.length >= 2) {
      const a = Math.ceil(Math.min(...xs));
      const b = Math.floor(Math.max(...xs));
      for (let x = a; x <= b; x++) px(x, y, c);
    }
  }
}
function star(cx: number, cy: number, R: number, c: RGB): void {
  const r2 = R * 0.42;
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? R : r2;
    pts.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]);
  }
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    tri(Math.round(cx), Math.round(cy), Math.round(ax), Math.round(ay), Math.round(bx), Math.round(by), c);
  }
}

// ---------- text ----------
function norm(s: string): string {
  return s
    .replace(/[—–]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"');
}
function textW(s: string, scale: number): number {
  return norm(s).length * 6 * scale;
}
function drawText(x: number, y: number, s: string, scale: number, c: RGB, bold = false): void {
  const str = norm(s);
  let cx = x;
  for (const ch of str) {
    const g = FONT[ch] ?? FONT["?"];
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 5; col++) {
        if (g[row][col] === "1") {
          for (let dy = 0; dy < scale; dy++) {
            for (let dx = 0; dx < scale; dx++) {
              px(cx + col * scale + dx, y + row * scale + dy, c);
              if (bold && scale >= 2) px(cx + col * scale + dx + 1, y + row * scale + dy, c);
            }
          }
        }
      }
    }
    cx += 6 * scale;
  }
}
function drawCentered(cx: number, y: number, s: string, scale: number, c: RGB, bold = false): void {
  drawText(cx - Math.floor(textW(s, scale) / 2), y, s, scale, c, bold);
}
function wrapText(s: string, maxPx: number, scale: number): string[] {
  const words = norm(s).split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const word of words) {
    const test = cur ? cur + " " + word : word;
    if (textW(test, scale) <= maxPx) {
      cur = test;
    } else {
      if (cur) lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---------- PNG encoder ----------
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(data: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    Buffer.from(buf.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(raw, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------- illustrations (all drawn inside the given box) ----------
function sceneFlag(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  circle(x + w - 42, y + 36, 22, GOLD); // sun
  rect(x, y + h - 26, w, 26, GREEN); // ground
  rect(x + 24, y + 16, 5, h - 42, BLACK); // flagpole
  const fw = Math.floor(w * 0.68);
  const fx = x + 32;
  const fy = y + 18;
  for (let i = 0; i < 7; i++)
    rect(fx, fy + i * 9, fw, 9, i % 2 === 0 ? RED : [255, 255, 255]);
  rect(fx, fy, Math.floor(fw * 0.45), 27, BLUE); // canton
  for (let r = 0; r < 3; r++)
    for (let c2 = 0; c2 < 5; c2++) circle(fx + 8 + c2 * 13, fy + 6 + r * 8, 2, [255, 255, 255]);
  drawText(x + 8, y + h - 20, "FORT HOOD, TEXAS", 1, [255, 255, 255], true);
}
function sceneTunnel(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [52, 52, 58]);
  circle(x + w / 2, y + h - 8, 26, [24, 24, 28]); // tunnel mouth
  rect(x, y + h - 8, w, 8, [24, 24, 28]);
  tri(x + w / 2 - 14, y + h - 8, x + w / 2, y + h - 34, x + w / 2 + 14, y + h - 8, ORANGE);
  tri(x + w / 2 - 7, y + h - 8, x + w / 2, y + h - 24, x + w / 2 + 7, y + h - 8, GOLD);
  circle(x + 12, y + 10, 5, [150, 150, 150]);
  circle(x + w - 14, y + 16, 4, [150, 150, 150]);
}
function sceneShield(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  // shield
  const cx = x + w / 2;
  const top = y + 10;
  const pts: [number, number][] = [
    [cx - 20, top],
    [cx + 20, top],
    [cx + 20, top + 22],
    [cx, top + 40],
    [cx - 20, top + 22],
  ];
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    tri(cx, top + 20, ax, ay, bx, by, BLUE);
  }
  line(cx - 9, top + 20, cx - 2, top + 27, [255, 255, 255]);
  line(cx - 2, top + 27, cx + 10, top + 12, [255, 255, 255]);
  // incoming missile, intercepted
  line(x + 6, y + h - 8, x + w - 8, y + 6, RED);
  star(x + w - 12, y + 10, 7, GOLD);
}
function sceneJet(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  const cx = x + w / 2;
  const cy = y + h / 2;
  tri(cx - 26, cy + 4, cx + 28, cy - 4, cx + 28, cy + 6, [70, 70, 78]); // fuselage
  tri(cx - 2, cy + 2, cx - 14, cy + 16, cx + 2, cy + 4, [70, 70, 78]); // wing
  tri(cx + 12, cy - 4, cx + 20, cy - 14, cx + 24, cy - 2, [70, 70, 78]); // tail
  circle(cx + 24, cy - 1, 3, [200, 220, 235]); // canopy
  line(x + 8, y + h - 12, x + w - 8, y + h - 12, BLUE); // sea
  line(x + 12, y + h - 8, x + w - 12, y + h - 8, BLUE);
}
function sceneLibrary(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [238, 234, 224]);
  const cx = x + w / 2;
  tri(cx - 28, y + 16, cx + 28, y + 16, cx, y + 4, BROWN); // pediment
  rect(x + 10, y + 16, w - 20, 4, BROWN);
  for (let i = 0; i < 3; i++) rect(x + 14 + i * 20, y + 22, 6, h - 34, BROWN);
  rect(x + 8, y + h - 12, w - 16, 5, BROWN); // base
}
function sceneStar(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [245, 240, 228]);
  star(x + w / 2, y + h / 2 - 6, 24, RED);
  drawCentered(x + w / 2, y + h - 20, "600,000", 1, BLACK, true);
}
function sceneFlood(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  // tent
  tri(x + w / 2 - 20, y + h - 22, x + w / 2 + 20, y + h - 22, x + w / 2, y + h - 48, BROWN);
  rect(x + w / 2 - 2, y + h - 22, 4, 6, BLACK);
  // flood water
  rect(x, y + h - 16, w, 16, BLUE);
  for (let i = 0; i < 4; i++) line(x + 4 + i * 16, y + h - 8, x + 12 + i * 16, y + h - 8, [255, 255, 255]);
  // rain
  for (let i = 0; i < 5; i++) line(x + 8 + i * 13, y + 6, x + 5 + i * 13, y + 16, BLUE);
}

// ---------- the news (all dated Sunday 6 December 2026) ----------
const LEAD_HEAD = "FORT HOOD GUNMAN EXECUTED BY FIRING SQUAD";
const LEAD_BODY =
  "Nidal Hasan, the Army psychiatrist who killed 13 people at Fort Hood in 2009, was executed by firing squad on Sunday - the first US military execution since 1961.";
const LEAD_SRC = "Source: Associated Press - 6 December 2026";

const GRID: { icon: string; head: string; body: string; src: string }[] = [
  {
    icon: "tunnel",
    head: "26 KILLED IN CHINA HIGHWAY TUNNEL FIRE",
    body: "A fire in an expressway tunnel in eastern China killed 26 people on Sunday, state media said, as crews battled flames and smoke through the night.",
    src: "Xinhua - 6 Dec 2026",
  },
  {
    icon: "shield",
    head: "SAUDI DEFENCES STOP MISSILE AIMED AT RIYADH",
    body: "The Saudi-led coalition said it intercepted a missile fired towards Riyadh, as Yemen's Houthis threatened further attacks on the kingdom.",
    src: "Reuters - 6 Dec 2026",
  },
  {
    icon: "jet",
    head: "F-16 PILOT RESCUED AFTER HORMUZ CRASH",
    body: "A US F-16 fighter jet crashed into the Strait of Hormuz on Sunday and its pilot was rescued, the US Navy said.",
    src: "US Navy / AP - 6 Dec 2026",
  },
  {
    icon: "library",
    head: "TRUMP DEFENDS FOREIGN POLICY AT REAGAN LIBRARY",
    body: "President Donald Trump used a speech at the Ronald Reagan Presidential Library to defend his foreign policy and attack his critics.",
    src: "AP - 6 Dec 2026",
  },
  {
    icon: "star",
    head: "RUSSIA HAS LOST 600,000 TROOPS, UK SPY CHIEF SAYS",
    body: "Russia has suffered more than 600,000 troops killed in Ukraine, Britain's intelligence chief said in a rare public estimate of Moscow's losses.",
    src: "Reuters - 6 Dec 2026",
  },
  {
    icon: "flood",
    head: "GAZA FLOODS PUT TENT FAMILIES AT RISK",
    body: "Heavy rain flooded tent camps across Gaza, raising health risks for displaced families as winter storms swept the strip.",
    src: "AP - 6 Dec 2026",
  },
];

const BRIEFS: { k: string; t: string; src: string }[] = [
  { k: "PAKISTAN", t: "Eight hostages were killed in an attack on a mine, officials said.", src: "Reuters" },
  { k: "WASHINGTON", t: "Trump named Mike Waltz as White House press secretary.", src: "AP" },
  { k: "BRASILIA", t: "Brazil's President Lula had a skin cancer lesion removed.", src: "Reuters" },
];

function drawIcon(kind: string, x: number, y: number, w: number, h: number): void {
  rect(x - 1, y - 1, w + 2, h + 2, BLACK);
  if (kind === "tunnel") sceneTunnel(x, y, w, h);
  else if (kind === "shield") sceneShield(x, y, w, h);
  else if (kind === "jet") sceneJet(x, y, w, h);
  else if (kind === "library") sceneLibrary(x, y, w, h);
  else if (kind === "star") sceneStar(x, y, w, h);
  else sceneFlood(x, y, w, h);
}

// ---------- page layout ----------
function drawPage(): void {
  const M = 28;
  const CW = W - 2 * M;

  // masthead
  hline(M, 14, CW, BLACK, 3);
  drawCentered(W / 2, 26, "THE SUNDAY GLOBE", 5, BLACK, true);
  drawCentered(W / 2, 74, "SUNDAY, 6 DECEMBER 2026  -  WORLD NEWS IN ONE PAGE", 2, BLACK);
  hline(M, 100, CW, BLACK, 2);
  hline(M, 104, CW, RED, 2);

  // lead story
  let y = 120;
  drawText(M, y, "LEAD STORY", 1, RED, true);
  y += 16;
  const leadW = 640;
  const headLines = wrapText(LEAD_HEAD, leadW, 3);
  for (const ln of headLines) {
    drawText(M, y, ln, 3, BLACK, true);
    y += 26;
  }
  y += 6;
  const bodyLines = wrapText(LEAD_BODY, leadW, 2);
  for (const ln of bodyLines) {
    drawText(M, y, ln, 2, BLACK);
    y += 17;
  }
  y += 8;
  drawText(M, y, LEAD_SRC, 1, GRAY);
  // fact box filling the lead column: the numbers behind the story
  const fbY = y + 22;
  rect(M - 1, fbY - 1, leadW + 2, 88, BLACK);
  rect(M, fbY, leadW, 86, [248, 246, 240]);
  drawText(M + 12, fbY + 8, "THE NUMBERS", 1, RED, true);
  const facts = [
    "13 - people killed in the 2009 Fort Hood attack",
    "17 - years from the attack to the execution",
    "1961 - the last US military execution before Sunday",
  ];
  facts.forEach((f, i) => drawText(M + 12, fbY + 26 + i * 13, f, 1, BLACK));
  // lead illustration
  const ix = M + leadW + 16;
  const iw = W - M - ix;
  rect(ix - 1, 119, iw + 2, 262, BLACK);
  sceneFlag(ix, 120, iw, 260);

  // divider + section header
  hline(M, 408, CW, BLACK, 2);
  drawText(M, 420, "MORE TOP NEWS", 2, RED, true);

  // 2 x 3 grid
  const colW = Math.floor((CW - 16) / 2);
  const cellH = 128;
  GRID.forEach((g, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = M + col * (colW + 16);
    const cy = 442 + row * (cellH + 8);
    drawIcon(g.icon, cx, cy + 4, 76, 76);
    const tx = cx + 88;
    const tw = colW - 88;
    let ty = cy + 2;
    const hl = wrapText(g.head, tw, 2);
    for (const ln of hl.slice(0, 2)) {
      drawText(tx, ty, ln, 2, BLACK, true);
      ty += 17;
    }
    ty += 2;
    const bl = wrapText(g.body, tw, 1);
    for (const ln of bl.slice(0, 3)) {
      drawText(tx, ty, ln, 1, BLACK);
      ty += 9;
    }
    drawText(tx, ty + 2, "Source: " + g.src, 1, GRAY);
    if (row < 2) hline(cx, cy + cellH - 2, colW, LIGHT, 1);
  });

  // also today
  const by = 852;
  hline(M, by, CW, BLACK, 2);
  drawText(M, by + 10, "ALSO TODAY", 2, RED, true);
  const bcolW = Math.floor((CW - 32) / 3);
  BRIEFS.forEach((b, i) => {
    const bx = M + i * (bcolW + 16);
    let ty = by + 34;
    drawText(bx, ty, b.k, 1, RED, true);
    ty += 12;
    const bl = wrapText(b.t, bcolW, 1);
    for (const ln of bl.slice(0, 4)) {
      drawText(bx, ty, ln, 1, BLACK);
      ty += 9;
    }
    drawText(bx, ty + 2, "Source: " + b.src + " - 6 Dec 2026", 1, GRAY);
  });

  // footer
  hline(M, 972, CW, BLACK, 2);
  drawCentered(
    W / 2,
    984,
    "All stories dated Sunday 6 December 2026 (UTC). Sources: AP, Reuters, Xinhua, US Navy.",
    1,
    GRAY,
  );
}

// ---------- main ----------
const scriptDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

drawPage();
const png = encodePNG();
if (png.length > 1_048_576) throw new Error(`entry.png too big: ${png.length} bytes`);
mkdirSync(outDir, { recursive: true });
writeFileSync(resolve(outDir, "entry.png"), png);
