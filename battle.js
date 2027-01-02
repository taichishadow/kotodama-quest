'use strict';
// 戰鬥流程
let B = null;
const wait = (b, ms) => new Promise(r => setTimeout(() => { if (B === b) r(); }, ms * SPEED)); // 離開戰鬥後就停在這裡
const vary = x => Math.max(1, Math.round(x * (.92 + Math.random() * .16)));
const gain = (b, n) => { b.res = Math.max(0, Math.min(RES_MAX, b.res + n)); };

// 出題範圍：這一區到目前關卡為止的內容，加上以前學過、該複習的
const poolOf = g => { const z = Math.floor(g / 6) * 6; return ALL.filter(x => x.stage <= g && (x.stage >= z || isDue(x))); };
function battle(g) { // g = -1 是復仇怪
  const lv = job().lv, gr = g < 0 ? grudges() : null, ji = jobInfo();
  const s = gr ? { ...REVENGE, hp: Math.round(35 + atkOf(lv) * 4), atk: Math.round(maxHp(lv) * .17), xp: 15 * lv, gold: 40 + lv * 4 } : STAGES[g];
  const b = B = { g, s, gr, pool: gr || poolOf(g), hp: myHp(), max: myHp(), foe: s.hp, res: ji.start, turn: 0, boost: 1, shield: false, weak: 0, drank: false, wrong: new Map(), right: new Set(), recent: [], n: 0, pal: newPal(), ...newTraits(s) };
  if (b.pal?.type === 'res') gain(b, b.pal.lv - 1);
  const art = gr ? Art.revenge(shown(gr[0]).match(/[ぁ-ヶ一-龯]/)[0]) : foeArt(s);
  show('battle', `<div class="scene"><svg viewBox="0 0 360 260" aria-hidden="true"><g id="cam">${Art.bg(s.bg)}<g id="bx"></g>
      <g transform="${s.boss ? 'translate(200 72) scale(1.12)' : 'translate(208 92)'}"><g id="f" class="idle late">${art}</g></g>
      ${palScene(b.pal)}<g transform="translate(28 92)"><g id="p" class="idle">${Art.hero(look())}</g></g><g id="fx"></g></g></svg>
      <div class="hud"><div><b>${esc(S.name)}</b> <small>Lv ${lv}</small><div class="bar"><i id="php"></i></div><small id="phpt"></small><div id="qi" role="img"></div><small id="palpt"></small></div>
      <div><b lang="ja">${s.jp}</b><div class="bar foe"><i id="fhp"></i></div><small id="fhpt"></small>${s.weak ? `<small class="weak" id="weak">弱 ${EL[s.weak]}・抗 ${EL[s.resist]}</small>` : ''}<small id="trait"></small></div></div>
      <button class="round flee" data-act="flee" aria-label="離開戰鬥">✕</button><b class="arrive" aria-hidden="true">${placeOf(s)}</b><p id="log" aria-live="polite"></p></div><div id="panel"></div>`);
  hud(); log(s.say); enter(s.boss);
  $('#panel').innerHTML = `<div class="intro"><p class="foe-name" lang="ja">${rb(s)}</p><p>在<b>${placeOf(s)}</b>遇到了${s.zh}${s.boss ? '（頭目）' : ''}！</p>${traitIntro(s)}${s.lv > lv + 2 ? `<p class="warn">建議等級 ${s.lv}，你現在是 ${lv}</p>` : ''}<button class="main" id="goBtn">開始戰鬥</button></div>`;
  stand(look()); $('#goBtn').onclick = () => { Snd.fx('tap'); loop(b); };
  $('#goBtn').focus({ preventScroll: true });
}
const log = t => { $('#log').textContent = t; };
function hud() {
  const b = B, set = (id, v, m) => { $('#' + id).style.width = v / m * 100 + '%'; $(`#${id}t`).textContent = `${v} / ${m}`; };
  set('php', b.hp, b.max); set('fhp', b.foe, b.s.hp);
  const w = $('#weak'); if (w) w.style.display = style().id === 'genso' ? '' : 'none';
  $('#palpt').innerHTML = palPips(b.pal); $('#trait').textContent = traitHud(b);
  const q = $('#qi'), name = jobInfo().res;
  q.innerHTML = `${ja(name)} ` + Array.from({ length: RES_MAX }, (_, k) => `<i class="${k < b.res ? 'on' : ''}"></i>`).join('') + (b.boost > 1 ? '<em>蓄</em>' : '') + (b.shield ? '<em>護</em>' : '') + selfHud(b);
  q.setAttribute('aria-label', `${name} ${b.res} / ${RES_MAX}`);
}
function pop(side, text, cls = '') {
  const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  t.setAttribute('x', side === 'f' ? 268 : 88); t.setAttribute('y', 118); t.setAttribute('class', 'pop ' + cls); t.textContent = text;
  $('#fx').append(t); setTimeout(() => t.remove(), 1100);
}
const shout = t => { $('#panel').innerHTML = `<p class="shout" lang="ja">${t}</p>`; };

