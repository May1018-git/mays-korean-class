import { useEffect, useRef } from "react";

// All pixel art on the site is drawn here from text grids: one letter = one colour, "." = empty.
export const C = {
  K:"#2b1b47", W:"#ffffff", C:"#ffe9c7", O:"#ff9a3c", D:"#c9601f", Y:"#ffd23f", y:"#e0a020",
  G:"#5cc04f", g:"#2d7d46", B:"#5aa2f0", b:"#2a5aa8", R:"#f0575b", r:"#b8323f", P:"#ff9ec4",
  V:"#9d7fea", v:"#5b3fae", N:"#a8683c", n:"#6b3b23", S:"#ffd3ad", L:"#d5d8ea", l:"#9aa0c0",
  H:"#4a2c3a", T:"#4fc9b4", t:"#24897b",
};
export const mirror = rows => rows.map(r => r + [...r].reverse().join(""));

/* ── CHARACTERS (16×20, last 3 rows are the legs) ─────────────────── */
export const CHARACTERS = [
  {id:"tiger", ko:"호랑이 토리", en:"Tori the Tiger", desc:"용감하지만 곶감은 무서워해요", descEn:"Brave, but scared of dried persimmons",
   leg:"O", body:mirror([
    ".KK.....","KOOK.KKK","KOPOKOOO","KOOOOOOK",".KOOOOOO",".KOKOOOK","KOOOOOOO","KKOOOKOO","KOOOOKOO","KKPPOOCC",
    ".KPPOCCK","..KKOCCC","...KKKKK","..KOOOCC",".KOKOCCC",".KKOOCCC","...KKCCC"])},
  {id:"hanbok", ko:"한복 하나", en:"Hana in Hanbok", desc:"새 단어를 모으는 게 취미예요", descEn:"Collects new words for fun",
   leg:"W", body:mirror([
    "........","...KKKKK","..KHHHHH",".KHHHHHH",".KHHHHSS",".KHHSSSS",".KHSSSSS",".KHSSKSS",".KHSSKSS",".KHPPSSS",
    "..KSSSSR","...KKSSS","..KYYYWR",".KYYYYWR",".KSKRRRR","..KRRRRR",".KRRRRRR"]), extra:[[11,3,3,2,"R"],[12,2,1,1,"R"]]},
  {id:"dokkaebi", ko:"도깨비 깨비", en:"Kkaebi the Goblin", desc:"방망이로 단어를 뚝딱 만들어요", descEn:"Makes words with a magic club",
   leg:"T", body:mirror([
    ".......K","......KY","..KK.KYY",".KRRKKYY","KRRRRRRR","KRRRRRRR","KRRTTTTT",".KRTTKTT",".KTTTKTT",".KTPPTTT",
    "..KTTTKW","...KKTTT","..KTTTTT",".KTTTTTT",".KTKTTTT","..KKYYKY","...KYKYY"]), extra:[[14,8,2,5,"N"],[14,7,1,1,"K"],[15,9,1,1,"Y"],[14,11,1,1,"Y"],[13,13,2,1,"n"]]},
  {id:"gimbap", ko:"김밥 용사", en:"Gimbap Hero", desc:"배고픈 단어를 구하러 왔어요", descEn:"Here to rescue hungry words",
   leg:"K", body:mirror([
    ".....KKK","...KKKKK","..KKWWWW",".KKWWWWY",".KWWWGYY","KKWWOGYY","KKWWORRR","KKWWWWWW","KKWWWKWW","KKWWWKWW",
    "KKWPPWWW",".KWWWWWR",".KKWWWWW","rRKKWWWW","rRRKKKKK","rRRRKKKK",".rRRKKKK"])},
  {id:"seonbi", ko:"선비 몽룡", en:"Mongnyong the Scholar", desc:"책만 보면 눈이 반짝여요", descEn:"Eyes sparkle at any book",
   leg:"W", body:mirror([
    "...KKKKK","...KHHHH","...KHHHH","...KRRRR","KKKKKKKK","KHHHHHHH",".KKSSSSS",".KSSSKSS",".KSSSKSS",".KSPPSSS",
    "..KSSSSH","...KKSSS","..KBBBWW",".KBBBBBW",".KSKBBBW","..KBBBBB","..KBBBBB"]), extra:[[11,13,4,3,"C"],[11,13,1,3,"N"],[12,14,2,1,"K"]]},
];
export const characterOf = id => CHARACTERS.find(c => c.id === id) || CHARACTERS[0];

