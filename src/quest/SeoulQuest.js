import { useState, useEffect, useRef, useCallback } from "react";
import "./quest.css";
import { Engine, getWorld, areaAt } from "./engine";
import { setFont } from "./art";
import { STATIONS, NPC_AT, AREAS } from "./world";
import { PLACES, LEVELS, SYLLABLES, ITEMS, levelOf, maxHp, placeOf } from "./content";
import { SaveFile, newSave } from "./save";
import { shuffle, sfx, speak, mute, wordVoice } from "./quiz";
import { PixelChar, PixelIcon, PixelScene, seasonNow } from "../pixel";
import { Panel, Dialog, Learn, Choose, Order, Battle, Rush, CityMap, WordBook, Bag, Shop, directionTo } from "./panels";

const KEYS = { ArrowLeft:"L", KeyA:"L", ArrowRight:"R", KeyD:"R", ArrowUp:"U", KeyW:"U", ArrowDown:"D", KeyS:"D" };
const STATUS = { saving:"저장 중…", saved:"저장됨", local:"이 기기에만 저장됨" };
const stepOf = (s, id) => { const q = s.q[id]; return q && !q.done ? placeOf(id).steps[q.s] : null; };
const isField = st => Array.isArray(st);
// The place the student is working on, or the next one still to do
const goalOf = s => (s.cur && !s.q[s.cur]?.done ? s.cur : (PLACES.find(p => !p.final && !s.q[p.id]?.done) || (s.done ? null : PLACES[7]))?.id) || null;

function Heart({ on }) { return <svg viewBox="0 0 9 8" width="22" height="20" shapeRendering="crispEdges" aria-hidden="true"><path fill="#2b1b47" d="M1 0h3v1h1V0h3v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z" /><path fill={on ? "#f0575b" : "#6b5f8a"} d="M1 1h3v1h1V1h3v3H7v1H6v1H5v1H4V6H3V5H2V4H1z" />{on && <path fill="#ffd0d0" d="M2 2h1v1H2z" />}</svg>; }

function Stick({ engine }) {
  const el = useRef(null), [k, setK] = useState(null);
  const move = e => { const r = el.current.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 44, y = (e.clientY - r.top - r.height / 2) / 44; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } setK([x, y]); if (engine.current) engine.current.stick = m < .2 ? null : { x, y }; };
  const end = () => { setK(null); if (engine.current) engine.current.stick = null; };
  useEffect(() => end, []);
  return <div ref={el} className="sq-stick" aria-hidden="true" onPointerDown={e => { e.preventDefault(); el.current.setPointerCapture(e.pointerId); move(e); }} onPointerMove={e => k && move(e)} onPointerUp={end} onPointerCancel={end}><i style={k ? { transform: `translate(${k[0] * 38}px,${k[1] * 38}px)` } : undefined} /></div>;
}

