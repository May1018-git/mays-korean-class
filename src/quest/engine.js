// The walking-around part: camera, movement, creatures, crystals. Talks to React only through `on`.
import { buildArt, hero, person, GEMS } from "./art";
import { T, MW, MH, G, AREAS, NPC_AT, STATIONS, buildWorld, paintGround, reachable } from "./world";
import { PLACES, CITIZENS } from "./content";

let world; // built once per visit to the site
export const getWorld = () => world || (world = (() => { const w = buildWorld(); w.ground = paintGround(w.g); w.reach = reachable(w.solid); w.art = buildArt(); return w; })());
export function mapImage() {
  const w = getWorld(); if (w.map) return w.map;
  const c = document.createElement("canvas"); c.width = MW * 8; c.height = MH * 8; const g = c.getContext("2d"); g.scale(.5, .5); g.drawImage(w.ground, 0, 0);
  w.objs.forEach(o => { const s = w.art[o.s]; g.drawImage(s, o.x - (s.width >> 1), o.y - s.height); }); return (w.map = c);
}
export const areaAt = (x, y) => Object.keys(AREAS).find(k => { const [a, b, c, d] = AREAS[k]; return x >= a && x <= c + 1 && y >= b && y <= d + 1; }) || null;

const NPC_LOOK = {
  palace:() => person("#2b1b47", "#c8433e", "#2a5aa8", { trim:"#ffd23f", hat:"#2b1b47", brim:1 }), bukchon:() => person("#c9c4cf", "#e7a4bd", "#7d6bb5", { trim:"#ffffff" }), hongdae:() => person("#e0862a", "#2b1b47", "#5aa2f0", { trim:"#ffd23f" }),
  market:() => person("#3a2540", "#fff3e0", "#e24b44", { trim:"#e24b44", hat:"#ffffff", long:1 }), myeongdong:() => person("#7a4a2c", "#f3a7c2", "#3a2a5e", { long:1 }), hangang:() => person("#4a2c3a", "#45c07a", "#2b3350", { trim:"#ffd23f", hat:"#f0575b" }), gangnam:() => person("#241a36", "#3c4a6b", "#2b3350", { trim:"#ffffff" }), namsan:() => person("#5b3524", "#2f8f83", "#24446b", { trim:"#ffd23f", long:1 }),
};

