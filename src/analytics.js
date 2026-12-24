import { useState, useEffect, useMemo, useRef } from "react";
import { doc, onSnapshot, runTransaction, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { PixelIcon } from "./pixel";

/* Lessons are kept as { [start ms]: [student, minutes, first lesson? 1:0] }.
   The Preply feed may stop listing old lessons, so past ones are copied to data/lessonLog. */
const LOG = () => doc(db, "data", "lessonLog");
const SET = () => doc(db, "data", "analysisSettings");
const DAYS = ["월","화","수","목","금","토","일"];
const DAY = 86400000;
const unesc = s => s.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1");

export function lessonsFromICS(text, parseDate) {
  const out = {};
  for (const raw of text.replace(/\r?\n[ \t]/g, "").split("BEGIN:VEVENT").slice(1)) {
    const get = k => { const m = raw.match(new RegExp("^" + k + "(?:;[^:\\r\\n]+)?:([^\\r\\n]*)", "m")); return m ? unesc(m[1].trim()) : ""; };
    const s = parseDate(get("DTSTART")), e = parseDate(get("DTEND")), sum = get("SUMMARY"), desc = get("DESCRIPTION");
    if (!s || isNaN(s) || !sum || /CANCELLED/i.test(get("STATUS")) || !get("DTSTART").includes("T")) continue;
    if (!/preply/i.test(sum + desc + get("LOCATION"))) continue;
    out[+s] = [sum.replace(/\s*-\s*preply.*$/i, "").trim(), e ? Math.round((e - s) / 60000) : 50, /새로운 학생|new student|trial/i.test(desc + sum) ? 1 : 0];
  }
  return out;
}
// The live feed decides for the days it still covers; the saved log fills in everything before that.
export const mergeLessons = (log, feed) => {
  const first = Math.min(...Object.keys(feed).map(Number), Infinity);
  return { ...Object.fromEntries(Object.entries(log).filter(([t]) => +t < first)), ...feed };
};
export const validLog = o => !!o && typeof o === "object" && !Array.isArray(o) && Object.keys(o).length > 0 &&
  Object.entries(o).every(([t, v]) => /^\d{12,14}$/.test(t) && Array.isArray(v) && typeof v[0] === "string" && v[1] > 0 && v[1] < 600);

const norm = s => String(s || "").toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "").trim();
const first = s => norm(s).split(/\s+/)[0];
// Calendar name ("Diego R.") → student-info row, only when exactly one row fits.
export const matchStudent = (name, students) => {
  const names = s => [s["이름"], s["모국어 이름"]].filter(Boolean);
  const full = students.filter(s => names(s).some(x => norm(x) === norm(name)));
  if (full.length) return full.length === 1 ? full[0] : null;
  const part = students.filter(s => names(s).some(x => first(x) === first(name)));
  return part.length === 1 ? part[0] : null;
};

