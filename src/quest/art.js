// Every sprite in the Seoul quest is painted here in code, at 1 canvas pixel = 1 art pixel.
import { C, mirror, characterOf } from "../pixel";

export const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const make = (w, h, fn) => { const c = cv(w, h); fn(c.getContext("2d"), w, h); return c; };
const R = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { a = hex(a); b = hex(b); return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const lite = (c, t = .22) => mix(c, "#fff6d8", t), dark = (c, t = .25) => mix(c, "#1c1236", t);
const INK = "#2b1b47";
const shadow = (g, cx, y, rx, ry = 3) => { g.fillStyle = "rgba(24,16,48,.28)"; for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j * j) / (ry * ry + .5))); g.fillRect(cx - w, y + j, w * 2, 1); } };
// Adds a 1px outline around whatever is already painted
const outline = (c, col = INK) => { const g = c.getContext("2d"), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), a = d.data, src = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) src[i] = a[i * 4 + 3] > 200 ? 1 : 0; const [r, gg, b] = hex(col); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (src[i]) continue; if ((x && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y && src[i - w]) || (y < h - 1 && src[i + w])) { a[i * 4] = r; a[i * 4 + 1] = gg; a[i * 4 + 2] = b; a[i * 4 + 3] = 255; } } g.putImageData(d, 0, 0); return c; };
const under = (c, fn) => make(c.width, c.height, g => { fn(g); g.drawImage(c, 0, 0); });

/* ── PLANTS ───────────────────────────────────────────────────────── */
const LEAF = {
  green:["#1d5136","#2b7040","#41934a","#67b554","#9bd565"], deep:["#17443a","#1f5e45","#2f7d50","#4b9d5b","#79bd68"],
  cherry:["#93436f","#c4608f","#e988ae","#f9b2cb","#ffdbe6"], maple:["#7c2c22","#ad4124","#d9632a","#f08e36","#fcbf5a"], ginkgo:["#8a5a17","#b98320","#dfac2c","#f5cf49","#ffe98c"],
};
const canopy = (g, cx, cy, rx, ry, pal, r, n, rad) => {
  const pts = []; for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()); pts.push([cx + Math.cos(a) * d * rx, cy + Math.sin(a) * d * ry]); }
  pts.sort((a, b) => a[1] * .6 - b[1] * .6 + (r() - .5) * 6);
  for (const [px, py] of pts) for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) {
    if (x * x + y * y > rad * rad + 1) continue;
    const gl = -((px + x - cx) / rx) * .8 - ((py + y - cy) / ry) * 1.3, lo = (-x * .7 - y) / rad;
    R(g, pal[Math.max(0, Math.min(4, Math.round(1.9 + gl * .85 + lo * 1.05 + (r() - .5) * .7)))], px + x, py + y);
  }
};
const trunk = (g, x, y, h, w = 4) => { for (let i = 0; i < h; i++) { const f = i > h - 4 ? i - h + 4 : 0; R(g, "#5a3626", x - w / 2 - f, y + i, w + f * 2, 1); R(g, "#8a5a38", x - w / 2 - f + 1, y + i, 1, 1); if (i % 3 === 0) R(g, "#41251e", x + 1, y + i, 1, 2); } };
const tree = (kind, seed, big) => { const w = big ? 46 : 36, h = big ? 58 : 46, r = rng(seed); let c = make(w, h, g => { trunk(g, w / 2, h - 18, 14, big ? 6 : 4); canopy(g, w / 2, h * .37, w * .36, h * .26, LEAF[kind], r, big ? 64 : 44, big ? 5 : 4); }); c = outline(c, LEAF[kind][0]); return under(c, g => shadow(g, w / 2, h - 5, w * .36, 4)); };
const pine = seed => { const w = 36, h = 60, r = rng(seed); let c = make(w, h, g => { trunk(g, 18, 44, 11, 4); const p = LEAF.deep; for (let t = 0; t < 5; t++) { const top = 3 + t * 8, len = 14, bw = 5 + t * 2.6; for (let y = 0; y < len; y++) { const hw = bw * (y / len) + (y > len - 3 ? r() * 2 : 0); for (let x = -hw; x <= hw; x++) { if (y > len - 3 && r() < .35) continue; const s = 2.4 - x / (hw + 2) * 1.3 - y / len * 1.4 + (r() - .5); R(g, p[Math.max(0, Math.min(4, Math.round(s)))], 18 + x, top + y); } } } }); c = outline(c, "#123330"); return under(c, g => shadow(g, 18, h - 5, 13, 4)); };
const bush = (seed, fl) => { const r = rng(seed); let c = make(24, 20, g => { canopy(g, 12, 10, 7.5, 5, LEAF.green, r, 24, 3); if (fl) for (let i = 0; i < 7; i++) { const x = 5 + r() * 13, y = 5 + r() * 9; R(g, fl, x - 1, y, 3, 1); R(g, fl, x, y - 1, 1, 3); R(g, "#ffe98c", x, y); } }); c = outline(c, "#1d5136"); return under(c, g => shadow(g, 12, 16, 9, 3)); };

