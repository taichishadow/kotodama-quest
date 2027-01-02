'use strict';
// 出題與作答
const snd = i => i.type === 'kana' ? (i.ans === 'wo' ? 'o' : i.ans) : i.jp; // を 和 お 同音，不能同時當選項
const toHira = t => t.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const ODD = /[をぢづヲヂヅ]/; // 和別的假名同音，只考「怎麼唸」
const NO_HEAR = /^[はへハヘ]$/; // 裝置內建語音可能唸成助詞，不出聽力題
// 正確答案的完整寫法
const shown = it => it.type === 'sent' ? it.toks.map(ruby).join('') : it.kj ? `<ruby>${it.kj}<rt>${it.jp}</rt></ruby>` : it.jp;
const full = it => `${ja(shown(it), 'kana')}<b>${it.type === 'kana' && S?.easy ? `${zhuyin(it.ans)}<small>${it.ans}</small>` : it.ans}</b>`;

// 找三個干擾選項：同類、學過的範圍、不同音也不同義。near 用來排序，越像越優先
function others(it, key, { near, n = 3, from = ALL } = {}) {
  const out = [], seen = new Set([snd(it), it.ans, it[key]]);
  const same = x => x.type === it.type && x.stage <= it.stage && x.script === it.script && (it.type !== 'word' || !it.kj === !x.kj);
  let list = shuffle(from.filter(same));
  if (near) list = list.map(x => [near(x) + Math.random() * .8, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  for (const i of list) {
    if (seen.has(snd(i)) || seen.has(i.ans) || seen.has(i[key])) continue;
    seen.add(snd(i)); seen.add(i.ans); seen.add(i[key]); out.push(i[key]);
    if (out.length === n) break;
  }
  return out;
}
const likeWord = it => x => (x.jp.at(-1) === it.jp.at(-1) ? 0 : 2) + Math.abs(x.jp.length - it.jp.length) + (x.stage === it.stage ? 0 : .5);
const likeKana = it => x => !!x.yo === !!it.yo ? 0 : 3;
// 句子的片語可以對調，只有最後一個（述語）固定，所以把每種合理語序都算對
function orders(it) {
  const last = it.phrases.at(-1).map(bare).join(''), head = it.phrases.slice(0, -1).map(p => p.map(bare).join(''));
  const perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r]));
  return new Set(perm(head).map(p => p.join('') + last));
}

