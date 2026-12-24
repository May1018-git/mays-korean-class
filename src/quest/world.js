// The map of Seoul: 120×112 tiles of 16px. North is up and the Han River runs across the lower half.
import { rng } from "./art";
export const T = 16, MW = 120, MH = 112;
const G = { grass:0, path:1, road:2, court:3, plaza:4, dirt:5, water:6, wood:7, hill:8, walk:9 };
export { G };

export const AREAS = {
  palace:[38,5,78,31], bukchon:[82,6,116,33], hongdae:[3,28,31,55], market:[86,41,116,57], myeongdong:[41,41,78,53], namsan:[40,54,79,73], hangang:[3,87,46,108], gangnam:[60,87,116,109],
};
export const NPC_AT = { palace:[61.4,31.2], bukchon:[98,22.5], hongdae:[17,45.6], market:[99,49.5], myeongdong:[60,47.5], hangang:[25,96], gangnam:[88,99], namsan:[57,64.5] };
export const STATIONS = { palace:[50,34.4], bukchon:[88,34.4], hongdae:[26,34.8], market:[106,41.5], myeongdong:[73,46], hangang:[38,92], gangnam:[72,96], namsan:[66,71] };
export const START = [58, 36.2];

export function buildWorld() {
  const g = new Uint8Array(MW * MH), solid = new Uint8Array(MW * 2 * MH * 2), objs = [], r = rng(2026);
  const box = (k, x0, y0, x1, y1) => { for (let y = Math.max(0, y0); y <= Math.min(MH - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(MW - 1, x1); x++) g[y * MW + x] = G[k]; };
  const line = (k, pts, w) => { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2); for (let j = 0; j <= n; j++) { const x = ax + (bx - ax) * j / n, y = ay + (by - ay) * j / n; box(k, Math.round(x - w / 2), Math.round(y - w / 2), Math.round(x + w / 2 - .6), Math.round(y + w / 2 - .6)); } } };
  const at = (x, y) => g[(y | 0) * MW + (x | 0)];
  // px rectangle → solid half-tiles
  const block = (x, y, w, h, v = 1) => { for (let j = Math.floor(y / 8); j < Math.ceil((y + h) / 8); j++) for (let i = Math.floor(x / 8); i < Math.ceil((x + w) / 8); i++) if (i >= 0 && j >= 0 && i < MW * 2 && j < MH * 2) solid[j * MW * 2 + i] = v; };
  // Places a sprite with its bottom centre at tile (x, y). fw/fh: solid footprint in px.
  const put = (s, x, y, fw = 0, fh = 8, o = {}) => { objs.push({ s, x: Math.round(x * T), y: Math.round(y * T), ...o }); if (fw) block(x * T - fw / 2, y * T - fh - 3, fw, fh); };
  const free = (x, y) => !solid[Math.floor(y * 2) * MW * 2 + Math.floor(x * 2)];

  /* ground */
  box("hill", 0, 0, 119, 4); box("hill", 39, 54, 80, 74);
  box("court", 39, 8, 77, 28); box("grass", 40, 9, 52, 19); box("water", 42, 11, 51, 17); box("grass", 70, 9, 76, 19);
  box("path", 82, 8, 116, 33); for (let y = 9; y < 33; y += 8) box("grass", 83, y, 115, y + 4); [82, 91, 100, 109].forEach(x => box("path", x, 7, x + 1, 33));
  box("plaza", 3, 28, 31, 55); box("plaza", 41, 41, 78, 53); box("path", 86, 41, 116, 57);
  line("dirt", [[58, 54], [58, 58], [48, 60], [46, 64], [56, 66]], 3); line("dirt", [[66, 73], [70, 69], [66, 65], [58, 66]], 3); box("plaza", 51, 62, 64, 67);
  box("water", 0, 76, 119, 85); box("plaza", 60, 87, 116, 109); box("walk", 0, 74, 119, 75); box("walk", 0, 86, 119, 86);
  line("path", [[6, 89], [14, 95], [28, 97], [40, 94], [45, 100], [58, 100]], 2.4); line("path", [[14, 95], [12, 104], [30, 105], [40, 94]], 2.4);
  /* roads and pavements */
  const road = (x0, y0, x1, y1) => { box("walk", x0 - 1, y0 - 1, x1 + 1, y1 + 1); };
  road(0, 36, 119, 39); road(55, 32, 60, 39); road(33, 36, 36, 91); road(81, 36, 84, 94); road(60, 91, 116, 94);
  box("road", 0, 36, 119, 39); box("road", 33, 36, 36, 75); box("road", 81, 36, 84, 75); box("road", 60, 91, 116, 94); box("road", 81, 86, 84, 94); box("walk", 33, 86, 36, 91);
  box("plaza", 54, 30, 62, 35); box("walk", 57, 40, 59, 41);
  [[31, 38], [79, 86]].forEach(([a, b]) => { box("walk", a, 75, b, 86); box("road", a + 2, 74, b - 2, 88); }); // bridges
  box("walk", 33, 88, 36, 91);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(x, y) === G.water) block(x * T, y * T, T, T);
  block(0, 0, MW * T, 5 * T); block(0, 0, 8, MH * T); block(MW * T - 8, 0, 8, MH * T); block(0, MH * T - 14, MW * T, 14);

  /* landmarks */
  put("palace", 60, 16.5, 144, 40); put("pavilion", 46.5, 15.6); put("gate", 58, 29.2, 0);
  block(58 * T - 72, 29 * T - 40, 38, 34); block(58 * T - 34, 29 * T - 40, 20, 34); block(58 * T + 14, 29 * T - 40, 20, 34); block(58 * T + 34, 29 * T - 40, 38, 34);
  for (let x = 38; x < 53; x++) put("wall", x + .5, 29, 16, 12); for (let x = 63; x < 79; x++) put("wall", x + .5, 29, 16, 12); for (let x = 38; x < 79; x++) put("wall", x + .5, 8, 16, 12);
  for (let y = 9; y < 29; y++) { put("wall", 38.5, y, 16, 16); put("wall", 78.5, y, 16, 16); }
  put("haetae", 52.5, 31.6, 20, 10); put("haetae", 63.8, 31.6, 20, 10); put("statue", 58, 34.6, 36, 14);
  put("ntower", 58, 62.4, 48, 26); put("locks", 53, 65, 40, 6); put("locks", 63.4, 63.6, 40, 6); put("stage", 17, 43.4, 88, 30);
  [[54.5, 20], [65.5, 20], [54.5, 24], [65.5, 24]].forEach(([x, y]) => put("lantern", x, y, 12, 8));
  /* 북촌 */
  [[87, 13.4, "hanok"], [96, 13.4, "hanok3"], [105, 13.4, "hanok2"], [113.4, 13.4, "hanok3"], [87, 21.4, "hanok2"], [105, 21.4, "hanok"], [113.4, 21.4, "hanok3"], [87, 29.4, "hanok3"], [96, 29.4, "hanok"], [105, 29.4, "hanok2"], [113.4, 29.4, "hanok3"]].forEach(([x, y, s]) => put(s, x, y, s === "hanok2" ? 84 : s === "hanok" ? 68 : 54, 28));
  put("jars", 95, 20, 42, 10); put("jars", 91, 30.6, 0); put("jars", 109.3, 14.6, 0);
  /* 홍대 · 명동 */
  [["shop_arcade", 8, 35], ["shop_cafe", 15, 35], ["shop_song", 6.5, 45], ["shop_book", 6, 53], ["shop_conv", 12.5, 53], ["shop_rice", 27, 45], ["shop_cosme", 21, 53], ["shop_clothes", 27.6, 53]].forEach(([s, x, y]) => put(s, x, y, 58, 34));
  [["shop_clothes", 45, 47], ["shop_cosme", 51, 47], ["shop_shoes", 68, 47], ["shop_cafe", 45, 53], ["shop_conv", 50.6, 53], ["shop_pharm", 66, 53], ["shop_book", 71.4, 53], ["shop_rice", 76, 53]].forEach(([s, x, y]) => put(s, x, y, 58, 34));
  /* 광장시장 */
  [["stall_tteok", 91, 46], ["stall_bindae", 96, 46], ["stall_gimbap", 101, 46], ["stall_fruit", 111, 46], ["stall_hotteok", 91, 54], ["stall_fruit", 96, 54], ["stall_shop", 103, 54], ["stall_tteok", 108, 54], ["stall_bindae", 113, 54]].forEach(([s, x, y]) => put(s, x, y, 46, 22));
  /* 강남 */
  [["glass1", 64, 101], ["glass4", 70.6, 104], ["glass2", 77, 101], ["glass3", 93.6, 101], ["glass1", 101, 104], ["glass4", 107, 101], ["glass2", 113, 104], ["shop_school", 64.4, 108.6], ["shop_bank", 77, 108.6], ["shop_hosp", 85, 108.6], ["shop_cafe", 93, 108.6]].forEach(([s, x, y]) => put(s, x, y, s === "glass3" ? 66 : s === "glass4" ? 42 : s === "glass2" ? 48 : 58, 34));
  put("shop_school", 12, 64, 80, 34); put("shop_rice", 20, 64, 58, 34); put("shop_conv", 27, 64, 58, 34); put("shop_hosp", 94, 66, 64, 34); put("shop_bank", 102, 66, 58, 34); put("shop_pharm", 109, 66, 52, 34); put("shop_cafe", 8, 72, 58, 34); put("shop_book", 98, 73, 58, 30);
  put("hanok2", 12, 13, 84, 28); put("hanok", 22, 13, 68, 28); put("hanok3", 30, 13, 54, 28); put("hanok", 10, 22, 68, 28); put("hanok2", 21, 22, 84, 28);
  /* 한강공원 */
  put("tent", 10, 92, 34, 12); put("tent", 20, 102, 34, 12); put("tent", 34, 101.5, 34, 12); put("mat", 17.5, 99); put("mat", 31, 93); put("mat", 9, 99.5); put("shop_conv", 41, 106, 58, 34);
  [[12, 84], [22, 80], [47, 83], [60, 79], [72, 84], [98, 80], [108, 83]].forEach(([x, y], i) => objs.push({ s:"duck", x: x * T, y: y * T, float: i + 1 }));
  /* stations, lamps, street things */
  Object.values(STATIONS).forEach(([x, y]) => put("subway", x, y, 56, 22));
  put("bus", 44, 37.8, 60, 8); put("taxi", 70, 39.6, 34, 8); put("bus", 98, 39.7, 60, 8); put("taxi", 14, 37.7, 34, 8); put("taxi", 100, 92.7, 34, 8); put("bus", 68, 94.6, 60, 8);
  const lampAt = (x, y) => { if (free(x, y - .4) && Math.hypot(x - 58, y - 35) > 4 && Math.hypot(x - 17, y - 42) > 4 && Object.values(STATIONS).every(([a, b]) => Math.hypot(a - x, b - y) > 3)) put("lamp", x, y, 6, 4, { glow: 1 }); };
  for (let x = 5; x < 118; x += 9) { if (x < 31 || x > 38) { lampAt(x, 35.7); lampAt(x + 4, 41.2); } } for (let x = 64; x < 116; x += 8) lampAt(x, 90.6); for (let y = 45; y < 73; y += 7) { lampAt(32.3, y); lampAt(80.3, y); } [[52, 67], [63.6, 67], [9, 95], [22, 95], [36, 97], [29, 106], [24, 41], [10, 41], [55, 45], [64, 50], [88, 50], [106, 49]].forEach(([x, y]) => lampAt(x, y));
  [[48, 34.8], [66, 34.8], [22, 48], [11, 48], [57, 50.5], [16, 96.6], [37, 98.5], [60, 68], [75, 99.5], [90, 96.4]].forEach(([x, y]) => put("bench", x, y, 24, 6));
  [[80, 34.6], [32, 41.4], [57.2, 54.6], [32, 87.4], [86, 87.6], [84.6, 40.9]].forEach(([x, y]) => put("sign", x, y, 6, 4));
  [[89, 47.6], [94, 55], [115, 47]].forEach(([x, y]) => put("barrel", x, y, 14, 8)); [[28, 48], [18, 55]].forEach(([x, y]) => put("barrel", x, y, 14, 8));

  /* trees and shrubs: only where nothing else stands and the ground is green */
  const keep = [...Object.values(NPC_AT), ...Object.values(STATIONS), START];
  const clear = (x, y, d) => keep.every(([a, b]) => Math.hypot(a - x, b - y) > 2.6) && objs.every(o => o.y < y * T - 100 || o.y > y * T + 100 || Math.abs(o.x - x * T) > (o.w || 30) || Math.hypot(o.x / T - x, o.y / T - y) > d);
  const wild = (x0, y0, x1, y1, n, kinds, d = 2) => { for (let i = 0, k = 0; i < n * 5 && k < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), t = at(x, y - .2); if (t !== G.grass && t !== G.hill) continue; const e = [[-1.1, 0], [1.1, 0], [0, .4]].every(([a, b]) => { const q = at(x + a, y + b); return q === G.grass || q === G.hill; }); if (!e || !free(x, y - .4) || !clear(x, y, d)) continue; const s = kinds[r() * kinds.length | 0]; put(s, x, y, s.startsWith("bush") ? 14 : 8, 6); k++; } };
  objs.forEach(o => { o.w = /palace|gate|stage/.test(o.s) ? 90 : /hanok|shop|glass/.test(o.s) ? 56 : 30; });
  wild(1, 1, 118, 5.4, 90, ["pine", "pine2", "tree_deep"], 1.3); wild(40, 9, 53, 20, 14, ["tree_cherry", "tree_cherry2", "bush_p"], 1.9); wild(70, 9, 77, 20, 9, ["tree_maple", "pine", "tree_maple2"], 1.8);
  wild(83, 8, 116, 33, 46, ["tree_maple2", "tree_ginkgo2", "bush_r", "bush", "tree_cherry2"], 1.6); wild(40, 54, 80, 74, 120, ["pine", "tree_green", "tree_deep", "tree_cherry", "tree_green2", "bush_w"], 1.7);
  wild(2, 6, 36, 27, 90, ["tree_green", "tree_maple", "pine", "bush", "tree_green2", "bush_w"], 2); wild(2, 87, 58, 110, 100, ["tree_green", "tree_ginkgo", "tree_green2", "bush_p", "bush_w", "tree_cherry"], 2.2); wild(1, 57, 32, 74, 50, ["tree_green", "tree_ginkgo2", "bush", "bush_r"], 2); wild(86, 58, 118, 74, 60, ["tree_green", "tree_ginkgo", "tree_maple2", "bush", "bush_w"], 2);
  for (let x = 63; x < 117; x += 7) if (free(x, 88.4) && Math.abs(x - 82.5) > 5) put("tree_ginkgo2", x, 89, 8, 6); for (let x = 42; x < 80; x += 6) if (Math.abs(x - 58) > 3 && free(x, 42)) put("tree_ginkgo2", x + .4, 42.6, 8, 6); for (let x = 5; x < 31; x += 6) put("tree_cherry2", x + .5, 30.4, 8, 6);
  objs.sort((a, b) => a.y - b.y);
  // Keep every key spot walkable
  [...Object.values(NPC_AT)].forEach(([x, y]) => block(x * T - 12, y * T - 2, 24, 22, 0)); block(START[0] * T - 12, START[1] * T - 8, 24, 16, 0);
  return { g, solid, objs };
}