function Play({ file, start, avatar, status, onExit, onReload }) {
  const [s, setS] = useState(start), live = useRef(start), eng = useRef(null), cv = useRef(null), lb = useRef(null), root = useRef(null);
  const [ui, setUi] = useState(null), uiRef = useRef(null); uiRef.current = ui;
  const [near, setNear] = useState(null), [banner, setBanner] = useState(null), [toast, setToast] = useState(null), [mission, setMission] = useState(null), [left, setLeft] = useState(0), [quiet, setQuiet] = useState(mute.v);
  const missionRef = useRef(null); missionRef.current = mission;
  const lv = levelOf(s.xp), hpMax = maxHp(lv.l), goal = goalOf(s), step = goal && stepOf(s, goal);

  const save = useCallback((patch, now) => { const e = eng.current, n = { ...live.current, ...(typeof patch === "function" ? patch(live.current) : patch) }; if (e) { n.x = +(e.p.x / 16).toFixed(2); n.y = +(e.p.y / 16).toFixed(2); n.clock = Math.round(e.t); } live.current = n; setS(n); file.put(n, now); return n; }, [file]);
  const say = (t, ms = 3800) => { const id = Math.random(); setToast({ t, id }); setTimeout(() => setToast(v => v?.id === id ? null : v), ms); };
  const word = (ko, en, ok) => save(c => { const w = c.words[ko] || [en, 0, 0]; return { words: { ...c.words, [ko]: ok === undefined ? w : [w[0] || en, w[1] + (ok ? 1 : 0), Math.max(0, w[2] + (ok ? -1 : 2))] } }; });
  const reward = (xp, coins, now) => { const a = levelOf(live.current.xp).l, n = save(c => ({ xp: c.xp + xp, coins: c.coins + coins }), now), b = levelOf(n.xp).l; if (b > a) { save({ hp: maxHp(b) }, true); sfx("win"); say(`레벨 ${b}이 됐어요! 하트도 모두 찼어요. / Level up!`, 5000); } };

  /* crystals for the current "find the words" step */
  const syncGems = useCallback(() => { const c = live.current, e = eng.current; if (!e) return; const id = goalOf(c), st = id && stepOf(c, id); if (isField(st) && st[0] === "collect" && c.q[id].t) { const q = c.q[id], p = placeOf(id), rest = q.t.filter(w => !q.got.includes(w)); const list = p.words.filter(w => rest.includes(w[0]) || (!q.t.includes(w[0]))); if (e.gemKey !== id + rest.join()) { if (!e.gemKey?.startsWith(id)) e.setGems("quest", shuffle(list), id); e.gemKey = id + rest.join(); } } else { e.gemKey = null; e.setGems("quest", [], id || "palace"); } }, []);
  const quest = (id, patch, now) => save(c => ({ cur: id, q: { ...c.q, [id]: { ...c.q[id], ...patch } } }), now);

  /* quest flow */
  const runStep = id => {
    const c = live.current, p = placeOf(id), q = c.q[id], st = p.steps[q.s], face = eng.current.npcs.find(n => n.id === id).img, talk = (lines, onDone, last) => setUi({ k:"talk", who:p.who, whoEn:p.whoEn, voice:p.voice, img:face, lines, onDone, last });
    if (!st) { // finished
      quest(id, { done: true }); if (p.final) { save({ done: true }, true); setUi({ k:"ending" }); return; }
      save(v => ({ syl: [...new Set([...v.syl, p.syl])], cur: null }), true); sfx("win");
      talk([p.done], () => { reward(60, 30, true); setUi(null); setBanner({ big: SYLLABLES[p.syl], ko: "글자를 찾았어요!", en: `${live.current.syl.length} of 7 syllables` }); setTimeout(() => setBanner(null), 3400); }); return;
    }
    const next = () => { quest(id, { s: q.s + 1, n: 0, t: null, got: [] }, true); runStep(id); };
    if (st === "learn") { setUi({ k:"learn", place:p, onDone:() => { p.words.forEach(w => word(w[0], w[1])); reward(10, 0); next(); } }); return; }
    if (st === "choose") { setUi({ k:"choose", q:p.choose, onDone:next }); return; }
    if (st === "order") { const [ko, en] = p.order[c.level]; setUi({ k:"order", ko, en, parts: ko.split(" "), onDone:next }); return; }
    if (st === "final") { setUi({ k:"order", ko:"서울에서 만나요", en:"See you in Seoul", parts:["서","울","에","서","만","나","요"], glue:"", title:"일곱 글자로 문장을 만드세요", sub:"Make a sentence with the seven syllables", onDone:next }); return; }
    if (st === "boss") { talk([["조심하세요! 도깨비 대왕이 나타났어요!","Watch out! The Goblin King is here!"]], () => { sfx("start"); setUi({ k:"battle", foe:{ boss:true, area:"namsan", k:0 } }); }, "싸우기 / Fight"); return; }
    const [kind, goalN] = st, have = kind === "collect" ? (q.got || []).length : q.n || 0;
    if (have >= goalN) { next(); return; }
    if (kind === "collect") { if (!q.t) quest(id, { t: shuffle(p.words).slice(0, goalN).map(w => w[0]), got: [] }, true); syncGems(); talk([[`이 근처에서 말 조각 ${goalN}개를 찾아 주세요.`, `Find ${goalN} word crystals nearby. The meanings are in your quest box; read the Korean labels carefully.`]], () => setUi(null)); }
    else talk([[`${p.ko}에 있는 글자 도깨비를 ${goalN - have}마리 이겨 주세요.`, `Defeat ${goalN - have} letter goblin${goalN - have > 1 ? "s" : ""} in this area. Walk into one to start.`]], () => setUi(null));
  };
  const meet = id => {
    const c = live.current, p = placeOf(id), face = eng.current.npcs.find(n => n.id === id).img, q = c.q[id], base = { k:"talk", who:p.who, whoEn:p.whoEn, voice:p.voice, img:face };
    if (q?.done) { const [ko, en] = p.order[c.level] || ["서울에서 또 만나요!","See you in Seoul again!"]; setUi({ ...base, lines:[["다시 왔네요! 이 문장 기억해요?","You're back! Do you remember this sentence?"],[ko, en]], onDone:() => setUi(null) }); return; }
    if (p.final && c.syl.length < 7) { setUi({ ...base, lines:p.locked, onDone:() => setUi(null) }); return; }
    if (!q) { setUi({ ...base, lines:p.intro, last:"도와줄게요! / I'll help", onDone:() => { quest(id, { s:0, n:0, got:[] }, true); runStep(id); } }); return; }
    save({ cur: id }); runStep(id);
  };
  const act = () => {
    const n = near; if (!n || uiRef.current) return; const c = live.current;
    if (n.kind === "npc") meet(n.o.id);
    else if (n.kind === "folk") { setUi({ k:"talk", who:"서울 사람", whoEn:"Seoulite", voice:n.o.voice, img:n.o.img, lines:[n.o.say], onDone:() => setUi(null) }); }
    else if (n.kind === "station") { const id = n.o.id; save(v => ({ seen: [...new Set([...v.seen, id])], hp: maxHp(levelOf(v.xp).l) }), true); setUi({ k:"map", travel:true }); if (c.hp < hpMax) say("역에서 쉬었어요. 하트가 모두 찼어요. / Hearts restored"); }
    else if (n.kind === "shop") setUi({ k:"shop" });
    else if (n.kind === "arcade") setUi({ k:"arcade" });
    else if (n.kind === "gem") pick(n.o);
  };
  const pick = o => {
    const e = eng.current, drop = () => { e.gems = e.gems.filter(x => x !== o); setNear(null); e.near = null; };
    if (o.tag === "mission") { const m = missionRef.current; if (!m) return; const ok = o.word === m.word[0]; word(o.word, o.en, ok); speak(o.word); drop(); if (ok) finishMission(true); else { sfx("bad"); say(`‘${o.word}’은(는) “${o.en}”이에요. 다시 찾아보세요.`); } return; }
    const c = live.current, id = goalOf(c), q = c.q[id]; if (!q?.t) return; speak(o.word); const need = q.t.includes(o.word); word(o.word, o.en, need); 
    if (need) { drop(); const got = [...q.got, o.word]; quest(id, { got }, true); syncGems(); sfx("pick"); reward(5, 2); say(got.length === q.t.length ? `모두 찾았어요! ${placeOf(id).who}에게 돌아가세요. / Go back!` : `‘${o.word}’ = ${o.en}`); }
    else { sfx("bad"); drop(); const h = Math.max(1, c.hp - 1); save({ hp: h }); say(`‘${o.word}’은(는) “${o.en}”이에요. 찾는 말이 아니에요. / Not this one`); }
  };

  /* random missions */
  const offer = useCallback(() => {
    const c = live.current, e = eng.current; if (!e || uiRef.current || missionRef.current || !Object.keys(c.q).length) return false;
    const here = e.area || goalOf(c) || "palace", type = shuffle(["rush", "travel", "find", "ambush"])[0], m = { type, place: here };
    if (type === "travel") { m.place = shuffle(PLACES.filter(p => p.id !== e.area))[0].id; const [ax, ay] = NPC_AT[m.place]; m.time = Math.max(60, Math.round(Math.hypot(ax - e.p.x / 16, ay - e.p.y / 16) * 2.4)); m.dir = directionTo([e.p.x / 16, e.p.y / 16], m.place); }
    if (type === "find") { m.words = shuffle(placeOf(here).words).slice(0, 4); m.word = m.words[0]; m.time = 75; }
    e.callMagpie(true); sfx("pick"); setUi({ k:"offer", m }); return true;
  }, []);
  useEffect(() => { let t; const plan = () => { t = setTimeout(() => { offer(); plan(); }, 70000 + Math.random() * 50000); }; plan(); return () => clearTimeout(t); }, [offer]);
  const accept = m => {
    const e = eng.current; setUi(null);
    if (m.type === "rush") { setUi({ k:"rush", place: m.place }); return; }
    if (m.type === "ambush") { e.callMagpie(false); sfx("start"); setUi({ k:"battle", foe:{ strong:true, area: m.place, k: Math.floor(Math.random() * 6) }, bonus:true }); return; }
    if (m.type === "find") { const x = e.p.x / 16, y = e.p.y / 16; e.setGems("mission", shuffle(m.words), m.place, [x - 9, y - 7, x + 9, y + 7]); }
    setMission(m); setLeft(m.time);
  };
  const finishMission = ok => { const e = eng.current; setMission(null); missionRef.current = null; e.callMagpie(false); e.setGems("mission", [], "palace"); if (ok) { save(c => ({ missions: c.missions + 1 })); reward(25, 20, true); sfx("win"); say("미션 성공! 동전 +20, 경험치 +25 / Mission complete!"); } else say("시간이 다 됐어요. 다음에 또 도전해요! / Time's up"); };
  const finishRef = useRef(finishMission); finishRef.current = finishMission;
  useEffect(() => { if (!mission || ui) return; if (left <= 0) { finishRef.current(false); return; } const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [mission, left, ui]);

  /* engine */
  useEffect(() => {
    const on = {
      near: setNear, foe: f => { if (uiRef.current) return; sfx("start"); uiRef.current = "battle"; eng.current.paused = true; setUi({ k:"battle", foe:f }); },
      area: a => { if (!a) return; const p = placeOf(a); setBanner({ ko: p.ko, en: p.en }); setTimeout(() => setBanner(b => b?.ko === p.ko ? null : b), 2600); save(c => ({ seen: [...new Set([...c.seen, a])] })); const m = missionRef.current; if (m?.type === "travel" && m.place === a) finishRef.current(true); },
    };
    const e = eng.current = new Engine(cv.current, lb.current, { hero: avatar, x: start.x, y: start.y, clock: start.clock, on }); root.current.focus();
    const keep = setInterval(() => { if (e.p.moving) save({}); }, 15000), leave = () => { if (document.visibilityState === "hidden") save({}, true); };
    document.addEventListener("visibilitychange", leave); const over = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { clearInterval(keep); document.removeEventListener("visibilitychange", leave); document.body.style.overflow = over; save({}, true); e.destroy(); };
  }, []);
  useEffect(() => { const e = eng.current; e.paused = !!ui; if (ui) { e.keys.clear(); e.stick = null; } else root.current?.focus(); }, [ui]);
  useEffect(() => { // marks over heads, the arrow, and crystals follow the save
    const e = eng.current; e.marks = Object.fromEntries(PLACES.map(p => { const q = s.q[p.id], st = stepOf(s, p.id); if (q?.done) return [p.id, null]; if (!q) return [p.id, p.final && s.syl.length < 7 ? "…" : "!"]; const have = isField(st) && (st[0] === "collect" ? (q.got || []).length : q.n || 0) < st[1]; return [p.id, have ? "…" : "?"]; }));
    const field = goal && isField(step) && (step[0] === "collect" ? (s.q[goal].got || []).length : s.q[goal].n || 0) < step[1]; const [a, b, c, d] = goal ? AREAS[goal] : [];
    e.target = mission?.type === "travel" ? NPC_AT[mission.place] : !goal ? null : field ? (e.area === goal ? null : [(a + c) / 2, (b + d) / 2]) : NPC_AT[goal]; syncGems();
  }, [s, goal, step, mission, syncGems]);
  const actRef = useRef(act); actRef.current = act;
  useEffect(() => {
    const dn = e => { const k = KEYS[e.code], typing = /INPUT|SELECT|TEXTAREA/.test(e.target.tagName); if (uiRef.current || typing) return; if (k) { eng.current.keys.add(k); e.preventDefault(); } else if (/^(Space|Enter|KeyE)$/.test(e.code) && e.target.tagName !== "BUTTON") { e.preventDefault(); if (!e.repeat) actRef.current(); } else if (e.code === "KeyM") setUi({ k:"map" }); else if (e.code === "KeyB") setUi({ k:"book" }); };
    const up = e => { const k = KEYS[e.code]; if (k) eng.current?.keys.delete(k); }, blur = () => eng.current?.keys.clear();
    window.addEventListener("keydown", dn); window.addEventListener("keyup", up); window.addEventListener("blur", blur); return () => { window.removeEventListener("keydown", dn); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur); };
  }, []);

  const endBattle = (win, hp, gain) => {
    const f = ui.foe, e = eng.current, c = live.current;
    if (win) {
      if (!f.boss && !f.strong) e.removeFoe(f); e.calm(); save(v => ({ hp, wins: v.wins + 1, missions: v.missions + (ui.bonus ? 1 : 0) }));
      const id = goalOf(c), st = id && stepOf(c, id); if (!f.boss && isField(st) && st[0] === "hunt" && f.area === id) { const n = (c.q[id].n || 0) + 1; if (n <= st[1]) quest(id, { n }); if (n === st[1]) say(`도깨비를 모두 이겼어요! ${placeOf(id).who}에게 돌아가세요. / Go back!`, 5000); }
      reward(gain.xp, gain.coins, true); if (f.boss) { quest("namsan", { s: c.q.namsan.s + 1 }, true); runStep("namsan"); return; } setUi(null);
    } else { const near = Object.entries(STATIONS).map(([k, [x, y]]) => [Math.hypot(x - e.p.x / 16, y - e.p.y / 16), k]).sort((a, b) => a[0] - b[0])[0][1]; e.go(STATIONS[near][0], STATIONS[near][1] + 1.4); save({ hp: hpMax }, true); setUi(null); say(`${placeOf(near).ko}역에서 쉬었어요. 다시 힘내요! / Hearts restored`); }
  };
  const close = () => setUi(null);
  const label = near && { npc: () => [`${near.o.name}와 이야기하기`.replace(/([가-힣])와 /, (m, c) => (c.charCodeAt(0) - 44032) % 28 ? `${c}과 ` : m), "Talk"], folk: () => ["말 걸기", "Say hi"], station: () => ["지하철 타기", "Take the subway"], shop: () => ["물건 사기", "Shop"], arcade: () => ["오락실 들어가기", "Enter the arcade"], gem: () => [`‘${near.o.word}’ 줍기`, "Pick up"] }[near.kind]();
  const qn = goal && s.q[goal], gp = goal && placeOf(goal), field = isField(step), have = field && (step[0] === "collect" ? (qn.got || []).length : qn.n || 0);

  return <div className="sq" ref={root} tabIndex={-1}>
    <canvas ref={cv} className="sq-cv" role="img" aria-label="서울을 걸어 다니는 게임 화면" /><canvas ref={lb} className="sq-lb" aria-hidden="true" />
    <div className="sq-top">
      <div className="sq-stat"><div className="sq-hearts" role="img" aria-label={`하트 ${s.hp} / ${hpMax}`}>{Array.from({ length: hpMax }, (_, i) => <Heart key={i} on={i < s.hp} />)}</div><p><b>레벨 {lv.l}</b><span className="sq-xp" aria-hidden="true"><i style={{ width: lv.xp / lv.need * 100 + "%" }} /></span><PixelIcon name="coin" size={24} /><b>{s.coins}</b></p></div>
      <div className="sq-menu">{[["map","preply","지도"],["book","voc","단어장"],["bag","mat","가방"]].map(([k, ic, t]) => <button key={k} onClick={() => setUi({ k })}><PixelIcon name={k === "map" ? "home" : ic} size={24} /><span>{t}</span></button>)}<button onClick={() => { mute.v = !quiet; setQuiet(!quiet); }} aria-pressed={quiet}><PixelIcon name="ann" size={24} className={quiet ? "sq-off" : ""} /><span>{quiet ? "소리 꺼짐" : "소리 켜짐"}</span></button><button onClick={() => { save({}, true); onExit(); }}><b aria-hidden="true">✕</b><span>나가기</span></button></div>
    </div>
    <div className="sq-quest" aria-live="polite">
      {mission && <div className="sq-mission"><b>까치 미션 · {left}초</b>{mission.type === "travel" ? <p>{placeOf(mission.place).ko}에 가세요! ({mission.dir[0]})<small>Go {mission.dir[1]} to the place written in Korean</small></p> : <p>이 말을 찾으세요: <b>{mission.word[1]}</b><small>Find this word near you</small></p>}</div>}
      {gp ? <><b>{gp.ko}</b>{!qn ? <p>{gp.final ? `${gp.who}을 만나세요` : `${gp.who}${(gp.who.charCodeAt(gp.who.length - 1) - 44032) % 28 ? "을" : "를"} 만나세요`}<small>Meet the {gp.whoEn.toLowerCase()} · {gp.en}</small></p>
        : field && have < step[1] ? step[0] === "collect" ? <p>말 조각 찾기 {have}/{step[1]}<small>{(qn.t || []).map(w => <span key={w} className={qn.got.includes(w) ? "got" : ""}>{gp.words.find(x => x[0] === w)[1]}</span>)}</small></p> : <p>도깨비 이기기 {have}/{step[1]}<small>Beat goblins in {gp.en}</small></p>
        : <p>{gp.who}에게 돌아가세요<small>Go back to the {gp.whoEn.toLowerCase()}</small></p>}</> : <p><b>서울을 지켰어요!</b><small>Explore freely, fight goblins and try magpie missions.</small></p>}
    </div>
    {STATUS[status] && <p className={`sq-save ${status}`} role="status">{STATUS[status]}</p>}
    {banner && <div className="sq-banner" key={banner.ko + banner.big} aria-live="polite">{banner.big && <strong>{banner.big}</strong>}<b>{banner.ko}</b><span>{banner.en}</span></div>}
    {toast && <p className="sq-toast" role="status" key={toast.id}>{toast.t}</p>}
    {!ui && <><Stick engine={eng} />{label && <button className="px-btn sq-do" onClick={act}>{label[0]}<small>{label[1]}</small></button>}</>}

    {ui?.k === "talk" && <Dialog key={ui.lines[0][0]} {...ui} />}
    {ui?.k === "learn" && <Learn {...ui} />}{ui?.k === "choose" && <Choose {...ui} />}{ui?.k === "order" && <Order key={ui.ko} {...ui} />}
    {ui?.k === "battle" && <Battle foe={ui.foe} save={s} heroId={avatar} timed={!s.calm} onEnd={endBattle} onWord={word} onHint={() => save(c => ({ bag: { ...c.bag, hint: c.bag.hint - 1 } }))} />}
    {ui?.k === "rush" && <Rush save={s} place={ui.place} onWord={word} onEnd={n => { eng.current.callMagpie(false); save(c => ({ missions: c.missions + 1 })); reward(n * 6, n * 5, true); close(); }} />}
    {ui?.k === "offer" && <Panel title="까치가 미션을 가져왔어요!" sub="Random mission"><div className="sq-offer"><p className="sq-q">{{ rush:"다섯 문제를 풀어 볼래요?", travel:`${placeOf(ui.m.place).ko}에 가 볼래요?`, find:"숨은 말을 찾아 볼래요?", ambush:"힘센 도깨비가 나타났어요! 싸울래요?" }[ui.m.type]}</p><p className="sq-qen">{{ rush:"A quick quiz: five questions", travel:"Reach this place before time runs out", find:"Find one word crystal hidden near you", ambush:"A strong goblin wants to fight. Double rewards!" }[ui.m.type]}</p></div><div className="sq-act"><button className="px-btn small ghost" onClick={() => { eng.current.callMagpie(false); close(); }}>다음에요 / Later</button><button className="px-btn small" onClick={() => accept(ui.m)}>좋아요 / Accept</button></div></Panel>}
    {ui?.k === "map" && <CityMap save={s} goal={goal} travel={ui.travel} pos={[eng.current.p.x / 16, eng.current.p.y / 16]} onClose={close} onTravel={id => { const [x, y] = STATIONS[id]; eng.current.go(x, y + 1.4); speak(`이번 역은 ${placeOf(id).ko}, ${placeOf(id).ko}역입니다.`); save({}, true); close(); say(`이번 역은 ${placeOf(id).ko}역입니다. / This stop is ${placeOf(id).en}.`); }} />}
    {ui?.k === "book" && <WordBook save={s} onClose={close} />}
    {ui?.k === "bag" && <Bag save={s} hpMax={hpMax} onClose={close} onUse={k => save(c => ({ hp: Math.min(hpMax, c.hp + ITEMS[k].heal), bag: { ...c.bag, [k]: c.bag[k] - 1 } }), true)} />}
    {ui?.k === "shop" && <Shop save={s} onClose={close} onBuy={k => { sfx("pick"); save(c => ({ coins: c.coins - ITEMS[k].price, bag: { ...c.bag, [k]: (c.bag[k] || 0) + 1 } }), true); }} />}
    {ui?.k === "arcade" && <Panel wide title="홍대 오락실" sub="Catch Hangul!" onClose={close}><iframe className="sq-arcade" src="/games/hangulwordcatcher.html" title="Catch Hangul 게임" /></Panel>}
    {ui?.k === "ending" && <Panel title="서울에서 만나요!" sub="See you in Seoul!"><div className="sq-ending"><div className="sq-endart"><PixelScene season="night" avatar={avatar} house /></div><div className="sq-syl">{SYLLABLES.map((x, i) => <b key={i} className="on">{x}</b>)}</div><p className="sq-q">서울의 말을 모두 되찾았어요!</p><p className="sq-qen">You brought back all the words of Seoul. You learned {Object.keys(s.words).length} words and won {s.wins} battles.</p></div><div className="sq-act"><button className="px-btn" onClick={close}>계속 돌아다니기 / Keep exploring</button></div></Panel>}
    {status === "conflict" && <Panel title="다른 기기에서 더 최근에 했어요" sub="A newer save exists on another device"><p className="sq-q">어떤 기록으로 할까요?</p><p className="sq-qen">Which progress do you want to keep?</p><div className="sq-act"><button className="px-btn small ghost" onClick={() => file.force()}>지금 이 기록 / This one</button><button className="px-btn small" onClick={onReload}>더 최근 기록 / The newer one</button></div></Panel>}
  </div>;
}