const HEAD = { read: '怎麼唸？', find: '哪一個是這個音？', pair: '同音的平假名是？', mean: '是什麼意思？', from: '日語怎麼說？', yomi: '這個漢字怎麼唸？', build: '排出這個單字', buildk: '排出讀音', order: '排成正確的句子', fill: '空格要填什麼？', smean: '這句話是什麼意思？', hear: '聽到哪一個？', hearm: '聽到的是什麼意思？' };
// quick 是限時快答，只出選擇題；spell 是魔法師，多出排列題；only 指定題型，from 限定干擾選項的範圍
function makeQ(it, quick, spell, { only, from } = {}) {
  const talk = !quick && Snd.canSpeak(), build = spell ? 5 : 2, kinds = [];
  const add = (k, n = 1) => { while (n-- > 0) kinds.push(k); };
  const sound = S?.easy ? zhuyin : x => x; // 題目上的標音
  if (only) add(only);
  else if (it.type === 'word' && novice()) add('mean');
  else if (it.type === 'kana') {
    add('read', 2); if (!ODD.test(it.jp)) { add('find'); if (it.script === 'k') add('pair'); if (talk && !NO_HEAR.test(it.jp)) add('hear'); }
  } else if (it.type === 'word') {
    if (it.kj) { add('yomi', 3); add('mean'); add('from'); if (!quick && it.jp.length > 1) add('buildk', build); if (talk) add('hearm'); }
    else { add('mean'); add('from'); if (!quick) add('build', build); if (talk) add('hear'); }
  } else { add('fill', 2); add('smean'); if (!quick) add('order', build + 1); if (talk) add('hearm'); }
  const kind = pick(kinds), q = { it, kind, head: HEAD[kind] };
  const opts = (right, wrong) => { q.right = right; q.opts = shuffle([right, ...(aid() ? shuffle(wrong).slice(0, wrongs(it)) : wrong)]); };
  const big = (t, isJa) => { q.big = t; q.bigJa = isJa; };
  if (kind === 'read') { big(it.jp, true); opts(sound(it.ans), others(it, 'ans', { near: likeKana(it), from }).map(sound)); }
  if (kind === 'find' || (kind === 'hear' && it.type === 'kana')) { big(sound(it.ans)); opts(it.jp, others(it, 'jp', { near: likeKana(it), from })); q.optJa = true; }
  if (kind === 'pair') { big(it.jp, true); opts(toHira(it.jp), others(it, 'jp', { near: likeKana(it) }).map(toHira)); q.optJa = true; }
  if (kind === 'mean' || kind === 'hearm') { big(it.jp, true); opts(it.ans, others(it, 'ans')); }
  if (kind === 'from' || (kind === 'hear' && it.type === 'word')) { big(it.ans); opts(it.jp, others(it, 'jp')); q.optJa = true; }
  if (kind === 'yomi') { big(it.kj, true); opts(it.jp, others(it, 'jp', { near: likeWord(it) })); q.optJa = true; }
  if (kind === 'smean') { big(shown(it), true); opts(it.ans, others(it, 'ans')); }
  if (kind === 'fill') {
    const k = it.toks.findIndex(t => bare(t) === it.blank);
    big(it.toks.map((t, i) => i === k ? '<u>　？　</u>' : ruby(t)).join(''), true); q.sub = it.ans; opts(it.blank, it.wrong); q.optJa = true;
  }
  if (kind === 'build' || kind === 'buildk') {
    const extra = shuffle(ALL.filter(i => i.type === 'kana' && !i.yo && i.script === it.script && i.stage <= it.stage && !it.jp.includes(i.jp))).slice(0, Math.max(2, 6 - it.jp.length));
    q.tiles = shuffle([...it.jp, ...extra.map(i => i.jp)]); q.right = it.jp; q.len = it.jp.length;
    kind === 'build' ? big(it.ans) : (big(it.kj, true), q.sub = it.ans);
  }
  if (kind === 'order') {
    q.accept = orders(it);
    do q.tiles = shuffle(it.toks); while (q.accept.has(q.tiles.map(bare).join('')));
    q.right = it.jp; q.len = it.toks.length; q.wide = true; big(it.ans);
  }
  q.silent = kind === 'hear' || kind === 'hearm';
  return q;
}
const isRight = (q, a) => a !== null && (q.accept ? q.accept.has(a) : a === q.right);

// 作答時間（秒）：guard 是格擋限時，perfect 是完美格擋，fast 是快答爆擊
const TIME = { kana: [6, 2.5, 4.5], word: [8, 3.5, 5.5], sent: [14, 6, 9] };
function timing(q, mode, extra = 0) {
  const [guard, perfect, fast] = TIME[q.it.type], slow = q.tiles ? 2 : q.silent ? 1.4 : 1;
  return mode === 'guard' ? { limit: guard + extra, fast: perfect + extra / 2 } : mode === 'attack' ? { fast: fast * slow } : {};
}

