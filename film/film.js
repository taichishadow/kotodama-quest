'use strict';
// 片頭、片尾、分享圖、實機畫面的分鏡。美術和招式直接用遊戲的程式。
const stage = $('#stage'), film = location.search.slice(1), TAU = Math.PI * 2;
let seed = 7; Math.random = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
/* 動畫都先排好時間，畫每一格時再撥到那個時間 */
let anims = [], born = [], shot = null;
const an = (el, rows, t0, d, ease = 'ease-out', fill = 'both', loop) => el.animate(rows, { delay: t0 * 1000, duration: d * 1000, easing: ease, fill, ...loop });
const when = (t, fn) => { // 把遊戲的特效延到第 t 秒
  const had = new Set(document.getAnimations()), kids = new Set($$('#fx>*,#bx>*')); fn();
  document.getAnimations().forEach(a => { if (!had.has(a)) a.effect.updateTiming({ delay: a.effect.getTiming().delay + t * 1000 }); });
  $$('#fx>*,#bx>*').forEach(e => { if (!kids.has(e)) born.push([e, t]); });
};
const world = (kind, inner = '', sky = BG[kind][0]) => `<svg class="w" viewBox="0 -250 360 640" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".95"/><stop offset=".45" stop-color="#ffc95a" stop-opacity=".45"/><stop offset="1" stop-color="#ffb03a" stop-opacity="0"/></radialGradient><radialGradient id="dk"><stop offset=".3" stop-color="#120f2c" stop-opacity="0"/><stop offset="1" stop-color="#120f2c"/></radialGradient></defs>
  <g id="cam"><rect x="-200" y="-300" width="760" height="520" fill="url(#sk)"/><g id="far" transform="translate(-27 -28.5) scale(1.15)">${BG[kind][2]}</g><path d="M-200 190q380-18 760 0v300H-200Z" fill="${BG[kind][1]}"/><g id="bx"></g>${inner}<g id="fx"></g></g></svg>`;