/* ── KOREAN BUILDINGS ─────────────────────────────────────────────── */
// Curved tiled roof: x0..x1 at the eaves, narrower at the ridge
const giwa = (g, x0, x1, y, h, lift = 4, base = "#46557f") => {
  const mid = (x0 + x1) / 2, half = (x1 - x0) / 2;
  for (let x = x0; x < x1; x++) {
    const k = Math.abs(x + .5 - mid) / half, up = Math.round(lift * k ** 4), top = y + Math.round(Math.max(0, k - .72) / .28 * h * .72), bot = y + h - up;
    for (let yy = top; yy < bot; yy++) { const s = (yy - y) / h, col = (x - x0) % 4; let c = col === 0 ? dark(base, .42) : col === 1 ? lite(base, .2 - s * .1) : col === 2 ? base : dark(base, .14); if ((yy - y) % 5 === 4 && col) c = dark(c, .16); R(g, c, x, yy); }
    R(g, "#e9e4d4", x, bot - 1); R(g, (x - x0) % 4 < 2 ? "#2d3557" : "#6d7ba4", x, bot); if (k < .74) { R(g, "#2d3557", x, y - 2, 1, 1); R(g, "#dfe3ee", x, y - 1, 1, 1); R(g, "#5a688f", x, y, 1, 1); }
  }
  const t = Math.round(half * .72); [[-t - 1], [t - 2]].forEach(([d]) => { R(g, "#2d3557", mid + d, y - 4, 4, 5); R(g, "#7d8bb3", mid + d + 1, y - 4, 1, 4); });
};
const paperDoor = (g, x, y, w, h) => { R(g, "#5b3524", x, y, w, h); R(g, "#fbf0d2", x + 1, y + 1, w - 2, h - 2); for (let i = x + 3; i < x + w - 1; i += 3) R(g, "#b98a5a", i, y + 1, 1, h - 2); for (let j = y + 3; j < y + h - 1; j += 4) R(g, "#b98a5a", x + 1, j, w - 2, 1); };
const hanok = (w = 72, seed = 1) => { const h = 56; let c = make(w, h, g => {
  const wy = 26; R(g, "#f0e3c4", 6, wy, w - 12, 22); for (let x = 6; x < w - 6; x++) R(g, "#cbb58d", x, wy, 1, 3);
  R(g, "#9b9388", 4, 46, w - 8, 5); for (let x = 4; x < w - 4; x += 6) { R(g, "#beb6a8", x, 46, 5, 2); R(g, "#7a7269", x + 5, 46, 1, 5); }
  const n = Math.round((w - 12) / 15), s = (w - 14) / n; for (let i = 0; i < n; i++) { const x = Math.round(7 + i * s); if (i === (n >> 1)) { R(g, "#5b3524", x + 1, wy + 4, s - 1, 17); R(g, "#80502f", x + 2, wy + 5, s / 2 - 2, 16); R(g, "#80502f", x + s / 2 + 1, wy + 5, s / 2 - 2, 16); R(g, "#f2c14e", x + s / 2 - 1, wy + 13, 3, 2); } else paperDoor(g, x + 3, wy + 6, Math.round(s) - 5, 13); }
  for (let i = 0; i <= n; i++) { const x = Math.round(6 + i * s); R(g, "#6b3b23", x, wy, 3, 21); R(g, "#94582f", x, wy, 1, 21); } R(g, "#6b3b23", 6, wy + 1, w - 12, 2);
  giwa(g, 0, w, 6, 22, 5, seed % 2 ? "#46557f" : "#50586e"); }); c = outline(c); return under(c, g => shadow(g, w / 2, 51, w / 2 - 1, 4)); };
const dancheong = (g, x, y, w) => { for (let i = 0; i < w; i++) { const k = i % 10; R(g, "#2f8f83", x + i, y, 1, 5); R(g, k < 2 ? "#e2584f" : k < 4 ? "#f6c94c" : k < 6 ? "#3e73c4" : "#48b79f", x + i, y + 1, 1, 3); if (k === 7) R(g, "#fff3d0", x + i, y + 2); } };
const palace = () => { const w = 150, h = 112; let c = make(w, h, g => {
  R(g, "#cfc9bb", 6, 92, w - 12, 14); for (let y = 92; y < 106; y += 5) for (let x = 6 + (y % 2) * 6; x < w - 8; x += 13) { R(g, "#e6e1d5", x, y, 12, 1); R(g, "#a39c8f", x, y + 4, 12, 1); R(g, "#a39c8f", x + 12, y, 1, 5); }
  for (let i = 0; i < 7; i++) { R(g, i % 2 ? "#e6e1d5" : "#b7b0a2", 60, 92 + i * 2, 30, 2); } R(g, "#8f887c", 58, 92, 2, 14); R(g, "#8f887c", 90, 92, 2, 14);
  R(g, "#8e2f2a", 14, 64, w - 28, 28); for (let i = 0; i < 7; i++) { const x = 17 + i * 17; if (i === 3) { R(g, "#4b1c1c", x, 68, 14, 24); R(g, "#f2c14e", x + 3, 78, 8, 7); R(g, "#d98f2b", x + 2, 84, 10, 4); } else paperDoor(g, x, 70, 14, 20); }
  for (let i = 0; i <= 7; i++) { const x = 13 + i * 17; R(g, "#b8403a", x, 64, 4, 28); R(g, "#de6a58", x, 64, 1, 28); R(g, "#d8d2c5", x - 1, 90, 6, 2); }
  dancheong(g, 13, 60, w - 26); giwa(g, 0, w, 42, 20, 7, "#43597a");
  R(g, "#a83a34", 32, 30, w - 64, 12); for (let i = 0; i < 6; i++) paperDoor(g, 36 + i * 13, 32, 11, 9); dancheong(g, 31, 26, w - 62); giwa(g, 14, w - 14, 8, 20, 7, "#43597a");
  R(g, INK, 64, 31, 22, 9); R(g, "#f2c14e", 65, 32, 20, 1); R(g, "#f2c14e", 65, 38, 20, 1); }); c = outline(c); return under(c, g => shadow(g, w / 2, 106, w / 2 - 3, 4)); };
