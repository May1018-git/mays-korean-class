import { useState, useEffect, useRef, useMemo } from "react";
import { hero, buildArt } from "./art";
import { mapImage } from "./engine";
import { MW, MH, STATIONS, NPC_AT } from "./world";
import { PLACES, ITEMS, LEVELS, SYLLABLES, placeOf } from "./content";
import { makeDeck, makeQuestion, shuffle, speak, hush, sfx } from "./quiz";

export const Say = ({ text, voice }) => <button type="button" className="sq-say" onClick={() => speak(text, true, voice)} aria-label={`${text} 듣기`}><svg viewBox="0 0 12 12" width="18" height="18" shapeRendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M1 4h2v4H1zM3 3h1v6H3zM4 2h1v8H4zM5 1h1v10H5zM7 4h1v4H7zM9 2h1v8H9z" /></svg></button>;
export function Sprite({ img, sx = 0, sy = 0, w, h, scale = 4, flip, className = "" }) {
  const r = useRef(null);
  useEffect(() => { const g = r.current.getContext("2d"); g.imageSmoothingEnabled = false; g.clearRect(0, 0, w, h); g.drawImage(img, sx, sy, w, h, 0, 0, w, h); }, [img, sx, sy, w, h]);
  return <canvas ref={r} width={w} height={h} aria-hidden="true" className={`px-art ${className}`} style={{ width: w * scale, height: h * scale, transform: flip ? "scaleX(-1)" : undefined }} />;
}
export function Panel({ title, sub, onClose, children, wide }) {
  const box = useRef(null);
  useEffect(() => { box.current.focus(); }, []);
  useEffect(() => { if (!onClose) return; const f = e => e.key === "Escape" && onClose(); window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, [onClose]);
  return <div className="sq-veil"><div ref={box} tabIndex={-1} className={`sq-panel${wide ? " wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
    <div className="sq-panel-h"><h2>{title}{sub && <small>{sub}</small>}</h2>{onClose && <button className="sq-x" onClick={onClose} aria-label="닫기">✕</button>}</div>{children}</div></div>;
}

export function Dialog({ who, whoEn, voice, img, lines, onDone, last = "좋아요 / OK" }) {
  const [i, setI] = useState(0), btn = useRef(null), [ko, en] = lines[i], end = i === lines.length - 1;
  useEffect(() => { btn.current?.focus(); sfx("talk"); speak(ko, false, voice); return hush; }, [i, ko, voice]);
  return <div className="sq-dialog" role="dialog" aria-label={who}>{img && <div className="sq-face"><Sprite img={img} w={20} h={17} scale={4} /></div>}
    <div className="sq-lines"><b>{who} <small>{whoEn}</small></b><p lang="ko">{ko} <Say text={ko} voice={voice} /></p><p className="en" lang="en">{en}</p></div>
    <button ref={btn} className="px-btn small" onKeyDown={e => e.repeat && e.preventDefault()} onClick={() => end ? onDone() : setI(i + 1)}>{end ? last : "다음 / Next"}</button></div>;
}

export function Learn({ place, onDone }) {
  const [i, setI] = useState(0), w = place.words[i], end = i === place.words.length - 1;
  useEffect(() => { speak(w[0], false, place.voice); }, [w, place]);
  return <Panel title="새 단어" sub={`New words · ${i + 1} / ${place.words.length}`}>
    <div className="sq-card"><p className="ko" lang="ko">{w[0]}</p><p className="en" lang="en">{w[1]}</p><Say text={w[0]} voice={place.voice} /></div>
    <div className="sq-dots" aria-hidden="true">{place.words.map((_, k) => <i key={k} className={k <= i ? "on" : ""} />)}</div>
    <div className="sq-act"><button className="px-btn small ghost" disabled={!i} onClick={() => setI(i - 1)}>이전 / Back</button><button className="px-btn small" onClick={() => end ? onDone() : setI(i + 1)}>{end ? "다 외웠어요 / Done" : "다음 / Next"}</button></div></Panel>;
}

export function Choose({ q, onDone }) {
  const opts = useMemo(() => shuffle(q.opts), [q]), [bad, setBad] = useState([]), [ok, setOk] = useState(false);
  const tap = o => { if (o === q.opts[q.a]) { setOk(true); sfx("ok"); if (/[가-힣]/.test(o)) speak(o); } else { setBad([...bad, o]); sfx("bad"); } };
  return <Panel title="뭐라고 말할까요?" sub="What would you say?"><p className="sq-q" lang="ko">{q.q[0]}</p><p className="sq-qen" lang="en">{q.q[1]}</p>
    <div className="sq-opts one">{opts.map(o => <button key={o} disabled={ok || bad.includes(o)} className={ok && o === q.opts[q.a] ? "good" : bad.includes(o) ? "bad" : ""} onClick={() => tap(o)}>{o}</button>)}</div>
    <div aria-live="polite">{ok ? <p className="sq-note good"><b>맞아요!</b> {q.why}</p> : bad.length > 0 && <p className="sq-note">다시 골라 보세요. / Try another one.</p>}</div>
    {ok && <div className="sq-act"><button className="px-btn small" autoFocus onClick={onDone}>계속 / Continue</button></div>}</Panel>;
}

export function Order({ ko, en, parts, title = "문장을 만들어 보세요", sub = "Put the words in order", glue = " ", onDone }) {
  const tiles = useMemo(() => { let t = parts.map((p, i) => ({ p, i })); for (let k = 0; k < 9; k++) { t = shuffle(t); if (t.map(x => x.p).join() !== parts.join()) break; } return t; }, [parts]);
  const [put, setPut] = useState([]), [state, setState] = useState(""), [miss, setMiss] = useState(0);
  const add = t => { const n = [...put, t]; setPut(n); setState(""); if (n.length === parts.length) { if (n.map(x => x.p).join(glue) === parts.join(glue)) { setState("ok"); sfx("ok"); speak(ko); } else { setState("no"); setMiss(miss + 1); sfx("bad"); } } };
  return <Panel title={title} sub={sub}><p className="sq-q en" lang="en">{en}</p>
    <div className={`sq-line ${state}`} aria-label="만든 문장">{put.map(t => <button key={t.i} disabled={state === "ok"} onClick={() => { setPut(put.filter(x => x !== t)); setState(""); }}>{t.p}</button>)}{!put.length && <span>아래 말을 순서대로 누르세요 / Tap the pieces in order</span>}</div>
    <div className="sq-tiles">{tiles.map(t => <button key={t.i} disabled={put.includes(t)} onClick={() => add(t)}>{t.p}</button>)}</div>
    <div aria-live="polite">{state === "ok" ? <p className="sq-note good"><b>완벽해요!</b> {ko}</p> : state === "no" ? <p className="sq-note">순서가 조금 달라요. 말을 누르면 다시 뺄 수 있어요. / Not quite. Tap a piece to take it back.</p> : null}
      {miss > 1 && state !== "ok" && <p className="sq-note">힌트 / Hint: {parts.slice(0, Math.min(miss, parts.length - 1)).join(glue)} …</p>}</div>
    <div className="sq-act">{state === "ok" ? <button className="px-btn small" autoFocus onClick={onDone}>계속 / Continue</button> : put.length > 0 && <button className="px-btn small ghost" onClick={() => { setPut([]); setState(""); }}>모두 지우기 / Clear</button>}</div></Panel>;
}

export function Ask({ q, onAnswer, sec, hints, onHint, locked }) {
  const [typed, setTyped] = useState([]), [gone, setGone] = useState([]), done = useRef(false);
  const answer = v => { if (done.current || locked) return; done.current = true; onAnswer(v === (q.kind === "spell" ? q.ko : q.a)); };
  useEffect(() => { if (q.kind === "listen") speak(q.ko); }, [q]);
  useEffect(() => { if (!sec || locked) return; let t = setTimeout(function late() { if (document.hidden) t = setTimeout(late, 1000); else answer(null); }, sec * 1000); // never lose a heart while another tab is open
     return () => clearTimeout(t); }, [sec, locked]);
  useEffect(() => { const f = e => { const n = +e.key - 1; if (q.opts?.[n] && !gone.includes(q.opts[n])) answer(q.opts[n]); }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); });
  const tap = i => { const n = [...typed, i]; setTyped(n); if (n.length === [...q.ko].length) answer(n.map(k => q.tiles[k]).join("")); };
  return <div className="sq-ask">
    {sec > 0 && <div className="sq-time" key={q.ko + q.kind} aria-hidden="true"><i style={{ animationDuration: sec + "s", animationPlayState: locked ? "paused" : "running" }} /></div>}
    <p className="sq-kind">{{ ko:"무슨 뜻이에요? / What does it mean?", en:"한국어로 뭐예요? / Say it in Korean", listen:"잘 듣고 고르세요 / Listen and choose", spell:"글자를 순서대로 누르세요 / Spell it in Korean" }[q.kind]}</p>
    <p className={`sq-word${q.kind === "ko" ? "" : " en"}`}>{q.kind === "listen" ? <button className="px-btn small ghost" onClick={() => speak(q.ko, true)}>다시 듣기 / Play again</button> : q.kind === "ko" ? <>{q.ko} <Say text={q.ko} /></> : q.en}</p>
    {q.kind === "spell" ? <><div className="sq-line">{[...q.ko].map((_, i) => <b key={i}>{q.tiles[typed[i]] || " "}</b>)}{typed.length > 0 && <button onClick={() => setTyped(typed.slice(0, -1))} aria-label="한 글자 지우기">←</button>}</div><div className="sq-tiles">{q.tiles.map((c, i) => <button key={i} disabled={typed.includes(i) || locked} onClick={() => tap(i)}>{c}</button>)}</div></>
      : <div className="sq-opts">{q.opts.map((o, i) => <button key={o} disabled={gone.includes(o) || locked} className={locked && o === q.a ? "good" : ""} onClick={() => answer(o)}><i>{i + 1}</i>{o}</button>)}</div>}
    {hints > 0 && q.opts && !gone.length && !locked && <button className="sq-hint" onClick={() => { setGone(shuffle(q.opts.filter(o => o !== q.a)).slice(0, 2)); onHint(); }}>힌트 부적 쓰기 ({hints}) / Use hint</button>}
  </div>;
}

// The fight happens in front of the place you are in
const SCENES = {
  palace:[["pine",20],["palace",130],["tree_maple",232],["pine",290],["tree_deep",330]], bukchon:[["hanok2",60],["tree_maple2",122],["hanok",176],["jars",232],["hanok3",286],["tree_ginkgo2",340]], hongdae:[["shop_cafe",34],["stage",136],["shop_song",236],["shop_arcade",316]],
  market:[["stall_tteok",30],["stall_bindae",92],["stall_gimbap",154],["stall_fruit",216],["stall_hotteok",278],["stall_shop",338]], myeongdong:[["shop_clothes",36],["shop_cosme",112],["shop_shoes",196],["shop_conv",272],["shop_rice",342]], hangang:[["tree_cherry",24],["tent",86],["tree_green",150],["bench",196],["tree_cherry2",240],["tree_ginkgo",300],["tree_green2",345]],
  gangnam:[["glass3",36],["glass2",104],["glass1",166],["glass2",232],["glass3",300],["glass4",350]], namsan:[["pine",20],["tree_deep",64],["ntower",130],["tree_cherry",190],["pine2",240],["tree_green",288],["pine",336]],
};
function Backdrop({ area }) {
  const r = useRef(null);
  useEffect(() => { const g = r.current.getContext("2d"), art = buildArt(), W = 360, H = 170, gy = 134; g.imageSmoothingEnabled = false; ["#7fb4ee", "#98c5f3", "#b4d6f7", "#cfe6fa"].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 34, W, 34); }); g.fillStyle = "#8fb3dc"; for (let x = 0; x < W; x += 2) { const h = 34 + Math.sin(x / 34) * 14 + Math.sin(x / 13) * 5; g.fillRect(x, gy - (h | 0), 2, h | 0); } const stone = /palace|hongdae|market|myeongdong|gangnam/.test(area); g.fillStyle = stone ? "#c49072" : "#69b04a"; g.fillRect(0, gy, W, H - gy); g.fillStyle = stone ? "#a97659" : "#4f9238"; if (stone) for (let y = gy + 7; y < H; y += 8) { g.fillRect(0, y, W, 1); for (let x = (y % 16) ? 0 : 8; x < W; x += 16) g.fillRect(x, y - 7, 1, 7); } else for (let i = 0; i < 90; i++) g.fillRect((i * 67) % W, gy + 3 + (i * 31) % (H - gy - 5), 1, 3);
    (SCENES[area] || SCENES.palace).forEach(([k, x]) => { const s = art[k]; g.drawImage(s, x - (s.width >> 1), gy + 8 - s.height); }); g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(0, 0, W, H); }, [area]);
  return <canvas ref={r} width={360} height={170} className="sq-back px-art" aria-hidden="true" />;
}

export function Battle({ foe, save, heroId, timed, onEnd, onWord, onHint }) {
  const boss = foe.boss, full = boss ? 8 : foe.strong ? 5 : 3, sec = timed ? LEVELS.find(l => l.id === save.level).sec : 0;
  const deck = useRef(null); if (!deck.current) deck.current = makeDeck({ level: save.level, place: foe.area, words: save.words, n: 30 });
  const next = () => { const w = deck.current.shift() || makeDeck({ level: save.level, place: foe.area, words: save.words, n: 1 })[0]; return { ...makeQuestion(w, { level: save.level, place: foe.area }), word: w, id: Math.random() }; };
  const [q, setQ] = useState(next), [hp, setHp] = useState(save.hp), [eh, setEh] = useState(full), [combo, setCombo] = useState(0), [res, setRes] = useState(null), [log, setLog] = useState([]), [end, setEnd] = useState(null);
  const art = buildArt(), img = boss ? art.boss : art["gob" + foe.k], sz = boss ? [40, 44] : [20, 22];
  const answer = ok => {
    onWord(q.ko, q.en, ok); setLog(l => [...l.filter(x => x[0] !== q.ko), [q.ko, q.en, ok]]);
    const crit = ok && combo >= 2, h = ok ? hp : hp - 1, e = ok ? Math.max(0, eh - (crit ? 2 : 1)) : eh;
    if (!ok) deck.current.splice(2, 0, q.word); // comes back a little later in the same fight
    setHp(h); setEh(e); setCombo(ok ? combo + 1 : 0); setRes({ ok, crit }); sfx(ok ? "ok" : "bad"); if (q.kind !== "listen") speak(q.ko);
    setTimeout(() => { if (e <= 0) { sfx("win"); setEnd("win"); } else if (h <= 0) setEnd("lose"); else { setRes(null); setQ(next()); } }, ok ? 1000 : 2300);
  };
  const gain = { xp: boss ? 150 : foe.strong ? 40 : 20, coins: boss ? 100 : foe.strong ? 16 : 6 };
  return <div className="sq-battle" role="dialog" aria-modal="true" aria-label="도깨비와 단어 대결"><div className="sq-field"><Backdrop area={foe.area} /><div className="sq-arena">
      <div className={`sq-side${res && !res.ok ? " hurt" : res?.ok ? " hit" : ""}`}><p>하트 {hp}{combo > 1 && <small>{combo}번 연속!</small>}</p><Sprite img={hero(heroId)} sx={0} sy={48} w={20} h={24} scale={6} /></div>
      <div className={`sq-side foe${res?.ok ? " hurt" : res ? " hit" : ""}`}><p>{boss ? "도깨비 대왕" : foe.strong ? "힘센 도깨비" : "글자 도깨비"}</p><div className="sq-bar" role="img" aria-label={`도깨비 체력 ${eh} / ${full}`}><i style={{ width: eh / full * 100 + "%" }} /></div><Sprite img={img} w={sz[0]} h={sz[1]} scale={boss ? 4 : 6} flip /></div></div></div>
    <div className="sq-panel wide in">{end ? <div className="sq-end"><h2>{end === "win" ? "이겼어요!" : "아쉬워요, 졌어요"}<small>{end === "win" ? "You won!" : "You ran out of hearts"}</small></h2>
        {end === "win" ? <p className="sq-gain">경험치 +{gain.xp} · 동전 +{gain.coins}</p> : <p>괜찮아요. 가까운 지하철역에서 하트를 채우고 다시 시작해요.<br /><small>You'll wake up at the nearest station with your hearts back.</small></p>}
        <ul className="sq-log">{log.map(([k, e, ok]) => <li key={k} className={ok ? "" : "bad"}><b lang="ko">{k}</b> <span>{e}</span><Say text={k} /></li>)}</ul>
        <button className="px-btn" autoFocus onClick={() => onEnd(end === "win", hp, gain)}>계속 / Continue</button></div>
      : <><Ask key={q.id} q={q} sec={sec} hints={save.bag.hint} onHint={onHint} locked={!!res} onAnswer={answer} /><div className="sq-res" aria-live="assertive">{res && <p className={`sq-note${res.ok ? " good" : ""}`}><b>{res.ok ? (res.crit ? "강력한 공격!" : "맞았어요!") : "아야!"}</b> {q.ko} = {q.en}</p>}</div></>}</div></div>;
}

export function Rush({ save, place, onEnd, onWord }) { // five quick questions from the magpie
  const qs = useMemo(() => makeDeck({ level: save.level, place, words: save.words, n: 5 }).map(w => makeQuestion(w, { level: save.level, place })), []);
  const [i, setI] = useState(0), [ok, setOk] = useState(0), [res, setRes] = useState(null), q = qs[i];
  const answer = v => { onWord(q.ko, q.en, v); setRes(v); sfx(v ? "ok" : "bad"); if (v) setOk(ok + 1); setTimeout(() => { setRes(null); setI(i + 1); }, v ? 700 : 1900); };
  if (!q) return <Panel title="까치 퀴즈 끝!" sub="Quiz finished"><p className="sq-q">5문제 중 {ok}문제를 맞혔어요.</p><p className="sq-gain">동전 +{ok * 5} · 경험치 +{ok * 6}</p><div className="sq-act"><button className="px-btn small" autoFocus onClick={() => onEnd(ok)}>계속 / Continue</button></div></Panel>;
  return <Panel title="까치 퀴즈" sub={`Magpie quiz · ${i + 1} / 5`}><Ask key={i} q={q} sec={0} hints={0} locked={res !== null} onAnswer={answer} /><div className="sq-res" aria-live="assertive">{res !== null && <p className={`sq-note${res ? " good" : ""}`}><b>{res ? "맞았어요!" : "아쉬워요!"}</b> {q.ko} = {q.en}</p>}</div></Panel>;
}

export function CityMap({ save, pos, travel, goal, onTravel, onClose }) {
  const r = useRef(null); useEffect(() => { const m = mapImage(), g = r.current.getContext("2d"); g.drawImage(m, 0, 0); }, []);
  const [msg, setMsg] = useState("");
  return <Panel wide title={travel ? "지하철 노선도" : "서울 지도"} sub={travel ? "Choose a station" : "Map of Seoul"} onClose={onClose}>
    <div className="sq-map"><canvas ref={r} width={MW * 8} height={MH * 8} aria-hidden="true" />
      {PLACES.map(p => { const [x, y] = travel ? STATIONS[p.id] : NPC_AT[p.id], seen = save.seen.includes(p.id), done = save.q[p.id]?.done; return <button key={p.id} className={`sq-pin${done ? " done" : ""}${goal === p.id ? " goal" : ""}${travel && !seen ? " off" : ""}`} style={{ left: x / MW * 100 + "%", top: y / MH * 100 + "%" }} onClick={() => travel ? (seen ? onTravel(p.id) : setMsg(`${p.ko}: 걸어서 한 번 가면 지하철을 탈 수 있어요. / Walk there once to unlock it.`)) : setMsg(`${p.ko} · ${p.en}${done ? " · 완료" : ""}`)}>{p.ko}</button>; })}
      <i className="sq-me" style={{ left: pos[0] / MW * 100 + "%", top: pos[1] / MH * 100 + "%" }}><span className="px-sr">내 위치</span></i></div>
    <p className="sq-note" aria-live="polite">{msg || (travel ? "가고 싶은 역을 누르세요. / Tap a station to ride there." : "빨간 점이 나예요. 노란 이름이 다음 목적지예요. / Red dot: you. Yellow: next goal.")}</p></Panel>;
}

export function WordBook({ save, onClose }) {
  const [only, setOnly] = useState(false);
  const rows = Object.entries(save.words).map(([ko, [en, ok, bad]]) => ({ ko, en, ok, bad })).filter(r => !only || r.bad > 0).sort((a, b) => b.bad - a.bad || a.ok - b.ok);
  return <Panel wide title="내 단어장" sub={`${Object.keys(save.words).length} words`} onClose={onClose}>
    <label className="sq-only"><input type="checkbox" checked={only} onChange={e => setOnly(e.target.checked)} /> 더 연습할 단어만 / Needs practice</label>
    {rows.length ? <ul className="sq-log book">{rows.map(r => <li key={r.ko} className={r.bad > 0 ? "bad" : ""}><b lang="ko">{r.ko}</b> <span>{r.en}</span><em aria-label={`맞힌 횟수 ${r.ok}`}>{"★".repeat(Math.min(3, r.ok))}{"☆".repeat(Math.max(0, 3 - r.ok))}</em><Say text={r.ko} /></li>)}</ul> : <p className="sq-q">{only ? "틀린 단어가 없어요. 잘하고 있어요!" : "아직 단어가 없어요. 사람들과 이야기하고 도깨비와 싸워 보세요."}</p>}</Panel>;
}

export function Bag({ save, hpMax, onUse, onClose }) {
  return <Panel title="가방" sub="Bag" onClose={onClose}><div className="sq-items">{Object.entries(ITEMS).map(([k, i]) => <div key={k}><p><b>{i.ko}</b> × {save.bag[k] || 0}<small>{i.en} · {i.use}</small></p>{i.heal ? <button className="px-btn small" disabled={!save.bag[k] || save.hp >= hpMax} onClick={() => onUse(k)}>{i.eat}</button> : null}</div>)}</div>
    <h3>모은 글자 <small>Syllables</small></h3><div className="sq-syl">{SYLLABLES.map((s, i) => <b key={i} className={save.syl.includes(i) ? "on" : ""}>{save.syl.includes(i) ? s : "?"}</b>)}</div></Panel>;
}
export function Shop({ save, onBuy, onClose }) {
  return <Panel title="어서 오세요!" sub="Welcome! What would you like?" onClose={onClose}><p className="sq-gain">동전 {save.coins}개</p><div className="sq-items">{Object.entries(ITEMS).map(([k, i]) => <div key={k}><p><b>{i.ko}</b> {i.price}개<small>{i.en} · {i.use}</small></p><button className="px-btn small" disabled={save.coins < i.price} onClick={() => { speak(`${i.ko} 하나 주세요`); onBuy(k); }}>{i.ko} 하나 주세요</button></div>)}</div><p className="sq-note">“○○ 하나 주세요” = One ○○, please.</p></Panel>;
}
export const directionTo = ([ax, ay], id) => { const [x, y] = NPC_AT[id], dx = x - ax, dy = y - ay; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? ["동쪽", "east"] : ["서쪽", "west"]) : dy > 0 ? ["남쪽", "south"] : ["북쪽", "north"]; };
export { placeOf };
