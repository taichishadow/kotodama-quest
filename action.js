'use strict';
// 動作感：打擊停格、鏡頭、殘影、粒子、特寫，以及怪物的攻擊、主角的格擋、倒下。
// 這裡只管畫面，不影響傷害。開啟「減少動態效果」的裝置會跳過。
const HERO = [92, 178]; // 主角被打中的位置（場景座標）
const svgNode = (html, cls, home) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', cls); g.innerHTML = html; $(home)?.append(g); return g; };
const IN = 'cubic-bezier(.75,0,1,.7)', OUT = 'cubic-bezier(.1,.8,.3,1)';

/* ---------- 共用零件 ---------- */
// 讓關節照時間表動；撞擊前加速、撞擊後急停，其餘平滑
function moveParts(parts, ms, hit, fill = 'none') {
  const out = [];
  for (const sel in parts) {
    const rows = parts[sel], el = $(sel);
    if (el) out.push(el.animate(rows.map(([offset, transform], i) => { const end = rows[i + 1]?.[0]; return { offset, transform, easing: end !== undefined && Math.abs(end - hit) < .005 ? IN : offset >= hit && offset < hit + .1 ? OUT : 'ease-in-out' }; }), { duration: ms, fill }));
  }
  return out;
}
// 特效，格式同 moves.js 的 fx
function spawn([svg, from, to, a, z, ease, behind], ms) {
  const g = svgNode(svg, 'mv', behind ? '#bx' : '#fx');
  const time = { delay: from * ms, duration: Math.max(1, (to - from) * ms), fill: 'both' };
  // 淡入淡出分開算，才不會被移動的曲線一起加速
  const fade = g.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .75 }, { opacity: 0 }], time);
  fade.onfinish = () => g.remove();
  return [fade, g.animate([{ transform: a }, { transform: z }], { ...time, easing: ease || 'linear' })];
}
function particle(html, from, to, ms, delay = 0, ease = OUT) {
  const g = svgNode(html, 'pt', '#fx');
  g.animate([{ transform: from, opacity: 1 }, { opacity: 1, offset: .6 }, { transform: to, opacity: 0 }], { duration: Math.max(1, ms * SPEED), delay: delay * SPEED, fill: 'both', easing: ease }).onfinish = () => g.remove();
}
const SPARK = {
  hit: c => `<path d="M0 0h18" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
  fire: () => '<path d="M0-8q-7 8 0 14 7-6 0-14Z" fill="#ff9d3a" stroke="#e4572e" stroke-width="2"/>',
  water: () => '<circle r="5" fill="#bfeaff" stroke="#2f6fa8" stroke-width="2"/>',
  bolt: () => '<path d="M0 0l9-5-2 6 9-3" fill="none" stroke="#fff27a" stroke-width="4" stroke-linejoin="round"/>',
  petal: () => '<path d="M0 0q8-10 14 0-2 8-7 12-8-4-7-12Z" fill="#ffb7cf" stroke="#d8688f" stroke-width="2"/>',
  dark: () => '<circle r="6" fill="#4b3b78" stroke="#8f78d0" stroke-width="2"/>',
};
function sparks([x, y], kind, n, far, c = '#fff3cf') {
  for (let i = 0; i < n; i++) {
    const a = (i / n + Math.random() * .08) * 360, d = far * (.6 + Math.random() * .6);
    particle(SPARK[kind](c), `translate(${x}px,${y}px) rotate(${a}deg) translate(10px,0)`, `translate(${x}px,${y + 10}px) rotate(${a}deg) translate(${d}px,0) scale(.4)`, 360 + Math.random() * 200);
  }
}
const dust = x => [-1, 1, -.4].forEach((d, i) => particle('<circle r="8" fill="#fff" opacity=".75"/>', `translate(${x}px,236px) scale(.5)`, `translate(${x + d * 34}px,${226 - i * 6}px) scale(1.5)`, 380));
const veil = (c, o, ms) => svgNode(`<rect x="-60" y="-60" width="480" height="380" fill="${c}"/>`, '', '#fx').animate([{ opacity: o }, { opacity: 0 }], { duration: Math.max(1, ms * SPEED), fill: 'both' }).onfinish = e => e.target.effect.target.remove();
// 鏡頭：[x, y] 是對準的點
function camera([x, y], zoom, ms, hold = .3) {
  const c = $('#cam'); if (!c) return;
  c.style.transformOrigin = `${x}px ${y}px`;
  c.animate([{ transform: 'scale(1)' }, { transform: `scale(${zoom})`, offset: .12, easing: 'ease-out' }, { transform: `scale(${zoom})`, offset: .12 + hold }, { transform: 'scale(1)' }], { duration: Math.max(1, ms * SPEED), easing: 'ease-out' });
}
const shake = (p, ms = 300) => $('.scene svg')?.animate([0, -1, .85, -.6, .4, 0].map(x => ({ transform: `translate(${x * p}px,${Math.abs(x) * p * .6}px) scale(${1 + p * .008})` })), { duration: Math.max(1, ms * SPEED) });
const flashOn = (id, v = 2.4) => $(id)?.animate([{ filter: `brightness(${v}) saturate(.4)` }, { filter: 'none' }], { duration: Math.max(1, 200 * SPEED) });
// 集中線
const LINES = `<g fill="#fff" opacity=".75">${Array.from({ length: 18 }, (_, i) => { const a = i * 20 + (i % 3) * 5, r = 70 + (i % 4) * 14; return `<path transform="rotate(${a})" d="M${r} 0L330-5V5Z"/>`; }).join('')}</g>`;
const rays = ([x, y], ms = 260) => particle(LINES, `translate(${x}px,${y}px) scale(1.25)`, `translate(${x}px,${y}px) scale(.95)`, ms);
// 殘影：把主角現在的姿勢複製一份，淡出
function ghost(c) {
  const p = $('#p'); if (!p) return;
  const g = svgNode('', 'ghost', '#bx'), k = p.cloneNode(true), from = [p, ...p.querySelectorAll('.upper,.legs,.arm,.armB')], to = [k, ...k.querySelectorAll('.upper,.legs,.arm,.armB')];
  from.forEach((e, i) => { const s = getComputedStyle(e); to[i].style.transform = s.transform; to[i].style.transformOrigin = s.transformOrigin; to[i].style.transformBox = s.transformBox; to[i].style.animation = 'none'; });
  k.removeAttribute('id'); k.removeAttribute('class'); g.setAttribute('transform', 'translate(28 92)'); g.append(k);
  if (c) g.style.filter = `drop-shadow(0 0 5px ${c})`;
  g.animate([{ opacity: .5 }, { opacity: 0 }], { duration: Math.max(1, 300 * SPEED), fill: 'both' }).onfinish = () => g.remove();
}
const later = (b, ms, fn) => setTimeout(() => { if (B === b && $('#fx')) fn(); }, ms * SPEED);
// 停格：打中的瞬間全部靜止一下
async function hitStop(b, list, ms) {
  const run = list.filter(a => a.playState === 'running');
  run.forEach(a => a.pause()); await wait(b, ms); run.forEach(a => { if (a.playState === 'paused') a.play(); });
}
// 特寫橫幅：奧義和頭目大招
async function cutin(b, art, box, name, foe) {
  if (calm.matches) return;
  const d = document.createElement('div');
  d.className = 'cutin' + (foe ? ' foe' : ''); d.style.setProperty('--t', `${800 * SPEED}ms`);
  d.innerHTML = `<i></i>${Art.icon(art, box)}<b lang="ja">${name}</b>`; d.setAttribute('aria-hidden', 'true');
  $('.scene').append(d); Snd.fx(foe ? 'hurt' : 'magic');
  await wait(b, 800); d.remove();
}

/* ---------- 主角出招 ---------- */
const moveKind = key => ({ fire: 'fire', water: 'water', bolt: 'bolt' }[SKILLS[key].el] || (key === 'midare' ? 'petal' : key === 'ryusei' ? 'fire' : key === 'izumisei' ? 'water' : key === 'tsuru' || key === 'seireio' ? 'petal' : 'hit'));
const AURA = { taichi: '#8fd6ff', hakkyoku: '#ff9a4a', katana: '#ffd76a', naginata: '#5fd8d0', genso: '#c9a6ff', seirei: '#8df0a8' };
const styleId = o => JOBS[o.job].styles[o.st || 0].id, auraOf = key => AURA[JOBS[SKILLS[key].job].styles[SKILLS[key].st].id];
// 擺出流派的站姿；會兩種流派的職業再加一圈光暈
function stand(o) {
  const id = styleId(o), s = STANCE[id] || STAND;
  for (const k of ['u', 'a', 'b', 'l']) $(JOINT[k]).style.transform = s === STAND ? '' : k === 'l' ? legs(s.l) : at(...s[k]);
  $('#p .motes')?.remove(); if (id === 'seirei') svgNode(MOTES, 'motes', '#p');
  $('#p').style.filter = JOBS[o.job].styles[1] ? `drop-shadow(0 0 3px ${AURA[id]})` : '';
}
// 換流派：轉一圈，轉到側面時換成新的架式
async function shiftStyle(b) {
  const o = look(), c = AURA[styleId(o)], swap = () => { $('#p').innerHTML = Art.hero(o); stand(o); };
  if (calm.matches) { swap(); return wait(b, 200); }
  Snd.fx('slash'); moveParts({ '#p': [[0, at(0)], [.35, at(0, -16, 0, sc(.06, 1.06))], [.7, at(0, 0, 0, sc(1.1, .88))], [1, at(0)]] }, 480 * SPEED, .7);
  spawn([ring(88, 236, 46, c, 8), .3, 1, at(0, 0, 0, sc(.3, .1)), at(0, 0, 0, sc(1.7, .34))], 480 * SPEED);
  await wait(b, 170); swap();
  await wait(b, 170); dust(88); sparks([88, 180], 'hit', 8, 70, c); pop('p', style().zh);
  await wait(b, 160);
}
// 播放招式，打中時呼叫 onHit，整套做完才回來。答錯時 ok=false，動作一樣但沒有力道。crit 是會心一擊
async function playMove(b, key, ok, h, onHit, crit) {
  const m = Moves[key](ok ? 1 : .15, h), sk = SKILLS[key], big = sk.ult;
  if (calm.matches) { await wait(b, 250); onHit(m.sfx); return wait(b, 750); }
  if (big && ok) await cutin(b, Art.hero(b.look || look()), FACE, sk.jp);
  const ms = Math.max(1, m.ms * SPEED), list = [...moveParts(m.parts, ms, m.hit), ...m.fx.flatMap(x => spawn(x, ms))];
  // 位移快的時候留下殘影和塵土
  const path = m.parts['#p'].map(([t, s]) => [t, parseFloat(s.slice(10))]);
  path.forEach(([t, x], i) => {
    const [t0, x0] = path[i - 1] || [t, x];
    if (m.trail || Math.abs(x - x0) < 26 || t - t0 > .25 || t0 > m.hit) return;
    later(b, m.ms * t0, () => dust(HERO[0] + x0));
    [.35, .6, .85].forEach(f => later(b, m.ms * (t0 + (t - t0) * f), () => ghost(auraOf(key))));
  });
  m.trail?.forEach(t => later(b, m.ms * t, () => ghost(auraOf(key))));
  m.taps?.forEach(([t, x, y]) => later(b, m.ms * t, () => { sparks([x, y], 'hit', 4, 34, '#fff3cf'); shake(2.5, 90); Snd.fx('tap'); }));
  await wait(b, m.ms * m.hit); onHit(m.sfx);
  if (ok && sk.power) {
    const kind = moveKind(key), heavy = big || m.quake;
    sparks(FOE, kind, crit ? 14 : 8, crit ? 95 : 62, '#ffe26a'); flashOn('#f');
    if (crit || heavy) { rays(FOE, heavy ? 340 : 240); camera(FOE, heavy ? 1.2 : 1.12, 520); }
    if (m.quake) shake(heavy ? 10 : 7, 360); else if (crit) shake(5, 220);
    await hitStop(b, list, heavy ? 130 : crit ? 90 : 45);
  }
  await wait(b, m.ms * (1 - m.hit));
}

/* ---------- 怪物的攻擊 ---------- */
// 每種造型一套：f 是身體的動作 [時間, x, y, 角度, 縮放]，往左是負的，-112 剛好碰到主角；hit 是打中的時間
const go = (svg, t, u, x, y, x2, y2, r = 0, s = 1, s2 = s, ease) => [svg, t, u, at(x, y, 0, sc(s)), at(x2, y2, r, sc(s2)), ease];
const ball = (c, e, r = 13) => `<circle r="${r}" fill="${c}" stroke="${e}" stroke-width="3"/><circle cx="${-r * .3}" cy="${-r * .3}" r="${r * .3}" fill="#fff" opacity=".8"/>`;
const claw = c => `<path d="M118 120Q90 170 66 226M140 128Q112 178 92 234M96 116Q70 160 46 210" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`;
const SHOOT = 'cubic-bezier(.05,.9,.1,1)'; // 一瞬間伸到底
const puff = (x, y) => cloud(x, y);
const twister = c => [0, 1, 2, 3, 4].map(i => `<ellipse cx="0" cy="${44 - i * 24}" rx="${14 + i * 9}" ry="${7 + i * 1.5}" fill="none" stroke="${c[i % c.length]}" stroke-width="9" stroke-dasharray="${40 + i * 14} 10"/>`).join('');
const word = (t, c = '#fff') => `<text text-anchor="middle" dominant-baseline="central" font-size="34" font-weight="900" fill="${c}" stroke="#2b2440" stroke-width="6" paint-order="stroke" lang="ja">${t}</text>`;
const STRIKE = {
  // 提灯：舌頭像鞭子甩出
  chochin: () => ({ ms: 800, hit: .44, f: [[.24, 16, 0, 10], [.44, -30, 0, -14], [.62, -26, 0, -10]], fx: [['<path d="M252 196Q190 120 100 180q-16 10-4 18Q190 160 246 214Z" fill="#ff7c8f" stroke="#2b2440" stroke-width="3"/>', .34, .78, at(70, 0, 0, sc(.08, .6)), at(0, 0, 0, sc(1)), SHOOT]] }),
  // から傘：彈起旋轉，像陀螺一樣砸下
  kasa: () => ({ ms: 950, hit: .58, f: [[.16, 0, 0, 0, sc(1.15, .75)], [.38, -50, -90, 200], [.58, -108, -6, 360], [.7, -84, -20, 360]], turn: 360, fx: [go(ring(0, 0, 40, '#c9a6ff', 6), .2, .56, 260, 100, 110, 160, 360, .6, 1.2)] }),
  // 化け猫：撲上來三道爪痕
  neko: () => ({ ms: 800, hit: .5, f: [[.22, 18, 0, 6, sc(1.1, .82)], [.4, -70, -44, -16], [.5, -104, 0, -8], [.68, -92, 0, 4]], fx: [[claw('#fff'), .44, .74, at(10, -14), at(-6, 10)]] }),
  // 河童：縮進殼裡打滾撞過來
  kappa: () => ({ ms: 950, hit: .56, f: [[.2, 16, 0, 0, sc(1.1, .8)], [.3, 10, 8, -60, sc(.85)], [.56, -106, 6, -720, sc(.85)], [.72, -70, -26, -720]], turn: -720, fx: [0, 1, 2].map(i => go(ball('#bfeaff', '#2f6fa8', 7), .3 + i * .07, .6 + i * .07, 230 - i * 40, 226, 200 - i * 40, 190)) }),
  // 一つ目小僧：大眼射出光束
  kozo: () => ({ ms: 950, hit: .5, f: [[.34, 8, 0, 6, sc(1.06)], [.5, 20, 0, 10], [.74, 16, 0, 8]], fx: [go(ring(0, 0, 30, '#ffe26a', 6), .04, .4, 262, 148, 262, 148, 0, 1.6, .2), ['<path d="M250 140L40 160v34L250 156Z" fill="#fff6c9" stroke="#ffcb3a" stroke-width="4"/>', .43, .82, at(100, 0, 0, sc(.05, .6)), at(0, 0, 0, sc(1, 1.25)), SHOOT]] }),
  // 天狗：扇出旋風，捲著樹葉
  tengu: () => ({ ms: 1050, hit: .6, f: [[.2, 14, -18, 12], [.34, -18, -26, -14], [.6, -6, -30, -4], [.8, 0, -14, 0]], fx: [go(twister(['#d6f5dd', '#8fd0a0', '#fff']), .24, .86, 220, 170, 84, 170, 0, .7, 1.3), ...[0, 1, 2, 3, 4].map(i => go('<path d="M0-9q10 9 0 18-10-9 0-18Z" fill="#4f9d5d" stroke="#2b2440" stroke-width="2"/>', .28 + i * .05, .72 + i * .05, 230, 130 + i * 20, 60 + i * 10, 220 - i * 26, 540))] }),
  // 鬼火：三連火球
  onibi: blue => ({ ms: 950, hit: .5, f: [[.16, 10, 0, 6, sc(1.1, .9)], [.3, -10, -14, -8], [.44, 4, -6, 4], [.58, -10, -14, -8], [.74, 0, -6]], fx: [0, 1, 2].map(i => go(tintFlame(blue), .2 + i * .11, .54 + i * .11, 240, 150 + i * 12, 96, 172 + i * 6, -100, .5, 1)) }),
  // 一反木綿：拉長身體纏繞
  momen: dark => ({ ms: 1000, hit: .54, f: [[.2, 18, -12, 14], [.42, -70, -36, -30, sc(1.3, .8)], [.54, -106, -8, -8, sc(1.2, .9)], [.74, -98, -4, 8]], fx: [0, 1, 2].map(i => [`<ellipse cx="92" cy="${140 + i * 30}" rx="46" ry="12" fill="none" stroke="${dark ? '#8f83b8' : '#fdfaf0'}" stroke-width="11"/>`, .46 + i * .05, .86, at(50, -20, 20, sc(1.5)), at(0, 0, 0, sc(.85))]) }),
  // 塗り壁：高高跳起，整面牆壓下來
  kabe: () => ({ ms: 1150, hit: .62, quake: 10, f: [[.18, 0, 0, 0, sc(1.1, .82)], [.44, -80, -96, -6], [.62, -104, 0, -4, sc(1.14, .84)], [.78, -100, 0, 0]], fx: [[ring(92, 236, 44, '#fff3cf', 8), .62, .86, at(0, 0, 0, sc(.3, .1)), at(0, 0, 0, sc(2.2, .35))], ...[0, 1, 2, 3].map(i => go('<path d="M-9 0l9-8 9 8-9 8Z" fill="#b3a893" stroke="#2b2440" stroke-width="2"/>', .62, .94, 92, 222, 32 + i * 40, 140 + i % 2 * 26, 200))] }),
  // 分福茶釜：旋轉潑出滾燙的茶
  chagama: () => ({ ms: 1000, hit: .56, f: [[.2, 10, 0, 10], [.42, -20, -24, -360], [.56, -30, -14, -380], [.74, -14, 0, -360]], turn: -360, fx: [...[0, 1, 2, 3].map(i => go(ball('#a8d86a', '#4f7a2a', 9 + i % 2 * 4), .32 + i * .04, .6 + i * .04, 236, 150, 78 + i * 12, 158 + i * 14)), [puff(92, 150), .56, .96, at(0, 20, 0, sc(.5)), at(0, -34, 0, sc(1.3))]] }),
  // 海坊主：巨浪掃過
  umi: () => ({ ms: 1150, hit: .58, quake: 7, f: [[.24, 8, 14, 0, sc(1.08, .86)], [.42, -12, -22, -8, sc(.95, 1.1)], [.58, -20, 0, -10], [.8, -8, 0]], fx: [['<path d="M0 90Q6-10 90-20 50 6 74 30q50 30 130 34v36H0Z" fill="#6fb7e0" stroke="#2f6fa8" stroke-width="4"/><path d="M18 78Q26 20 72 2M44 84q0-30 24-44" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>', .26, .9, at(230, 160, 0, sc(.8, .3)), at(-40, 140, 0, sc(1.1))]] }),
  // 鬼：跳起來揮鐵棒砸地
  oni: () => ({ ms: 1100, hit: .58, quake: 12, f: [[.2, 20, 0, 14, sc(1.06, .9)], [.42, -60, -74, 20], [.58, -86, 0, -24], [.76, -82, 0, -18]], fx: [['<path d="M214 70Q110 70 84 222 150 150 214 70Z" fill="#ffd9a8" stroke="#ff8a3c" stroke-width="3"/>', .46, .74, at(10, -14), at(-6, 8)], ['<path d="M30 236l20-9 16 10 24-12 18 12 24-10 20 9-24 12-34 3-34-2Z" fill="#ffb03a" stroke="#8a4a1a" stroke-width="3"/>', .58, .94, at(0, 0, 0, sc(.3, 1)), at(0, 0, 0, sc(1.4, 1.1))]] }),
  // 達磨：滾過來撞，再彈開
  daruma: () => ({ ms: 1000, hit: .54, quake: 6, f: [[.16, 18, 0, 24], [.3, 22, 0, 30], [.54, -106, 0, -360], [.7, -56, -40, -400], [.84, -20, 0, -360]], turn: -360, fx: [0, 1, 2].map(i => [puff(210 - i * 42, 226), .34 + i * .06, .66 + i * .06, at(0, 6, 0, sc(.3)), at(16, -10, 0, sc(.8))]) }),
  // 狸：葉子一變，從天而降
  tanuki: () => ({ ms: 1200, hit: .66, quake: 9, f: [[.14, 0, 0, 0, sc(1.1, .85)], [.24, 0, -20, 0, sc(.05)], [.44, -106, -150, 0, sc(.05)], [.5, -106, -130, 0, sc(1.2)], [.66, -106, -4, 0, sc(1.25, .8)], [.82, -60, -16, 0]], fx: [[puff(262, 180), .16, .46, at(0, 0, 0, sc(.5)), at(0, -10, 0, sc(2))], [puff(100, 70), .42, .66, at(0, 0, 0, sc(.5)), at(0, -10, 0, sc(1.8))], [ring(92, 236, 44, '#fff3cf', 8), .66, .9, at(0, 0, 0, sc(.3, .1)), at(0, 0, 0, sc(2, .35))]] }),
  // 狐：化成狐火消失，瞬間出現在眼前
  fox: () => ({ ms: 1050, hit: .6, f: [[.18, 0, -6, 0, sc(1.05)], [.28, 0, -10, 0, sc(0)], [.44, -96, -20, 0, sc(0)], [.52, -84, -18, 12, sc(1.1)], [.6, -108, 0, -18], [.76, -94, 0, -6]], fx: [...[0, 1, 2].map(i => go(tintFlame(true), .18 + i * .03, .5, 240 + i * 22, 190 - i * 26, 130 + i * 18, 190 - i * 24, 0, .5, .8)), [claw('#a8e6ff'), .55, .82, at(8, -12), at(-6, 8)]] }),
  // 座敷童子：手鞠球彈過來
  warashi: () => ({ ms: 950, hit: .6, f: [[.2, 10, 0, 10], [.3, -12, -18, -10], [.46, 0, 0], [.6, 0, -14, 6], [.74, 0, 0]], fx: [[`<g>${ball('#e4572e', '#2b2440', 18)}<path d="M-18 0q18-12 36 0M0-18q-12 18 0 36" fill="none" stroke="#ffe26a" stroke-width="4"/></g>`, .26, .72, at(240, 130), at(70, 176, -720), 'cubic-bezier(.3,0,.7,1)']] }),
  // 雪女：暴風雪和冰錐
  yuki: () => ({ ms: 1100, hit: .56, f: [[.24, 6, -14, 6], [.44, -14, -24, -10], [.7, -12, -22, -8]], fx: [...[0, 1, 2, 3].map(i => go('<path d="M-26 0l34-9 18 9-18 9Z" fill="#d4f2ff" stroke="#4f9fcc" stroke-width="3"/>', .3 + i * .06, .58 + i * .06, 240, 118 + i * 22, 92, 146 + i * 18)), ...[0, 1, 2, 3, 4, 5].map(i => go('<path d="M0-9V9M-8-5L8 5M-8 5L8-5" stroke="#fff" stroke-width="3"/>', .2 + i * .04, .8 + i * .03, 320, 60 + i * 30, 10 + i * 8, 100 + i * 26, 360))] }),
  // 烏天狗：射出羽毛，同時俯衝
  karasu: () => ({ ms: 950, hit: .58, f: [[.24, 30, -60, 16], [.4, 20, -74, 10], [.58, -108, -6, -26], [.74, -84, -40, -6]], fx: [0, 1, 2, 3].map(i => go('<path d="M-22 0q20-10 40 0-20 10-40 0Z" fill="#3d3858" stroke="#8f83b8" stroke-width="2"/>', .28 + i * .05, .56 + i * .05, 260, 70 + i * 16, 84 + i * 8, 150 + i * 18, -30)) }),
  // 九尾：九團狐火扇形齊射
  kyubi: () => ({ ms: 1250, hit: .6, quake: 8, f: [[.3, 8, -10, 0, sc(1.1)], [.44, -16, -16, -6, sc(1.06)], [.72, -10, -8]], fx: Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * 20 * Math.PI / 180; return go(tintFlame(i % 2 > 0), .12 + i * .02, .6 + i * .03, 262 + Math.sin(a) * 76, 150 - Math.cos(a) * 76, 92 + (i - 4) * 5, 176 + (i % 3) * 8, 0, .5, .9, 'cubic-bezier(.8,-.1,.9,.6)'); }) }),
  // 言喰い：噴出文字的洪流
  koto: () => ({ ms: 1250, hit: .52, quake: 10, f: [[.3, 22, -6, 12, sc(1.08)], [.5, -24, 0, -8, sc(1.06)], [.78, -18, 0, -5]], fx: [go(ring(0, 0, 34, '#c9a6ff', 7), .04, .42, 200, 160, 200, 160, 0, 1.8, .2), ['<path d="M214 150L20 124v92L214 176Z" fill="#8f5fe0" opacity=".75" stroke="#e4d4ff" stroke-width="4"/>', .44, .86, at(95, 0, 0, sc(.05, .5)), at(0, 0, 0, sc(1, 1.1)), SHOOT], ...['言', '葉', 'あ', '霊', 'ア'].map((t, i) => go(word(t), .42 + i * .05, .76 + i * .05, 210, 160, 50 + i * 12, 130 + i * 20, -200, .5, 1.1))] }),
  // 復讐の影：黑影伸出利爪
  revenge: () => ({ ms: 900, hit: .5, f: [[.24, 14, 0, 0, sc(1.1, .86)], [.5, -84, -10, -10, sc(1.12)], [.7, -74, 0, -6]], fx: [[claw('#8f78d0'), .42, .76, at(14, -18), at(-8, 12)], ...['？', '？'].map((t, i) => go(word(t, '#c9a6ff'), .2 + i * .08, .6, 250, 120 + i * 40, 110, 140 + i * 30, -40))] }),
};
const tintFlame = blue => blue ? flame(0, 0).replace('#ff7a3c', '#58b8e8').replace('#ffd35a', '#d4f4ff') : flame(0, 0);
const strikeOf = b => STRIKE[b.s.foe](b.s.foe === 'onibi' || b.s.foe === 'momen' ? !!b.s.tint : undefined);

// 蓄力：答題時一直保持威嚇的姿勢
function windup(b, heavy) {
  dropHold(b);
  if (calm.matches) return;
  const s = heavy ? 1.12 : 1.04, t = (x, y) => at(14 + x, 0, 7, sc(s + y, s - y * 2));
  b.hold = [$('#f').animate([{ transform: at(0) }, { transform: t(0, 0), easing: 'ease-out' }], { duration: Math.max(1, 320 * SPEED), fill: 'forwards' }),
    $('#f').animate([{ transform: t(0, 0) }, { transform: t(-2, .02) }], { delay: 320 * SPEED, duration: heavy ? 110 : 260, iterations: Infinity, direction: 'alternate' })];
  const c = heavy ? '#ff5a4a' : '#ffb37a';
  [0, 1].forEach(i => spawn([ring(262, 184, 62, c, heavy ? 8 : 5), i * .25, .7 + i * .25, at(0, 0, 0, sc(1.5)), at(0, 0, 0, sc(.3)), 0, true], 560 * SPEED));
}
function dropHold(b) { b.hold?.forEach(a => a.cancel()); b.hold = null; }

// 格擋姿勢，每個流派不同
const GUARD = {
  taichi: { a: [6, 0, -46], b: [34, 0, -130], fx: '<g fill="none" stroke-width="7" stroke-linecap="round"><path d="M0-34a34 34 0 0 1 0 68" stroke="#fff"/><path d="M0 34a34 34 0 0 1 0-68" stroke="#5fb0ff"/></g>', spin: 400, c: '#8fd6ff' },
  hakkyoku: { a: [-2, -4, -78], b: [26, -8, -150], fx: '<path d="M-16-40L16-40 40-16V16L16 40-16 40-40 16V-16Z" fill="#ff9a4a44" stroke="#ffd0a0" stroke-width="6"/><path d="M-22-22L22 22M22-22L-22 22" stroke="#fff" stroke-width="6" stroke-linecap="round"/>', spin: 22, c: '#ffb070' },
  katana: { a: [-4, -2, -58], b: [26, -8, -120], fx: '<path d="M-6-44L8 0-6 44M-22-20L26 22M-22 20L26-22" fill="none" stroke="#fff3cf" stroke-width="6" stroke-linecap="round"/>', spin: 20, c: '#ffe26a' },
  naginata: { a: [2, -6, -34], b: [34, -6, -110], fx: '<g fill="none" stroke-linecap="round"><circle r="42" stroke="#7fe6dd" stroke-width="8" stroke-dasharray="70 18"/><circle r="27" stroke="#fff" stroke-width="4" stroke-dasharray="36 20"/></g>', spin: 540, c: '#7fe6dd' },
  genso: { a: [10, -4, -6], b: [30, 0, -110], fx: '<path d="M0-46L38-23V23L0 46-38 23V-23Z" fill="#c9a6ff55" stroke="#e4d4ff" stroke-width="6"/><path d="M0-26L22-13V13L0 26-22 13V-13Z" fill="none" stroke="#fff" stroke-width="3"/>', spin: 30, c: '#c9a6ff' },
  seirei: { a: [6, -10, -30], b: [10, -4, 120], fx: `<circle r="40" fill="#8df0a833" stroke="#d6ffe0" stroke-width="4"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((r, i) => `<path transform="rotate(${r})" d="M-8-40Q4-56 16-40 4-32-8-40Z" fill="${i % 2 ? '#a8e08a' : '#6fc46a'}" stroke="#2b2440" stroke-width="2"/>`).join('')}`, spin: 200, c: '#8df0a8' },
};
// 怪物真的打過來。打中的瞬間呼叫 onHit（算傷害），r 是剛才那題的結果
async function foeStrike(b, r, heavy, onHit) {
  dropHold(b);
  if (calm.matches) { onHit(); return wait(b, 500); }
  const m = strikeOf(b), len = m.ms * (heavy ? 1.1 : 1), ms = Math.max(1, len * SPEED);
  // 會翻滾的繞著身體中心轉，不然會鑽進地底
  const how = m.turn ? (x, y = 0, r = 0, z = '') => at(x, y - 72, r, `translate(0px,72px) ${z}`) : at;
  const rows = [[0, how(14, 0, 7, sc(1.04))], ...m.f.map(([t, ...x]) => [t, how(...x)]), [1, how(0, 0, m.turn || 0)]];
  const list = [...moveParts({ '#f': rows }, ms, m.hit), ...m.fx.flatMap(x => spawn(x, ms))];
  const id = style().id, gd = GUARD[id], pre = Math.min(160, len * m.hit);
  await wait(b, len * m.hit - pre);
  if (r.ok) {
    const back = r.fast ? 4 : -16;
    const parts = pose([[.16, { p: [-6, 0, 0, sc(1.05, .95)], a: gd.a, b: gd.b, l: 1.45 }], [.34, { p: [back], u: [0, 0, r.fast ? 8 : -8] }], [.66, { p: [back * .6], u: [0] }]], {}, STANCE[id]);
    delete parts['#f']; // 敵人正在出招，不要動到牠
    list.push(...moveParts(parts, 760 * SPEED, .16));
  }
  await wait(b, pre); onHit();
  const spot = [132, 172];
  if (r.ok) {
    particle(gd.fx, `translate(${spot[0]}px,${spot[1]}px) scale(.5)`, `translate(${spot[0]}px,${spot[1]}px) rotate(${gd.spin}deg) scale(${r.fast ? 1.5 : 1.1})`, 480);
    sparks(spot, 'hit', r.fast ? 12 : 6, r.fast ? 80 : 44, gd.c);
    if (r.fast) { rays(spot, 300); camera(spot, 1.16, 560); flashOn('#p', 1.8); }
    shake(r.fast ? 4 : 3, 180);
    await hitStop(b, list, r.fast ? 120 : 50);
    if (r.fast) list.push(...moveParts({ '#f': [[0, at(-40, -10, 0)], [.3, at(26, -26, 18)], [1, at(0)]] }, 420 * SPEED, .3)); // 完美格擋把牠彈開
  } else {
    sparks(HERO, 'hit', heavy ? 12 : 8, 64, '#ff8e7d'); flashOn('#p'); veil('#c0202a', .3, 240); shake(heavy ? 13 : m.quake || 8, 360);
    if (heavy) { rays(HERO, 300); camera(HERO, 1.16, 520); }
    moveParts({ '#p': [[0, at(0)], [.16, at(-38, -8, -18)], [.34, at(-34, 0, -10)], [.6, at(-22, 0, -4)], [1, at(0)]] }, 620 * SPEED, .16);
    await hitStop(b, list, heavy ? 110 : 60);
  }
  if (m.quake && r.ok) shake(m.quake * .5, 240);
  await wait(b, Math.max(300, len * (1 - m.hit)));
}
// 太極的借力反擊：順勢一掌
async function counter(b, strong, onHit) {
  if (calm.matches) { onHit(); return wait(b, 300); }
  const list = moveParts(pose([[.2, { p: [-8], a: [-16, 4, 20], b: [20, 4, -90], l: 1.3 }], [.42, { p: [CLOSE + 4], u: [0, 0, 14], a: [12, 0, -6], b: [44, 2, -116], l: 1.6 }], [.54, { f: [strong ? 34 : 20, -6, 14] }], [.72, { f: [14, 0, 4] }]]), 620 * SPEED, .42);
  [.28, .36].forEach(t => later(b, 620 * t, () => ghost(AURA.taichi)));
  await wait(b, 620 * .42); onHit();
  sparks(FOE, 'hit', strong ? 10 : 6, 60, '#8fd6ff'); flashOn('#f'); if (strong) rays(FOE, 220);
  spawn([ring(...FOE, 34, '#8fd6ff', 7), 0, 1, at(0, 0, 0, sc(.3)), at(0, 0, 0, sc(1.8))], 320 * SPEED);
  await hitStop(b, list, strong ? 70 : 40); await wait(b, 620 * .58);
}
// 場上的精靈，停在主角左後方，下面的點是還剩幾回合
const SEAT = [32, 128];
function showSpirit(b) {
  const p = b.spirit, old = $('#spirit');
  if (!p) { if (old) { old.id = ''; old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: Math.max(1, 400 * SPEED), fill: 'both' }).onfinish = () => old.remove(); } return; }
  if (old?.dataset.k !== p.id) {
    old?.remove(); if (!$('#fx')) return;
    const g = svgNode(`<g transform="translate(${SEAT})"><g class="body"><g class="idle late">${spiritArt(p.id, p.atk && p.heal ? .9 : .95)}</g></g><g class="left"></g></g>`, '');
    g.id = 'spirit'; g.dataset.k = p.id; $('#fx').before(g);
    if (!calm.matches) { g.querySelector('.body').animate([{ transform: 'translate(60px,40px) scale(.1)' }, { transform: 'translate(0,-6px) scale(1.2)', offset: .7 }, { transform: 'none' }], { duration: Math.max(1, 420 * SPEED), easing: 'ease-out' }); sparks(SEAT, 'hit', 6, 30, AURA.seirei); }
  }
  $('#spirit .left').innerHTML = [0, 1, 2].map(i => `<circle cx="${i * 11 - 11}" cy="33" r="4" fill="${i < p.left ? '#ffe26a' : '#fff'}" stroke="#2b2440" stroke-width="2"/>`).join('');
}
// 精靈出手：攻擊飛過去撞，治療和魔力灑光，守護擋到前面
async function spiritMove(b, p, onHit) {
  const s = $('#spirit .body');
  if (calm.matches || !s) { onHit(); return wait(b, 400); }
  const run = (rows, ms) => s.animate(rows.map(([offset, t, easing = 'ease-in-out']) => ({ offset, transform: t, easing })), { duration: Math.max(1, ms * SPEED) });
  if (p.atk) {
    const [x, y] = [FOE[0] - SEAT[0], FOE[1] - SEAT[1]], list = [run([[0, at(0)], [.22, at(-8, -14, -14), IN], [.46, at(x - 20, y, 14, sc(1.2)), OUT], [.64, at(x - 60, y - 70, -10)], [1, at(0)]], 800)];
    await wait(b, 800 * .46); onHit(); sparks(FOE, 'hit', 8, 56, AURA.seirei); flashOn('#f'); shake(3, 160);
    if (p.heal) healFx(0).forEach(x => spawn(x, 620 * SPEED));
    await hitStop(b, list, 50); return wait(b, 800 * .54);
  }
  const spot = p.ward ? at(104, 50, 0, sc(1.3)) : at(62, -34, 0, sc(1.15));
  run([[0, at(0)], [.35, spot], [.7, spot], [1, at(0)]], 820); await wait(b, 820 * .36); onHit();
  if (p.heal) { healFx(0).forEach(x => spawn(x, 620 * SPEED)); sparks([88, 110], 'water', 7, 46); }
  if (p.res) { [0, .2, .4].forEach((t, i) => spawn([ring(88, 150, 44, ['#ffe26a', '#fff6cf', '#ffe26a'][i], 5), t, t + .6, at(0, -60, 0, sc(1, .3)), at(0, 76, 0, sc(.8, .25))], 620 * SPEED)); sparks(HERO, 'hit', 8, 52, '#ffe88a'); }
  if (p.ward) particle(GUARD.seirei.fx, 'translate(132px,168px) scale(.4)', 'translate(132px,168px) rotate(90deg) scale(1.3)', 560);
  await wait(b, 820 * .64);
}
// 夥伴出手
async function palMove(b, type, onHit) {
  const a = $('#a');
  if (calm.matches || !a) { onHit(); return wait(b, 400); }
  if (type === 'atk') {
    // #a 是左右翻轉又縮小的，所以往右要寫負的
    const list = [a.animate([{ transform: at(0), easing: 'ease-out' }, { transform: at(20, 0, 0, sc(1.1, .85)), offset: .2, easing: IN }, { transform: at(-330, -50, 20), offset: .45, easing: OUT }, { transform: at(-250, -90, -10), offset: .65 }, { transform: at(0) }], { duration: Math.max(1, 850 * SPEED) })];
    await wait(b, 850 * .45); onHit(); sparks(FOE, 'hit', 8, 60, '#ffe26a'); flashOn('#f'); shake(4, 200); await hitStop(b, list, 60); return wait(b, 850 * .55);
  }
  a.animate([{ transform: at(0) }, { transform: at(0, -60, 0, sc(1.1)), offset: .35, easing: 'ease-in' }, { transform: at(0, 0, 0, sc(1.15, .85)), offset: .65 }, { transform: at(0) }], { duration: Math.max(1, 560 * SPEED) });
  const c = { guard: '#a5dcff', heal: '#8df0a8', res: '#c9a6ff' }[type];
  await wait(b, 300); onHit();
  spawn([ring(88, 180, 50, c, 7), 0, 1, at(-50, 30, 0, sc(.2)), at(0, 0, 0, sc(1.1))], 500 * SPEED);
  for (let i = 0; i < 6; i++) particle(`<path d="M0-8l3 5 5 3-5 3-3 5-3-5-5-3 5-3Z" fill="#fff" stroke="${c}" stroke-width="2"/>`, `translate(${50 + i * 15}px,216px)`, `translate(${46 + i * 17}px,${120 + i % 2 * 24}px) rotate(120deg)`, 560, i * 40);
  await wait(b, 360);
}

/* ---------- 登場與倒下 ---------- */
function enter(boss) {
  if (calm.matches) return;
  $('#f').animate([{ transform: at(120, -30, 20), opacity: 0 }, { transform: at(-8, 0, -4, sc(1.1, .88)), opacity: 1, offset: .6 }, { transform: at(0) }], { duration: Math.max(1, (boss ? 700 : 480) * SPEED), easing: 'ease-out' });
  $('#p').animate([{ transform: at(-90) }, { transform: at(4, 0, 3), offset: .7 }, { transform: at(0) }], { duration: Math.max(1, 480 * SPEED), easing: 'ease-out' });
  if (boss) setTimeout(() => shake(8, 320), 420 * SPEED);
}
// 打倒：妖怪飛散，被吃掉的文字飛回天上
async function foeDown(b) {
  dropHold(b);
  if (calm.matches) return wait(b, 400);
  const boss = b.s.boss, n = boss ? 16 : 9, text = [...new Set([...b.right].map(id => ITEMS[id]?.jp[0]).filter(Boolean)), ...'ことだま'];
  log(`打倒${b.s.zh}了！文字飛回來了！`); flashOn('#f', 4); veil('#fff', .4, 300); camera(FOE, 1.18, 1100, .5); rays(FOE, 380); shake(boss ? 12 : 6, 400); Snd.fx('boom');
  $('#f').animate([{ transform: at(0), opacity: 1 }, { transform: at(20, -30, 16, sc(1.1)), opacity: 1, offset: .3, easing: 'ease-in' }, { transform: at(70, -130, 320, sc(.1)), opacity: 0 }], { duration: Math.max(1, 850 * SPEED), fill: 'forwards' });
  if (boss) [[230, 150], [300, 200], [262, 120]].forEach(([x, y], i) => later(b, 160 + i * 130, () => { sparks([x, y], 'hit', 8, 60, '#ffb03a'); shake(6, 160); }));
  for (let i = 0; i < n; i++) { const x = 190 + (i * 53) % 150; particle(word(text[i % text.length], ['#ffe26a', '#fff', '#a5dcff', '#ffb7cf'][i % 4]), 'translate(262px,180px) scale(.2)', `translate(${x}px,${10 + (i * 37) % 90}px) rotate(${(i % 5 - 2) * 14}deg) scale(.9)`, 900 + (i % 4) * 90, 120 + i * 30); }
  await wait(b, boss ? 1400 : 1150);
}
async function heroDown(b) {
  dropHold(b);
  if (calm.matches) return wait(b, 400);
  log('眼前一黑……'); veil('#1b1830', .6, 900);
  $('#p').animate([{ transform: at(0) }, { transform: at(-6, -18, -30), offset: .3 }, { transform: at(50, -22, -86), offset: .7, easing: 'ease-out' }, { transform: at(50, -22, -84) }], { duration: Math.max(1, 750 * SPEED), fill: 'forwards' });
  later(b, 500, () => dust(60));
  await wait(b, 950);
}