const gate = () => { const w = 144, h = 92; let c = make(w, h, g => { // three-arched stone gate with a two-storey pavilion
  for (let y = 48; y < 88; y++) for (let x = 6; x < w - 6; x++) { const row = (y - 48) / 7 | 0, bx = (x + (row % 2) * 7) % 14, by = (y - 48) % 7; R(g, by === 6 || bx === 13 ? "#8c8577" : by === 0 ? "#e4decf" : (row * 7 + ((x + (row % 2) * 7) / 14 | 0)) % 3 ? "#cdc6b6" : "#bfb7a6", x, y); }
  [[26, 17], [72, 23], [118, 17]].forEach(([cx, aw]) => { for (let x = -aw / 2; x < aw / 2; x++) { const top = 88 - 18 - Math.sqrt(Math.max(0, (aw / 2) ** 2 - x * x)); R(g, "#2a2036", cx + x, top, 1, 88 - top); R(g, "#f0ead9", cx + x, top - 2, 1, 2); } });
  R(g, "#a83a34", 24, 36, w - 48, 12); for (let i = 0; i < 9; i++) R(g, "#de6a58", 26 + i * 11, 36, 2, 12); dancheong(g, 22, 33, w - 44); giwa(g, 6, w - 6, 20, 14, 6); R(g, "#a83a34", 40, 14, w - 80, 7); dancheong(g, 38, 13, w - 76); giwa(g, 24, w - 24, 4, 12, 5);
  R(g, INK, 60, 23, 24, 9); }); c = outline(c); return c; };
const pavilion = () => { const w = 76, h = 60; let c = make(w, h, g => { R(g, "#b7b0a2", 6, 50, w - 12, 6); R(g, "#ddd7c9", 6, 50, w - 12, 2); for (let i = 0; i < 6; i++) { R(g, "#b8403a", 10 + i * 11, 26, 3, 24); R(g, "#de6a58", 10 + i * 11, 26, 1, 24); } R(g, "#8e2f2a", 9, 42, w - 18, 2); R(g, "#8e2f2a", 9, 46, w - 18, 1); dancheong(g, 9, 24, w - 18); giwa(g, 0, w, 6, 20, 6, "#43597a"); }); return outline(c); };
const wall = (w = 16) => make(w, 26, g => { R(g, "rgba(24,16,48,.25)", 0, 23, w, 3); R(g, "#d9b48c", 0, 8, w, 15); for (let y = 12; y < 23; y += 4) { R(g, "#a97e5c", 0, y, w, 1); for (let x = (y % 8) ? 2 : 6; x < w; x += 8) R(g, "#a97e5c", x, y - 3, 1, 3); } for (let x = 0; x < w; x++) { R(g, x % 4 === 0 ? "#2d3557" : x % 4 === 1 ? "#7485b0" : "#50608d", x, 1, 1, 7); } R(g, "#dfe3ee", 0, 1, w, 1); R(g, INK, 0, 0, w, 1); R(g, INK, 0, 8, w, 1); });

/* ── CITY ─────────────────────────────────────────────────────────── */
let fontOk = false; export const setFont = v => { fontOk = v; };
const pixelText = (s, col) => { const c = cv(s.length * 13 + 4, 17), g = c.getContext("2d"); g.font = `12px ${fontOk ? "Galmuri," : ""} sans-serif`; g.textBaseline = "alphabetic"; g.fillStyle = col; g.fillText(s, 1, 13); const w = Math.min(c.width, Math.ceil(g.measureText(s).width) + 2), d = g.getImageData(0, 0, w, 17); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; const o = cv(w, 17); o.getContext("2d").putImageData(d, 0, 0); return o; };
const shop = (w, floors, col, sign, signCol, awn) => { const fh = 17, h = 54 + floors * fh; let c = make(w, h, g => {
  R(g, lite(col, .3), 2, 2, w - 4, 10); R(g, dark(col, .15), 5, 4, w - 10, 6); R(g, "#c7ccd8", 9, 1, 11, 6); R(g, "#8a90a3", 9, 5, 11, 3); R(g, "#6b7184", 12, 2, 5, 3);
  R(g, col, 2, 12, w - 4, h - 16); R(g, lite(col, .25), 2, 12, 2, h - 16); R(g, dark(col, .2), w - 6, 12, 4, h - 16);
  for (let f = 0; f < floors; f++) for (let x = 7; x < w - 15; x += 14) { const y = 15 + f * fh; R(g, dark(col, .4), x, y, 11, 11); R(g, "#8fd0ee", x + 1, y + 1, 9, 9); R(g, "#d9f3ff", x + 1, y + 1, 4, 3); R(g, "#5f9fce", x + 1, y + 7, 9, 3); R(g, lite(col, .4), x - 1, y + 11, 13, 1); }
  const sy = 12 + floors * fh; const t = pixelText(sign, "#ffffff"); R(g, dark(signCol, .35), 3, sy, w - 6, 15); R(g, signCol, 3, sy, w - 6, 13); R(g, lite(signCol, .35), 3, sy, w - 6, 1); g.drawImage(t, Math.round((w - t.width) / 2), sy - 1);
  for (let x = 2; x < w - 2; x++) { const a = (x - 2) % 10 < 5 ? awn : "#fff8ea"; R(g, a, x, sy + 15, 1, 5); R(g, dark(a, .18), x, sy + 19, 1, (x - 2) % 5 === 2 ? 3 : 2); }
  const by = sy + 22, bh = h - by - 4; R(g, "#7fb9d6", 6, by - 1, w - 26, bh - 1); R(g, "#d9f3ff", 8, by, 6, bh - 5); for (let x = 9; x < w - 24; x += 7) { R(g, ["#f0575b", "#ffd23f", "#5cc04f", "#9d7fea"][x % 4], x, by + bh - 7, 5, 4); } R(g, "#4a2c3a", w - 18, by - 1, 12, bh + 1); R(g, "#a8dcf2", w - 16, by, 8, bh - 3); R(g, "#ffd23f", w - 9, by + 5, 1, 2); }); c = outline(c); return under(c, g => shadow(g, w / 2, h - 4, w / 2 - 1, 3)); };