// 出一題，回傳 {ok, t, fast, hint}
let asking = null;
function ask(box, q, { limit = 0, fast = 0, soft = false } = {}) {
  asking?.stop();
  Snd.hush();
  return new Promise(done => {
    let t = 0, last = 0, over = false, hint = false, raf;
    const typed = [], bar = limit || fast, long = q.it.type === 'sent';
    box.innerHTML = `<div class="q ${limit ? 'guard' : ''} ${long ? 'long' : ''}">
      ${bar ? `<div class="time"><i></i><span>${limit ? '限時作答！' : '快答會爆擊'}</span></div>` : ''}
      <p class="qh">${q.head}</p>
      ${q.silent ? '<button class="hear" data-hear aria-label="再聽一次">🔊</button>' : `<p class="qb ${q.it.type === 'kana' ? 'one' : ''}" ${q.bigJa ? 'lang="ja"' : ''}>${q.big}</p>`}
      ${q.sub ? `<p class="qs">${q.sub}</p>` : ''}
      ${q.tiles ? `<div class="slots ${q.wide ? 'line' : ''}" lang="ja" aria-live="polite"></div><div class="tiles ${q.wide ? 'wide' : ''}" lang="ja">${q.tiles.map((k, i) => `<button data-t="${i}">${ruby(k)}</button>`).join('')}<button data-del aria-label="刪除一個">⌫</button></div>`
        : `<div class="opts ${long && !q.optJa ? 'text' : ''}" ${q.optJa ? 'lang="ja"' : ''}>${q.opts.map((o, i) => `<button data-o="${i}"><small>${i + 1}</small>${i === q.cover ? '<span class="veil" aria-label="被遮住了">☂</span>' : o}</button>`).join('')}</div>`}
      ${aid() ? '<div class="hintbox" aria-live="polite"><button data-hint>💡 提示</button></div>' : ''}
      <div class="after" aria-live="polite"></div></div>`;
    const fill = $('.time i', box), line = $('.slots', box);
    const draw = () => { if (line) line.innerHTML = q.wide ? typed.map(i => `<b>${ruby(q.tiles[i])}</b>`).join('') || '&nbsp;' : Array.from({ length: q.len }, (_, i) => `<span>${typed[i] !== undefined ? q.tiles[typed[i]] : ''}</span>`).join(''); };
    draw();
    // 完全沒有聲音時，改成把題目寫出來
    const hear = () => Snd.say(q.it, () => { const h = $('.hear', box); if (h && !over) h.outerHTML = `<p class="qb" ${q.bigJa ? 'lang="ja"' : ''}>${q.big}</p>`; });
    if (q.silent) hear();
    else if (S?.easy && q.kind === 'find') Snd.say(q.it); // 看注音選字時也聽得到
    const stop = () => { over = true; cancelAnimationFrame(raf); if (asking?.stop === stop) asking = null; box.onclick = null; };
    const tick = now => {
      if (over) return;
      // 切到別的分頁或開著視窗時，時間會暫停
      if (last && modal.hidden) t += Math.min(.1, (now - last) / 1000);
      last = now;
      if (fill) fill.style.transform = `scaleX(${Math.max(0, 1 - t / bar)})`;
      if (limit && t >= limit) return end(null);
      raf = requestAnimationFrame(tick);
    };
    function end(ans) {
      const ok = isRight(q, ans);
      stop(); grade(q.it, ok, { hint, soft }); Snd.fx(ok ? 'good' : 'bad');
      $$('button', box).forEach(b => {
        b.disabled = true;
        if (b.dataset.o === undefined) return;
        const o = q.opts[b.dataset.o];
        if (+b.dataset.o === q.cover) b.lastChild.replaceWith(o);
        b.classList.add(o === q.right ? 'yes' : o === ans ? 'no' : 'dim');
      });
      line?.classList.add(ok ? 'yes' : 'no');
      if (!hint) $('.hintbox', box)?.remove();
      Snd.say(q.it);
      const a = $('.after', box), r = { ok, t, it: q.it, kind: q.kind, hint, fast: ok && fast > 0 && t <= fast };
      if (ok) { a.innerHTML = `<p class="ok">${ja('せいかい！')} ${full(q.it)}</p>`; 
        // 修練和測驗會等發音唸完；戰鬥中不等，動作播放時會繼續唸
        const wait = n => setTimeout(() => { if (!box.isConnected) return; !bar && n && Snd.busy() ? wait(n - 1) : done(r); }, (n === 25 ? long ? 1300 : 800 : 100) * SPEED);
        wait(25); return;
      }
      a.innerHTML = `<p class="ng">${ans === null ? '時間到！' : '答錯了！'}正解是 ${full(q.it)}</p>${long ? `<p class="tipline">${ja(PATTERNS[q.it.p][1])}：${plain(PATTERNS[q.it.p][2])}</p>` : ''}${S?.easy && !hint && q.it.type === 'kana' ? kanaCard(q.it) : ''}<button class="main" data-next>記住了</button>`;
      const n = $('[data-next]', a); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); n.onclick = () => { Snd.fx('tap'); done(r); };
    }
    box.onclick = e => {
      const b = e.target.closest('button');
      if (!b || over) return;
      if (b.dataset.hear !== undefined) return hear();
      if (b.dataset.hint !== undefined) { hint = true; Snd.fx('tap'); $('.hintbox', box).innerHTML = hintCard(q.it); return; }
      if (b.dataset.o !== undefined) return end(q.opts[b.dataset.o]);
      Snd.fx('tap');
      if (b.dataset.del !== undefined) { const i = typed.pop(); if (i !== undefined) $(`[data-t="${i}"]`, box).disabled = false; }
      else if (b.dataset.t !== undefined) { typed.push(+b.dataset.t); b.disabled = true; }
      draw();
      if (typed.length === q.len) end(typed.map(i => bare(q.tiles[i])).join(''));
    };
    asking = { stop, q };
    raf = requestAnimationFrame(tick);
  });
}
