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
/* Voices come from the player's device, so pick the most natural Korean one it has and match the
   speaker's gender. If the device has no voice of that gender, shift the pitch of the best one. */
const MALE = /injoon|bongjin|gookmin|hyunsu|minsu|reed|eddy|rocko|grandpa|ko-kr-x-ko[cd]|\bmale|남성|남자/i;
const ROBOTIC = /eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|espeak/i;
const quality = v => { const n = v.name + " " + v.voiceURI; return (/natural|neural/i.test(n) ? 50 : 0) + (/premium|enhanced|siri|프리미엄|고품질|향상/i.test(n) ? 45 : 0) + (/google/i.test(n) ? 30 : 0) + (/-network/i.test(n) ? 20 : 0) - (ROBOTIC.test(n) ? 40 : 0); };
const isMale = v => MALE.test(v.name + " " + v.voiceURI);
const koVoices = () => (window.speechSynthesis?.getVoices() || []).filter(v => /^ko/i.test(v.lang)).sort((a, b) => quality(b) - quality(a));
const pickVoice = sex => { const all = koVoices(), own = all.find(v => isMale(v) === (sex === "m") && quality(v) >= 0), v = own || all[0]; return { v, shift: own || !v ? 1 : sex === "m" ? .65 : 1.35 }; };
// The player's character has a voice too: it reads the words and sentences the player says.
const HERO = { tiger:{ sex:"m", pitch:1.05 }, hanbok:{ sex:"f", pitch:1.08 }, dokkaebi:{ sex:"m", pitch:.92 }, gimbap:{ sex:"f" }, seonbi:{ sex:"m" } };
let heroVoice = HERO.tiger; export const setHeroVoice = id => { heroVoice = HERO[id] || HERO.tiger; };
export const canSpeak = () => !mute.v && koVoices().length > 0;
// who: { sex:"f"|"m", pitch, rate }. Without it, the player's own character speaks.
export const speak = (t, force, who = heroVoice) => {
  if ((mute.v && !force) || !window.speechSynthesis) return;
  const { v, shift } = pickVoice(who.sex), u = new SpeechSynthesisUtterance(t); u.lang = "ko-KR"; if (v) u.voice = v;
  u.pitch = Math.max(.62, Math.min(1.6, shift * (who.pitch || 1))); u.rate = (who.rate || 1) * (/\s/.test(t) ? .97 : .88); // single words a little slower than sentences
  window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
};
export const hush = () => window.speechSynthesis?.cancel();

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