const glass = (w, h, tint, seed) => { const r = rng(seed); let c = make(w, h, g => {
  R(g, lite(tint, .35), 4, 1, w - 8, 9); R(g, dark(tint, .1), 8, 3, w - 16, 5); R(g, "#dfe5f0", w / 2 - 3, 0, 6, 5);
  for (let y = 10; y < h - 20; y++) for (let x = 2; x < w - 2; x++) { const cx = (x - 2) % 6, cy = (y - 10) % 7; const diag = ((x + y * .6) % 46) < 13; let k = cx === 5 || cy === 6 ? dark(tint, .32) : lite(tint, diag ? .42 : .12 - y / h * .12 + (cx === 0 ? .08 : 0)); if (x > w - 9) k = dark(k, .22); R(g, k, x, y); }
  for (let i = 0; i < w * h / 420; i++) R(g, "#ffe9a0", 2 + (r() * (w - 14) / 6 | 0) * 6, 10 + (r() * (h - 34) / 7 | 0) * 7, 5, 6);
  R(g, "#e9edf5", 1, h - 20, w - 2, 4); R(g, "#6f7a98", 2, h - 16, w - 4, 12); for (let x = 5; x < w - 8; x += 9) R(g, "#bfe6f7", x, h - 14, 7, 9); R(g, "#2b3350", w / 2 - 5, h - 14, 10, 10); R(g, "#bfe6f7", w / 2 - 4, h - 13, 4, 9); R(g, "#bfe6f7", w / 2 + 1, h - 13, 4, 9); }); c = outline(c); return under(c, g => shadow(g, w / 2, h - 3, w / 2 - 1, 3)); };
const ntower = () => { const w = 56, h = 138, m = 28; let c = make(w, h, g => { // tower on Namsan
  const col = (x, ww, y, hh, b) => { for (let i = 0; i < ww; i++) R(g, i < ww * .3 ? lite(b, .3) : i < ww * .65 ? b : dark(b, .22), x + i, y, 1, hh); };
  for (let y = 0; y < 34; y += 4) { R(g, y % 8 ? "#f4f4f4" : "#e24b44", m - 1, y + 2, 3, 4); } col(m - 3, 7, 34, 8, "#c9cfdd");
  col(m - 11, 23, 42, 4, "#e4e8f1"); col(m - 14, 29, 46, 6, "#6ba9d2"); for (let x = m - 13; x < m + 14; x += 4) R(g, "#d9f3ff", x, 47, 2, 3); col(m - 15, 31, 52, 4, "#f2f4f9"); col(m - 13, 27, 56, 6, "#5c97c4"); col(m - 10, 21, 62, 4, "#c9cfdd"); col(m - 7, 15, 66, 4, "#aab2c6");
  col(m - 5, 11, 70, 46, "#dfe3ec"); for (let y = 74; y < 114; y += 8) R(g, "#8f98b0", m - 1, y, 3, 4);
  col(m - 20, 41, 116, 4, "#f2f4f9"); col(m - 18, 37, 120, 13, "#a9b4cc"); for (let x = m - 15; x < m + 14; x += 8) { R(g, "#5c97c4", x, 122, 6, 8); R(g, "#d9f3ff", x, 122, 2, 4); } R(g, INK, m - 4, 123, 8, 10); }); c = outline(c); return under(c, g => shadow(g, m, 133, 24, 4)); };
const stall = (col, foods, sign) => { let c = make(50, 48, g => { R(g, "#6b3b23", 4, 14, 3, 30); R(g, "#6b3b23", 43, 14, 3, 30); R(g, "#3a2430", 7, 20, 36, 12); const t = pixelText(sign, "#ffd23f"); g.drawImage(t, Math.round((50 - t.width) / 2), 18);
  R(g, "#b87a4a", 3, 32, 44, 12); R(g, "#dca06a", 3, 32, 44, 2); for (let x = 3; x < 47; x += 7) R(g, "#8a5633", x, 35, 1, 9); for (let i = 0; i < 6; i++) { const f = foods[i % foods.length]; R(g, "#f4ead2", 5 + i * 7, 31, 6, 2); R(g, f, 6 + i * 7, 28, 4, 3); R(g, lite(f, .5), 6 + i * 7, 28, 2, 1); }
  for (let x = 0; x < 50; x++) { const a = (x / 6 | 0) % 2 ? "#fff8ea" : col; R(g, lite(a, .15), x, 4, 1, 5); R(g, a, x, 9, 1, 5); R(g, dark(a, .2), x, 14, 1, x % 6 === 2 || x % 6 === 3 ? 4 : 3); } }); c = outline(c); return under(c, g => shadow(g, 25, 44, 23, 3)); };