/* ── ICONS (12×12) ────────────────────────────────────────────────── */
const ICONS = {
  home:["............",".....KK.....","....KRRK....","...KRRRRK...","..KRRRRRRK..",".KRRRRRRRRK.","KKKKKKKKKKKK",".KCCCCCCCCK.",".KCBBCNNCCK.",".KCBBCNNCCK.",".KCCCCNYCCK.",".KKKKKKKKKK."],
  preply:["..K......K..",".KWK....KWK.","KKKKKKKKKKKK","KRRRRRRRRRRK","KRRRRRRRRRRK","KKKKKKKKKKKK","KWWLLWWLLWWK","KWWLLWWLLWWK","KWWWWWWWWWWK","KWLLWWYYWWWK","KWLLWWYYWWWK","KKKKKKKKKKKK"],
  sheets:["....KKKK....","..KKYYYYKK..",".KNKKKKKKNK.",".KNWWWWWWNK.",".KNWRWLLWNK.",".KNWWWWWWNK.",".KNWGWLLWNK.",".KNWWWWWWNK.",".KNWBWLLWNK.",".KNWWWWWWNK.",".KNNNNNNNNK.",".KKKKKKKKKK."],
  mat:["............",".KKKKKKKKKK.","KNNNNNNNNNNK","KNyNNNNNNyNK","KNyNNNNNNyNK","KKKKKYYKKKKK","KNyNKYYKNyNK","KNyNNKKNNyNK","KNyNNNNNNyNK","KNyNNNNNNyNK","KKKKKKKKKKKK","............"],
  matOpen:[".KKKKKKKKKK.","KnnnnnnnnnnK","KnnnnnnnnnnK","KKYKYWYKYYKK","KYYYYYYYWYYK","KKKKKYYKKKKK","KNyNKYYKNyNK","KNyNNKKNNyNK","KNyNNNNNNyNK","KNyNNNNNNyNK","KKKKKKKKKKKK","............"],
  tb:["............",".KKKKKKKKK..","KBBBBBBBBBK.","KBKBBYYBBBK.","KBKBYYYYBBK.","KBKBBYYBBBK.","KBKBBBBBBBK.","KBKBBBBBBBK.","KBKKKKKKKKK.","KBWWWWWWWWK.","KBBBBBBBBBK.",".KKKKKKKKK.."],
  voc:["..KKKKKKKKK.",".KNCCCCCCNK.",".KNCCCCCCK..","..KCRRRRCK..","..KCCCRRCK..","..KCCCRRCK..","..KCCCCCCK..","..KCLLLLCK..","..KCCCCCCK..",".KKCLLLCCK..","KNCCCCCCNK..","KKKKKKKKK..."],
  flash:["............","...KKKKKKK..","...KVVVVVK..",".KKKKKKKVK..",".KWWWWWKVK..",".KWRWRWKVK..",".KWRRRWKVK..",".KWWRWWKVK..",".KWWWWWKVK..",".KWWWWWKKK..",".KKKKKKK....","............"],
  ann:[".........K..","........KRK.","......KKRRK.","..KKKKWWRRK.",".KRRWWWWRRKY",".KRRWWWWRRK.",".KRRWWWWRRKY",".KRRWWWWRRK.","..KKKKWWRRK.","..KRK.KKRRK.","..KRRK..KRK.","...KK....K.."],
  game:["............","............","..KKKKKKKK..",".KVVVVVVVVK.","KVVKVVVVRVVK","KVKKKVVYVGVK","KVVKVVVVBVVK","KVVVVVVVVVVK","KVVVKKKKVVVK","KVVK....KVVK",".KK......KK.","............"],
  students:["............","...KKK......","..KHHHK.KKK.","..KSSSKKNNNK","..KSSSKKSSSK","...KKK.KSSSK","..KRRRK.KKK.",".KRRRRRKBBBK",".KRRRRRKBBBB",".KRRRRRKBBBB",".KKKKKKKKKKK","............"],
  stats:["............",".........KK.","........KYYK","........KYYK",".....KK.KYYK","....KTTKKYYK","....KTTKKYYK",".KK.KTTKKYYK","KRRKKTTKKYYK","KRRKKTTKKYYK","KRRKKTTKKYYK","KKKKKKKKKKKK"],
  coin:["............","...KKKKKK...","..KYYYYYYK..",".KYYWWYYYyK.",".KYWYYYYYyK.",".KYWKKKKYyK.",".KYYYYYKYyK.",".KYYYYYKYyK.",".KYYYYYKyyK.","..KYYYYyyK..","...KKKKKK...","............"],
  clock:["............","...KKKKKK...","..KWWWWWWK..",".KWWWKWWWWK.",".KWWWKWWWWK.",".KWWWKWWWWK.",".KWWWKKKWWK.",".KWWWWWWWWK.",".KWWWWWWWWK.","..KWWWWWWK..","...KKKKKK...","............"],
  heart:["............",".KKK...KKK..","KRRRK.KRRRK.","KRWRRKRRRRK.","KRRRRRRRRRK.","KRRRRRRRRRK.",".KRRRRRRRK..","..KRRRRRK...","...KRRRK....","....KRK.....",".....K......","............"],
};

