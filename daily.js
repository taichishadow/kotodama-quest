'use strict';
// 每日任務、複習道場、妖怪夥伴

/* ---------- 每日任務 ---------- */
const WIN_DAYS = { 7: 3, 30: 5, 100: 10 }; // 累計完成任務的天數 -> 送幾個御守
const dayNo = (now = Date.now()) => Math.floor((now - new Date(now).getTimezoneOffset() * 6e4 - 4 * HOUR) / DAY); // 凌晨 4 點換日
const dueItems = () => ALL.filter(isDue).sort((a, b) => rec(a.id)[1] - rec(b.id)[1]);
// 還沒練、現在就能練的假名行（只有「完全沒學過」模式有小練習）
const rowLeft = () => S.easy ? STAGES.findIndex(s => isOpen(s.g) && !ready(s.g)) : -1;
const TASK3 = {
  drill: [1, () => '練完一行假名'],
  star: [1, () => '一場戰鬥拿到 3 星'],
  streak: [5, () => '連續答對 5 題'],
  nohint: [10, () => '不看提示答對 10 題'],
  many: [20, () => '答對 20 題'],
};
// 今天的任務。換日時重新產生；這裡不存檔，避免影響離線修練的時間
function today() {
  const k = dayNo(), d = S.day;
  const third = () => { const list = ['star', 'streak', S.easy ? 'nohint' : 'many']; return rowLeft() >= 0 ? 'drill' : list[k % 3]; };
  if (!d || k > d.k || d.k - k > 1) { // 時鐘被調快又調回來時也會重設
    const due = dueItems().length, c = third();
    S.day = { k, due: due > 0, c, g: [due ? Math.min(10, due) : 10, 1, TASK3[c][0]], n: [0, 0, 0] };
  } else if (d.c === 'drill' && d.n[2] < d.g[2] && rowLeft() < 0) { // 關掉模式後就不能練行，換一個做得到的
    d.c = third(); d.g[2] = TASK3[d.c][0]; d.n[2] = 0;
  }
  return S.day;
}
const taskText = d => [d.due ? `複習 ${d.g[0]} 個到期的字` : `答對 ${d.g[0]} 題`, '打贏一場戰鬥', TASK3[d.c][1]()];
const tasksDone = d => d.n.filter((n, i) => n >= d.g[i]).length;
// 同時完成好幾個任務時，合併成一則訊息
let won = null;
function notify(charm, gold, extra = '') {
  if (!won) { won = { n: 0, charm: 0, gold: 0, extra: '' }; setTimeout(() => { toast(`完成 ${won.n} 個任務${won.extra}！御守 +${won.charm}　金幣 +${won.gold}`); won = null; }, 0); }
  if (gold) won.n++;
  won.charm += charm; won.gold += gold; won.extra += extra;
}
function bump(i, n = 1) {
  const d = today();
  if (d.n[i] >= d.g[i]) return;
  d.n[i] = Math.min(d.g[i], d.n[i] + n);
  if (d.n[i] < d.g[i]) return;
  const gold = 20 + cleared() * 4;
  S.charm++; S.gold += gold;
  notify(1, gold);
  if (tasksDone(d) === 1) { S.days++; const more = WIN_DAYS[S.days]; if (more) { S.charm += more; notify(more, 0, `，累計 ${S.days} 天`); } }
  save();
}
// 每答一題都會呼叫（grade）
function onAnswer(wasDue, ok, hint) {
  const d = today();
  if (ok && (!d.due || (wasDue && !hint))) bump(0);
  if (d.c === 'streak') ok ? bump(2) : d.n[2] < d.g[2] && (d.n[2] = 0);
  if (d.c === 'many' && ok || d.c === 'nohint' && ok && !hint) bump(2);
}
function taskCard() {
  const d = today(), due = dueItems().length, all = tasksDone(d) === 3, text = taskText(d);
  return `<details class="tasks"><summary><b>今日任務</b> ${all ? '<span class="ok">全部完成！</span>' : `${tasksDone(d)} / 3`}<small>待複習 ${due}</small></summary>
    <ul>${text.map((t, i) => { const ok = d.n[i] >= d.g[i]; return `<li class="${ok ? 'ok' : ''}"><span>${ok ? '✓' : '○'} ${t}</span><small>${d.n[i]} / ${d.g[i]}</small></li>`; }).join('')}</ul>
    <button data-act="review">複習道場・待複習 ${due}</button><small>累計 ${S.days} 天</small></details>`;
}