const subway = () => { let c = make(60, 42, g => { R(g, "#8f98b0", 4, 16, 52, 22); R(g, "#c9cfdd", 4, 16, 52, 3); for (let i = 0; i < 6; i++) { R(g, dark("#6f7a98", i * .13), 9, 21 + i * 3, 42, 3); R(g, dark("#dfe3ec", i * .13), 9, 21 + i * 3, 42, 1); } R(g, "#2f8f4c", 2, 2, 56, 14); R(g, "#4fb36a", 2, 2, 56, 1); const t = pixelText("지하철", "#fff"); g.drawImage(t, 4, 1); R(g, "#fff", 46, 5, 8, 8); R(g, "#2f8f4c", 48, 7, 4, 4); }); c = outline(c); return under(c, g => shadow(g, 30, 38, 28, 3)); };
const statue = () => { let c = make(44, 58, g => { // a king reading on a throne, on a stone plinth
  R(g, "#9b9388", 4, 40, 36, 14); R(g, "#cfc8ba", 4, 40, 36, 3); R(g, "#7a7269", 4, 51, 36, 3); const b = "#c98f35", s = (x, y, w, h, k) => R(g, k > 0 ? lite(b, k) : dark(b, -k), x, y, w, h);
  s(8, 14, 28, 27, -.4); s(10, 12, 24, 3, -.2); s(12, 20, 20, 20, 0); s(12, 20, 6, 20, .25); s(8, 28, 6, 8, .1); s(30, 28, 6, 8, -.15); s(17, 8, 10, 11, .2); s(17, 9, 10, 9, .45); s(16, 5, 12, 5, -.35); s(18, 2, 8, 4, -.35); s(18, 2, 3, 3, -.1); s(19, 12, 2, 1, -.6); s(23, 12, 2, 1, -.6); s(18, 16, 8, 2, -.3); s(20, 18, 4, 4, -.3); R(g, "#f4ead2", 16, 27, 12, 7); R(g, "#b8a786", 22, 27, 1, 7); for (let i = 0; i < 3; i++) R(g, "#8c6a3a", 17, 29 + i * 2, 4, 1); }); c = outline(c); return under(c, g => shadow(g, 22, 53, 19, 4)); };