/* ── JAMO BLOCKS (8×8) ────────────────────────────────────────────── */
const JAMO = [
  ["KKKKK","....K","....K","....K","....K"], // ㄱ
  ["K....","K....","K....","K....","KKKKK"], // ㄴ
  ["KKKKK","K...K","K...K","K...K","KKKKK"], // ㅁ
  ["..K..","..K..",".K.K.","K...K","K...K"], // ㅅ
  [".KKK.","K...K","K...K","K...K",".KKK."], // ㅇ
  ["..K..","..K..","..KKK","..K..","..K.."], // ㅏ
];

export const grid = (ctx, rows, x, y, s = 1) => {
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
    const c = C[rows[j][i]];
    if (c) { ctx.fillStyle = c; ctx.fillRect(x + i * s, y + j * s, s, s); }
  }
};
const rect = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

// step: 0 = standing, 1/2 = the two walking poses
const drawChar = (ctx, id, x, y, step = 0) => {
  const ch = characterOf(id), bob = step === 2 ? 1 : 0;
  const leg = (lx, up) => { rect(ctx, C.K, lx, y + 16 - up, 4, 4); rect(ctx, C[ch.leg], lx + 1, y + 16 - up, 2, 3); };
  leg(x + 4, step === 1 ? 1 : 0); leg(x + 8, step === 2 ? 1 : 0);
  grid(ctx, ch.body, x, y + bob);
  (ch.extra || []).forEach(([ex, ey, w, h, c]) => rect(ctx, C[c], x + ex, y + ey + bob, w, h));
};

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ── COMPONENTS ───────────────────────────────────────────────────── */
export function PixelIcon({ name, size = 24, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    ctx.clearRect(0, 0, 12, 12);
    grid(ctx, ICONS[name] || ICONS.coin, 0, 0);
  }, [name]);
  return <canvas ref={ref} width={12} height={12} aria-hidden="true" className={`px-art ${className}`} style={{ width: size, height: size }} />;
}

export function PixelChar({ id, scale = 3, walk = false, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    const paint = s => { ctx.clearRect(0, 0, 16, 21); drawChar(ctx, id, 0, 0, s); };
    paint(0);
    if (!walk || reducedMotion()) return;
    let n = 0;
    const iv = setInterval(() => paint([1, 0, 2, 0][n++ % 4]), 160);
    return () => clearInterval(iv);
  }, [id, walk]);
  return <canvas ref={ref} width={16} height={21} aria-hidden="true" className={`px-art ${className}`} style={{ width: 16 * scale, height: 21 * scale }} />;
}

const SEASONS = {
  spring: { sky:["#8fd8f5","#aee5f5","#cdeff2","#ffe6ee"], far:"#a9b8ec", mid:"#7fc4a0", leaf:["#ff9ec4","#ffc4db"], grass:"#6cc458", grass2:"#4a9c46", fall:"#ffc4db" },
  summer: { sky:["#5ec3f2","#83d3f5","#a9e2f5","#d2f2ee"], far:"#7fa8e0", mid:"#4fae7c", leaf:["#3f9a4c","#6cc458"], grass:"#5cc04f", grass2:"#2d7d46" },
  autumn: { sky:["#8d7be0","#b48ae0","#e39ac0","#ffc49a"], far:"#7c5fbd", mid:"#8f5a8c", leaf:["#e8742c","#ffb03b"], grass:"#d59a3f", grass2:"#a3632c", fall:"#ffb03b" },
  winter: { sky:["#6f8fdc","#8fadea","#b5cbf2","#dfe9fa"], far:"#93a5de", mid:"#6d86bd", leaf:["#f4f8ff","#cddcf5"], grass:"#ffffff", grass2:"#cfdcf2", fall:"#ffffff" },
  night:  { sky:["#1b1440","#271c57","#38276f","#523889"], far:"#3a2b72", mid:"#2c215c", leaf:["#336070","#4f8f8c"], grass:"#4d8a6a", grass2:"#2f5f52", stars:true },
};
export const seasonNow = () => ["winter","winter","spring","spring","spring","summer","summer","summer","autumn","autumn","autumn","winter"][new Date().getMonth()];