/* ---------- 複習道場：一次 10 題，不限時、不扣血 ---------- */
async function review() {
  const seen = ALL.filter(x => rec(x.id)[3]);
  if (!seen.length) return toast('還沒有學過的字，先從第 1 關開始吧！');
  const due = dueItems(), rest = shuffle(seen.filter(x => !isDue(x))).sort((a, b) => rec(a.id)[0] - rec(b.id)[0]);
  const list = shuffle((due.length ? due : rest).slice(0, 10)), b = B = { review: true };
  Snd.load?.(list);
  show('train', `${head('複習道場', 'map')}<p class="hint" id="tn"></p><div id="panel"></div>`);
  let ok = 0;
  for (let n = 0; n < list.length; n++) {
    $('#tn').textContent = `第 ${n + 1} / ${list.length} 題・答對 ${ok}・不限時${due.length ? '' : '・目前沒有到期的字，先多練習'}`;
    const r = await ask($('#panel'), makeQ(list[n]), { soft: true });
    if (B !== b) return;
    if (r.ok) ok++;
  }
  save(); map(); Snd.fx('win');
  const left = dueItems().length;
  popup(`<h3>複習完成！</h3><p>答對 ${ok} / ${list.length} 題。${left ? `還有 ${left} 個字待複習。` : '到期的字都複習完了！'}</p><div class="row"><button data-act="again">再練一次</button><button class="main" data-act="close">回地圖</button></div>`);
}

/* ---------- 妖怪夥伴 ---------- */
const palLv = g => S.pals[g], palPow = (g, lv) => PAL_TYPES[PAL_OF[g]].v[lv - 1] * (STAGES[g].boss ? 1.25 : 1);
const pct = x => Math.round(x * 1000) / 10 + '%';
const palDoes = (g, lv) => { const t = PAL_OF[g], v = palPow(g, lv); return { atk: `追加攻擊力 ${pct(v)} 的一擊`, guard: `下次受傷減少 ${pct(v)}`, heal: `回復 ${pct(v)} 體力`, res: `資源 +1${lv > 1 ? `，開場另加 ${lv - 1}` : ''}` }[t]; };
const palIcon = s => Art.icon(foeArt(s), s.boss ? '-34 -24 190 174' : '-6 -6 136 156');
const canCatch = g => !palLv(g) && S.clear[g] >= 2;
let palZone = 0;
function pals(z = palZone) {
  palZone = z; B = null;
  const have = S.pals.filter(Boolean).length;
  show('pals', `${head('妖怪夥伴', 'map')}<p class="hint">御守 <b>${S.charm}</b>・已收服 ${have} / ${STAGES.length}。完成每日任務可以得到御守。帶一隻上場，每答對 3 題就會幫你一次（看提示答對的不算）。</p>
    <div class="zones" role="group" aria-label="地區">${ZONES.map((x, i) => `<button data-act="pals" data-i="${i}" aria-pressed="${i === z}"><b>${i + 1}</b><small>${S.pals.slice(i * 6, i * 6 + 6).filter(Boolean).length} / 6</small></button>`).join('')}</div>
    ${STAGES.filter(s => s.zone === z).map(s => {
      const g = s.g, lv = palLv(g), known = S.clear[g] > 0, t = PAL_TYPES[PAL_OF[g]], on = S.pal === g;
      const info = known ? `<b>${ja(rb(s))}</b><small>${s.zh}・${t.zh}型${lv ? `　Lv ${lv}` : ''}</small><small>${palDoes(g, lv || 1)}</small>${lv && lv < 3 ? `<small>下一級：${palDoes(g, lv + 1)}</small>` : ''}` : '<b>？？？</b><small>還沒遇過</small>';
      const more = known ? `<button data-act="foe" data-i="${g}">介紹</button>` : '';
      const btn = lv ? `<button data-act="usepal" data-i="${g}" aria-pressed="${on}">${on ? '出戰中' : '出戰'}</button>${lv < 3 ? `<button data-act="uppal" data-i="${g}" ${S.charm >= PAL_COST[lv] ? '' : 'disabled'}>升級<br><small>御守 ${PAL_COST[lv]}</small></button>` : ''}`
        : canCatch(g) ? `<button class="main" data-act="catch" data-i="${g}" ${S.charm >= PAL_COST[0] ? '' : 'disabled'}>收服<br><small>御守 ${PAL_COST[0]}</small></button>` : known ? '<small class="need">打贏並拿到<br>2 星就能收服</small>' : '';
      return `<section class="sk pal ${lv ? 'has' : 'not'}${known ? '' : ' dark'}">${palIcon(s)}<div>${info}</div><span class="btns">${btn}${more}</span></section>`; }).join('')}`);
}
const repals = () => { const y = window.scrollY; save(); pals(); window.scrollTo(0, y); };
function catchPal(g) {
  if (!canCatch(g) || S.charm < PAL_COST[0]) return;
  S.charm -= PAL_COST[0]; S.pals[g] = 1;
  const first = S.pal < 0; if (first) S.pal = g;
  palZone = STAGES[g].zone; repals(); Snd.fx('win');
  popup(`<h3>收服了 ${ja(rb(STAGES[g]))}！</h3><div class="caught">${palIcon(STAGES[g])}</div><p>每答對 3 題，牠就會幫你：<b>${palDoes(g, 1)}</b>。${first ? '已經讓牠上場了。' : '想帶牠上場，按「出戰」。'}</p><button class="main" data-act="close">好</button>`);
}
// 結算畫面：剛打贏的妖怪可以收服
const catchLine = g => !canCatch(g) ? '' : S.charm >= PAL_COST[0] ? `<button class="main" data-act="catch" data-i="${g}">用 1 個御守收服${STAGES[g].zh}</button>` : '<p class="up">可以收服牠了！完成每日任務就能得到御守。</p>';