const haetae = () => { let c = make(26, 32, g => { const s = "#cfc8ba"; R(g, "#8c8577", 3, 22, 20, 7); R(g, "#b7b0a2", 3, 22, 20, 2); R(g, s, 7, 12, 12, 10); R(g, lite(s, .5), 7, 12, 4, 10); R(g, s, 5, 4, 14, 10); R(g, lite(s, .5), 6, 4, 6, 3); R(g, "#8c8577", 8, 8, 2, 2); R(g, "#8c8577", 14, 8, 2, 2); R(g, "#7a7269", 8, 11, 8, 1); for (let i = 0; i < 5; i++) R(g, "#a39c8f", 7 + i * 3, 15 + (i % 2) * 3, 2, 1); R(g, s, 19, 10, 3, 9); }); c = outline(c); return under(c, g => shadow(g, 13, 28, 11, 3)); };
const lamp = () => { let c = make(18, 46, g => { R(g, "#3c4a6b", 5, 6, 3, 36); R(g, "#7082ab", 5, 6, 1, 36); R(g, "#3c4a6b", 3, 40, 7, 3); R(g, "#3c4a6b", 5, 5, 10, 2); R(g, "#3c4a6b", 13, 7, 1, 3); R(g, "#8e2f2a", 10, 10, 7, 2); R(g, "#ffe28a", 10, 12, 7, 7); R(g, "#fff7d0", 12, 13, 3, 4); R(g, "#8e2f2a", 10, 19, 7, 1); R(g, "#2f8f83", 13, 20, 1, 4); }); c = outline(c); return under(c, g => shadow(g, 6, 42, 6, 2)); };
const small = {
  bench: () => outline(make(28, 16, g => { R(g, "#a8683c", 2, 3, 24, 3); R(g, "#c98a55", 2, 3, 24, 1); R(g, "#a8683c", 2, 8, 24, 3); R(g, "#c98a55", 2, 8, 24, 1); R(g, "#3c4a6b", 4, 6, 2, 8); R(g, "#3c4a6b", 22, 6, 2, 8); })),
  sign: () => outline(make(22, 28, g => { R(g, "#7a4a2c", 10, 8, 3, 18); R(g, "#c07a45", 2, 4, 17, 9); R(g, "#e0a066", 2, 4, 17, 2); R(g, "#c07a45", 19, 6, 2, 5); R(g, "#7a4a2c", 5, 8, 11, 1); })),
  fence: () => outline(make(18, 18, g => { [1, 14].forEach(x => { R(g, "#c98a55", x, 3, 3, 13); R(g, "#e0a866", x, 3, 1, 13); }); R(g, "#b3743f", 0, 6, 18, 2); R(g, "#b3743f", 0, 11, 18, 2); })),
  barrel: () => { let c = outline(make(18, 22, g => { for (let x = 2; x < 16; x++) R(g, x < 6 ? "#c98a55" : x < 11 ? "#a8683c" : "#7f4b2b", x, 3, 1, 16); R(g, "#6f7a98", 2, 6, 14, 2); R(g, "#6f7a98", 2, 14, 14, 2); R(g, "#5b3524", 4, 2, 10, 2); })); return c; },
  jars: () => { let c = outline(make(46, 24, g => { const j = (x, y, w, h) => { for (let i = 0; i < w; i++) { const k = i / w, e = Math.round(2.5 * Math.abs(k - .5) * 2); R(g, k < .3 ? "#a8623e" : k < .65 ? "#844630" : "#5c2d25", x + i, y + e, 1, h - e * 1.4); } R(g, "#3f2020", x + 2, y - 1, w - 4, 3); R(g, "#c98a65", x + 2, y - 1, w - 4, 1); }; j(2, 8, 13, 14); j(16, 5, 15, 17); j(32, 9, 12, 13); })); return c; },
  lantern: () => { let c = outline(make(16, 28, g => { const s = "#cfc8ba"; R(g, "#8c8577", 3, 23, 10, 3); R(g, s, 6, 15, 4, 8); R(g, s, 3, 13, 10, 2); R(g, "#ffe28a", 5, 7, 6, 6); R(g, s, 4, 7, 1, 6); R(g, s, 11, 7, 1, 6); R(g, "#a39c8f", 2, 4, 12, 3); R(g, s, 4, 2, 8, 2); })); return c; },
  tent: () => outline(make(38, 28, g => { for (let y = 0; y < 22; y++) { const w = y * .8; R(g, "#ffb03b", 19 - w, 3 + y, w, 1); R(g, "#e07c2a", 19, 3 + y, w, 1); } for (let y = 6; y < 22; y++) R(g, "#4a2c3a", 19 - (y - 6) * .3, 3 + y, (y - 6) * .6, 1); })),
  mat: () => outline(make(34, 22, g => { for (let y = 2; y < 20; y++) for (let x = 2; x < 32; x++) R(g, ((x / 5 | 0) + (y / 5 | 0)) % 2 ? "#fff4ea" : "#ee6b6e", x, y); R(g, "#d98f2b", 12, 7, 9, 6); R(g, "#f2b85a", 13, 7, 5, 3); R(g, "#dfe3ec", 24, 9, 3, 5); })),
  duck: () => outline(make(32, 26, g => { R(g, "#f8fafc", 4, 13, 22, 9); R(g, "#cdd8ea", 4, 19, 22, 3); R(g, "#f8fafc", 21, 4, 7, 11); R(g, "#ff9a3c", 27, 8, 4, 3); R(g, INK, 25, 6, 1, 2); R(g, "#5aa2f0", 8, 9, 10, 4); })),
  bus: () => { let c = outline(make(66, 36, g => { R(g, "#2f6fd0", 2, 4, 62, 24); R(g, "#6aa0ee", 2, 4, 62, 3); R(g, "#1f4d9c", 2, 24, 62, 4); for (let i = 0; i < 5; i++) { R(g, "#cfeeff", 5 + i * 10, 9, 8, 8); R(g, "#fff", 5 + i * 10, 9, 3, 3); } R(g, "#cfeeff", 56, 9, 7, 13); R(g, "#ffd23f", 61, 24, 3, 2); [12, 48].forEach(x => { R(g, "#241a36", x, 25, 9, 8); R(g, "#c9cfdd", x + 3, 28, 3, 3); }); })); return under(c, g => shadow(g, 33, 32, 30, 2)); },
  taxi: () => { let c = outline(make(38, 26, g => { R(g, "#f08a2c", 2, 11, 34, 9); R(g, "#ffb35e", 2, 11, 34, 2); R(g, "#f08a2c", 9, 4, 19, 8); R(g, "#cfeeff", 11, 6, 7, 5); R(g, "#cfeeff", 20, 6, 6, 5); R(g, "#fff3b8", 16, 1, 6, 3); [7, 25].forEach(x => { R(g, "#241a36", x, 17, 6, 6); R(g, "#c9cfdd", x + 2, 19, 2, 2); }); })); return under(c, g => shadow(g, 19, 22, 17, 2)); },
  locks: () => outline(make(44, 24, g => { for (let x = 1; x < 43; x += 4) R(g, "#7082ab", x, 4, 1, 18); R(g, "#7082ab", 1, 4, 42, 1); R(g, "#7082ab", 1, 20, 42, 1); const r = rng(4), k = ["#f0575b", "#ffd23f", "#5aa2f0", "#ff9ec4", "#5cc04f", "#9d7fea"]; for (let i = 0; i < 26; i++) { const x = 2 + r() * 37, y = 6 + r() * 12; R(g, "#dfe3ec", x + 1, y - 1, 2, 1); R(g, k[i % 6], x, y, 4, 3); } })),
  stage: () => { let c = outline(make(92, 54, g => { R(g, "#3a2a5e", 4, 6, 84, 32); for (let x = 4; x < 88; x += 5) R(g, "#4c3a78", x, 6, 2, 32); R(g, "#6f7a98", 2, 2, 88, 5); ["#f0575b", "#ffd23f", "#5aa2f0", "#5cc04f", "#ff9ec4"].forEach((k, i) => { R(g, k, 10 + i * 17, 6, 5, 4); g.globalAlpha = .25; for (let y = 0; y < 26; y++) R(g, k, 12 + i * 17 - y * .3, 10 + y, 1 + y * .6, 1); g.globalAlpha = 1; }); const t = pixelText("홍대 버스킹", "#fff"); g.drawImage(t, Math.round((92 - t.width) / 2), 13); R(g, "#a8683c", 2, 38, 88, 5); R(g, "#7a4a2c", 2, 43, 88, 8); [6, 76].forEach(x => { R(g, "#241a36", x, 22, 11, 16); R(g, "#6f7a98", x + 3, 25, 5, 5); R(g, "#6f7a98", x + 3, 32, 5, 4); }); })); return under(c, g => shadow(g, 46, 51, 43, 2)); },
  rock: () => { let c = outline(make(28, 22, g => { const r = rng(7); for (let y = 0; y < 17; y++) { const w = 5 + Math.sqrt(y) * 2.2; for (let x = -w; x < w; x++) { const s = -x / w - y / 17 + r() * .5; R(g, s > .5 ? "#c5c9d6" : s > 0 ? "#9ea4b8" : s > -.8 ? "#767d95" : "#565c74", 14 + x, 3 + y); } } })); return under(c, g => shadow(g, 14, 19, 12, 2)); },
};