// Everything that can be reached on foot from the start, as half-tiles
export function reachable(solid) {
  const W = MW * 2, H = MH * 2, seen = new Uint8Array(W * H), ok = (x, y) => x > 0 && y > 0 && x < W && y < H && !solid[y * W + x] && !solid[y * W + x - 1];
  const q = [[START[0] * 2 | 0, START[1] * 2 | 0]]; seen[q[0][1] * W + q[0][0]] = 1;
  for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const n = (y + b) * W + x + a; if (ok(x + a, y + b) && !seen[n]) { seen[n] = 1; q.push([x + a, y + b]); } }); }
  return seen;
}

const hx = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export function paintGround(g) {
  const W = MW * T, H = MH * T, c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d"), im = ctx.createImageData(W, H), d = im.data;
  const N = 256, noise = new Float32Array(N * N), r = rng(77); for (let i = 0; i < N * N; i++) noise[i] = r();
  const n1 = (x, y) => noise[((y & 255) << 8) | (x & 255)];
  const smooth = (x, y, s) => { const a = x / s, b = y / s, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j; return (n1(i, j) * (1 - u) + n1(i + 1, j) * u) * (1 - v) + (n1(i, j + 1) * (1 - u) + n1(i + 1, j + 1) * u) * v; };
  const pal = { grass:["#5a9e3f", "#69b04a", "#7bc158", "#8ed069"], hill:["#3f7d3c", "#4b8d45", "#5a9e50", "#6cb05d"], dirt:["#9a6b43", "#ad7c50", "#bd8c5e", "#cc9e70"], water:["#1f63a8", "#2a77be", "#3a8bd0", "#58a6e2"], road:["#4d5268", "#555a71", "#5d637a", "#686e86"] };
  for (const k in pal) pal[k] = pal[k].map(hx);
  const hard = v => v === G.road || v === G.walk || v === G.court || v === G.plaza;
  const ty = (x, y) => g[Math.max(0, Math.min(MH - 1, y >> 4)) * MW + Math.max(0, Math.min(MW - 1, x >> 4))];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let t = ty(x, y); if (!hard(t)) { const u = ty(x + ((smooth(x, y, 5) - .5) * 9 | 0), y + ((smooth(x + 90, y + 40, 5) - .5) * 9 | 0)); if (!hard(u) || u === G.path) t = u; }
    const f = n1(x, y), s = smooth(x, y, 22), i = (y * W + x) * 4; let k, m = 1;
    if (t === G.grass || t === G.hill) { const p = t === G.hill ? pal.hill : pal.grass; const blade = n1(x, y >> 1) > .86; k = p[s > .62 ? 2 : s > .34 ? 1 : 1 - (f > .55 ? 0 : 1) * (s < .2 ? 1 : 0)]; if (blade) k = p[3]; else if (f < .07) k = p[0]; }
    else if (t === G.dirt) k = f > .93 ? pal.dirt[3] : f < .08 ? pal.dirt[0] : pal.dirt[s > .5 ? 2 : 1];
    else if (t === G.water) { const w = Math.sin(x / 7 + Math.sin(y / 5) * 2 + y / 3); k = pal.water[s > .55 ? 2 : 1]; if (w > .93 && n1(x >> 3, y >> 1) > .55) k = pal.water[3]; if (ty(x, y - 5) !== G.water) { k = hx("#7a7269"); m = ty(x, y - 2) !== G.water ? 1.15 : .72; if ((x + ((y >> 2) & 1) * 5) % 10 === 0) m *= .8; } }
    else if (t === G.road) k = pal.road[f > .95 ? 3 : f < .06 ? 0 : s > .5 ? 2 : 1];
    else if (t === G.path) { let a = 99, b = 99, id = 0; const cx = Math.floor(x / 9), cy = Math.floor(y / 8); for (let j = -1; j < 2; j++) for (let q = -1; q < 2; q++) { const X = cx + q, Y = cy + j, px = (X + .2 + n1(X, Y) * .6) * 9, py = (Y + .2 + n1(X + 60, Y + 9) * .6) * 8, e = Math.hypot((px - x) * .92, py - y); if (e < a) { b = a; a = e; id = n1(X + 31, Y + 77); } else if (e < b) b = e; } if (b - a < 1.2) k = hx("#8a8262"); else { k = hx(id > .66 ? "#d8cfae" : id > .33 ? "#c9bf9c" : "#bcb28f"); if (b - a < 2.3) m = .88; else if (f > .9) m = 1.06; } }
    else if (t === G.court) { const row = y >> 3, X = (x + (row & 1) * 9) % 18; k = hx(n1(((x + (row & 1) * 9) / 18 | 0) + 5, row) > .5 ? "#d9d2c2" : "#cec6b4"); if ((y & 7) === 7 || X === 17) m = .82; else if ((y & 7) === 0) m = 1.06; if (f < .04) m *= .93; }
    else if (t === G.plaza) { const row = y >> 3, X = (x + (row & 1) * 4) & 7, q = n1((x + (row & 1) * 4) >> 3, row); k = hx(q > .7 ? "#dcae92" : q > .3 ? "#cf9d80" : "#c49072"); if ((y & 7) === 7 || X === 7) m = .82; else if ((y & 7) === 0) m = 1.07; }
    else { k = hx("#c3c7d2"); if ((x & 15) === 0 || (y & 15) === 0) m = .86; else if (f < .05) m = .94; }
    d[i] = Math.min(255, k[0] * m); d[i + 1] = Math.min(255, k[1] * m); d[i + 2] = Math.min(255, k[2] * m); d[i + 3] = 255;
  }
  ctx.putImageData(im, 0, 0);
  const R = (col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  /* kerbs, lane lines, crossings */
  for (let y = 1; y < MH - 1; y++) for (let x = 0; x < MW; x++) { const v = g[y * MW + x]; if (v !== G.road) continue; const X = x * T, Y = y * T; if (g[(y - 1) * MW + x] !== G.road) R("#eef0f5", X, Y, 16, 1); if (g[(y + 1) * MW + x] !== G.road) R("#9298ab", X, Y + 15, 16, 1); if (x && g[y * MW + x - 1] !== G.road) R("#eef0f5", X, Y, 1, 16); if (x < MW - 1 && g[y * MW + x + 1] !== G.road) R("#9298ab", X + 15, Y, 1, 16); }
  const isRoad = (x, y) => g[y * MW + x] === G.road;
  for (let x = 0; x < MW; x++) { if (isRoad(x, 37) && !(x > 32 && x < 37) && !(x > 80 && x < 85)) R("#f2c94c", x * T + 2, 38 * T - 1, 11, 2); if (isRoad(x, 92) && !(x > 80 && x < 85)) R("#f2c94c", x * T + 2, 93 * T - 1, 11, 2); }
  for (let y = 41; y < 90; y++) { [35, 83].forEach(x => isRoad(x, y) && R("#f2c94c", x * T - 1, y * T + 2, 2, 11)); }
  const zebraV = (x, y0, h) => { for (let i = 0; i < 6; i++) R("#eef0f5", x * T + i * 8, y0 * T + 3, 5, h * T - 6); }; [57, 26, 87, 100].forEach(x => zebraV(x, 36, 4)); [70, 88].forEach(x => zebraV(x, 91, 4));
  const zebraH = (x0, y) => { for (let i = 0; i < 5; i++) R("#eef0f5", x0 * T + 3, y * T + i * 8, 58, 5); }; [[33, 50], [81, 48], [33, 66], [81, 66]].forEach(([x, y]) => zebraH(x, y));
  /* bridge rails and shadows */
  [[31, 39], [79, 87]].forEach(([a, b]) => { [a * T, b * T - 4].forEach(x => { for (let y = 75 * T; y < 87 * T; y += 8) { R("#e24b44", x, y, 4, 7); R("#ff8a7a", x, y, 1, 7); R("#8e2f2a", x, y + 6, 4, 2); } }); ctx.fillStyle = "rgba(16,24,60,.3)"; ctx.fillRect(b * T, 76 * T, 7, 10 * T); });
  /* flowers and tufts */
  const q = rng(9); for (let i = 0; i < 2600; i++) { const x = q() * (W - 8) | 0, y = q() * (H - 8) | 0, t = ty(x, y); if ((t !== G.grass && t !== G.hill) || ty(x + 5, y + 4) !== t) continue; if (q() < .4) { const k = ["#ffffff", "#ffd23f", "#ff9ec4", "#c9b2ff"][q() * 4 | 0]; R(k, x, y + 1, 3, 1); R(k, x + 1, y, 1, 3); R("#e0862a", x + 1, y + 1, 1, 1); } else { R("#3f7d3c", x, y, 1, 3); R("#9bd565", x + 1, y - 1, 1, 4); R("#3f7d3c", x + 2, y + 1, 1, 2); } }
  return c;
}
