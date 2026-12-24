import { useState, useEffect } from "react";
import { PixelScene, PixelChar, PixelIcon, CHARACTERS, characterOf, seasonNow } from "./pixel";
import { PHRASES } from "./phrases";

const TITLE = ["May's", "Korean", "Class"];

function StaggerTitle() {
  let n = 0;
  return (
    <h1 className="px-title" aria-label="May's Korean Class">
      {TITLE.map(w => (
        <span key={w} className="px-title-word" aria-hidden="true">
          {[...w].map((c, i) => <span key={i} style={{ animationDelay: `${n++ * 70 + 150}ms` }}>{c}</span>)}
        </span>
      ))}
    </h1>
  );
}

const pick = not => { let i; do { i = Math.floor(Math.random() * PHRASES.length); } while (i === not); return i; };

function PhraseBanner() {
  const [i, setI] = useState(() => pick(-1));
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (hold || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI(pick), 7000);
    return () => clearTimeout(t);
  }, [i, hold]);
  const [ko, rom, en] = PHRASES[i];
  return (
    <section className="px-banner" aria-label="오늘의 표현" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <PixelScene season="night" />
      <div className="px-banner-text" key={i}>
        <p className="px-banner-ko" lang="ko">{ko}</p>
        <p className="px-banner-rom" lang="ko-Latn">[{rom}]</p>
        <p className="px-banner-en" lang="en">{en}</p>
      </div>
      <button type="button" className="px-banner-next" onClick={() => setI(pick)} aria-label="다른 표현 보기">다음 ▶</button>
    </section>
  );
}

export function LoginScreen({ onLogin, initialError = "" }) {
  const [n, setN] = useState("");
  const [teacher, setTeacher] = useState(false);
  const [code, setCode] = useState("");
  const [stay, setStay] = useState(false);
  const [err, setErr] = useState(initialError);
  const [loading, setLoading] = useState(false);
  const go = async e => {
    e.preventDefault();
    if (loading) return;
    if (!n.trim()) { setErr("이름을 입력해 주세요. / Enter your name."); return; }
    if (teacher && !code.trim()) { setErr("선생님 코드를 입력해 주세요. / Enter the teacher code."); return; }
    setLoading(true); setErr("");
    const r = await onLogin(n.trim(), teacher ? "teacher" : "student", code.trim(), stay);
    if (r.error) { setErr(r.error); setLoading(false); }
  };
  return (
    <div className="px-login">
      <div className="px-login-bg"><PixelScene full season={seasonNow()} scale={window.innerWidth < 700 ? 3 : 4} walkers={CHARACTERS.map(c => c.id)} house /></div>
      <main className="px-login-in">
        <StaggerTitle />
        <form className="px-card" onSubmit={go} noValidate>
          <label className="px-field">
            <span className="px-sr">이름 / Your name</span>
            <input type="text" value={n} onChange={e => setN(e.target.value)} placeholder="이름 / Your name" autoComplete="username" />
          </label>
          {teacher && (
            <label className="px-field">
              <span className="px-sr">선생님 코드 / Teacher code</span>
              <input type="password" value={code} onChange={e => setCode(e.target.value)} placeholder="선생님 코드 / Teacher code" autoComplete="current-password" autoFocus />
            </label>
          )}
          {err && <div className="px-err" role="alert">{err}</div>}
          <div className="px-opts">
            <label className="px-check"><input type="checkbox" checked={stay} onChange={e => setStay(e.target.checked)} /><i aria-hidden="true" /><span>로그인 상태 유지<small>Stay signed in</small></span></label>
            <label className="px-switch"><span>선생님<small>Teacher</small></span><input type="checkbox" role="switch" checked={teacher} onChange={e => { setTeacher(e.target.checked); setErr(""); }} /><i aria-hidden="true" /></label>
          </div>
          <button type="submit" className="px-btn px-start" disabled={loading}>{loading ? "접속 중… / Loading" : "로그인 / Start"}</button>
          {!teacher && <p className="px-hint">처음이라면 May 선생님의 승인이 필요해요.<br />First time? May will approve your access.</p>}
        </form>
        <PhraseBanner />
        <p className="px-foot">© May's Korean Class</p>
      </main>
    </div>
  );
}