function nextQ(b, quick) {
  const mage = S.job === 'mage', z = Math.floor(b.g / 6) * 6, kana = b.gr ? [] : b.pool.filter(x => x.type === 'kana' && x.stage >= z);
  let p = b.pool;
  // 假名區：開頭兩題和限時快答只考假名，其餘和單字混著出
  if (kana.length) { const rest = p.filter(x => x.type !== 'kana'); p = quick || b.n < 2 || !rest.length || (S.easy && b.g < 5) || Math.random() > (S.easy && b.g === 5 ? .25 : mage ? .7 : .45) ? kana : rest; }
  const it = traitQ(b) || choose(p, b.recent, b.g);
  b.recent.push(it.id); if (b.recent.length > 4) b.recent.shift();
  b.n++;
  return makeQ(it, quick, mage);
}
async function put(b, mode, extra) {
  const q = traitCover(b, nextQ(b, mode === 'guard'), mode), r = await ask($('#panel'), q, DB.set.relax || S.easy ? {} : timing(q, mode, extra));
  if (B !== b) return new Promise(() => {});
  if (S.easy) r.fast = r.ok && !r.hint; // 沒有限時，改成不看提示就爆擊或完美格擋
  if (!r.ok || !r.hint) b.right[r.ok ? 'add' : 'delete'](r.it.id);
  if (!r.ok) b.wrong.set(r.it.id, r.it);
  const { each, miss } = style().rule; if (each) gain(b, r.ok ? each : -miss);
  traitAnswer(b, r); palCount(b, r); hud();
  return r;
}
const isHeavy = b => b.s.boss && (b.turn % 3 === 0 || (b.g === STAGES.length - 1 && b.foe < b.s.hp / 2 && b.turn % 2 === 0));
const costText = (s, res = jobInfo().res) => s.cost ? `${res} ${s.cost}${s.all ? '+' : ''}` : '不耗' + res;
const pickSkill = b => new Promise(done => {
  const p = $('#panel'), [s0, s1] = jobInfo().styles; let busy = false;
  const draw = () => {
    const mine = deck().skills, now = styleNo();
    p.innerHTML = `<div class="skills ${mine.length > 4 ? 'two' : ''}">${isHeavy(b) ? `<p class="warn">⚠ ${b.s.zh}正在蓄力，這回合要連擋兩次！</p>` : hasAlt() ? '' : '<p class="qh">選擇招式</p>'}
      ${hasAlt() ? `<button class="swap" data-swap ${b.swapped ? 'disabled' : ''} aria-label="目前是${style().zh}，換成${[s1, s0][now].zh}"><span class="${now ? '' : 'on'}">${s0.zh}</span><i>⇄</i><span class="${now ? 'on' : ''}">${s1.zh}</span></button>` : ''}
      ${mine.map(k => { const s = SKILLS[k], el = s.el && b.s.weak ? (s.el === b.s.weak ? ' <mark>弱點</mark>' : s.el === b.s.resist ? ' <mark class="no">抵抗</mark>' : '') : ''; return `<button data-k="${k}" ${b.res < s.cost || (b.ice && s.cost) ? 'disabled' : ''}><b lang="ja">${rb(s)}</b><span>${s.zh}${el}</span><em lang="ja">${costText(s)}</em></button>`; }).join('')}
      <div class="row pots">${POTIONS.map((x, i) => `<button data-pot="${i}" ${!S.pot[i] || b.drank || (i ? b.res >= RES_MAX : b.hp >= b.max) ? 'disabled' : ''}>${ja(x.jp)} ×${S.pot[i]}</button>`).join('')}</div></div>`;
  };
  draw();
  p.onclick = e => {
    const el = e.target.closest('button:enabled'); if (!el || busy) return;
    if (el.dataset.swap !== undefined) { // 換流派不花回合，每回合一次；資源和護身留著，蓄力會散掉
      const lost = b.boost > 1;
      busy = true; b.swapped = true; b.boost = 1; job().st = 1 - styleNo(); save(); hud(); draw();
      log(`換成${style().zh}！${lost ? '蓄好的力散掉了……' : ''}`);
      shiftStyle(b).then(() => { busy = false; });
      return;
    }
    if (el.dataset.k) { p.onclick = null; Snd.fx('tap'); return done(el.dataset.k); }
    if (el.dataset.pot === undefined) return; // 上一個畫面的按鈕點擊也會傳到這裡，要略過
    const i = +el.dataset.pot; // 喝藥不花回合，一回合一瓶
    S.pot[i]--; b.drank = true; Snd.fx('heal');
    if (i) gain(b, 3); else { const v = Math.min(b.max - b.hp, Math.round(b.max * .4)); b.hp += v; pop('p', '+' + v, 'heal'); }
    save(); hud(); draw();
  };
});