export class Engine {
  constructor(canvas, labels, opts) {
    this.cv = canvas; this.lb = labels; this.g = canvas.getContext("2d"); this.lg = labels.getContext("2d");
    Object.assign(this, { on: opts.on, marks: {}, target: null, gems: [], keys: new Set(), stick: null, paused: true, t: opts.clock || 0, near: null, area: undefined, still: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches });
    this.w = getWorld(); this.hero = hero(opts.hero); this.p = { x: opts.x * T, y: opts.y * T, d: 0, f: 1, walk: 0 };
    if (this.hit(this.p.x, this.p.y)) this.unstick();
    this.npcs = PLACES.map(p => ({ id: p.id, x: NPC_AT[p.id][0] * T, y: NPC_AT[p.id][1] * T, img: NPC_LOOK[p.id](), name: p.who }));
    const cols = ["#f0575b", "#5aa2f0", "#ffd23f", "#45c07a", "#a673ea", "#ff9a3c", "#4fc9b4", "#f3a7c2"], hair = ["#3a2540", "#5b3524", "#241a36", "#8a5a38", "#c98a3c"];
    this.folk = Object.keys(AREAS).flatMap((a, i) => [0, 1, 2].map(j => { const at = this.spot(a); return at && { ...at, img: person(hair[(i + j * 2) % 5], cols[(i * 3 + j) % 8], ["#2a5aa8", "#3a2a5e", "#7a4a2c"][j], { long:(i + j) % 2 }), voice:{ sex:(i + j) % 2 ? "f" : "m", pitch:.92 + ((i * 3 + j) % 4) * .06 }, say: CITIZENS[(i * 3 + j) % CITIZENS.length], area: a, vx: 0, vy: 0, wait: j, d: 0, f: 1, walk: 0 }; })).filter(Boolean);
    this.foes = []; Object.keys(AREAS).forEach(a => { for (let i = 0; i < 4; i++) this.addFoe(a); });
    this.ro = new ResizeObserver(() => this.fit()); this.ro.observe(canvas.parentElement); this.fit();
    let last = performance.now(); const loop = now => { this.raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; if (!this.paused) this.step(dt); this.draw(); }; this.raf = requestAnimationFrame(loop);
  }
  destroy() { cancelAnimationFrame(this.raf); this.ro.disconnect(); }
  fit() {
    const r = this.cv.parentElement.getBoundingClientRect(), real = window.devicePixelRatio || 1, dpr = Math.min(2, real), s = this.s = r.width < 700 ? Math.max(1, Math.round(1.5 * real) / real) : r.width > 1700 ? 3 : 2; // whole device pixels keep the art crisp
    this.vw = Math.max(1, Math.ceil(r.width / s)); this.vh = Math.max(1, Math.ceil(r.height / s)); this.cv.width = this.vw; this.cv.height = this.vh; this.cv.style.width = this.vw * s + "px"; this.cv.style.height = this.vh * s + "px";
    this.lb.width = r.width * dpr; this.lb.height = r.height * dpr; this.lb.style.width = r.width + "px"; this.lb.style.height = r.height + "px"; this.dpr = dpr;
  }
  hit(x, y) { const S = this.w.solid, W = MW * 2; for (const [a, b] of [[-5, -5], [4, -5], [-5, 0], [4, 0]]) if (S[((y + b) >> 3) * W + ((x + a) >> 3)]) return true; return false; }
  // A random reachable place inside an area, away from the player and other marks
  spot(area, avoid = [], box) {
    const [a, b, c, d] = box || AREAS[area]; let best = null;
    for (let i = 0; i < 260; i++) { const x = a + 1 + Math.random() * (c - a - 1), y = b + 1 + Math.random() * (d - b - 1), X = x * T, Y = y * T; if (x < 1 || y < 1 || x > MW - 2 || y > MH - 2) continue; if (!this.w.reach[Math.floor(y * 2) * MW * 2 + Math.floor(x * 2)] || this.hit(X, Y)) continue; best = best || { x: X, y: Y }; if (Math.hypot(X - this.p.x, Y - this.p.y) < 44) continue; if (avoid.every(o => Math.hypot(o.x - X, o.y - Y) > 40) && Object.values(NPC_AT).every(n => Math.hypot(n[0] * T - X, n[1] * T - Y) > 40)) return { x: X, y: Y }; }
    return best;
  }
  unstick() { for (let r = 0; r < 60; r++) for (let a = 0; a < 16; a++) { const x = this.p.x + Math.cos(a / 16 * 6.283) * r * 8, y = this.p.y + Math.sin(a / 16 * 6.283) * r * 8; const i = (y >> 3) * MW * 2 + (x >> 3); if (!this.hit(x, y) && this.w.reach[i]) { this.p.x = x; this.p.y = y; return; } } }
  addFoe(area) { const at = this.spot(area, this.foes || []); if (at) this.foes.push({ ...at, hx: at.x, hy: at.y, area, k: Math.floor(Math.random() * 6), vx: 0, vy: 0, wait: Math.random() * 2, cool: 0 }); }
  removeFoe(f) { this.foes = this.foes.filter(o => o !== f); setTimeout(() => { if (this.w) this.addFoe(f.area); }, 25000); }
  calm() { this.foes.forEach(f => { if (Math.hypot(f.x - this.p.x, f.y - this.p.y) < 90) f.cool = 4; }); }
  setGems(tag, list, area, box) { this.gems = this.gems.filter(o => o.tag !== tag); list.forEach((w, i) => { const at = this.spot(area, this.gems, box); if (at) this.gems.push({ ...at, tag, word: w[0], en: w[1], k: i % GEMS.length }); }); }
  go(x, y) { this.p.x = x * T; this.p.y = y * T; if (this.hit(this.p.x, this.p.y)) this.unstick(); this.calm(); }
  callMagpie(v) { this.bird = v ? { x: this.p.x - 60, y: this.p.y - 60 } : null; }

