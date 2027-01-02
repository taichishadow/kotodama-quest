'use strict';
// 共用工具、存檔、間隔複習
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"'`]/g, c => `&#${c.charCodeAt(0)};`);
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ja = (t, c = '') => `<span lang="ja" class="${c}">${t}</span>`;
const rb = o => `<ruby>${o.jp}<rt>${o.yomi}</rt></ruby>`;
let SPEED = 1; // 測試時調小，讓動畫等待變短

/* ---------- 存檔 ---------- */
const KEY = 'kotodama-quest', DAY = 864e5, HOUR = 36e5;
const num = (v, lo, hi, d) => Math.floor(Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const own = (o, k) => o && typeof o === 'object' && Object.hasOwn(o, k) ? o[k] : undefined;
// 讀進來的存檔一律重新整理過：壞掉或被改過的內容不會弄壞遊戲，舊版存檔也會補上新欄位
const cleanDay = d => d && typeof d === 'object' && ['drill', 'star', 'streak', 'nohint', 'many'].includes(d.c) ? { k: num(d.k, 0, 1e6, 0), due: d.due === true, c: d.c, g: [0, 1, 2].map(i => num(d.g?.[i], 1, 20, 1)), n: [0, 1, 2].map(i => num(d.n?.[i], 0, 20, 0)) } : null;
function cleanSlot(o) {
  if (!o || typeof o !== 'object' || o.v !== 1) return null;
  const items = {}, jobs = {}, gear = {};
  for (const id in ITEMS) {
    const a = own(o.items, id);
    if (Array.isArray(a)) items[id] = [num(a[0], 0, 5, 0), num(a[1], 0, 1e14, 0), num(a[2], 0, 9, 0), num(a[3], 0, 1e6, 0)];
  }
  const job = own(JOBS, o.job) ? o.job : 'taichi';
  for (const k in JOBS) {
    const j = own(o.jobs, k);
    if (!j && k !== job) continue; // 沒練過的職業不建立資料
    const clean = (d, st) => {
      const mine = st.skills.map(s => s.id), up = {};
      for (const id of mine) { const n = num(own(d?.up, id), 0, 2, 0); if (n) up[id] = n; }
      return { up, skills: mine.filter((id, i) => i === 0 || (Array.isArray(d?.skills) && d.skills.includes(id))) };
    };
    // 第一個流派直接放在職業裡（和舊存檔一樣），第二個流派放在 alt；st 是正在用第幾個，met 是看過開放說明了沒
    const [a, z] = JOBS[k].styles, lv = num(j?.lv, 1, MAX_LV, 1);
    jobs[k] = { lv, xp: num(j?.xp, 0, 1e6, 0), ...clean(j, a) };
    if (z) Object.assign(jobs[k], { alt: clean(j?.alt, z), st: num(j?.st, 0, lv >= STYLE_LV ? 1 : 0, 0), met: j?.met === true });
  }
  for (const k in JOBS) {
    const g = own(o.gear, k) || {};
    gear[k] = { wo: num(g.wo, 0, 2, 0), oo: num(g.oo, 0, 2, 0) }; // 買到第幾階
    gear[k].w = num(g.w, 0, gear[k].wo, 0); gear[k].o = num(g.o, 0, gear[k].oo, 0); // 正在用第幾階
  }
  return {
    v: 1, name: String(o.name || '旅人').slice(0, 10), sex: o.sex === 'f' ? 'f' : 'm', job, jobs, gear,
    pot: [0, 1].map(i => num(o.pot?.[i], 0, POT_MAX, i ? 0 : 2)), gold: num(o.gold, 0, 1e9, 0), items,
    clear: STAGES.map((_, i) => num(o.clear?.[i], 0, 3, 0)), ts: num(o.ts, 0, 1e14, 0),
    charm: num(o.charm, 0, 9999, 0), pals: STAGES.map((_, i) => num(o.pals?.[i], 0, 3, 0)), pal: num(o.pals?.[o.pal], 0, 3, 0) ? num(o.pal, 0, STAGES.length - 1, 0) : -1, // 御守、夥伴等級、出戰的夥伴
    days: num(o.days, 0, 1e5, 0), day: cleanDay(o.day),
    news: num(o.news, 0, 99, 0), easy: o.easy === true, drill: Array.isArray(o.drill) ? [...new Set(o.drill)].filter(k => typeof k === 'string' && Object.hasOwn(ITEMS, 'k' + k)) : [], // 「完全沒學過」模式、練過的行
  };
}
const DB = { slots: [null, null, null], set: { music: true, sfx: true, voice: true, relax: false } };
let saveOk = true;
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {};
  DB.slots = [0, 1, 2].map(i => cleanSlot(d.slots?.[i]));
  for (const k in DB.set) if (typeof d.set?.[k] === 'boolean') DB.set[k] = d.set[k];
} catch (e) { /* 沒有存檔或讀不到，從頭開始 */ }
let S = null, slot = -1;
function save() {
  if (S) S.ts = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(DB)); saveOk = true; }
  catch (e) { if (saveOk) toast('這個瀏覽器無法存檔，請記得匯出存檔碼'); saveOk = false; }
}
const sum = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
function toCode(s) {
  let t = ''; for (const c of new TextEncoder().encode(JSON.stringify(s))) t += String.fromCharCode(c);
  const b = btoa(t);
  return `KQ1.${sum(b)}.${b}`;
}
function fromCode(t) {
  try {
    const [h, c, b] = t.replace(/\s+/g, '').split('.');
    if (h !== 'KQ1' || sum(b) !== c) return null;
    return cleanSlot(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), x => x.charCodeAt(0)))));
  } catch (e) { return null; }
}