// 場上的精靈：攻擊答對後行動一次，答錯就不動。剛召喚的那回合已經出過手，從下一回合開始算 3 回合
async function spiritAct(b, ok) {
  const p = b.spirit; if (!p) return;
  p.on = !!p.ward && (ok || p.fresh); // 樹の精霊：這回合幫忙擋
  if (!ok || p.fresh || b.foe <= 0) return;
  const name = SKILLS[p.id].jp;
  await spiritMove(b, p, () => {
    if (p.atk) { const d = vary(myAtk() * p.atk); b.foe = Math.max(0, b.foe - d); pop('f', d); Snd.fx('hit'); log(`${name}追加一擊！`); }
    if (p.heal) { const v = Math.min(b.max - b.hp, Math.round(b.max * p.heal)); b.hp += v; if (v) pop('p', '+' + v, 'heal'); if (!p.atk) { Snd.fx('heal'); log(`${name}替你療傷！`); } }
    if (p.ward) { Snd.fx('block'); log(`${name}擋在你前面！`); }
    if (p.res) { gain(b, p.res); Snd.fx('heal'); log(`${name}分給你魔力！`); }
    hud();
  });
}
function spiritEnd(b) {
  const p = b.spirit; if (!p) return;
  if (p.fresh) p.fresh = false; else if (!--p.left) b.spirit = null;
  showSpirit(b);
}