/* ── PEOPLE & CREATURES (walk sheets: down, up, side × 3 poses) ───── */
const HUMAN = mirror(["........","...KKKKK","..KHHHHH",".KHHHHHH",".KHHHHHS",".KHHHSSS",".KHSSSSS",".KHSSKSS",".KHSSKSS",".KHPSSSS","..KSSSSr","...KKSSS","..KTTTTU",".KTTTTTU",".KSKTTTT","..KKBBBB","...KBBBB"]);
const LONG = HUMAN.map((r, y) => y < 9 || y > 13 ? r : mirror([[".KHPSSSS", ".KHSSSSr", ".KHHKSSS", ".KHTTTTU", ".KHTTTTU"][y - 9]])[0]);
const FACE = new Set(["S", "K", "P", "r", "R", "W", "n"]);
function sheet(rows, pal, leg, extra = [], opt = {}) {
  const W = 20, H = 24, c = cv(W * 3, H * 3), g = c.getContext("2d");
  const put = (cells, ox, oy, bob) => { for (let y = 0; y < cells.length; y++) for (let x = 0; x < 16; x++) { const k = cells[y][x]; if (!k || k === ".") continue; let col = pal[k]; if (k !== "K") { const at = (dx, dy) => cells[y + dy]?.[x + dx]; const edge = v => !v || v === "." || v === "K"; if (edge(at(0, -1)) || edge(at(-1, 0))) col = lite(col, .3); else if (edge(at(1, 0)) || edge(at(0, 1))) col = dark(col, .2); } R(g, col, ox + x + 2, oy + y + 2 + bob); } };
  const front = rows.map(r => [...r]), back = front.map((r, y) => r.map((k, x) => y > 2 && y < 12 && x > 1 && x < 14 && FACE.has(k) && !(k === "K" && (r[x - 1] === "." || r[x + 1] === "." || y < 4 || y > 10)) ? (opt.back || "H") : k));
  const base = opt.face || "S", side = front.map((r, y) => { if (y < 5 || y > 11) return r; const o = [...r], feats = []; for (let x = 3; x < 13; x++) if (r[x] !== base && r[x] !== "." && r[x] !== opt.back && (FACE.has(r[x]) || r[x] === "C") && !(r[x] === "K" && (x < 4 || x > 11))) { feats.push([x, r[x]]); o[x] = base; } feats.forEach(([x, k]) => { const nx = x + 2; if (nx < 14 && r[nx] !== "K" && r[nx] !== ".") o[nx] = k; else if (nx < 13) o[nx] = k; }); return o; });
  [front, back, side].forEach((cells, d) => [0, 1, 2].forEach(p => { const ox = p * W, oy = d * H, lg = (lx, up) => { R(g, INK, ox + lx + 2, oy + 18 - up, 4, 4); R(g, pal[leg], ox + lx + 3, oy + 18 - up, 2, 3); }; g.fillStyle = "rgba(24,16,48,.28)"; g.fillRect(ox + 5, oy + 20, 11, 3); g.fillRect(ox + 4, oy + 21, 13, 1);
    if (d === 2 && p) { lg(3, p === 1 ? 1 : 0); lg(9, p === 2 ? 1 : 0); } else { lg(4, p === 1 ? 1 : 0); lg(8, p === 2 ? 1 : 0); }
    put(cells, ox, oy, p ? 1 : 0); if (d !== 1 || opt.allSides) extra.forEach(([x, y, w, h, k]) => R(g, pal[k], ox + x + 2, oy + y + 2 + (p ? 1 : 0), w, h)); }));
  return c;
}
const heroSheet = id => { const ch = characterOf(id), o = { tiger:{ back:"O", face:"O" }, hanbok:{ back:"H" }, dokkaebi:{ back:"R", face:"T" }, gimbap:{ back:"K", face:"W" }, seonbi:{ back:"H" } }[ch.id]; return sheet(ch.body, C, ch.leg, ch.extra, o); };
export const person = (hair, top, bottom, opt = {}) => sheet(opt.long ? LONG : HUMAN, { ...C, S: opt.skin || "#ffd3ad", H: hair, T: top, U: opt.trim || lite(top, .5), B: bottom, r: "#c2504f", h: opt.hat || INK }, opt.leg || "n", opt.hat ? [[3, 0, 10, 4, "h"], [opt.brim ? 0 : 2, 4, opt.brim ? 16 : 12, 1, "h"]] : [], { allSides: 1 });
// Letter goblins: a round body with one horn and a jamo on the belly
const GOB = mirror(["........","......KK",".....KYY",".....KYY","...KKKKK","..KAAAAA",".KAAAAAA",".KAWWAAA","KAAWKAAA","KAAWKAAA","KAAAAAAA","KAAAAAAA","KAAAACCC",".KAACCCC",".KAACCCC","..KAACCC","...KKKKK"]);
const JAMO = { "ㄱ":["KKKK","...K","...K","...K"], "ㄴ":["K...","K...","K...","KKKK"], "ㅁ":["KKKK","K..K","K..K","KKKK"], "ㅅ":[".K..",".KK.","K..K","K..K"], "ㅎ":[".KK.","KKKK","K..K",".KK."], "ㅇ":[".KK.","K..K","K..K",".KK."] };
const goblin = (col, jamo, boss) => { const S = boss ? 2 : 1, c = cv(20 * S * 2, 22 * S), g = c.getContext("2d"), pal = { ...C, A: col, C: lite(col, .55) }; [0, 1].forEach(f => { const o = f * 20 * S; g.fillStyle = "rgba(24,16,48,.28)"; g.fillRect(o + 4 * S, 19 * S, 12 * S, 2 * S); GOB.forEach((r, y) => [...r].forEach((k, x) => { if (k === ".") return; let cl = pal[k]; if (k === "A") cl = x < 5 || y < 7 ? lite(col, .28) : x > 11 ? dark(col, .2) : col; R(g, cl, o + (x + 2) * S, (y + 2 - f) * S, S, S); })); R(g, INK, o + 6 * S, 19 * S - f, 3 * S, S); R(g, INK, o + 11 * S, 19 * S - f, 3 * S, S); JAMO[jamo].forEach((r, y) => [...r].forEach((k, x) => k === "K" && R(g, INK, o + (x + 8) * S, (y + 14 - f) * S, S, S))); if (boss) { for (let i = 0; i < 5; i++) R(g, "#ffd23f", o + (10 + i * 5), 2 + (i % 2 ? 4 : 0) + 6, 4, 8); R(g, "#e0a020", o + 10, 14, 24, 3); } }); return c; };
const gem = col => { let c = make(18, 22, g => { const d = (cx, top, w, h) => { for (let y = 0; y < h; y++) { const hw = y < w ? y / 1.2 : w * .85; for (let x = -hw; x <= hw; x++) R(g, x < -hw * .3 ? lite(col, .55) : x < hw * .35 ? col : dark(col, .28), cx + x, top + y); } }; d(5, 9, 3, 9); d(13, 8, 3, 10); d(9, 2, 4, 16); R(g, "#fff", 8, 6, 1, 4); }); return outline(c); };
const magpie = () => outline(make(20, 18, g => { R(g, "#241a36", 5, 5, 10, 8); R(g, "#fff", 7, 9, 7, 4); R(g, "#241a36", 12, 2, 6, 6); R(g, "#ffd23f", 18, 4, 2, 2); R(g, "#fff", 15, 3, 1, 1); R(g, "#3e73c4", 1, 6, 6, 2); R(g, "#3e73c4", 5, 7, 5, 3); R(g, "#ff9a3c", 9, 13, 1, 3); R(g, "#ff9a3c", 12, 13, 1, 3); }));
export const GEMS = ["#4a9cf0", "#f0575b", "#45c07a", "#f5b431", "#a673ea"];

