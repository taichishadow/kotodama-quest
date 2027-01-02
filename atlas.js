'use strict';
// 冒險地圖：每一區一張，主角沿著路走到妖怪的棲息地。還沒開放的地方蓋著霧。
// 地圖座標 360x640。圓窗左右交錯，路在中間；言靈之塔上下顛倒，第一關在塔底。
const MAP_H = 640, CLIMB = 4; // CLIMB 是由下往上走的區
const slotY = s => 64 + (s.zone === CLIMB ? 5 - s.n : s.n) * 88, onLeft = s => (s.zone === CLIMB ? 5 - s.n : s.n) % 2 === 0;
const stopAt = s => [onLeft(s) ? 150 : 210, slotY(s) + 14];
const zoneStages = z => STAGES.filter(s => s.zone === z);
const bend = ([ax, ay], [bx, by]) => { const k = (by - ay) / 2; return [[ax, ay], [ax, ay + k], [bx, by - k], [bx, by]]; };
const onBend = (c, t) => [0, 1].map(i => (1 - t) ** 3 * c[0][i] + 3 * (1 - t) ** 2 * t * c[1][i] + 3 * (1 - t) * t * t * c[2][i] + t ** 3 * c[3][i]);
function road(z) {
  const list = zoneStages(z).map(stopAt), up = z === CLIMB, pts = [[180, up ? MAP_H + 20 : -20], ...list, ...(z < ZONES.length - 1 ? [[180, MAP_H + 20]] : [])];
  return `M${pts[0]}` + pts.slice(1).map((p, i) => { const c = bend(pts[i], p); return `C${c[1]} ${c[2]} ${c[3]}`; }).join('');
}