async function loop(b) {
  const atk = myAtk();
  while (B === b) {
    b.turn++; b.drank = false; b.swapped = false;
    await traitTurn(b);
    /* 我方 */
    const key = await pickSkill(b), sk = SKILLS[key], spent = sk.all ? b.res : sk.cost, plus = 1 + .12 * (deck().up[key] || 0), rule = style().rule;
    b.res -= spent; b.ice = false; hud();
    let healed = false, good = false;
    for (let h = 0; h < (sk.hits || 1) && b.foe > 0; h++) {
      if (h) log('連擊！再一題！');
      const combo = rule.combo && !sk.all ? 1 + rule.combo * b.res : 1;
      const r = await put(b, h ? 'guard' : 'attack');
      const critX = rule.crit || 1.5, el = !sk.el || !b.s.weak ? 1 : sk.el === b.s.weak ? 1.4 : sk.el === b.s.resist ? .7 : 1;
      const spell = S.job === 'mage' && r.ok && /^(build|buildk|order)$/.test(r.kind) ? 1.15 : 1;
      const tr = sk.power ? traitHit(b, r) : { x: 1, t: '' }; // 硬殼、飄忽
      const d = sk.power ? vary(tr.x * atk * sk.power * (b.spirit && sk.echo || 1) * plus * combo * el * spell * b.boost * (sk.all ? spent : 1) * (r.ok ? (r.fast ? critX : 1) : .2)) : 0;
      if (sk.power && h === (sk.hits || 1) - 1) b.boost = 1; // 蓄力用在整套連擊
      shout(sk.jp + '！');
      await playMove(b, key, r.ok, h, sfx => {
        if (d) {
          log(!r.ok ? '招式走樣了……' : (r.fast ? '會心一擊！' : '命中！') + (el > 1 ? '打中弱點！' : el < 1 ? '被抵抗了……' : '') + (spell > 1 ? '咒文完美！' : '') + tr.t); traitCrack(b, r);
          Snd.fx(r.ok && sfx || (r.fast ? 'crit' : 'hit')); b.foe = Math.max(0, b.foe - d); pop('f', d, r.fast || el > 1 && r.ok ? 'crit' : '');
        } else { log(r.ok ? (sk.charge ? '蓄力完成！下一擊威力大增！' : '溫暖的光包圍全身！') : '沒有成功……'); Snd.fx(r.ok ? 'heal' : 'bad'); }
        hud();
      }, r.fast);
      good ||= r.ok; // 連擊只要答對一題，精靈就會幫忙
      if (r.ok) {
        if (b.burn) { b.burn = false; log('火熄滅了！'); }
        if (sk.heal && !healed) { healed = true; const v = Math.min(b.max - b.hp, Math.round(b.max * sk.heal * plus)); b.hp += v; if (v) pop('p', '+' + v, 'heal'); }
        if (sk.charge) b.boost = sk.charge * plus;
        if (sk.guard) b.shield = true;
        if (sk.weaken) { b.weak = 3; if (b.foe > 0) log(`${b.s.zh}變弱了！`); }
        if (sk.spirit) { b.spirit = { ...sk.spirit, id: key, left: 3, fresh: true }; showSpirit(b); }
        if (rule.base && !sk.cost) gain(b, rule.base);
        if (rule.hit && !h) gain(b, rule.hit[r.fast ? 1 : 0]);
      }
      hud(); await wait(b, 250);
    }
    await spiritAct(b, good); await palAct(b);
    if (b.foe <= 0) { await foeDown(b); return finish(b, true); }
    /* 敵方 */
    const heavy = isHeavy(b), foeAtk = b.s.atk * (b.spirit?.on ? 1 - b.spirit.ward : 1) * (b.weak > 0 ? .7 : 1) * (1 + .15 * b.rage);
    if (b.weak) b.weak--;
    log(heavy ? `${b.s.zh}使出「${b.s.heavy}」！連擋兩次！` : `${b.s.zh}攻過來了！${S.easy ? '答對就能格擋！' : '快格擋！'}`);
    if (heavy) await cutin(b, foeArt(b.s), '-20 -24 150 120', b.s.heavy, true);
    windup(b, heavy); await wait(b, 420);
    for (let h = 0; h < (heavy ? 2 : 1) && b.hp > 0 && b.foe > 0; h++) {
      if (h) { windup(b, heavy); await wait(b, 250); }
      const shield = b.shield, r = await put(b, 'guard', shield ? 4 : 0), cut = shield ? .5 : 1;
      shout(r.ok ? (r.fast ? '見切り！' : '受け流し！') : 'うわっ！');
      if (r.ok) {
        const counters = rule.counter;
        if (rule.guard) gain(b, rule.guard[r.fast ? 1 : 0]); traitBlock(b);
        await foeStrike(b, r, heavy, () => {
        const d = palCover(b, r.fast ? 0 : vary(foeAtk * .15 * cut * (rule.steady || 1)));
        b.hp = Math.max(0, b.hp - d); Snd.fx('block'); pop('p', r.fast ? '完美' : d, 'block');
        log(`${r.saw ? '看破幻術！' : ''}${r.fast ? '完美化解！' : '格擋成功！'}${counters ? '借力反擊！' : ''}`); hud();
        });
        if (counters && b.hp > 0) await counter(b, r.fast, () => { const c = vary(atk * (r.fast ? .6 : .3) * (shield ? 3 : 1)); b.foe = Math.max(0, b.foe - c); Snd.fx('hit'); pop('f', c); hud(); });
      } else {
        await foeStrike(b, r, heavy, () => {
        const miss = traitMiss(b), d = palCover(b, vary(foeAtk * miss.x * (heavy ? .8 : 1) * cut)); b.hp = Math.max(0, b.hp - d);
        Snd.fx('hurt'); pop('p', d, 'hurt'); log('沒擋住！' + miss.t); hud();
        });
      }
      await wait(b, 200);
      await palAct(b);
    }
    b.shield = false; spiritEnd(b); hud();
    if (b.hp <= 0) { await heroDown(b); return finish(b, false); }
    if (b.foe <= 0) { await foeDown(b); return finish(b, true); }
  }
}

