// One save per person: kept on the device at once, and in Firestore (data/quest:<name>) so it follows them.
import { doc, getDoc, runTransaction } from "firebase/firestore";
import { db } from "../firebase";
import { START } from "./world";

export const newSave = level => ({ v:1, level, hp:5, xp:0, coins:10, x:START[0], y:START[1], clock:0, bag:{ sikhye:1, tteok:0, hint:1 }, q:{}, syl:[], seen:[], words:{}, wins:0, missions:0, done:false, at:0 });
const ref = who => doc(db, "data", "quest:" + encodeURIComponent(who));
const key = who => "mkc:quest:" + who;
const local = who => { try { const s = JSON.parse(localStorage.getItem(key(who))); return s?.save?.v === 1 ? s : null; } catch { return null; } };

export class SaveFile {
  constructor(who, onStatus) { this.who = who; this.status = onStatus; this.base = 0; this.timer = null; this.busy = false; }
  async load() {
    const kept = local(this.who), mine = kept?.save; let theirs = null, ok = true;
    try { const s = await Promise.race([getDoc(ref(this.who)), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 6000))]); theirs = s.exists() ? s.data().value : null; this.base = theirs?.at || 0; } catch { ok = false; this.base = kept?.base || 0; } // offline: remember which online save this copy came from
    if (theirs?.v !== 1) theirs = null;
    return { save: !mine ? theirs : !theirs ? mine : theirs.at > mine.at ? theirs : mine, online: ok };
  }
  put(save, now) {
    this.last = { ...save, at: Math.max(Date.now(), (this.last?.at || save.at || 0) + 1) }; this.keep();
    clearTimeout(this.timer); if (now) this.push(); else this.timer = setTimeout(() => this.push(), 2500);
  }
  keep() { try { localStorage.setItem(key(this.who), JSON.stringify({ save: this.last, base: this.base === Infinity ? 0 : this.base })); } catch { /* private mode: the online copy still works */ } }
  async push() {
    if (!this.last || this.stopped) return;
    if (this.busy) { this.again = true; return; }
    this.busy = true; const s = this.last; this.status("saving");
    try {
      const newer = await runTransaction(db, async tx => {
        const d = await tx.get(ref(this.who)), at = d.exists() ? d.data().value?.at || 0 : 0;
        if (at > this.base) return true; // saved on another device since we loaded: never overwrite it silently
        tx.set(ref(this.who), { value: s }); return false;
      });
      if (newer) { this.stopped = true; this.status("conflict"); } else { this.base = s.at; this.keep(); this.status("saved"); }
    } catch { this.status("local"); clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 10000); } // keep trying until it is online
    this.busy = false; if (this.again) { this.again = false; this.push(); }
  }
  force() { this.stopped = false; this.base = Infinity; return this.push(); }
}