export function PendingScreen({ user, data, onApproved, onRejected, onCancel }) {
  const status = data.stu.find(s => s.name === user?.name)?.status;
  useEffect(() => {
    if (status === "approved") onApproved();
    if (status === "rejected") onRejected();
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="px-login">
      <div className="px-login-bg"><PixelScene full season="night" scale={window.innerWidth < 700 ? 3 : 4} house /></div>
      <main className="px-login-in">
        <div className="px-card px-center">
          <PixelChar id="tiger" scale={5} walk />
          <h1 className="px-h">승인을 기다리고 있어요</h1>
          <p className="px-sub">Waiting for May's approval</p>
          <p>승인되면 자동으로 입장해요.<br /><small>You'll enter automatically once approved.</small></p>
          <button className="px-btn ghost" onClick={onCancel}>취소 / Cancel</button>
        </div>
      </main>
    </div>
  );
}

export function LoadingScreen() {
  return <div className="px-loading" role="status"><PixelChar id="tiger" scale={4} walk /><p>불러오는 중…</p></div>;
}

export function CharacterSelect({ name, current, onPick, onCancel }) {
  const [sel, setSel] = useState(current || CHARACTERS[0].id);
  const c = characterOf(sel);
  useEffect(() => {
    if (!onCancel) return;
    const esc = e => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onCancel]);
  return (
    <div className="px-login px-select" role={onCancel ? "dialog" : undefined} aria-modal={onCancel ? true : undefined} aria-labelledby="px-select-h">
      <div className="px-login-bg"><PixelScene full season={seasonNow()} scale={window.innerWidth < 700 ? 3 : 4} /></div>
      <main className="px-login-in wide">
        <h1 className="px-title small" id="px-select-h">캐릭터를 골라 주세요</h1>
        <p className="px-title-sub">Choose your character, {name}</p>
        <div className="px-chars" role="radiogroup" aria-label="캐릭터">
          {CHARACTERS.map(ch => (
            <label key={ch.id} className={`px-char${sel === ch.id ? " on" : ""}`}>
              <input type="radio" name="character" className="px-sr" value={ch.id} checked={sel === ch.id} onChange={() => setSel(ch.id)} />
              <PixelChar id={ch.id} scale={5} walk={sel === ch.id} />
              <b>{ch.ko}</b><small>{ch.en}</small>
            </label>
          ))}
        </div>
        <div className="px-say"><p>{c.desc}</p><small>{c.descEn}</small></div>
        <div className="px-select-act">
          {onCancel && <button className="px-btn ghost" onClick={onCancel}>취소 / Cancel</button>}
          <button className="px-btn" onClick={() => onPick(sel)}>이 캐릭터로 시작 / Play</button>
        </div>
      </main>
    </div>
  );
}

const STAGE = { // tab → season of the backdrop, item on the pedestal, what the character says
  home:     { season:null,     item:"coin",     ko:"오늘은 뭐부터 해 볼까요?",            en:"What shall we start with?", house:true },
  ann:      { season:"spring", item:"ann",      ko:"새 소식이 왔는지 볼까요?",            en:"Any news today?" },
  mat:      { season:"autumn", item:"matOpen",  ko:"보물 상자를 열어 보세요!",            en:"Open a treasure chest!" },
  tb:       { season:"summer", item:"tb",       ko:"한 권씩 끝내면 레벨 업!",             en:"Finish a book, level up!" },
  voc:      { season:"spring", item:"voc",      ko:"단어 두루마리를 모아 봐요.",          en:"Collect the word scrolls." },
  flash:    { season:"night",  item:"flash",    ko:"카드를 뒤집어 볼까요?",               en:"Ready to flip some cards?" },
  preply:   { season:"summer", item:"preply",   ko:"이번 주 수업 일정이에요.",            en:"Lessons this week." },
  stats:    { season:"autumn", item:"stats",    ko:"수업 기록을 한눈에 볼까요?",          en:"Your lesson record." },
  sheets:   { season:"spring", item:"sheets",   ko:"학생 정보를 정리해 봐요.",            en:"Student records." },
  students: { season:"summer", item:"students", ko:"새 친구가 문 앞에 왔을지도 몰라요.",  en:"Someone new may be at the gate." },
};

export function StageBanner({ tab, avatar, name, note }) {
  const s = STAGE[tab], small = window.innerWidth <= 700;
  if (!s) return null;
  const home = tab === "home";
  return (
    <div className="px-stage">
      <PixelScene key={tab} season={s.season || seasonNow()} item={s.item} avatar={avatar} house={s.house && !small} scale={small ? 2 : 3} />
      <div className="px-bubble"><p>{home ? `안녕하세요, ${name}!` : s.ko}</p><small>{home ? (small && note ? note.split(" · ")[0] : note) || `${s.ko} ${s.en}` : s.en}</small></div>
    </div>
  );
}
export { PixelIcon, PixelChar };