const hanok = (ctx, x, y) => { // 30×20, y = ground line
  rect(ctx, C.K, x - 2, y - 14, 34, 1); rect(ctx, "#4b5a86", x, y - 18, 30, 4); rect(ctx, "#66779f", x + 3, y - 20, 24, 2); rect(ctx, "#4b5a86", x - 3, y - 15, 2, 1); rect(ctx, "#4b5a86", x + 31, y - 15, 2, 1);
  for (let i = 0; i < 30; i += 3) rect(ctx, "#36426a", x + i, y - 17, 1, 3);
  rect(ctx, C.C, x + 2, y - 13, 26, 11); rect(ctx, C.n, x, y - 2, 30, 2);
  [2, 10, 19, 27].forEach(i => rect(ctx, C.n, x + i, y - 13, 1, 11));
  rect(ctx, C.N, x + 12, y - 11, 6, 9); rect(ctx, "#fff6da", x + 13, y - 10, 4, 5); rect(ctx, C.N, x + 15, y - 10, 1, 5);
  rect(ctx, "#fff6da", x + 5, y - 10, 3, 4); rect(ctx, "#fff6da", x + 22, y - 10, 3, 4);
};
const tree = (ctx, x, y, s, [dark, light], big) => {
  const r = big ? 8 : 6;
  rect(ctx, C.n, x - 1, y - r, 3, r);
  rect(ctx, dark, x - r, y - r * 2 - 2, r * 2 + 1, r + 2); rect(ctx, dark, x - r + 2, y - r * 2 - 5, r * 2 - 3, r + 7);
  rect(ctx, light, x - r + 2, y - r * 2 - 2, r - 2, 2); rect(ctx, light, x - r + 4, y - r * 2 - 4, r - 2, 2); rect(ctx, light, x + 1, y - r * 2 + 1, r - 3, 2);
};
const block = (ctx, x, y, k) => {
  rect(ctx, C.K, x, y, 11, 11); rect(ctx, C.Y, x + 1, y + 1, 9, 9); rect(ctx, "#fff0a8", x + 1, y + 1, 9, 1); rect(ctx, C.y, x + 1, y + 9, 9, 1);
  grid(ctx, JAMO[k % JAMO.length], x + 3, y + 3);
};