const g = (id, x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})"><g id="${id}">${inner}</g></g>`;
const div = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; stage.append(d); return d; };
const cap = (html, t0, t1) => an(div('cap', html), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none', offset: .12 }, { opacity: 1, offset: .9 }, { opacity: 0 }], t0, t1 - t0);
const fade = (c, t0, d, from, to) => { const e = div('cover', ''); e.style.background = c; an(e, [{ opacity: from }, { opacity: to }], t0, d, 'ease-in-out'); };
const KANA = [...'あいうえおかきくけこさしすせそたちつてとなにぬねの'], lamp = k => `<circle r="38" fill="url(#gl)"/>${word(k, '#fff6d6')}`;
const puts = (html, home = '#fx') => svgNode(html, 'pt', home);
const sky = (x, y, s = 1, r = 0) => `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
const shakeCam = (p, ms) => $('.w').animate([0, -1, .85, -.6, .4, 0].map(x => ({ transform: `translate(${x * p}px,${Math.abs(x) * p * .6}px) scale(${1 + p * .01})` })), { duration: ms });
const logs = window.logs = [], cue = (t, n) => logs.push([+(shot[0] + t).toFixed(3), 'fx', n]); // 音效的時間點，給 audio.py 用
const TRIO = [['mage', 'f', 4, 98], ['taichi', 'm', 98, 106], ['samurai', 'm', 194, 98]]; // 三個主角站一排；武士站最右邊，刀才不會被擋住

/* ---------- 分鏡 ---------- */
function village(len) {
  stage.innerHTML = world('street', '', ['#1b1f4e', '#e0705a']);
  an($('#cam'), [{ transform: 'translateY(-26px) scale(1.12)' }, { transform: 'translateY(0) scale(1)' }], 0, len, 'ease-in-out');
  KANA.slice(0, 18).forEach((k, i) => {
    const x = 26 + i * 137 % 312, y = 170 - i * 61 % 150, s = .6 + i % 4 * .18;
    an(puts(lamp(k)), [{ transform: sky(x, y + 40, s * .3), opacity: 0 }, { transform: sky(x + 8, y - 20, s, -5), opacity: 1, offset: .25 }, { transform: sky(x - 8, y - 150 - i % 5 * 26, s, 6), opacity: 1 }], i * .09, len, 'ease-out');
  });
  cap('很久以前，<br>每個字裡都住著<em>神靈</em>', .2, 2.7); cap('人們叫祂——<em lang="ja">言霊</em><br>（ことだま）', 2.8, len + .3);
  fade('#120f2c', 0, .8, 1, 0);
}
function theft(len) {
  stage.innerHTML = world('street', g('k', 26, -74, 2.1, `<g id="kk">${Art.koto()}</g>`) + '<rect id="shade" x="-200" y="-300" width="760" height="800" fill="url(#dk)"/>', ['#1a0f2e', '#7d2440']);
  const mouth = [62, 76];
  an($('#k'), [{ transform: 'translateY(190px)', opacity: 0 }, { transform: 'translateY(-8px)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], .2, 1.1);
  an($('#kk'), [{ transform: 'none' }, { transform: 'translateY(-5px) rotate(-3deg)' }], 1.3, .42, 'ease-in-out', 'none', { iterations: 99, direction: 'alternate' });
  an($('#cam'), [{ transform: 'scale(1)' }, { transform: 'scale(1.16) translateY(-10px)' }], 1, len - 1, 'ease-in');
  an($('#shade'), [{ opacity: 0 }, { opacity: 1 }], .4, len - .6);
  [.5, 1.3, 2.3, 3.2].forEach(t => { when(t, () => shakeCam(7, 380)); cue(t, 'boom'); });
  KANA.forEach((k, i) => {
    const a = i * 2.4, x = 180 + Math.cos(a) * 190, y = Math.sin(a) * 210;
    an(puts(lamp(k)), [{ transform: sky(x, y, 1), opacity: 1 }, { transform: sky(x + 10, y - 12, 1, 12), opacity: 1, offset: .45, easing: 'ease-in' }, { transform: sky((x + mouth[0]) / 2 - 50, (y + mouth[1]) / 2 - 40, .8, 200), opacity: 1, offset: .8, easing: 'ease-in' }, { transform: sky(...mouth, .1, 420), opacity: 0 }], i * .07, 2.2, 'linear');
  });
  cap('有一天，妖怪<br>把<em>文字</em>全偷走了！', 1, 3.6); cap('世界，變得<br>說不出話……', 3.7, len + .4);
  fade('#120f2c', len - .5, .5, 0, 1);
}
// at 是打中的時間；招式比鏡頭長時，從動作中段開始播
const hero = (jobId, sex, key, h, foe, name, tag, c, at) => () => {
  const st = SKILLS[key].st;
  stage.innerHTML = world('tower', `<g transform="translate(200 72) scale(1.12)"><g id="f" class="idle late">${foeArt(STAGES[foe])}</g></g><g transform="translate(28 92)"><g id="p" class="idle">${Art.hero({ sex, job: jobId, st, w: 2, o: 2 })}</g></g>`, c);
  stand({ job: jobId, st });
  $('#far').innerHTML = Array.from({ length: 16 }, (_, i) => `<path class="st" d="M0 ${-236 + i * 27}h${120 + i * 53 % 150}" stroke="#fff" stroke-width="${2 + i % 3 * 2}" opacity=".28" stroke-linecap="round"/>`).join('');
  $$('.st').forEach((e, i) => an(e, [{ transform: 'translateX(400px)' }, { transform: 'translateX(-300px)' }], -(i * .37 % 1), .5 + i % 4 * .12, 'linear', 'none', { iterations: 99 }));
  const m = Moves[key](1, h), hit = at, T = at - m.ms * m.hit / 1000;
  when(T, () => { moveParts(m.parts, m.ms, m.hit); m.fx.forEach(([v, ...x]) => spawn([v.replace(/x="-[46]0" y="-[46]0" width="4[48]0" height="3[48]0"/, 'x="-200" y="-400" width="760" height="900"'), ...x], m.ms)); });
  m.taps?.forEach(([t, x, y]) => when(T + m.ms * t / 1000, () => sparks([x, y], 'hit', 5, 40)));
  cue(.05, 'slash'); if (T > 0) cue(T + .1, { fire: 'magic' }[moveKind(key)] || 'slash'); cue(hit, 'boom'); cue(hit, 'crit');
  when(hit, () => { sparks(FOE, moveKind(key), 16, 110, '#ffe26a'); rays(FOE, 420); flashOn('#f'); shakeCam(9, 380); });
  an(div('name', `${name}<small>${tag}</small>`), [{ transform: 'translateX(-110%) skewX(-12deg)' }, { transform: 'translateX(3%) skewX(-4deg)', offset: .75 }, { transform: 'none' }], .05, .32);
  fade('#fff', 0, .22, 1, 0);
};
function horde(len) {
  const list = [25, 23, 11, 17, 29, 14, 8, 20, 7], pos = [[196, -70, 1.3], [20, -66, 1.25], [232, 10, 1.05], [124, -14, 1.1], [20, 24, 1], [262, 84, .8], [92, 62, .9], [184, 66, .85], [12, 106, .72]];
  stage.innerHTML = world('castle', `<g id="all">${pos.map(([x, y, s], i) => g('y' + i, x, y, s, `<g class="idle ${i % 2 ? 'late' : ''}">${foeArt(STAGES[list[i]])}</g>`)).join('')}</g>` + TRIO.map(([j, s, x], i) => g('h' + i, x + 8, 196, .86, Art.hero({ sex: s, job: j, w: 2, o: 2 }))).join(''), ['#120f2c', '#b9404a']);
  pos.forEach((_, i) => an($('#y' + i), [{ transform: 'translateY(60px) scale(.3)', opacity: 0 }, { transform: 'translateY(-8px) scale(1.08)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], .1 + i * .09, .4));
  an($('#all'), [{ filter: 'brightness(0)' }, { filter: 'brightness(0)', offset: .96 }, { filter: 'brightness(1)' }], 0, 1.25, 'linear');
  TRIO.forEach((_, i) => an($('#h' + i), [{ transform: 'translateY(240px)' }, { transform: 'translateY(-12px)', offset: .7 }, { transform: 'none' }], 1.3 + i * .1, .4));
  cue(1.2, 'boom'); cue(2.1, 'tap'); cue(3, 'good'); logs.push([shot[0] + 3.1, 'say', VOICE[ALL.find(x => x.jp === 'あ').id]]);
  when(1.2, () => shakeCam(8, 400)); fade('#fff', 1.2, .35, .9, 0);
  const low = d => { d.style.bottom = '22px'; return d; };
  an(low(div('cap', '<em>三十隻</em>妖怪擋在前方')), [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .9 }, { opacity: 0 }], .15, 1.95);
  const d = div('card', '怎麼唸？<p lang="ja">あ</p><div><span>ㄧ</span><span>ㄚ</span></div>');
  an(d, [{ transform: 'translateY(420px)' }, { transform: 'translateY(-10px)', offset: .75 }, { transform: 'none' }], 2.1, .35);
  an($('span:last-child', d), [{ background: '#fff', borderColor: '#e2d3ba', transform: 'scale(1)' }, { background: '#bfe9cc', borderColor: '#2e7d4f', transform: 'scale(1.14)', offset: .5 }, { background: '#dff3e5', borderColor: '#2e7d4f', transform: 'scale(1)' }], 3, .3);
  an(low(div('cap', '答對<em>日語</em>，才能出招！')), [{ opacity: 0 }, { opacity: 1 }], 2.2, .2); fade('#fff', len - .3, .3, 0, 1);
}
function logo(len, cta) {
  stage.innerHTML = world('temple', TRIO.map(([j, s, x, y], i) => g('h' + i, x, y - (cta ? 24 : 0), 1, `<g class="idle ${i % 2 ? 'late' : ''}">${Art.hero({ sex: s, job: j, w: j === 'samurai' ? 1 : 0 })}</g>`)).join(''), ['#3d6fc0', '#ffd9a0']);
  KANA.slice(0, 22).forEach((k, i) => {
    const a = i / 22 * TAU, c = Math.cos(a), s = Math.sin(a);
    an(puts(lamp(k), '#bx'), [{ transform: sky(180, 60, .2), opacity: 1 }, { transform: sky(180 + c * (120 + i % 3 * 34), -40 + s * (150 + i % 4 * 26), .8, 20), opacity: 1, offset: .3 }, { transform: sky(180 + c * (140 + i % 3 * 40), -70 + s * (190 + i % 4 * 30), .7, -8), opacity: .85 }], i * .012, len, 'cubic-bezier(.1,.8,.3,1)');
  });
  const d = div('logo', '言霊<b>クエスト</b>'); d.lang = 'ja';
  an(d, [{ transform: 'scale(2.6)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], .35, .45, 'ease-in');
  cue(0, 'heal'); cue(.68, 'boom'); cue(.72, 'win');
  when(.68, () => { rays([180, -90], 420); shakeCam(8, 380); });
  TRIO.forEach((_, i) => an($('#h' + i), [{ transform: 'translateY(320px)' }, { transform: 'translateY(-16px)', offset: .7 }, { transform: 'none' }], .7 + i * .12, .45));
  [['kazesei', 36, 84], ['tsukisei', 170, 92], ['izumisei', 322, 84]].forEach(([k, x, y], i) => an(puts(spiritArt(k, .9), '#bx'), [{ transform: sky(x, y + 200, .2), opacity: 0 }, { transform: sky(x, y - 10, 1.15, 10), opacity: 1, offset: .7 }, { transform: sky(x, y, 1), opacity: 1 }], 1.1 + i * .1, .5));
  fade('#fff', 0, .5, 1, 0);
  if (!cta) { an(div('cap', '把<em>文字</em>搶回來吧！'), [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], 1.5, .3); return; }
  an(div('url', '從五十音開始，玩遊戲學日語<small>taichishadow.github.io/kotodama-quest</small>'), [{ transform: 'translateY(240px)' }, { transform: 'translateY(-8px)', offset: .75 }, { transform: 'none' }], 1.3, .4);
  an(div('credit', '免費・手機瀏覽器就能玩　｜　語音 VOICEVOX:九州そら'), [{ opacity: 0 }, { opacity: 1 }], 1.8, .4);
}
function ogCard() {
  stage.innerHTML = world('temple', '', ['#3d6fc0', '#ffd9a0']).replace('0 -250 360 640', '0 0 360 189');
  $('#cam').innerHTML = `<rect x="-20" y="-20" width="400" height="240" fill="url(#sk)"/>${KANA.slice(0, 16).map((k, i) => 'かい'.includes(k) ? '' : `<g transform="translate(${14 + i * 79 % 340} ${12 + i * 47 % 96}) scale(.5)" opacity=".8">${lamp(k)}</g>`).join('')}<path d="M-20 158q200-12 400 0v60H-20Z" fill="${BG.temple[1]}"/>
    ${TRIO.map(([j, s], i) => `<g transform="translate(${8 + i * 56} ${66 + i % 2 * 5}) scale(.58)">${Art.hero({ sex: s, job: j, w: j === 'samurai' ? 1 : 0 })}</g>`).join('')}${[['kazesei', 22, 70], ['izumisei', 80, 62], ['tsukisei', 136, 64]].map(([k, x, y]) => `<g transform="translate(${x} ${y})">${spiritArt(k, .5)}</g>`).join('')}<g transform="translate(244 66) scale(.62)">${Art.koto()}</g>`;
  const d = div('logo', '言霊クエスト'); d.lang = 'ja'; d.style.cssText = 'top:22px;font-size:116px;-webkit-text-stroke-width:22px;white-space:nowrap';
  div('cap', '答對<em>日語</em>，才能出招！').style.cssText = 'bottom:14px;font-size:46px;-webkit-text-stroke-width:12px';
}
const FILMS = { // [開始, 結束, 分鏡]
  intro: [[0, 5.4, village], [5.4, 10.6, theft],
    // 每個職業兩個鏡頭：原本的流派快閃，新流派放奧義
    [10.6, 11.75, hero('taichi', 'm', 'inyo', 0, 5, '武術家', '太極拳・以柔克剛', ['#16335e', '#5fa8d8'], .55)],
    [11.75, 14.05, hero('taichi', 'm', 'mouko', 0, 5, '八極拳', '貼身爆發', ['#4a1f10', '#f0904a'], 1.45)],
    [14.05, 15.2, hero('samurai', 'm', 'midare', 2, 17, '武士', '武士刀・一刀定勝負', ['#4a1230', '#e0705a'], .55)],
    [15.2, 17.5, hero('samurai', 'm', 'daisharin', 0, 17, '薙刀', '一掃千軍', ['#0f3a44', '#4fb0a8'], 1.45)],
    [17.5, 18.65, hero('mage', 'f', 'ryusei', 0, 23, '賢者', '元素魔法・詠唱言霊', ['#1c1740', '#8a5fd0'], .55)],
    [18.65, 21.15, hero('mage', 'f', 'seireio', 0, 23, '精靈魔法', '呼喚萬物之名', ['#123a2c', '#6fbf7a'], 1.5)],
    [21.15, 25.05, horde], [25.05, 30.45, logo]],
  outro: [[0, 5, l => logo(l, true)]],
  og: [[0, 3, ogCard]],
};

/* ---------- 實機畫面：自動操作真的遊戲 ---------- */
// 片名 play0～play4 各錄一段。[秒數, 字幕, 存檔, 開場程式, 依序使用的招式]
const DONE = { clear: Array(30).fill(3), pals: Array(30).fill(2), pal: 5, news: 9 };
const TAKES = [
  [9, '看不懂五十音？<br>用<em>圖像聯想</em>記！', { job: 'taichi', easy: true, news: 9 }, 'drill(0,0)', []],
  [13, '答對就<em>出招</em>！', { job: 'taichi', lv: 3, clear: [3, 3], news: 9 }, 'battle(1)', ['suishu', 'unshu']],
  [11, '三種職業，<br>四十八種<em>招式</em>', { job: 'samurai', lv: 30, ...DONE }, 'battle(17);B.res=5;hud()', ['swap', 'daisharin']],
  [11, '三十隻妖怪，<br>各有<em>特性</em>', { job: 'mage', st: 1, sex: 'f', lv: 30, ...DONE }, 'battle(23);B.res=5;hud()', ['seireio', 'hikari']],
  [4, '每天 3 個<em>小任務</em>', { job: 'taichi', lv: 12, ...DONE, clear: Array(12).fill(3) }, 'map()', []],
];
let F, lastQ, qn = 0, idle = 0, used = 0, was = '';
async function playTo(t) {
  const i = +film[4], [, text, s, code, moves] = TAKES[i];
  if (!F) {
    const { job, lv = 1, sex = 'm', st = 0, ...rest } = s, ids = n => JOBS[job].styles[n].skills.filter(k => k.lv <= lv).map(k => k.id), tier = lv > 9 ? 2 : 0;
    const slot = { v: 1, name: '旅人', sex, job, jobs: { [job]: { lv, st, met: true, skills: ids(0), alt: { skills: ids(1) } } }, gold: 320, ts: 1767200000000, gear: Object.fromEntries(Object.keys(JOBS).map(k => [k, { w: tier, o: tier, wo: tier, oo: tier }])), ...rest };
    localStorage.setItem('kotodama-quest', JSON.stringify({ slots: [slot, null, null], set: { music: false, sfx: false, voice: true, relax: false } }));
    stage.innerHTML = `<div id="play"><div class="cap"><div>${text}</div></div><iframe></iframe></div>`;
    await new Promise(r => { $('iframe').onload = r; $('iframe').src = '../index.html'; }); F = $('iframe').contentWindow; await F.document.fonts.ready;
    F.T = t; F.note = (...a) => logs.push([+F.T.toFixed(3), ...a]);
    F.eval(`Snd.fx=n=>note('fx',n);Snd.say=it=>note('say',VOICE[it.id]);Snd.hush=()=>{};Snd.busy=()=>false;{const o=makeQ;makeQ=(...a)=>{let r,n=0;do r=o(...a);while((r.tiles||r.silent)&&n++<60);return r}}slot=0;S=DB.slots[0];zone=Math.floor((S.clear.findLastIndex(Boolean)+1)/6)%5;${code}`);
  }
  F.T = t; await F.step(1000 / 30);
  const d = F.document, now = $('#panel', d)?.innerHTML.replace(/scaleX\([^)]*\)/g, '').length, q = F.eval('asking&&asking.q');
  qn = q && q === lastQ ? qn + 1 : 0; lastQ = q;
  idle = now === was ? idle + 1 : 0; was = now;
  if (q && qn === 27) $$('[data-o]', d).find(b => q.opts[b.dataset.o] === q.right)?.click();
  else if (!q && idle === 14 && moves[used] === 'swap' && $('[data-swap]:enabled', d)) { used++; $('[data-swap]', d).click(); }
  else if (!q && idle === (moves[used - 1] === 'swap' ? 20 : 14) && $('[data-k]:enabled', d)) ($(`[data-k="${moves[used++ % moves.length]}"]:enabled`, d) || $('[data-k]:enabled', d)).click();
  else if (!q && $('#goBtn', d) && idle === (i === 3 ? 60 : 24)) $('#goBtn', d).click();
  else if (!q && i === 0 && idle === 45) $('#panel .main', d)?.click();
}

/* ---------- 對外：ready 是片長，draw(t) 畫出第 t 秒 ---------- */
window.draw = async t => {
  if (/^play/.test(film)) return playTo(t);
  const s = FILMS[film].findLast(x => t >= x[0] - 1e-6);
  if (s !== shot) {
    shot = s; seed = 7; born = []; s[2](s[1] - s[0]);
    anims = document.getAnimations(); anims.forEach(a => { a.onfinish = null; a.pause(); });
  }
  const lt = t - s[0]; anims.forEach(a => { a.currentTime = lt * 1000; }); born.forEach(([e, b]) => { e.style.display = lt >= b - 1e-6 ? '' : 'none'; });
};
(async () => {
  const text = (await (await fetch('film.js')).text()).replace(/[\x00-\x7f]/g, '') + KANA.join('');
  await Promise.all(['700 27px Huninn', '400 27px Huninn', '900 60px "Zen Maru Gothic"', '700 20px "Zen Maru Gothic"'].map(f => document.fonts.load(f, text)));
  window.ready = /^play/.test(film) ? TAKES[+film[4]][0] : FILMS[film].at(-1)[1];
})();