/* ---------- 角色 ---------- */
const job = () => S.jobs[S.job], jobInfo = () => JOBS[S.job];
const gearOf = () => S.gear[S.job];
// 流派：st 是第幾個流派，沒寫就是正在用的
const styleNo = (k = S.job) => S.jobs[k]?.st || 0, style = () => jobInfo().styles[styleNo()];
const hasAlt = (k = S.job) => !!JOBS[k].styles[1] && S.jobs[k]?.lv >= STYLE_LV;
const deck = (st = styleNo(), j = job()) => st ? j.alt : j;
const newJob = (k, lv) => ({ lv, xp: 0, up: {}, skills: [JOBS[k].styles[0].skills[0].id], ...(JOBS[k].styles[1] && { alt: { up: {}, skills: [JOBS[k].styles[1].skills[0].id] }, st: 0, met: false }) });
const look = (s = S) => ({ sex: s.sex, job: s.job, st: s.jobs[s.job].st || 0, w: s.gear[s.job].w, o: s.gear[s.job].o });
const myHp = () => Math.round(maxHp(job().lv) * (1 + TIER[gearOf().o]));
const myAtk = () => atkOf(job().lv) * (1 + TIER[gearOf().w]);
// 每升一級，每個流派各得 1 技能點；學招和強化各花 1 點
const points = (st = styleNo()) => { const d = deck(st); return st && !hasAlt() ? 0 : Math.max(0, job().lv - 1 - (d.skills.length - 1) - Object.values(d.up).reduce((a, b) => a + b, 0)); };
const allPoints = () => points(0) + (hasAlt() ? points(1) : 0);
const canLearn = id => { const s = SKILLS[id], d = deck(s.st); return (!s.st || hasAlt()) && !d.skills.includes(id) && job().lv >= s.lv && (!s.need.length || s.need.some(n => d.skills.includes(n))); };
function gainXp(n) {
  const j = job(), old = j.lv;
  j.xp += n;
  while (j.lv < MAX_LV && j.xp >= xpNeed(j.lv)) { j.xp -= xpNeed(j.lv); j.lv++; }
  if (j.lv === MAX_LV) j.xp = Math.min(j.xp, xpNeed(MAX_LV));
  return j.lv - old;
}
const cleared = () => S.clear.filter(Boolean).length;
const isOpen = g => g === 0 || S.clear[g - 1] > 0 || S.clear[g] > 0;
// 離線修練：最多 8 小時，只有金幣和少量經驗，不影響日語熟練度
function idleGain(now = Date.now()) {
  const h = Math.min(8, (now - S.ts) / HOUR);
  if (!S.ts || h < .1) return null;
  return { h, gold: Math.round(h * (8 + cleared() * 2)), xp: Math.round(h * .05 * xpNeed(job().lv)) };
}

/* ---------- 間隔複習 ---------- */
const GAP = [0, 10 * 6e4, DAY, 3 * DAY, 7 * DAY, 14 * DAY];
const rec = id => S.items[id] || [0, 0, 0, 0]; // [熟練度, 下次複習時間, 答錯累積, 看過幾次]
// hint：看提示才答對，不提升熟練度；soft：小練習答錯，不算進復仇怪
function grade(it, ok, { hint, soft } = {}) {
  const r = [...rec(it.id)], now = Date.now(), wasDue = isDue(it);
  r[3]++;
  if (ok) { if (!hint && r[1] <= now) { r[0] = Math.min(5, r[0] + 1); r[1] = now + GAP[r[0]]; } }
  else { r[0] = Math.max(0, r[0] - 2); r[1] = now; if (!soft) r[2] = Math.min(9, r[2] + 1); }
  S.items[it.id] = r;
  onAnswer(wasDue, ok, hint);
}
const grudges = () => ALL.filter(i => rec(i.id)[2] >= 2);
const isDue = i => { const r = rec(i.id); return r[3] > 0 && r[1] <= Date.now(); };
function choose(pool, recent, stage) {
  const now = Date.now();
  let p = pool.filter(i => !recent.includes(i.id));
  if (!p.length) p = pool;
  const w = p.map(i => { const r = rec(i.id); return (r[3] === 0 || r[1] <= now ? 4 : r[0] < 2 ? 2 : .6) * (i.stage === stage ? 2.5 : 1) + r[2] * 2; });
  let x = Math.random() * w.reduce((a, b) => a + b, 0);
  return p[w.findIndex(v => (x -= v) < 0)] || p[0];
}