  step(dt) {
    const p = this.p; this.t += dt;
    let dx = 0, dy = 0; const k = this.keys; if (k.has("L")) dx--; if (k.has("R")) dx++; if (k.has("U")) dy--; if (k.has("D")) dy++; if (this.stick) { dx = this.stick.x; dy = this.stick.y; }
    const m = Math.hypot(dx, dy); p.moving = m > .15;
    if (p.moving) { const v = 78 * dt * Math.min(1, m) / m; if (!this.hit(p.x + dx * v, p.y)) p.x += dx * v; if (!this.hit(p.x, p.y + dy * v)) p.y += dy * v; p.d = Math.abs(dx) > Math.abs(dy) ? 2 : dy < 0 ? 1 : 0; if (Math.abs(dx) > .2) p.f = dx < 0 ? -1 : 1; p.walk += dt * 8; } else p.walk = 0;
    const roam = (o, sp, home) => { o.wait -= dt; if (o.wait < 0) { const a = Math.random() * 6.283, go = Math.random() < .65; o.vx = go ? Math.cos(a) * sp : 0; o.vy = go ? Math.sin(a) * sp : 0; o.wait = 1 + Math.random() * 2.5; } const x = o.x + o.vx * dt, y = o.y + o.vy * dt; if (!this.hit(x, y) && (!home || Math.hypot(x - o.hx, y - o.hy) < 70)) { o.x = x; o.y = y; } else o.wait = 0; };
    this.folk.forEach(o => { roam(o, 20); const mv = o.vx || o.vy; o.walk = mv ? o.walk + dt * 5 : 0; if (mv) { o.d = Math.abs(o.vx) > Math.abs(o.vy) ? 2 : o.vy < 0 ? 1 : 0; o.f = o.vx < 0 ? -1 : 1; } });
    for (const o of this.foes) { o.cool -= dt; const d = Math.hypot(p.x - o.x, p.y - o.y); if (d < 58 && o.cool <= 0 && d > 1) { const v = 30 * dt / d, x = o.x + (p.x - o.x) * v, y = o.y + (p.y - o.y) * v; if (!this.hit(x, y)) { o.x = x; o.y = y; } } else roam(o, 16, true); if (d < 13 && o.cool <= 0) { this.on.foe(o); return; } }
    if (this.bird) { const b = this.bird, d = Math.hypot(p.x + 14 - b.x, p.y - 26 - b.y); if (d > 2) { b.x += (p.x + 14 - b.x) * dt * 3; b.y += (p.y - 26 - b.y) * dt * 3; } }
    const a = areaAt(p.x / T, p.y / T); if (a !== this.area) { this.area = a; this.on.area(a); }
    let near = null, best = 30; const see = (o, kind, r = 26) => { const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < Math.min(r, best)) { best = d; near = { kind, o }; } };
    this.gems.forEach(o => see(o, "gem", 18)); this.npcs.forEach(o => see(o, "npc", 28)); if (!near) { Object.entries(STATIONS).forEach(([id, [x, y]]) => see({ x: x * T, y: y * T + 6, id }, "station", 30)); see({ x: 103 * T, y: 54 * T + 8 }, "shop", 28); see({ x: 8 * T, y: 35 * T + 8 }, "arcade", 32); } if (!near) this.folk.forEach(o => see(o, "folk", 22));
    if (near?.o !== this.near?.o && !(near && this.near && near.kind === this.near.kind && near.o.id && near.o.id === this.near.o.id)) { this.near = near; this.on.near(near); }
  }

  draw() {
    const { g, w, vw, vh, p, s } = this, art = w.art; if (!vw) return;
    const cx = this.cx = Math.round(Math.max(0, Math.min(MW * T - vw, p.x - vw / 2))), cy = this.cy = Math.round(Math.max(0, Math.min(MH * T - vh, p.y - 12 - vh / 2))), tick = this.still ? 0 : performance.now() / 1000;
    g.imageSmoothingEnabled = false; g.fillStyle = "#5a9e3f"; g.fillRect(0, 0, vw, vh); g.drawImage(w.ground, cx, cy, vw, vh, 0, 0, vw, vh);
    for (let y = cy >> 4; y <= (cy + vh) >> 4; y++) for (let x = cx >> 4; x <= (cx + vw) >> 4; x++) if (w.g[y * MW + x] === G.water && (x * 7 + y * 13 + Math.floor(tick * 1.6)) % 9 === 0 && w.g[(y - 1) * MW + x] === G.water) { g.fillStyle = "rgba(214,240,255,.75)"; const ox = x * T - cx + (y * 5) % 8, oy = y * T - cy + 6; g.fillRect(ox, oy, 6, 1); g.fillRect(ox + 2, oy + 1, 7, 1); }
    const list = []; for (const o of w.objs) { const i = art[o.s], hw = i.width / 2; if (o.x + hw < cx || o.x - hw > cx + vw || o.y < cy || o.y - i.height > cy + vh) continue; list.push({ y: o.y - (o.s === "mat" ? 40 : 3), o, i }); }
    const actor = (o, img, me) => { if (o.x < cx - 20 || o.x > cx + vw + 20 || o.y < cy - 4 || o.y > cy + vh + 30) return; list.push({ y: o.y, a: o, img, me }); };
    actor(p, this.hero, true); this.npcs.forEach(o => { o.d = 0; o.f = p.x < o.x ? -1 : 1; if (Math.hypot(o.x - p.x, o.y - p.y) < 40 && Math.abs(o.x - p.x) > Math.abs(o.y - p.y)) o.d = 2; actor(o, o.img); }); this.folk.forEach(o => actor(o, o.img));
    this.foes.forEach(o => { if (Math.abs(o.x - cx - vw / 2) < vw && Math.abs(o.y - cy - vh / 2) < vh) list.push({ y: o.y, foe: o }); }); this.gems.forEach(o => list.push({ y: o.y, gem: o }));
    list.sort((a, b) => a.y - b.y);
    for (const e of list) {
      if (e.i) { const x = e.o.x - (e.i.width >> 1), y = e.o.y - e.i.height + (e.o.float ? Math.round(Math.sin(tick + e.o.float) * 1.5) : 0); const hide = e.i.height > 40 && e.y > p.y && p.x > x + 4 && p.x < x + e.i.width - 4 && p.y - 10 > y; if (hide) g.globalAlpha = .45; g.drawImage(e.i, x - cx, y - cy); g.globalAlpha = 1; }
      else if (e.a) { const o = e.a, pose = o.walk ? [1, 0, 2, 0][Math.floor(o.walk) % 4] : 0, x = Math.round(o.x - cx), y = Math.round(o.y - cy) - 22; g.save(); g.translate(x, y); if (o.d === 2 && o.f < 0) g.scale(-1, 1); g.drawImage(e.img, pose * 20, o.d * 24, 20, 24, -10, 0, 20, 24); g.restore(); }
      else if (e.foe) { const o = e.foe, i = art["gob" + o.k], f = Math.floor(tick * 3 + o.k) % 2; if (o.cool > 0 && Math.floor(tick * 8) % 2) g.globalAlpha = .4; g.drawImage(i, f * 20, 0, 20, 22, Math.round(o.x - cx) - 10, Math.round(o.y - cy) - 20, 20, 22); g.globalAlpha = 1; }
      else { const o = e.gem, i = art["gem" + o.k], b = Math.round(Math.sin(tick * 3 + o.k) * 2); g.fillStyle = "rgba(24,16,48,.3)"; g.fillRect(Math.round(o.x - cx) - 6, Math.round(o.y - cy) - 2, 12, 3); g.drawImage(i, Math.round(o.x - cx) - 9, Math.round(o.y - cy) - 24 + b); }
    }
    if (this.bird) { const b = this.bird; g.drawImage(art.magpie, Math.round(b.x - cx) - 10, Math.round(b.y - cy) - 9 + Math.round(Math.sin(tick * 6) * 2)); }
    /* evening: 10-minute day, lamps glow after dark */
    const day = (this.t % 600) / 600, nt = this.night = Math.max(0, Math.min(1, day < .55 ? 0 : day < .65 ? (day - .55) * 10 : day < .92 ? 1 : (1 - day) / .08));
    if (nt > 0) { g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(${Math.round(255 - 135 * nt)},${Math.round(255 - 130 * nt)},${Math.round(255 - 55 * nt)},1)`; g.fillRect(0, 0, vw, vh); g.globalCompositeOperation = "screen"; for (const e of list) if (e.o?.glow) { const x = e.o.x - cx + 4, y = e.o.y - cy - 30, gr = g.createRadialGradient(x, y, 2, x, y, 38); gr.addColorStop(0, `rgba(255,205,110,${.75 * nt})`); gr.addColorStop(1, "rgba(255,180,80,0)"); g.fillStyle = gr; g.fillRect(x - 38, y - 38, 76, 76); } g.globalCompositeOperation = "source-over"; }
    this.drawLabels(s, cx, cy, tick);
  }
  drawLabels(s, cx, cy, tick) {
    const L = this.lg, d = this.dpr, W = this.lb.width / d, H = this.lb.height / d; L.setTransform(d, 0, 0, d, 0, 0); L.clearRect(0, 0, W, H); L.textAlign = "center"; L.textBaseline = "middle"; L.lineJoin = "round";
    const text = (t, x, y, col, size = 15) => { L.font = `700 ${size}px Galmuri, "Apple SD Gothic Neo", sans-serif`; L.lineWidth = 5; L.strokeStyle = "#2b1b47"; L.strokeText(t, x, y); L.fillStyle = col; L.fillText(t, x, y); };
    this.gems.forEach(o => { const x = (o.x - cx) * s, y = (o.y - cy - 31) * s; if (x < -60 || x > W + 60 || y < -20 || y > H + 80) return; L.font = '700 17px Galmuri, "Apple SD Gothic Neo", sans-serif'; const w = L.measureText(o.word).width + 18; L.fillStyle = "#2b1b47"; L.fillRect(x - w / 2 - 3, y - 15, w + 6, 30); L.fillStyle = "#fffdf6"; L.fillRect(x - w / 2, y - 12, w, 24); L.fillStyle = "#2b1b47"; L.fillText(o.word, x, y + 1); });
    this.npcs.forEach(o => { const x = (o.x - cx) * s, y = (o.y - cy) * s; if (x < -80 || x > W + 80 || y < -20 || y > H + 90) return; text(o.name, x, y - 25 * s, "#fff", 14); const m = this.marks[o.id]; if (m) { const b = Math.sin(tick * 4) * 3, yy = y - 25 * s - 29 + b; L.fillStyle = "#2b1b47"; L.fillRect(x - 13, yy - 15, 26, 30); L.fillStyle = m === "!" ? "#ffd23f" : m === "?" ? "#7be08a" : "#d5d8ea"; L.fillRect(x - 10, yy - 12, 20, 24); L.fillStyle = "#2b1b47"; L.font = "700 18px Galmuri, sans-serif"; L.fillText(m, x, yy + 1); } });
    if (this.target) { // arrow at the edge of the screen towards the current goal
      const x = (this.target[0] * T - cx) * s, y = (this.target[1] * T - cy - 14) * s, mx = W / 2, my = H / 2; if (x < 20 || x > W - 20 || y < 60 || y > H - 20) { const a = Math.atan2(y - my, x - mx), rx = W / 2 - 34, ry = H / 2 - (W < 700 ? 150 : 90), k = Math.min(Math.abs(rx / (Math.cos(a) || .001)), Math.abs(ry / (Math.sin(a) || .001))); L.save(); L.translate(mx + Math.cos(a) * k, my + Math.sin(a) * k); L.rotate(a); L.beginPath(); L.moveTo(18, 0); L.lineTo(-9, -14); L.lineTo(-3, 0); L.lineTo(-9, 14); L.closePath(); L.lineWidth = 6; L.strokeStyle = "#2b1b47"; L.stroke(); L.fillStyle = "#ffd23f"; L.fill(); L.restore(); }
    }
  }
}