const usd = n => "$" + Math.round(n).toLocaleString("en-US");
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const md = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}`; };

export function TeacherAnalytics({ data, students, studentsState, parseDate, parseMoney, setTab }) {
  const [log, setLog] = useState(null);
  const [feed, setFeed] = useState(null);
  const [feedErr, setFeedErr] = useState(false);
  const [cfg, setCfg] = useState({});
  const [msg, setMsg] = useState("");
  const [year, setYear] = useState(null);
  const file = useRef(null);
  const now = useMemo(() => Date.now(), []);

  useEffect(() => {
    const a = onSnapshot(LOG(), s => setLog((s.exists() && s.data().value) || {}), () => setLog({}));
    const b = onSnapshot(SET(), s => setCfg((s.exists() && s.data().value) || {}), () => {});
    return () => { a(); b(); };
  }, []);
  useEffect(() => {
    if (!data.icsUrl) { setFeed({}); return; }
    let on = true; setFeedErr(false);
    fetch("/api/ics?url=" + encodeURIComponent(data.icsUrl))
      .then(r => { if (!r.ok) throw new Error("ics"); return r.text(); })
      .then(t => on && setFeed(lessonsFromICS(t, parseDate)))
      .catch(() => { if (on) { setFeedErr(true); setFeed({}); } });
    return () => { on = false; };
  }, [data.icsUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  // Adds past lessons to the log inside a transaction, so a failed read can never erase it.
  const addToLog = (extra, viaFeed) => runTransaction(db, async tx => {
    const s = await tx.get(LOG()), cur = (s.exists() && s.data().value) || {};
    const past = Object.fromEntries(Object.entries(extra).filter(([t]) => +t < Date.now()));
    const next = viaFeed ? mergeLessons(cur, past) : { ...past, ...cur };
    if (JSON.stringify(next) !== JSON.stringify(cur)) tx.set(LOG(), { value: next });
    return Object.keys(next).length - Object.keys(cur).length;
  });
  useEffect(() => {
    if (feed && Object.keys(feed).some(t => +t < now)) addToLog(feed, true).catch(() => {});
  }, [feed]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveCfg = patch => { setCfg(c => ({ ...c, ...patch, match: { ...c.match, ...patch.match } })); setDoc(SET(), { value: patch }, { merge: true }).catch(() => setMsg("설정을 저장하지 못했어요. 인터넷 연결을 확인해 주세요.")); };
  const importFile = async e => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try {
      const text = await f.text();
      const rec = /BEGIN:VCALENDAR/.test(text) ? lessonsFromICS(text, parseDate) : JSON.parse(text);
      if (!validLog(rec)) throw new Error("format");
      const n = await addToLog(rec);
      setMsg(n > 0 ? `지난 수업 ${n}회를 추가했어요.` : "새로 추가할 수업이 없어요. 이미 모두 들어 있어요.");
    } catch (x) { setMsg(x.message === "format" || x instanceof SyntaxError ? "수업 기록 파일이 아니에요. .json 또는 .ics 파일을 골라 주세요." : "저장하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요."); }
  };

  const all = useMemo(() => Object.entries(mergeLessons(log || {}, feed || {})).map(([t, [n, m, tr]]) => ({ t: +t, n, m, tr: !!tr, d: new Date(+t) })).sort((a, b) => a.t - b.t), [log, feed]);
  const years = [...new Set(all.filter(l => l.t < now).map(l => l.d.getFullYear()))].sort((a, b) => b - a);
  const y = year || years[0] || new Date().getFullYear();
  const basis = cfg.basis || "month", cut = cfg.commission ?? 18;

  const r = useMemo(() => {
    const past = all.filter(l => l.t < now && l.d.getFullYear() === y);
    const names = [...new Set(all.map(l => l.n))];
    const info = Object.fromEntries(names.map(n => {
      const id = cfg.match?.[n];
      const st = id ? students.find(s => (s._src || s["이름"]) === id) : matchStudent(n, students);
      return [n, { st, fee: st ? parseMoney(st["구독료"]) : null }];
    }));
    const months = Array.from({ length: 12 }, (_, i) => {
      const ls = past.filter(l => l.d.getMonth() === i), paid = ls.filter(l => !l.tr);
      let rev = 0;
      if (basis === "lesson") paid.forEach(l => { rev += (info[l.n].fee || 0) * l.m / 50; });
      else new Set(paid.map(l => l.n)).forEach(n => { rev += info[n].fee || 0; });
      return { i, n: ls.length, paid: paid.length, tr: ls.length - paid.length, rev };
    });
    const act = months.filter(m => m.n);
    // How many of each weekday fall inside the period, to turn counts into a fill rate
    const heat = {}, wd = Array(7).fill(0), days = Array(7).fill(0);
    past.forEach(l => { const d = (l.d.getDay() + 6) % 7, h = l.d.getHours(); wd[d]++; heat[h] = heat[h] || Array(7).fill(0); heat[h][d]++; });
    if (past.length) { const d = new Date(past[0].t), end = past[past.length - 1].t; d.setHours(0, 0, 0, 0); for (; +d <= end; d.setDate(d.getDate() + 1)) days[(d.getDay() + 6) % 7]++; }
    const people = [...new Set(past.map(l => l.n))].map(n => {
      const mine = all.filter(l => l.n === n);
      return { n, c: past.filter(l => l.n === n).length, last: Math.max(...mine.filter(l => l.t < now).map(l => l.t)), next: mine.filter(l => l.t >= now).length, total: mine.filter(l => l.t < now).length, ...info[n] };
    }).sort((a, b) => b.c - a.c);
    const trials = past.filter(l => l.tr), back = trials.filter(l => all.some(k => k.n === l.n && k.t > l.t)).length;
    return { past, act, heat, wd, days, people, trials: trials.length, back, hours: past.reduce((s, l) => s + l.m, 0) / 60 };
  }, [all, y, students, cfg, basis, now]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!log || !feed || studentsState === "loading") return <p className="px-note">수업 기록을 불러오는 중…</p>;

  const upload = (
    <div className="an-import">
      <button className="px-btn small ghost" onClick={() => file.current.click()}>지난 수업 기록 불러오기</button>
      <input ref={file} type="file" accept=".json,.ics" hidden onChange={importFile} aria-label="수업 기록 파일" />
      {msg && <span role="status">{msg}</span>}
    </div>
  );
  if (!r.past.length) return (
    <div className="an-box an-empty">
      <PixelIcon name="stats" size={72} />
      <h2>아직 분석할 수업이 없어요</h2>
      <p>{feedErr ? "Preply 캘린더를 불러오지 못했어요. 잠시 후 다시 열어 주세요." : data.icsUrl ? "캘린더에 지난 수업이 없어요. 기록 파일이 있으면 불러와 주세요." : "Preply 탭에서 캘린더를 연결하면 수업이 자동으로 쌓여요."}</p>
      {!data.icsUrl && <button className="px-btn small" onClick={() => setTab("preply")}>캘린더 연결하기</button>}
      {upload}
    </div>
  );

  const top = Math.max(...r.act.map(m => m.n)), topRev = Math.max(...r.act.map(m => m.rev), 1);
  const sum = r.act.reduce((s, m) => s + m.rev, 0), cur = new Date(now);
  const fill = (h, d) => pct(r.heat[h][d], r.days[d]);
  const hrs = Object.keys(r.heat).map(Number).sort((a, b) => a - b);
  const slots = hrs.flatMap(h => DAYS.map((n, d) => ({ h, d, n, p: fill(h, d) })));
  const best = [...slots].sort((a, b) => b.p - a.p).slice(0, 3);
  const busy = hrs.filter(h => r.heat[h].reduce((a, b) => a + b) >= r.past.length * 0.1);
  const quiet = slots.filter(s => s.p > 0 && busy.includes(s.h) && r.wd[s.d] >= r.past.length * 0.08).sort((a, b) => a.p - b.p).slice(0, 3); // only slots taught at least once: the rest may simply not be open
  const call = r.people.filter(p => !p.next && p.total > 1 && now - p.last < 35 * DAY);
  const nofee = r.people.filter(p => p.fee === null && r.past.some(l => l.n === p.n && !l.tr));
  const topDays = r.wd.map((c, i) => [c, DAYS[i]]).sort((a, b) => b[0] - a[0]);

  return (
    <div className="an">
      <div className="an-head">
        <h2>{y}년 수업 기록</h2>
        {years.length > 1 && <select value={y} onChange={e => setYear(+e.target.value)} aria-label="연도">{years.map(v => <option key={v} value={v}>{v}년</option>)}</select>}
      </div>
      {feedErr && <p className="an-warn">Preply 캘린더를 불러오지 못해서 저장된 기록만 보여 드려요.</p>}
      <div className="an-stats">
        {[["game", r.past.length + "회", "수업"], ["clock", Math.round(r.hours) + "시간", "수업 시간"], ["students", r.people.length + "명", "만난 학생"], ["heart", r.trials ? `${r.back}/${r.trials}명` : "–", "첫 수업 뒤 다시 온 학생"]].map(([i, v, l]) => (
          <div key={l} className="an-stat"><PixelIcon name={i} size={36} /><div><b>{v}</b><span>{l}</span></div></div>
        ))}
      </div>

      <section className="an-box">
        <h3>월별 수업</h3>
        <div className="an-bars">
          {r.act.map(m => (
            <div key={m.i} title={`${m.i + 1}월: 유료 ${m.paid}회, 첫 수업 ${m.tr}회`}>
              <b>{m.n}</b>
              {m.tr > 0 && <i className="tr" style={{ height: m.tr / top * 150 }} />}
              <i style={{ height: m.paid / top * 150 }} />
              <span>{m.i + 1}월</span>
            </div>
          ))}
        </div>
        <p className="an-key"><i /> 유료 수업 <i className="tr" /> 첫 수업(체험){y === cur.getFullYear() && ` · ${cur.getMonth() + 1}월은 오늘까지`}</p>
      </section>

      <section className="an-box">
        <h3>월별 예상 매출</h3>
        <div className="an-form">
          <label>구독료 칸의 금액은
            <select value={basis} onChange={e => saveCfg({ basis: e.target.value })}><option value="month">한 달 금액</option><option value="lesson">50분 수업 1회 금액</option></select>
          </label>
          <label>Preply 수수료
            <select value={cut} onChange={e => saveCfg({ commission: +e.target.value })}>{[0, 18, 22, 25, 28, 33].map(v => <option key={v} value={v}>{v}%</option>)}</select>
          </label>
        </div>
        {sum > 0 ? (
          <div className="an-rev">
            {r.act.map(m => <div key={m.i}><span>{m.i + 1}월</span><i style={{ width: `${m.rev / topRev * 100}%` }} /><b>{usd(m.rev)}</b><em>{usd(m.rev * (1 - cut / 100))}</em></div>)}
            <div className="tot"><span>합계</span><u /><b>{usd(sum)}</b><em>{usd(sum * (1 - cut / 100))}</em></div>
            <p className="an-key">왼쪽은 구독료 합계, 오른쪽은 수수료를 뺀 금액이에요.</p>
          </div>
        ) : <p className="px-note">학생 정보에 구독료를 입력하면 매출이 계산돼요.</p>}
        <p className="px-note">{basis === "month" ? "유료 수업이 한 번이라도 있던 달에 그 학생의 구독료를 한 번 더했어요." : "유료 수업 수에 학생별 금액을 곱했고, 25분 수업은 절반으로 계산했어요."} 지금 입력된 구독료를 모든 달에 똑같이 적용한 예상 금액이라 실제 입금액과 다를 수 있어요.</p>
        {nofee.length > 0 && (
          <details className="an-match">
            <summary>구독료를 못 찾은 학생 {nofee.length}명은 매출에서 빠졌어요</summary>
            <p className="px-note">학생 정보의 이름과 연결해 주세요. 연결했는데도 남아 있으면 구독료 칸이 비어 있는 거예요.</p>
            {studentsState === "error" && <p className="an-warn">학생 정보를 불러오지 못했어요. 잠시 후 다시 열어 주세요.</p>}
            {nofee.map(p => (
              <label key={p.n}><span>{p.n} <small>{p.c}회</small></span>
                <select value={p.st ? (p.st._src || p.st["이름"]) : ""} onChange={e => saveCfg({ match: { [p.n]: e.target.value } })}>
                  <option value="">학생 선택</option>
                  {students.filter(s => s._src || s["이름"]).map((s, i) => <option key={i} value={s._src || s["이름"]}>{s["이름"]}{s["모국어 이름"] ? ` (${s["모국어 이름"]})` : ""}</option>)}
                </select>
              </label>
            ))}
          </details>
        )}
      </section>

      <section className="an-box">
        <h3>요일과 시간대</h3>
        <p>{topDays[0][1]}요일이 {topDays[0][0]}회({pct(topDays[0][0], r.past.length)}%)로 가장 많아요. 가장 잘 찬 시간은 {best.map(s => `${s.n} ${s.h}시`).join(", ")}예요.</p>
        <div className="an-heat" role="table" aria-label="요일과 시간대별로 수업이 있었던 비율">
          <div role="row"><span role="columnheader" aria-label="시간" />{DAYS.map((d, i) => <span role="columnheader" key={d}>{d}<small>{r.wd[i]}회</small></span>)}</div>
          {hrs.map(h => <div role="row" key={h}><span role="rowheader">{h}시</span>{DAYS.map((d, i) => { const p = fill(h, i); return <i role="cell" key={d} title={`${d}요일 ${h}시: ${r.heat[h][i]}회`} style={{ background: p ? `color-mix(in srgb, var(--an-hot) ${Math.min(100, 12 + p)}%, var(--an-cold))` : undefined }}>{p || ""}</i>; })}</div>)}
        </div>
        <p className="an-key">숫자는 그 요일 중 수업이 있었던 날의 비율(%)이에요.</p>
      </section>

      <section className="an-box">
        <h3>수업을 많이 한 학생</h3>
        <div className="an-people">
          {r.people.slice(0, 10).map(p => <div key={p.n}><span>{p.n}</span><i className={p.next ? "" : "off"} style={{ width: `${p.c / r.people[0].c * 100}%` }} /><em>{p.c}회 · {p.next ? `예약 ${p.next}` : `마지막 ${md(p.last)}`}</em></div>)}
        </div>
        <p className="an-key"><i /> 다음 예약 있음 <i className="off" /> 예약 없음 · 상위 5명이 전체의 {pct(r.people.slice(0, 5).reduce((s, p) => s + p.c, 0), r.past.length)}%</p>
      </section>

      <section className="an-box">
        <h3>다음 할 일</h3>
        <ul className="an-quest">
          {call.length > 0 && <li><PixelIcon name="heart" size={30} /><div><b>다음 예약이 없는 학생에게 연락하기</b><p>{call.map(p => `${p.n} (마지막 ${md(p.last)})`).join(", ")}</p></div></li>}
          {quiet.length > 0 && <li><PixelIcon name="clock" size={30} /><div><b>빈 시간부터 제안하기</b><p>{quiet.map(s => `${s.n}요일 ${s.h}시(${s.p}%)`).join(", ")}가 가장 비어 있어요.</p></div></li>}
          {nofee.length > 0 && <li><PixelIcon name="coin" size={30} /><div><b>구독료 채우기</b><p>{nofee.length}명의 구독료를 입력하거나 연결하면 매출이 더 정확해져요.</p><button className="px-btn small ghost" onClick={() => setTab("sheets")}>학생 정보 열기</button></div></li>}
        </ul>
      </section>
      <p className="px-note">Preply 캘린더에서 읽은 수업이에요. 학생이 안 온 수업도 들어 있을 수 있어요. {md(r.past[0].t)}부터 기록이 있고, 지난 수업은 이 탭을 열 때마다 자동으로 저장돼요.</p>
      {upload}
    </div>
  );
}