export default function SeoulQuest({ who, avatar }) {
  const [state, setState] = useState(null), [playing, setPlaying] = useState(null), [status, setStatus] = useState(""), [level, setLevel] = useState("초급"), [calm, setCalm] = useState(false), [voice, setVoice] = useState(wordVoice.v), [fresh, setFresh] = useState(false), [busy, setBusy] = useState(false);
  const file = useRef(null);
  const load = useCallback(async () => { setState(null); setPlaying(null); setStatus(""); file.current = new SaveFile(who, setStatus); const r = await file.current.load(); setState(r); if (r.save) { setLevel(r.save.level); setCalm(!!r.save.calm); } return r; }, [who]);
  useEffect(() => { load(); }, [load]);
  const old = state?.save, on = old && !fresh;
  const start = async () => { setBusy(true); sfx("pick"); try { await document.fonts.load("12px Galmuri", "서울가나다"); setFont(true); } catch { /* falls back to the system font */ }  await new Promise(r => setTimeout(r, 30)); getWorld(); setPlaying({ ...(on ? old : newSave(level)), level, calm }); setBusy(false); };
  if (playing) return <Play file={file.current} start={playing} avatar={avatar} status={status} onExit={() => { const s = file.current.last; setPlaying(null); setFresh(false); if (s) setState({ save: s, online: true }); }} onReload={load} />;
  return <div className="sq-title"><div className="sq-hero"><PixelScene season={seasonNow()} avatar={avatar} house item="voc" /><div><h2>서울 말모험</h2><p>Seoul Word Quest</p></div></div>
    <div className="sq-intro"><div><p className="sq-lead">글자 도깨비가 서울의 말을 훔쳐 갔어요. 서울을 돌아다니며 말을 되찾아 주세요!</p><p className="sq-leaden">Letter goblins stole the words of Seoul. Explore the city, talk to people and win the words back.</p>
        <ul><li><b>움직이기</b> 방향키 또는 WASD, 휴대폰은 왼쪽 조이스틱<small>Move: arrow keys or WASD, joystick on phones</small></li><li><b>말 걸기</b> 스페이스바 또는 초록 버튼<small>Talk and pick up: space bar or the green button</small></li><li><b>퀘스트</b> 여덟 곳에서 단어와 문장을 배우고 글자 일곱 개를 모아요<small>Learn in eight places and collect seven syllables</small></li></ul></div>
      <div className="sq-start"><PixelChar id={avatar} scale={5} walk />
        {!state ? <p role="status">저장된 기록을 찾는 중… / Loading</p> : <>
          {!state.online && <p className="sq-note">인터넷 연결이 불안정해요. 이 기기의 기록으로 시작할 수 있어요. / Offline: using this device's save.</p>}
          {on && <div className="sq-old"><b>레벨 {levelOf(old.xp).l}</b> · 글자 {old.syl.length}/7 · 단어 {Object.keys(old.words).length}개<small>{areaAt(old.x, old.y) ? `${placeOf(areaAt(old.x, old.y)).ko}에서 저장` : "서울 거리에서 저장"} · {new Date(old.at).toLocaleString("ko-KR", { month:"long", day:"numeric", hour:"2-digit", minute:"2-digit" })}</small></div>}
          {fresh && <p className="sq-note">지금 기록이 지워지고 처음부터 시작해요. / This replaces your saved progress.</p>}
          <fieldset><legend>난이도 / Level</legend>{LEVELS.map(l => <label key={l.id} className={level === l.id ? "on" : ""}><input type="radio" name="sq-level" className="px-sr" checked={level === l.id} onChange={() => setLevel(l.id)} /><b>{l.id}</b><small>{l.en}</small></label>)}</fieldset><p className="sq-sub">{LEVELS.find(l => l.id === level).sub}<small>{LEVELS.find(l => l.id === level).subEn}</small></p>
          <fieldset className="two"><legend>단어를 읽는 목소리 / Word voice</legend>{[["f", "여자", "Female"], ["m", "남자", "Male"]].map(([k, ko, en]) => <label key={k} className={voice === k ? "on" : ""}><input type="radio" name="sq-voice" className="px-sr" checked={voice === k} onChange={() => { wordVoice.v = k; setVoice(k); speak("안녕하세요! 같이 한국어를 공부해요.", true); }} /><b>{ko}</b><small>{en}</small></label>)}</fieldset>
          <label className="sq-only"><input type="checkbox" checked={calm} onChange={e => setCalm(e.target.checked)} /> 시간 제한 없이 싸우기 / No battle timer</label>
          <button className="px-btn" disabled={busy} onClick={start}>{busy ? "서울을 그리는 중… / Loading" : on ? "이어하기 / Continue" : "모험 시작 / Start"}</button>
          {old && <button className="sq-link" onClick={() => setFresh(!fresh)}>{fresh ? "취소하고 이어하기 / Keep my save" : "처음부터 다시 / Start over"}</button>}</>}
      </div></div></div>;
}