/* ---------- 地形 ---------- */
const boat = P('M-26-8h52l-10 14h-32Z', '#7a5038') + P('M0-10v-44l24 34H0ZM-3-14v-32l-18 24Z', '#fff');
// bits：沿著地圖兩側擺的小東西 [圖, 大小]，由上往下；more 是再往下一點、對面那一側的，沒寫就重複用 bits；road：[路邊, 路面, 點]
const tufts = c => row(26, i => line(`M${(i * 71 + 9) % 352} ${(i * 127 + 30) % 620}l3-7 3 7 3-7`, c, 2));
const LAND = [
  { ground: '#a3cf85', road: ['#8a7a4c', '#f0dca4', '#c9ac6c'],
    art: () => `${P('M0 0h360v90q-90 40-180 10T0 120Z', '#b7db94')}${P('M0 430q90-40 180 0t180-10v220H0Z', '#7fb573')}${tufts('#79ab62')}
      ${row(3, i => `<g transform="translate(${236 + i * 42} 14) skewX(-8)"><rect width="36" height="30" rx="3" fill="#7cc0c8" stroke="#8fae5c" stroke-width="4"/>${line('M8 22v-8M18 22v-8M28 22v-8', '#4f9a52', 3)}</g>`)}
      ${line('M-10 268q90-44 180 6t200-4', '#4f9fc8', 34)}${line('M-10 262q90-44 180 6t200-4', '#9adcf0', 4)}`,
    bits: [[Bit.house('#f2e4c8', '#7a5a4a', '#8a6a4a'), .55], [Bit.tree('#4f9a5a', '#6ab56c'), .6], [Bit.pine('#3c8258'), .55], [Bit.tree('#f2a0b8', '#ffc0d0'), .55], [Bit.pine('#3c8258'), .6], [Bit.jizo(), .6]] },
  { ground: '#ecd9a6', road: ['#a98f5c', '#fff3cf', '#d8bd84'],
    art: () => `${P('M0 0h360v70q-50 50-20 130t-40 150 30 130-10 160h40V0Z', '#58b4d8')}${P('M0 330q70 20 60 90t20 110-80 110Z', '#58b4d8')}${line('M360 70q-50 50-20 130t-40 150 30 130-10 160M0 330q70 20 60 90t20 110-80 110', '#fff', 6, 'opacity=".8"')}
      ${row(14, i => line(`M${[318, 338, 6, 20, 330, 300][i % 6]} ${20 + i * 46}q7-6 14 0t14 0`, '#c8eefa', 2.5))}${row(18, i => `<circle cx="${70 + i * 53 % 200}" cy="${(i * 97 + 20) % 620}" r="2" fill="#cdb274"/>`)}`,
    bits: [[Bit.pine('#3c8a68'), .6], [boat, .6], [Bit.barrel(), .4], [boat, .55], [Bit.rock('#7c8aa0'), .45], [boat, .6]],
    more: [[Bit.barrel(), .35], [Bit.house('#f0e8d8', '#3f5f88', '#6a5a5a'), .6], [Bit.pine('#3c8a68'), .6], [Bit.rock('#7c8aa0'), .45], [Bit.rock('#8a8490'), .4], [boat, .6]] },
  { ground: '#e6f0fa', road: ['#9fb4cf', '#fff', '#b9cbe2'],
    art: () => `${P('M0 110q90-50 180 0t180-20v120q-90 40-180 0T0 230ZM0 390q90-40 180 0t180-10v130q-90 30-180 0T0 510Z', '#d3e2f2')}${`<ellipse cx="300" cy="236" rx="76" ry="26" fill="#a8d8ee" stroke="#fff" stroke-width="5"/>`}${line('M268 234l22 6M300 226l30 6M290 248l18-4', '#e8f8ff', 3)}${row(5, i => P(`M${-10 + i * 84} 640l42-54 42 54Z`, '#a9bfdc') + P(`M${18 + i * 84} 604l14-18 14 18-7-3-7 5-7-5Z`, '#fff'))}${row(24, i => `<circle cx="${i * 67 % 356}" cy="${(i * 109 + 16) % 620}" r="2.5" fill="#fff"/>`)}`,
    bits: [[Bit.pine('#4f8a88', '#fff'), .65], [Bit.house('#8a6450', '#fff'), .6], [Bit.pine('#4f8a88', '#fff'), .55], ['<circle cy="-11" r="14" fill="#fff" stroke="#9fb4cf" stroke-width="2"/><circle cy="-32" r="10" fill="#fff" stroke="#9fb4cf" stroke-width="2"/><circle cx="-4" cy="-34" r="1.800"/><circle cx="4" cy="-34" r="1.800"/>' + P('M0-31l12 3-12 1Z', '#f0803a'), .8], [Bit.pine('#4f8a88', '#fff'), .6], [Bit.rock('#9fb4cf'), .5]] },
  { ground: '#c98f86', road: ['#6a4658', '#f0d2b8', '#c99a86'],
    art: () => `${P('M0 0h360v130q-90 40-180 0T0 150Z', '#b27a8c')}${P('M0 420q90-40 180 0t180-10v230H0Z', '#9a6a88')}${tufts('#a86a6c')}
      ${line('M-10 444q90-34 180 0t200-4', '#5a7aa8', 26)}${line('M-10 438q90-34 180 0t200-4', '#a8c4e4', 3)}${line('M-10 426q90-34 180 0t200-4', '#f2ead8', 5)}${row(20, i => lay((i * 89 + 30) % 350, (i * 131 + 40) % 610, .5, P('M0-8L3-4 8-6 6 0 9 3 1 5 1 9H-1V5L-9 3-6 0-8-6-3-4Z', '#f0803a')))}`,
    bits: [[Bit.house('#f2ead8', '#3c4668', '#c8803a'), .6], [Bit.tree('#e4572e', '#f0803a'), .6], [Bit.torii(), .5], [Bit.tree('#e4572e', '#f0a03a'), .6], [Bit.house('#f2ead8', '#3c4668', '#c8803a'), .6], [Bit.lamp(), .9]] },
  { ground: '#15112c', road: ['#1b1638', '#9a86d0', '#5d4c94'],
    art: () => `<g fill="#fff">${row(26, i => `<circle cx="${i % 2 ? 2 + i * 7 % 22 : 338 + i * 5 % 20}" cy="${(i * 83 + 12) % 630}" r="${1 + i % 3 * .5}"/>`)}</g>${P('M34 640L48 34 180-20 312 34l14 606Z', '#2e2653')}${row(18, i => `<rect x="${64 + i * 67 % 210}" y="${(i * 103 + 24) % 610}" width="26" height="11" rx="3" fill="#3a3168"/>`)}
      ${row(5, i => P(`M${46 - i * 2} ${88 * (i + 1) + 24}h${268 + i * 4}v9h${-268 - i * 4}Z`, '#5d4c94') + P(`M${36 - i * 2} ${88 * (i + 1) + 20}l12-14h${264 + i * 4}l12 14Z`, '#4b3b78'))}${P('M16 46L180-50 344 46l-20 4Q180-4 36 50Z', '#6b4aa0')}`,
    bits: [[Bit.candle('#8fd6ff'), .8], [Bit.books(4), .6], [Bit.candle('#ffd36b'), .8], [Bit.candle('#8fd6ff'), .8], [Bit.books(4), .6], [Bit.candle('#ffd36b'), .8]] },
];
// 霧：原點是霧的邊緣，往下（塔是往上）蓋住還沒開放的路
const fogArt = up => `<g transform="scale(1 ${up ? -1 : 1})">${P('M-10 20h380v700H-10Z', '#dfe3f2', 'opacity=".82"')}${row(7, i => lay(i * 60, 22 - i % 2 * 9, 1.25, Bit.cloud('#eef0fa')))}${row(9, i => lay(20 + i * 137 % 330, 80 + i * 62, 1.3, Bit.cloud('#ffffff90')))}</g>`;
const fogEdge = (z, n) => { const s = zoneStages(z)[n]; return z === CLIMB ? (s ? slotY(s) + 92 : -60) : s ? slotY(s) - 50 : MAP_H + 60; };