/* ---------- 夥伴在戰鬥中 ---------- */
const newPal = () => S.pal >= 0 && palLv(S.pal) ? { g: S.pal, lv: palLv(S.pal), type: PAL_OF[S.pal], v: palPow(S.pal, palLv(S.pal)), n: 0, cover: 0 } : null;
const palScene = p => p ? `<g transform="translate(58 168) scale(-.44 .44)"><g id="a" class="idle late">${foeArt(STAGES[p.g])}</g></g>` : '';
const palPips = p => p ? `夥伴 ${'●'.repeat(Math.min(3, p.n))}${'○'.repeat(Math.max(0, 3 - p.n))}${p.cover ? '<em>守</em>' : ''}` : '';
function palCount(b, r) {
  if (b.pal && r.ok && !r.hint) b.pal.n++; // 連擊可能一次超過 3 題，多的留到下次
}
// 守護型留下的保護，用在下一次真的受傷時
function palCover(b, d) {
  if (!b.pal?.cover || !d) return d;
  const v = Math.max(1, Math.round(d * (1 - b.pal.cover))); b.pal.cover = 0; return v;
}
async function palAct(b) {
  const p = b.pal;
  if (!p || p.n < 3 || b.foe <= 0 || b.hp <= 0) return;
  p.n -= 3;
  const who = STAGES[p.g].zh;
  await palMove(b, p.type, () => {
  if (p.type === 'atk') { const d = vary(myAtk() * p.v); b.foe = Math.max(0, b.foe - d); pop('f', d); Snd.fx('hit'); log(`${who}追加一擊！`); }
  if (p.type === 'guard') { p.cover = p.v; Snd.fx('block'); log(`${who}擋在你前面！`); }
  if (p.type === 'heal') { const v = Math.min(b.max - b.hp, Math.round(b.max * p.v)); b.hp += v; if (v) pop('p', '+' + v, 'heal'); Snd.fx('heal'); log(`${who}替你療傷！`); }
  if (p.type === 'res') { gain(b, 1); Snd.fx('heal'); log(`${who}分給你力量！`); }
  hud();
  });
  await wait(b, 200);
}
