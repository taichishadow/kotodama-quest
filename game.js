'use strict';
// 畫面與操作
const app = $('#app'), modal = $('#modal');
let toastT, backTo = null, zone = 0;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }
function show(cls, html) { asking?.stop(); Snd.hush(); app.className = cls; app.innerHTML = html; window.scrollTo(0, 0); }
function popup(html) {
  if (modal.hidden) backTo = document.activeElement;
  modal.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`; modal.hidden = false; app.inert = true;
  $('button,textarea', modal)?.focus({ preventScroll: true });
}
function closePopup() { modal.hidden = true; modal.innerHTML = ''; app.inert = false; if (backTo?.isConnected) backTo.focus({ preventScroll: true }); }
function confirmBox(text, yes, fn) {
  popup(`<p>${text}</p><div class="row"><button data-act="close">取消</button><button class="danger" data-yes>${yes}</button></div>`);
  $('[data-yes]', modal).onclick = () => { closePopup(); fn(); };
}
const head = (title, back) => `<header><button class="round" data-act="${back}" aria-label="返回">‹</button><h2>${title}</h2><button class="round" data-act="settings" aria-label="設定">⚙</button></header>`;
const FACE = '14 -18 98 98', cellOf = x => `<button data-act="say" data-id="${x.id}">${full(x)}</button>`;
const body = (o = look()) => Art.icon(Art.hero(o), '-10 -22 170 172');

/* ---------- 標題、建立角色 ---------- */
function title() {
  B = null; S = null; slot = -1;
  show('title', `<div class="hero-art"><svg viewBox="0 0 360 260" aria-hidden="true">${Art.bg('temple')}<g transform="translate(206 84)"><g class="idle late">${Art.tengu()}</g></g><g transform="translate(-4 96) scale(.92)"><g class="idle late">${Art.hero({ sex: 'm', job: 'mage' })}</g></g><g transform="translate(92 98) scale(.92)"><g class="idle late">${Art.hero({ sex: 'm', job: 'samurai', w: 1 })}</g></g><g transform="translate(40 106)"><g class="idle">${Art.hero({ sex: 'f' })}</g></g></svg></div>
    <h1 lang="ja">言霊クエスト</h1><p>妖怪偷走了文字。答對日語，才能出招！</p>
    <div class="slots-list">${DB.slots.map((s, i) => s
      ? `<div class="save"><button class="go" data-act="load" data-i="${i}">${Art.icon(Art.hero(look(s)), FACE)}<span><b>${esc(s.name)}</b><small>${JOBS[s.job].zh} Lv ${s.jobs[s.job].lv}・已過 ${s.clear.filter(Boolean).length}/${STAGES.length} 關</small></span></button><button class="round" data-act="slotmenu" data-i="${i}" aria-label="管理存檔 ${i + 1}">⋯</button></div>`
      : `<div class="save"><button class="go empty" data-act="create" data-i="${i}"><span><b>＋ 新的旅程</b><small>存檔 ${i + 1}</small></span></button><button class="imp" data-act="import" data-i="${i}">匯入</button></div>`).join('')}</div>
    <p class="foot"><button class="link" data-act="film">看片頭</button>　<button class="link" data-act="settings">設定</button>　版本 0.12.1<br><small>語音　VOICEVOX:九州そら</small></p>`);
}
/* ---------- 片頭：第一次打開時問一次，按了播放才下載影片 ---------- */
const FILM = KEY + '-film';
function film(first) {
  try { localStorage.setItem(FILM, '1'); } catch (e) { /* 存不了就下次再問 */ }
  popup(`<div class="film"><video src="media/intro.mp4" poster="media/poster.jpg" preload="none" playsinline aria-label="片頭動畫"></video><div class="row"><button data-act="endfilm" data-esc>${first ? '跳過' : '關閉'}</button><button class="main" data-act="playfilm">▶ 播放片頭</button></div><small>27 秒，約 4 MB，有聲音</small></div>`);
}
function playFilm(b) {
  const v = $('.film video', modal);
  v.muted = !DB.set.music && !DB.set.sfx; v.onended = endFilm;
  b.remove(); $('.film small', modal).remove(); Snd.mute(true);
  v.play().catch(() => { if (v.isConnected) { endFilm(); toast('影片播不出來，請檢查網路後再試'); } });
}
function endFilm() { $('.film video', modal)?.pause(); closePopup(); Snd.mute(false); }
let draft = {};
function create() {
  const d = draft;
  show('create', `${head('建立角色', 'title')}
    <div class="pair">${['m', 'f'].map(s => `<button data-act="draft" data-k="sex" data-v="${s}" aria-pressed="${s === d.sex}">${body({ sex: s, job: d.job })}<b>${s === 'm' ? '男' : '女'}</b></button>`).join('')}</div>
    <label>名字<input id="name" maxlength="10" value="${esc(d.name)}" placeholder="旅人" autocomplete="off"></label>
    <h3>職業（之後可以隨時切換）</h3><div class="jobs">${Object.entries(JOBS).map(([k, j]) => `<button data-act="draft" data-k="job" data-v="${k}" aria-pressed="${k === d.job}"><b>${j.zh}</b><small>${j.tip}</small></button>`).join('')}</div><button data-act="who" data-k="${d.job}">看${JOBS[d.job].zh}的背景和招式</button>
    <h3>日語程度</h3><div class="jobs">${[['easy', '完全沒學過', '用注音和圖像記憶，不限時'], ['', '從零開始', '看得懂羅馬拼音，從五十音學起'], ['1', '我會五十音', '先做 20 題測驗']].map(([v, a, b]) => `<button data-act="draft" data-k="kana" data-v="${v}" aria-pressed="${v === d.kana}"><b>${a}</b><small>${b}</small></button>`).join('')}</div>
    <button class="main" data-act="begin">出發！</button>`);
}
const styleName = () => jobInfo().zh + (hasAlt() ? `・${style().zh}` : '');
const howTo = () => popup(S.easy ? `<h3>${styleName()}的打法</h3><ol><li><b>先練習再開戰</b>：每一關先用圖像記住假名，一次只學一行。</li><li><b>選招式、答日語</b>：答對就命中。沒有時間限制，慢慢想。</li><li><b>敵人攻擊時</b>：答對就能格擋。</li><li><b>忘記了就按「💡 提示」</b>。不看提示就答對，會爆擊或完美格擋！</li><li>${style().how.replace('2.5 秒內答對', '不看提示就答對')}</li></ol><p>這個模式可以在設定開關。</p><button class="main" data-act="close">知道了</button>` : `<h3>${styleName()}的打法</h3><ol><li><b>選招式、答日語</b>：答對就命中，答得快會爆擊。</li><li><b>敵人攻擊時快答</b>：答對就能格擋。</li><li>${style().how}</li></ol><p>每升一級有 1 點技能點，可以到「技能」學新招。覺得限時太緊張，可以在設定開啟「悠閒模式」。</p><button class="main" data-act="close">知道了</button>`);
function begin() {
  S = DB.slots[slot] = cleanSlot({ v: 1, name: $('#name').value.trim(), sex: draft.sex, job: draft.job, easy: draft.kana === 'easy', news: NEWS });
  save(); zone = 0;
  if (draft.kana === '1') return exam();
  map(); howTo();
}

/* ---------- 五十音測驗：20 題答對 18 題，直接到單字區 ---------- */
async function exam() {
  const b = B = { exam: true }, kana = ALL.filter(x => x.type === 'kana'), part = s => shuffle(kana.filter(x => x.script === s)).slice(0, 10), list = shuffle([...part('h'), ...part('k')]);
  Snd.load?.(list);
  show('train', `${head('五十音測驗', 'map')}<p class="hint" id="tn"></p><div id="panel"></div>`);
  let ok = 0;
  for (let n = 0; n < 20; n++) {
    $('#tn').textContent = `第 ${n + 1} / 20 題・答對 ${ok}（需要 18 題）・不限時`;
    const r = await ask($('#panel'), makeQ(list[n], true));
    if (B !== b) return;
    if (r.ok) ok++;
  }
  B = null;
  const pass = ok >= 18;
  if (pass) { for (let g = 0; g < 12; g++) S.clear[g] ||= 1; job().lv = Math.max(job().lv, 12); S.gold += 300; zone = 2; }
  save(); map(); Snd.fx(pass ? 'win' : 'lose');
  popup(pass ? `<h3>通過！答對 ${ok} / 20 題</h3><p>直接前往「${ZONES[2].zh}」學單字。你的等級提升到 ${job().lv}，並得到 300 金幣。</p><p><b>先到「技能」把技能點用掉</b>，再去挑戰。</p><button class="main" data-act="close">好</button>`
    : `<h3>答對 ${ok} / 20 題</h3><p>還差一點。先從假名開始打，或之後在地圖再考一次。</p><button class="main" data-act="close">好</button>`);
}

/* ---------- 地圖 ---------- */
function map() {
  B = null;
  if (!navigator.connection?.saveData) Snd.load?.(ALL.filter(x => isOpen(x.stage)).reverse());
  const j = job(), g = grudges(), z = ZONES[zone], pts = allPoints();
  show('map', `${head(z.zh, 'title')}
    <section class="me">${Art.icon(Art.hero(look()), FACE)}<div><b>${esc(S.name)}</b> ${styleName()} Lv ${j.lv}<div class="bar xp"><i style="width:${Math.min(100, j.xp / xpNeed(j.lv) * 100)}%"></i></div><small>金幣 ${S.gold}・御守 ${S.charm}</small></div></section>
    <nav class="row four five"><button data-act="skills">技能${pts ? `<em>${pts}</em>` : ''}</button><button data-act="shop">商店</button><button data-act="jobs">職業</button><button data-act="pals">夥伴</button><button data-act="book">圖鑑</button></nav>
    ${taskCard()}
    ${g.length >= 3 ? `<button class="stage revenge" data-act="revenge">${Art.icon(Art.revenge('？'))}<span><b>復仇怪 出現！</b><small>由你常答錯的 ${g.length} 個詞變成，打倒牠來雪恥</small></span></button>` : ''}
    <div class="zones" role="group" aria-label="地區">${ZONES.map((x, i) => { const open = isOpen(i * 6); return `<button data-act="zone" data-i="${i}" aria-pressed="${i === zone}" ${open ? '' : 'disabled'}><b>${i + 1}</b><small>${open ? x.sub : '未開放'}</small></button>`; }).join('')}</div>
    ${zone < 2 && !S.clear[11] ? '<button data-act="exam">我會五十音，參加跳級測驗</button>' : ''}
    <div class="stages">${STAGES.filter(s => s.zone === zone).map(s => {
      const open = isOpen(s.g), c = S.clear[s.g];
      return `<button class="stage ${s.boss ? 'boss' : ''}" data-act="stage" data-i="${s.g}" ${open ? '' : 'disabled'}>${Art.icon(foeArt(s), s.boss ? '-34 -24 190 174' : '-6 -6 136 156')}<span><small>${s.boss ? '頭目' : `第 ${s.n + 1} 關`}・${s.label}</small><b>${open ? ja(s.jp) : '？？？'}</b><small class="${open ? 'stars' : ''}">${open ? '★'.repeat(c) + '☆'.repeat(3 - c) : '打倒前一關後開放'}</small></span></button>`;
    }).join('')}</div>`);
}
function idleCheck() {
  const r = idleGain();
  if (!r) return;
  S.gold += r.gold; const up = gainXp(r.xp); save(); map();
  const m = Math.round(r.h * 60);
  popup(`<h3>離線修練</h3><p>你不在的時候，${esc(S.name)}修練了 ${m >= 60 ? `${Math.floor(m / 60)} 小時` : ''}${m % 60 ? ` ${m % 60} 分` : ''}${r.h >= 8 ? '（上限）' : ''}。</p><p class="up">金幣 +${r.gold}　經驗 +${r.xp}${up ? `　升到 Lv ${job().lv}！` : ''}</p><button class="main" data-act="close">收下</button>`);
}

/* ---------- 改版說明：每個舊存檔只出現一次 ---------- */
const NEWS = 7;
function news() {
  if (S.news >= NEWS) return unlockStyle() || idleCheck();
  if (S.news === 6) return popup(`<h3>新流派：精靈魔法</h3><p>賢者到 <b>Lv ${STYLE_LV}</b> 就能學「<b>精靈魔法</b>」：召喚風、泉、樹、月的精靈，留在場上陪你打 3 回合。</p><p>每回合攻擊答對，精靈就會幫忙追加攻擊、療傷、擋傷害或補魔力。在「圖鑑」的「角色」可以先看招式。</p><button class="main" data-act="news" data-n="7" data-esc>知道了</button>`);
  if (S.news === 5) return popup(`<h3>新流派：薙刀</h3><p>武士到 <b>Lv ${STYLE_LV}</b> 就能學「<b>薙刀</b>」：答錯只扣 1 點剣気，格擋更穩，適合還在練習的人。</p><p>裝備兩派共用，你買過的刀會自動變成同一階的薙刀。在「圖鑑」的「角色」可以先看招式。</p><button class="main" data-act="news" data-n="6" data-esc>知道了</button>`);
  if (S.news === 4) return popup(`<h3>職業改版：新名字、新流派</h3><p>三個職業有了新名字：<b>武術家</b>、<b>武士</b>、<b>賢者</b>。等級、招式和裝備都沒有變。</p><p>武術家到 <b>Lv ${STYLE_LV}</b> 就能學第二個流派「<b>八極拳</b>」，戰鬥中可以和太極拳隨時切換！</p><button class="main" data-act="news" data-n="5" data-esc>知道了</button>`);
  if (S.news === 3) return popup(`<h3>新功能：背景故事和招式預覽</h3><p>三種職業和每一隻妖怪，現在都有自己的故事了！</p><ul><li>按地圖上的「<b>圖鑑</b>」，選「角色」或「妖怪」</li><li>點招式就會<b>示範動作</b>，還沒學會的也能先看</li></ul><button class="main" data-act="news" data-n="4" data-esc>知道了</button>`);
  if (S.news === 2) return popup(`<h3>新功能：妖怪特性</h3><p>妖怪開始使出真本事了！從第 2 關起，每隻都有自己的特性：</p><ul><li>雨傘妖怪會<b>遮住選項</b></li><li>河童會<b>偷走你的資源</b></li><li>牆壁妖怪有<b>硬殼</b></li></ul><p>每種特性都能靠答對日語破解，開戰前會告訴你對策。</p><button class="main" data-act="news" data-n="3" data-esc>放馬過來</button>`);
  if (S.news > 0 || S.easy || S.clear[11]) return popup(`<h3>新功能：每日任務和妖怪夥伴</h3><ul><li>地圖上每天有 <b>3 個小任務</b>，完成一個就得到 1 個<b>御守</b></li><li>打贏並拿到 <b>2 星</b>的妖怪，可以用御守<b>收服</b>，帶牠上場幫忙</li><li>快忘記的字，可以到<b>複習道場</b>慢慢練</li></ul><p>之前打過的關卡，已有 2 星就能直接收服。按地圖上的「<b>夥伴</b>」看看吧！</p><button class="main" data-act="news" data-n="2" data-esc>知道了</button>`);
  // 已經打完假名的人用不到下面這則
  popup(`<h3>新功能：「完全沒學過」模式</h3><p>五十音還不熟，或看不懂羅馬拼音嗎？這個模式會從頭教你：</p><ul><li>用<b>注音</b>標發音，不用看羅馬拼音</li><li>平假名有<b>圖像聯想</b>，例如 く 😭 像張大嘴在哭</li><li>開戰前先<b>一行一行練習</b></li><li><b>不限時</b>，忘了可以看提示</li></ul><p>等級和進度都會保留。之後想開或關，按右上角的 <b>⚙ 設定</b>。</p><button class="main" data-act="news" data-n="1" data-v="1">打開這個模式</button><button data-act="news" data-n="1" data-v="" data-esc>不用，維持原本的玩法</button>`);
}

/* ---------- 第二個流派：到等級就開放，每個職業說明一次 ---------- */
function unlockStyle() {
  if (!hasAlt() || job().met) return false;
  const [a, z] = jobInfo().styles;
  popup(`<h3>新流派開放：${z.zh}！</h3><p>${z.how}</p><ul><li>戰鬥中選招式前，按「<b>${a.zh} ⇄ ${z.zh}</b>」就能切換，<b>不花回合</b>，每回合一次</li><li>${ja(jobInfo().res)}會保留，但蓄好的力會散掉</li><li>${z.zh}有自己的技能點，現在有 <b>${points(1)}</b> 點</li></ul><button class="main" data-act="unlocked" data-esc>知道了</button>`);
  return true;
}

/* ---------- 課前修行：先認識新內容再開打 ---------- */
let lessonAt = 0;
function lesson(g) {
  lessonAt = g;
  const s = STAGES[g], here = ALL.filter(x => x.stage === g), by = t => here.filter(x => x.type === t);
  if (!here.length) return battle(g);
  Snd.load?.(here);
  zone = s.zone;
  show('lesson', `${head(s.label, 'map')}<p class="hint">這一關的新內容。${S.easy && by('kana').length ? '點一下可以看圖卡、聽發音。' : Snd.canSpeak() ? '點一下可以聽發音。' : ''}</p>${NOTES[g] ? `<p class="up">${plain(NOTES[g])}</p>` : ''}
    <button class="stage" data-act="foe" data-i="${g}">${palIcon(s)}<span><small>這一關的妖怪</small><b>${ja(s.jp)}</b><small>看背景故事和招式</small></span></button>
    ${S.easy ? easyRows(g) : by('kana').length ? `<div class="kgrid">${by('kana').map(cellOf).join('')}</div>` : ''}${by('word').length ? `${by('kana').length ? `<h3>單字${S.easy && g < 6 ? '（先聽聽看，還不用背）' : ''}</h3>` : ''}<div class="wgrid">${by('word').map(cellOf).join('')}</div>` : ''}
    ${PATTERNS.map((p, i) => p[0] === g ? `<section class="pat"><h3 lang="ja">${p[1]}</h3><p>${plain(p[2])}</p><div class="wgrid one">${by('sent').filter(x => x.p === i).map(cellOf).join('')}</div></section>` : '').join('')}
    <div class="sticky"><button class="main" data-act="fight" data-i="${g}" ${ready(g) ? '' : 'disabled'}>${ready(g) ? '準備好了，開戰！' : '每一行都練過就能開戰'}</button></div>`);
}

/* ---------- 技能樹與修練 ---------- */
let tab = 0; // 技能頁正在看第幾個流派
function skills(st = tab) {
  B = null; tab = st = jobInfo().styles[st] ? st : 0;
  const j = job(), d = deck(st), pts = points(st), all = jobInfo().styles, sty = all[st], open = !st || hasAlt();
  show('skillpage', `${head(`${jobInfo().zh}的技能`, 'map')}${all[1] ? `<div class="zones">${all.map((x, i) => `<button data-act="skilltab" data-i="${i}" aria-pressed="${i === st}"><b>${x.zh}</b><small>${i && !hasAlt() ? `Lv ${STYLE_LV} 開放` : styleNo() === i ? '使用中' : `技能點 ${points(i)}`}</small></button>`).join('')}</div>` : ''}
    ${open ? '' : `<p class="up">${jobInfo().zh}到 Lv ${STYLE_LV} 就能學${sty.zh}，可以先看招式預覽。</p>`}${open && hasAlt() && styleNo() !== st ? `<button data-act="usestyle" data-i="${st}">改用${sty.zh}</button>` : ''}<p class="hint">技能點 <b>${pts}</b>・學新招花 1 點，要先通過修練（5 題答對 4 題）。學會後可以再花點數強化，每次威力 +12%，最多兩次。</p>
    <div class="tree">${sty.skills.map((x, i) => {
      const s = SKILLS[x.id], has = open && d.skills.includes(x.id), u = d.up[x.id] || 0, ok = canLearn(x.id);
      const btn = has ? (u < 2 ? `<button data-act="boost" data-k="${x.id}" ${pts ? '' : 'disabled'}>強化 ${'◆'.repeat(u)}${'◇'.repeat(2 - u)}</button>` : '<p class="ok">強化 ◆◆</p>')
        : `<button class="main" data-act="train" data-k="${x.id}" ${ok && pts ? '' : 'disabled'}>${!open || j.lv < s.lv ? `需 Lv ${Math.max(s.lv, st ? STYLE_LV : 1)}` : ok ? '修練' : '先學上一招'}</button>`;
      return `<section class="sk ${has ? 'has' : ''} ${i === 0 || i === 7 ? 'wide' : ''}"><b lang="ja">${rb(s)}</b><small>${ja(costText(s))}${s.el ? `・${EL[s.el]}屬性` : ''}</small><p>${s.zh}</p><button data-act="who" data-k="${S.job}" data-m="${x.id}">▶ 預覽</button>${btn}</section>`; }).join('')}</div>`);
}
async function train(k) {
  const s = SKILLS[k], b = B = { train: k }, far = Math.max(0, S.clear.findLastIndex(Boolean)), recent = [];
  let pool = ALL.filter(x => x.stage <= far && (rec(x.id)[3] || x.stage >= far - 1));
  if (pool.length < 8) pool = ALL.filter(x => x.stage === 0);
  if (novice()) pool = pool.filter(x => x.type === 'kana');
  show('train', `${head(`修練：${ja(s.jp)}`, 'skills')}<p class="hint" id="tn"></p><div id="panel"></div>`);
  let ok = 0;
  for (let n = 1; n <= 5; n++) {
    $('#tn').textContent = `第 ${n} / 5 題・答對 ${ok}`;
    const it = choose(pool, recent, far); recent.push(it.id);
    const r = await ask($('#panel'), makeQ(it, false, S.job === 'mage'));
    if (B !== b) return;
    if (r.ok) ok++;
  }
  const d = deck(s.st), pass = ok >= 4;
  if (pass && points(s.st) && canLearn(k)) d.skills = jobInfo().styles[s.st].skills.map(x => x.id).filter(x => x === k || d.skills.includes(x));
  save(); skills(); Snd.fx(pass ? 'win' : 'lose');
  popup(`<h3>${pass ? `學會了 ${ja(s.jp)}（${ja(s.yomi)}）！` : '還差一點！'}</h3><p>答對 ${ok} / 5 題。${pass ? s.zh : '技能點沒有扣，可以馬上再試。'}</p><button class="main" data-act="close">好</button>`);
}

/* ---------- 職業切換 ---------- */
const newJobLv = () => Math.max(1, Math.floor(Math.max(...Object.values(S.jobs).map(j => j.lv)) * .6));
function jobs() {
  show('jobpage', `${head('職業', 'map')}<p class="hint">各職業的等級和技能分開計算，日語進度、金幣和藥品共用。新職業會從目前最高等級的六成開始。</p>
    ${Object.entries(JOBS).map(([k, j]) => { const mine = S.jobs[k]; return `<button class="stage" data-act="setjob" data-k="${k}" aria-pressed="${k === S.job}">${body(heroLook(k))}<span><b>${j.zh}</b><small>${mine ? `Lv ${mine.lv}・學會 ${mine.skills.length + (hasAlt(k) ? mine.alt.skills.length : 0)} / ${hasAlt(k) ? 16 : 8} 招` : `還沒練過，從 Lv ${newJobLv()} 開始`}</small><small>${j.tip}</small></span></button><button class="link" data-act="who" data-k="${k}">看${j.zh}的背景和招式</button>`; }).join('')}`);
}
function setJob(k) {
  if (k === S.job) return map();
  const fresh = !S.jobs[k];
  if (fresh) S.jobs[k] = newJob(k, newJobLv());
  S.job = k; tab = 0; save(); map();
  if (fresh) howTo(); else toast(`切換成${JOBS[k].zh}`);
}

/* ---------- 商店 ---------- */
function shop() {
  const g = gearOf(), ji = jobInfo(), y = window.scrollY;
  const line = (t, names, what) => names.map(([jp, zh], i) => {
    const has = i <= g[t + 'o'], on = g[t] === i, next = i === g[t + 'o'] + 1, cost = PRICE[t][i];
    return `<section class="sk ${on ? 'has' : ''} good">${gearIcon(look(), t, i)}<div><b lang="ja">${jp}</b><small>${zh}・${i ? `${what} +${TIER[i] * 100}%` : '基本裝備'}</small></div><span class="btns"><button data-act="who" data-k="${S.job}" data-t="${t}" data-i="${i}">預覽</button>${on ? '<em>使用中</em>' : has ? `<button data-act="wear" data-k="${t}" data-i="${i}">換上</button>` : `<button class="main" data-act="buy" data-k="${t}" data-i="${i}" ${next && S.gold >= cost ? '' : 'disabled'}>${next ? `${cost} 金` : '先買上一階'}</button>`}</span></section>`;
  }).join('');
  show('shop', `${head('商店', 'map')}<div class="me">${body()}<div><b>金幣 ${S.gold}</b><small>${ji.zh}　體力 ${myHp()}　攻擊 ${Math.round(myAtk())}</small></div></div>
    ${hasAlt() ? `<p class="hint">裝備兩派共用，買一次就好。現在顯示的是${style().zh}的樣子。</p>` : ''}<h3>武器</h3>${line('w', gearNames(S.job, 'w', styleNo()), '攻擊')}<h3>服裝</h3>${line('o', ji.outfits, '體力')}
    <h3>藥品（戰鬥中每回合可以喝一瓶）</h3>${POTIONS.map((p, i) => `<section class="sk"><div><b lang="ja">${rb(p)}</b><small>${p.zh}・持有 ${S.pot[i]} / ${POT_MAX}</small></div><button class="main" data-act="potion" data-i="${i}" ${S.gold >= p.price && S.pot[i] < POT_MAX ? '' : 'disabled'}>${p.price} 金</button></section>`).join('')}`);
  return y;
}
const reshop = () => { const y = window.scrollY; save(); shop(); window.scrollTo(0, y); };

/* ---------- 圖鑑、設定、存檔碼 ---------- */
const BOOK = [['平假名', x => x.type === 'kana' && x.script === 'h'], ['片假名', x => x.type === 'kana' && x.script === 'k'], ['單字', x => x.type === 'word'], ['句型', x => x.type === 'sent']];
function book(t = 0) {
  const list = ALL.filter(BOOK[t][1]), known = list.filter(x => rec(x.id)[0] >= 3).length;
  const cell = x => {
    const r = rec(x.id), seen = r[3] || isOpen(x.stage);
    return `<button class="m${r[0]}" ${seen ? `data-act="say" data-id="${x.id}"` : 'disabled'}>${seen ? full(x) : '<span class="kana">？</span><b>—</b>'}<i role="img" aria-label="熟練度 ${r[0]}">${'●'.repeat(r[0])}${'○'.repeat(5 - r[0])}</i></button>`;
  };
  show('book', `${head('圖鑑', 'map')}${bookTabs('book')}<div class="zones">${BOOK.map(([n], i) => `<button data-act="book" data-i="${i}" aria-pressed="${i === t}">${n}</button>`).join('')}</div>
    <p class="hint">記熟 ${known} / ${list.length}。圓點是熟練度，隔一段時間再答對才會上升，這樣記得最牢。</p>
    <div class="${t < 2 ? 'kgrid' : t === 3 ? 'wgrid one' : 'wgrid'}">${list.map(cell).join('')}</div>`);
}
function settings() {
  const row = (k, n, d) => `<button class="sw" role="switch" aria-checked="${DB.set[k]}" data-act="toggle" data-k="${k}"><span><b>${n}</b><small>${d}</small></span><i></i></button>`;
  // 每個存檔各自記錄：遊戲中只列目前的存檔，標題畫面列出全部
  const easy = DB.slots.map((s, i) => s && (!S || s === S) ? `<button class="sw" role="switch" aria-checked="${s.easy}" data-act="easy" data-i="${i}"><span><b>「完全沒學過」模式</b><small>${S ? '' : `存檔 ${i + 1}「${esc(s.name)}」：`}注音、圖像記憶、提示，不限時</small></span><i></i></button>` : '').join('');
  popup(`<h3>設定</h3>${row('music', '音樂', '和風背景音樂')}${row('sfx', '音效', '打擊和提示音')}${row('voice', '日語發音', Snd.hasClips ? '單字和句子的日語語音' : Snd.hasVoice() ? '使用裝置內建的日語語音' : '找不到語音檔，這台裝置也沒有日語語音')}${row('relax', '悠閒模式', '取消限時，也沒有快答爆擊')}
    ${easy || '<p class="hint">五十音還不熟？按「新的旅程」，日語程度選「完全沒學過」。</p>'}
    ${S ? '<button data-act="howto">目前職業的打法</button><button data-act="export">匯出存檔碼</button>' : ''}<p class="hint">日語語音　VOICEVOX:九州そら</p><button class="main" data-act="close">關閉</button>`);
}
function exportCode(s) {
  popup(`<h3>存檔碼</h3><p>把這串文字存起來。在別的裝置按「匯入」貼上，就能接著玩。</p><textarea readonly rows="5" id="code" aria-label="存檔碼">${toCode(s)}</textarea><div class="row"><button data-act="close">關閉</button><button class="main" data-act="copy">複製</button></div>`);
}
function importCode(i) {
  popup(`<h3>匯入存檔碼</h3><textarea rows="5" id="code" placeholder="貼上 KQ1. 開頭的文字" aria-label="存檔碼"></textarea><p class="ng" id="err" role="alert"></p><div class="row"><button data-act="close">取消</button><button class="main" data-act="doimport" data-i="${i}">匯入</button></div>`);
}

/* ---------- 操作 ---------- */
const ACT = {
  title, map: () => { map(); unlockStyle(); }, skills: () => skills(styleNo()), skilltab: d => skills(+d.i),
  usestyle: d => { if (hasAlt()) job().st = +d.i; save(); skills(); toast(`改用${style().zh}了`); },
  // 先結算離線修練再存檔
  unlocked: () => { job().met = true; closePopup(); news(); save(); },
  settings, exam, shop, jobs, howto: howTo, close: closePopup, begin,
  book: d => book(+d.i || 0), zone: d => { zone = +d.i; map(); },
  create: d => { slot = +d.i; draft = { sex: 'm', job: 'taichi', name: '', kana: '' }; create(); },
  draft: d => { draft.name = $('#name').value; draft[d.k] = d.v; const y = window.scrollY; create(); window.scrollTo(0, y); },
  load: d => { slot = +d.i; S = DB.slots[slot]; zone = Math.min(4, Math.floor(Math.max(0, S.clear.findLastIndex(Boolean) + 1) / 6)); map(); news(); },
  setjob: d => setJob(d.k),
  boost: d => { const st = SKILLS[d.k].st, j = deck(st); if (points(st) && j.skills.includes(d.k) && (j.up[d.k] || 0) < 2) { j.up[d.k] = (j.up[d.k] || 0) + 1; const y = window.scrollY; save(); skills(); window.scrollTo(0, y); } },
  buy: d => { const g = gearOf(), i = +d.i, c = PRICE[d.k][i]; if (i === g[d.k + 'o'] + 1 && S.gold >= c) { S.gold -= c; g[d.k + 'o'] = i; g[d.k] = i; reshop(); Snd.fx('win'); } },
  wear: d => { const g = gearOf(); if (+d.i <= g[d.k + 'o']) { g[d.k] = +d.i; reshop(); } },
  potion: d => { const p = POTIONS[d.i]; if (S.gold >= p.price && S.pot[d.i] < POT_MAX) { S.gold -= p.price; S.pot[d.i]++; reshop(); } },
  slotmenu: d => popup(`<h3>${esc(DB.slots[d.i].name)}</h3><button data-act="exportslot" data-i="${d.i}">匯出存檔碼</button><button class="danger" data-act="del" data-i="${d.i}">刪除存檔</button><button data-act="close">取消</button>`),
  exportslot: d => exportCode(DB.slots[d.i]), export: () => exportCode(S), import: d => importCode(d.i),
  del: d => confirmBox(`確定要刪除「${esc(DB.slots[d.i].name)}」嗎？刪除後無法復原。`, '刪除', () => { DB.slots[d.i] = null; save(); title(); }),
  doimport: d => {
    const s = fromCode($('#code').value);
    if (!s) { $('#err').textContent = '存檔碼不完整或有誤，請重新複製一次。'; return; }
    DB.slots[d.i] = s; save(); closePopup(); title(); toast('匯入完成');
  },
  copy: async () => { const c = $('#code'); c.select(); try { await navigator.clipboard.writeText(c.value); toast('已複製'); } catch (e) { toast(document.execCommand('copy') ? '已複製' : '請長按文字自行複製'); } },
  toggle: (d, el) => { DB.set[d.k] = !DB.set[d.k]; el.setAttribute('aria-checked', DB.set[d.k]); if (d.k === 'voice') Snd.hush(); save(); },
  film: () => film(), playfilm: (d, el) => playFilm(el), endfilm: endFilm,
  say: d => {
    const it = ITEMS[d.id];
    if (S?.easy && it.type === 'kana') popup(`${kanaCard(it)}<div class="row"><button data-act="say" data-id="${it.id}">🔊 再聽一次</button><button class="main" data-act="close">關閉</button></div>`);
    Snd.say(it);
  },
  review, again: () => { closePopup(); review(); }, pals: d => pals(d.i === undefined ? undefined : +d.i), catch: d => catchPal(+d.i),
  usepal: d => { const g = +d.i; if (palLv(g)) { S.pal = S.pal === g ? -1 : g; repals(); } },
  uppal: d => { const g = +d.i, lv = palLv(g); if (lv && lv < 3 && S.charm >= PAL_COST[lv]) { S.charm -= PAL_COST[lv]; S.pals[g]++; repals(); Snd.fx('win'); } },
  news: d => { S.news = +d.n; if (d.v) { S.easy = true; map(); } closePopup(); news(); if (S.news >= NEWS && (!hasAlt() || job().met)) save(); if (d.v) toast('已打開！點一個關卡開始練習'); }, // 先結算離線修練再存檔，save 會更新時間；流派說明還開著時，留給 unlocked 存
  heroes, foes, leave, who: d => { if (app.className === 'create') draft.name = $('#name').value; who(d.k, d.m, d.t, +d.i, d.st && +d.st); }, foe: d => foe(+d.i),
  demo: (d, el) => demo(d.k, el), tryon: d => tryOn(d.t, +d.i), strike: (d, el) => strike(!!d.h, el),
  drill: d => drill(+d.g, +d.i),
  easy: (d, el) => { const s = DB.slots[d.i]; s.easy = !s.easy; el.setAttribute('aria-checked', s.easy); save(); if (app.className === 'lesson') lesson(lessonAt); if (app.className === 'book') book(); },
  stage: d => lesson(+d.i), fight: d => battle(+d.i), revenge: () => grudges().length ? battle(-1) : map(), train: d => train(d.k),
  flee: () => confirmBox('要離開這場戰鬥嗎？學到的熟練度會保留，但沒有獎勵。', '離開', () => { save(); map(); }),
};
document.addEventListener('click', e => {
  Snd.start();
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  if (b.dataset.act !== 'say') Snd.fx('tap');
  ACT[b.dataset.act](b.dataset, b);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !modal.hidden) { const b = $('[data-esc]', modal); return b ? b.click() : closePopup(); }
  if (!modal.hidden || e.repeat || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (/^[1-8]$/.test(e.key)) ($(`[data-o="${e.key - 1}"]`) || $$('.skills [data-k]')[e.key - 1])?.click();
  if (e.key === 'Backspace') $('[data-del]')?.click();
});
// 手機常把分頁留在背景，回到地圖時也結算離線修練
document.addEventListener('visibilitychange', () => { if (!document.hidden && S && modal.hidden && app.className === 'map') idleCheck(); });
title();
{ let seen = true; try { seen = !!localStorage.getItem(FILM); } catch (e) { /* 讀不到就不打擾 */ } if (!seen && !DB.slots.some(Boolean)) film(true); }