/* ---------- 畫出地圖 ---------- */
// 走到哪裡、霧散到哪裡，只記在這次遊玩；回到標題畫面會清掉
let spots = {}, fogs = {}, walking = false;
const resetAtlas = () => { spots = {}; fogs = {}; walking = false; };
const nextOf = z => zoneStages(z).find(s => isOpen(s.g) && !S.clear[s.g]);
const spotOf = z => spots[z] ?? (nextOf(z) || zoneStages(z).findLast(s => isOpen(s.g)) || zoneStages(z)[0]).g;
const pin = (x, y) => `left:${x / 3.6}%;top:${y / MAP_H * 100}%`;
const windowArt = s => Art.icon(`${Art.bg(s.bg, true)}<g transform="${s.boss ? 'translate(172 74) scale(1.1)' : 'translate(182 94)'}">${foeArt(s)}</g>`, '140 50 200 200');
function placeBtn(s) {
  const open = isOpen(s.g), c = S.clear[s.g], now = nextOf(s.zone) === s;
  return `<button class="spot ${s.boss ? 'boss' : ''} ${now ? 'now' : ''}" style="${pin(onLeft(s) ? 82 : 278, slotY(s) - 46)}" data-act="stage" data-i="${s.g}" ${open ? '' : 'disabled'}><span class="pane">${windowArt(s)}</span><em>${open ? placeOf(s) : s.boss ? '頭目' : `第 ${s.n + 1} 關`}</em>
    <span class="tag"><b>${open ? ja(s.jp) : '？？？'}</b>${open ? `<small>${s.label}</small><small class="stars" role="img" aria-label="${c} 顆星">${'★'.repeat(c) + '☆'.repeat(3 - c)}</small>` : ''}</span></button>`;
}
function sign(z, x, y, text) {
  const open = isOpen(z * 6);
  return `<button class="sign" style="${pin(x, y)}" data-act="zone" data-i="${z}" ${open ? '' : 'disabled'}>${open ? text : '🔒 打倒頭目後前往'}<b>${ZONES[z].zh}</b></button>`;
}
function atlas(z) {
  const l = LAND[z], list = zoneStages(z), up = z === CLIMB, d = road(z), n = list.filter(s => isOpen(s.g)).length, [hx, hy] = stopAt(STAGES[spotOf(z)]);
  return `<div class="atlas" role="group" aria-label="${ZONES[z].zh}的地圖"><svg viewBox="0 0 360 ${MAP_H}" aria-hidden="true"><rect width="360" height="${MAP_H}" fill="${l.ground}"/>${l.art()}
      ${line(d, l.road[0], 26)}${line(d, l.road[1], 19)}${line(d, l.road[2], 3, 'stroke-dasharray="1 11"')}
      ${row(6, i => { const left = i % 2 === 0, y = 64 + i * 88, [a, s] = l.bits[i], [b, k] = l.more?.[i] || l.bits[(i + 2) % 6]; return lay(left ? 17 : 343, y + 22, s, a) + lay(left ? 318 : 42, y + 44, k * .9, b); })}
      <g id="fog" transform="translate(0 ${fogEdge(z, n)})"><g>${n < 6 ? fogArt(up) : fogs[z] < 6 ? fogArt(up) : ''}</g></g></svg>
    ${list.map(placeBtn).join('')}${z ? sign(z - 1, up ? 82 : 278, up ? 566 : 16, '回到') : ''}${z < ZONES.length - 1 ? sign(z + 1, 82, 566, '前往') : ''}
    <div class="walker" style="${pin(hx, hy)}">${body()}</div></div>`;
}
// 畫面出來之後：把主角捲進畫面，剛打開新地點時讓霧散開
function atlasReady(z) {
  const n = zoneStages(z).filter(s => isOpen(s.g)).length, was = fogs[z]; fogs[z] = n;
  $('.walker').scrollIntoView({ block: 'nearest' });
  if (was === undefined || was >= n || calm.matches) return;
  $('#fog>g').animate([{ transform: `translateY(${fogEdge(z, was) - fogEdge(z, n)}px)` }, { transform: 'none' }], { duration: 1500 * SPEED, easing: 'ease-in-out' });
}
// 沿著路走到那一關，再打開關卡
async function travel(g) {
  if (walking) return;
  const me = $('.walker'), z = STAGES[g].zone, from = spotOf(z); spots[z] = g;
  if (!me || from === g || calm.matches) return lesson(g);
  const step = Math.sign(g - from), pts = [];
  for (let i = from; i !== g; i += step) { const c = bend(stopAt(STAGES[i]), stopAt(STAGES[i + step])); for (let t = 0; t < 8; t++) pts.push(onBend(c, t / 8)); }
  pts.push(stopAt(STAGES[g]));
  walking = true; me.classList.add('walking');
  const a = me.animate(pts.map(([x, y]) => ({ left: `${x / 3.6}%`, top: `${y / MAP_H * 100}%` })), { duration: Math.min(1100, 300 + 250 * Math.abs(g - from)) * SPEED, easing: 'ease-in-out', fill: 'forwards' });
  await a.finished.catch(() => {});
  walking = false; me.classList.remove('walking');
  // 走路時打開了設定之類的視窗，就等關掉再進關卡
  if (!modal.hidden) await new Promise(ok => { const o = new MutationObserver(() => { if (modal.hidden) { o.disconnect(); ok(); } }); o.observe(modal, { attributes: true, attributeFilter: ['hidden'] }); });
  if (me.isConnected) lesson(g); // 走到一半去了別的畫面，就不打開
}