function finish(b, win) {
  const first = !b.gr && !S.clear[b.g], ups = [];
  let xp = 0, gold = 0, stars = 0;
  if (win) {
    // 重打已過的關卡獎勵減半；等級還不到建議等級時（例如剛換職業）經驗照給
    const full1 = first || b.gr;
    stars = b.wrong.size <= 1 ? 3 : b.wrong.size <= 4 ? 2 : 1;
    xp = Math.round(b.s.xp * (full1 || job().lv < b.s.lv ? 1 : .5)); gold = Math.round(b.s.gold * (full1 ? 1 : .5));
    if (b.gr) b.right.forEach(id => { if (!b.wrong.has(id)) S.items[id][2] = 0; });
    else S.clear[b.g] = Math.max(S.clear[b.g], stars);
    S.gold += gold;
    bump(1); if (stars === 3 && today().c === 'star') bump(2);
    if (gainXp(xp)) { ups.push(`升到 Lv ${job().lv}！體力和攻擊力提高了`); if (allPoints()) ups.push(`有 ${allPoints()} 點技能點可以用`); if (hasAlt() && !job().met) ups.push(`新流派開放了：${jobInfo().styles[1].zh}！`); }
    if (first && b.s.boss && b.g < STAGES.length - 1) ups.push(`新的地區開放了：${ja(ZONES[b.s.zone + 1].jp)}`);
  }
  save(); B = null;
  const ws = [...b.wrong.values()], last = win && first && b.g === STAGES.length - 1, next = win && !b.gr && b.g < STAGES.length - 1;
  show('result', `<h1 lang="ja">${win ? '勝利！' : '敗北……'}</h1>
    <div class="big">${Art.icon(Art.hero(look()), '-10 -22 170 172')}</div>
    ${win ? `<p class="stars">${b.gr ? '雪恥成功' : '★'.repeat(stars) + '☆'.repeat(3 - stars)}</p><p>經驗 +${xp}　金幣 +${gold}</p>${b.gr ? '' : catchLine(b.g)}${ups.map(u => `<p class="up">${u}</p>`).join('')}${last ? `<p class="up">${ja('言霊')}全部回到了世界上。恭喜通關，你已經會假名、單字和基礎句型了！</p>` : ''}`
      : '<p>沒有失去任何東西。看一下剛才的內容，再試一次吧！</p>'}
    ${ws.length ? `<h3>剛才答錯的</h3><div class="wgrid ${ws.some(x => x.type === 'sent') ? 'one' : ''}">${ws.map(cellOf).join('')}</div>` : win ? '<p>全部答對，太厲害了！</p>' : ''}
    <div class="row"><button data-act="map">回地圖</button>${win && allPoints() ? '<button data-act="skills">學技能</button>' : ''}${win ? (next ? `<button class="main" data-act="stage" data-i="${b.g + 1}">下一關</button>` : '') : `<button class="main" data-act="${b.gr ? 'revenge' : 'fight'}" data-i="${b.g}">再挑戰</button>`}</div>`);
  Snd.fx(win ? 'win' : 'lose');
}