let cache;
export function buildArt() {
  if (cache) return cache;
  const s = {}; ["green", "deep", "cherry", "maple", "ginkgo"].forEach((k, i) => { s["tree_" + k] = tree(k, 11 + i * 7, true); s["tree_" + k + "2"] = tree(k, 40 + i * 9, false); });
  Object.assign(s, { pine: pine(5), pine2: pine(9), bush: bush(3), bush_w: bush(5, "#ffffff"), bush_r: bush(8, "#ff7d8f"), bush_p: bush(12, "#ffb3d9"),
    hanok: hanok(72, 1), hanok2: hanok(88, 2), hanok3: hanok(58, 3), palace: palace(), gate: gate(), pavilion: pavilion(), wall: wall(16), ntower: ntower(), subway: subway(), statue: statue(), haetae: haetae(), lamp: lamp() });
  Object.entries(small).forEach(([k, f]) => { s[k] = f(); });
  [["shop_cafe", 62, 1, "#d9a679", "카페", "#7a4a2c", "#7a4a2c"], ["shop_book", 62, 1, "#7fb08c", "서점", "#2f6b4f", "#2f8f83"], ["shop_arcade", 78, 1, "#8b78c9", "오락실", "#e24b7a", "#ffd23f"], ["shop_song", 70, 2, "#e58fa8", "노래방", "#5b3fae", "#9d7fea"], ["shop_clothes", 64, 2, "#efe2cb", "옷 가게", "#e24b44", "#f0575b"], ["shop_cosme", 70, 1, "#f7c8d6", "화장품", "#2f8f4c", "#5cc04f"], ["shop_shoes", 74, 2, "#9fc4de", "신발 가게", "#2a5aa8", "#5aa2f0"], ["shop_conv", 62, 0, "#eef1f6", "편의점", "#5b3fae", "#45c07a"], ["shop_pharm", 56, 1, "#e6ead9", "약국", "#2f8f4c", "#5cc04f"], ["shop_rice", 62, 1, "#dcb48a", "식당", "#b8403a", "#f0575b"], ["shop_school", 86, 1, "#d6826a", "한국어 교실", "#2a5aa8", "#ffd23f"], ["shop_bank", 64, 2, "#cfd8e6", "은행", "#2a5aa8", "#5aa2f0"], ["shop_hosp", 70, 2, "#f3f5f8", "병원", "#24897b", "#4fc9b4"]].forEach(([k, ...a]) => { s[k] = shop(...a); });
  [["stall_tteok", "#e24b44", ["#e8452f", "#f0672f"], "떡볶이"], ["stall_bindae", "#2f8f83", ["#d9a03f", "#b9802f"], "빈대떡"], ["stall_gimbap", "#3e73c4", ["#241a36", "#5cc04f"], "김밥"], ["stall_fruit", "#5ca043", ["#f0575b", "#ffb03b", "#5cc04f"], "과일"], ["stall_hotteok", "#e0862a", ["#c97a35", "#e8a855"], "호떡"], ["stall_shop", "#5b3fae", ["#5aa2f0", "#f0575b", "#ffd23f"], "가게"]].forEach(([k, ...a]) => { s[k] = stall(...a); });
  s.glass1 = glass(62, 128, "#5f93c9", 2); s.glass2 = glass(52, 106, "#58a8a8", 3); s.glass3 = glass(70, 92, "#8b87c9", 4); s.glass4 = glass(46, 150, "#6d86b8", 5);
  s.magpie = magpie(); GEMS.forEach((c, i) => { s["gem" + i] = gem(c); });
  [["#e2705f", "ㄱ"], ["#5aa2f0", "ㄴ"], ["#5cb865", "ㅁ"], ["#e0a030", "ㅅ"], ["#a673ea", "ㅎ"], ["#4fc9b4", "ㅇ"]].forEach(([c, j], i) => { s["gob" + i] = goblin(c, j); });
  s.boss = goblin("#7a3fb0", "ㅎ", true);
  return (cache = s);
}
export const heroCache = {};
export const hero = id => heroCache[id] || (heroCache[id] = heroSheet(id));
