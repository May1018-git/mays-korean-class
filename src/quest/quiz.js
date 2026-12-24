import { WORDS } from "./words";
import { placeOf } from "./content";

export const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ALL = Object.fromEntries(Object.entries(WORDS).map(([l, t]) => [l, Object.values(t).flat()]));

let audio; const mute = { get v() { try { return localStorage.getItem("mkc:mute") === "1"; } catch { return false; } }, set v(x) { try { localStorage.setItem("mkc:mute", x ? "1" : "0"); } catch { /* fine */ } } };
export { mute };
export const sfx = name => {
  if (mute.v) return;
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === "suspended") audio.resume(); const t0 = audio.currentTime;
    ({ ok:[[660, 0], [880, .08]], bad:[[200, 0], [150, .1]], pick:[[880, 0], [1175, .06]], talk:[[520, 0]], win:[[523, 0], [659, .1], [784, .2], [1047, .3]], start:[[330, 0], [262, .09], [392, .18]] }[name] || []).forEach(([f, at]) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = "square"; o.frequency.value = f; g.gain.setValueAtTime(.05, t0 + at); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + .14); o.connect(g); g.connect(audio.destination); o.start(t0 + at); o.stop(t0 + at + .15); }); } catch { /* sound is optional */ }
};
const voice = () => window.speechSynthesis?.getVoices().find(v => /^ko/i.test(v.lang));
export const canSpeak = () => !mute.v && !!voice();
export const speak = (t, force) => { if ((mute.v && !force) || !window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(t); u.lang = "ko-KR"; const v = voice(); if (v) u.voice = v; u.rate = .85; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); };

/* Words for a fight: this place's words, the student's level, and words they got wrong before. */
export function makeDeck({ level, place, words, n }) {
  const here = placeOf(place)?.words || [], base = ALL[level] || ALL["초급"], known = [...here, ...base];
  const weak = Object.entries(words).filter(([, v]) => v[2] > 0).map(([w]) => known.find(k => k[0] === w)).filter(Boolean);
  const out = [], add = (from, c) => shuffle(from).forEach(w => { if (c > 0 && !out.some(o => o[0] === w[0])) { out.push(w); c--; } });
  add(weak, Math.ceil(n * .3)); add(here, Math.ceil(n * .4)); add(base, n);
  return shuffle(out.slice(0, n));
}
// Two answers that could both be right must never appear together
const senses = en => en.toLowerCase().replace(/\(.*?\)/g, "").split(",").map(x => x.trim().replace(/^to (be )?/, ""));
const CLASH = [["할인","세일"],["취재","보도"],["유물","문화재"],["약속","예약"],["닭","치킨"],["떡볶이","맵다"],["그림","회화"],["춤","무용"],["실업","실업률"],["가게","매장"],["여론","여론조사"]];
const clash = (a, b) => a[0] === b[0] || senses(a[1]).some(x => senses(b[1]).includes(x)) || CLASH.some(c => c.includes(a[0]) && c.includes(b[0]));
export function makeQuestion(word, { level, place }) {
  const pool = [...(placeOf(place)?.words || []), ...(ALL[level] || [])], [ko, en] = word, syl = [...ko];
  const kinds = ["ko", "ko", "en", "en"]; if (canSpeak()) kinds.push("listen", "listen"); if (/^[가-힣]{2,4}$/.test(ko)) kinds.push("spell");
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  if (kind === "spell") { const extra = shuffle(pool.flatMap(w => [...w[0]]).filter(c => /[가-힣]/.test(c) && !syl.includes(c))); return { kind, ko, en, tiles: shuffle([...syl, ...new Set(extra)].slice(0, syl.length + 3)) }; }
  const wrong = []; for (const w of shuffle(pool)) { if (wrong.length === 3) break; if (!clash(w, word) && !wrong.some(x => clash(x, w))) wrong.push(w); }
  const i = kind === "ko" ? 1 : 0; return { kind, ko, en, opts: shuffle([word, ...wrong]).map(w => w[i]), a: word[i] };
}