function paintScene(ctx, w, h, f, o) {
  const S = SEASONS[o.season] || SEASONS.spring, gh = o.ground, gy = h - gh;
  S.sky.forEach((c, i) => rect(ctx, c, 0, Math.floor(gy * i / 4), w, Math.ceil(gy / 4) + 1));
  if (S.stars) { for (let i = 0; i < w / 5; i++) if ((i + (f >> 3)) % 9) rect(ctx, i % 4 ? "#cfc4ff" : "#fff3b8", (i * i * 7 + i * 37) % w, (i * i * 3 + i * 11) % Math.max(8, gy - 10), 1, 1); rect(ctx, "#fff3b8", w - 24, 6, 8, 8); rect(ctx, S.sky[0], w - 27, 4, 7, 7); }
  else rect(ctx, "#fff3b8", w - 26, 6, 9, 9);
  for (let i = 0; i < Math.ceil(w / 60) + 1; i++) { // clouds
    const span = w + 40, x = ((i * 67 + f * (0.12 + (i % 3) * 0.05)) % span) - 30, y = 5 + (i * 13) % Math.max(6, gy * 0.35);
    ctx.globalAlpha = S.stars ? 0.16 : 0.85; rect(ctx, "#fff", x, y + 3, 22, 4); rect(ctx, "#fff", x + 4, y, 11, 4); ctx.globalAlpha = 1;
  }
  for (let x = 0; x < w; x += 2) { // two layers of hills
    const a = Math.min(gy * 0.5, 46), b = Math.min(gy * 0.32, 26);
    const y1 = a * (0.62 + 0.24 * Math.sin(x / 23) + 0.14 * Math.sin(x / 9 + 2)); rect(ctx, S.far, x, gy - y1, 2, y1);
    if (o.season === "winter" && y1 > a * 0.8) rect(ctx, "#fff", x, gy - y1, 2, 2);
    const y2 = b * (0.55 + 0.3 * Math.sin(x / 31 + 4) + 0.15 * Math.sin(x / 7)); rect(ctx, S.mid, x, gy - y2, 2, y2);
  }
  const gap = o.full ? 58 : 46;
  for (let x = 20, i = 0; x < w + 10; x += gap, i++) if (!(o.hanok != null && Math.abs(x - o.hanok - 15) < 26) && !(o.item && Math.abs(x - o.itemX) < 24)) tree(ctx, x + (i * 7) % 11, gy, 1, S.leaf, i % 2);
  if (o.hanok != null) hanok(ctx, o.hanok, gy);
  rect(ctx, S.stars ? "#54395a" : "#b87a4a", 0, gy, w, gh); // ground
  for (let x = 0; x < w; x += 8) for (let y = gy + 5; y < h; y += 5) rect(ctx, S.stars ? "#412b49" : "#93592f", x + ((y * 3) % 8), y, 3, 1);
  rect(ctx, S.grass, 0, gy, w, 3); for (let x = 0; x < w; x += 4) rect(ctx, S.grass2, x + ((x * 7) % 3), gy + 3, 2, 1);
  for (let x = 6; x < w; x += 19) { rect(ctx, S.grass, x, gy - 1, 1, 1); rect(ctx, S.grass, x + 2, gy - 1, 1, 1); }
  if (o.full) for (let i = 0; i < 6; i++) { // floating jamo blocks, kept to the sides of the login card
    const side = i % 2 ? w - 24 - (i * 17) % Math.max(20, w * 0.16) : 12 + (i * 23) % Math.max(20, w * 0.16);
    block(ctx, Math.round(side), Math.round(gy * (0.3 + 0.2 * (i >> 1)) + Math.sin(f / 9 + i) * 2), i);
  }
  if (o.item) {
    const x = o.itemX, y = Math.round(gy - 32 + Math.sin(f / 7) * 1.5);
    rect(ctx, C.K, x - 9, gy - 5, 18, 5); rect(ctx, C.L, x - 8, gy - 4, 16, 4); rect(ctx, C.l, x - 8, gy - 2, 16, 2);
    grid(ctx, ICONS[o.item], x - 12, y, 2);
    if (f % 24 < 12) { rect(ctx, "#fff", x - 16, y + 2, 1, 3); rect(ctx, "#fff", x - 17, y + 3, 3, 1); } else { rect(ctx, "#fff", x + 15, y + 12, 1, 3); rect(ctx, "#fff", x + 14, y + 13, 3, 1); }
  }
  if (o.walkers) o.walkers.forEach((id, i) => {
    const span = w + 30, x = Math.round((f * 0.45 + i * (span / o.walkers.length)) % span) - 20;
    drawChar(ctx, id, x, gy - 19, [1, 0, 2, 0][((f >> 1) + i) % 4]);
  });
  if (o.avatar) { // walks in from the left, then waits
    const to = o.avatarX, x = Math.min(to, Math.round(-16 + f * 2));
    drawChar(ctx, o.avatar, x, gy - 19 - (x === to && f % 40 < 3 ? 2 : 0), x < to ? [1, 0, 2, 0][f % 4] : 0);
  }
  if (S.fall) for (let i = 0; i < w / 9; i++) {
    const y = (i * 29 + f * (0.35 + (i % 3) * 0.12)) % gy; rect(ctx, S.fall, (i * 41 + Math.sin((f + i * 9) / 14) * 5 + w) % w, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2);
  }
}

// Fills its parent. opts: season, item (icon name), avatar, walkers, hanok, full
export function PixelScene({ scale = 3, season = "spring", item, avatar, walkers, house, full = false }) {
  const ref = useRef(null);
  const crew = walkers?.join();
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext("2d");
    let w = 0, h = 0, f = 0, last = 0, raf = 0;
    const still = reducedMotion();
    const paint = () => {
      const ground = full ? 18 : 9, right = w - Math.max(34, w * 0.13);
      paintScene(ctx, w, h, still ? 400 : f, { season, item, avatar, walkers: crew?.split(","), full, ground, itemX: Math.round(right), avatarX: Math.min(16, Math.round(w * 0.06)) , hanok: house ? Math.round(full ? w * 0.8 : right - 62) : null });
    };
    const fit = () => {
      const r = cv.parentElement.getBoundingClientRect();
      const nw = Math.max(1, Math.ceil(r.width / scale)), nh = Math.max(1, Math.ceil(r.height / scale));
      if (nw === w && nh === h) return;
      w = cv.width = nw; h = cv.height = nh; paint();
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(cv.parentElement);
    const loop = t => { raf = requestAnimationFrame(loop); if (t - last < 80) return; last = t; f++; paint(); };
    if (!still) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [scale, season, item, avatar, crew, house, full]);
  return <canvas ref={ref} aria-hidden="true" className="px-art px-scene" />;
}
