'use strict';
// 每個招式的動作。時間點用 0~1 表示，[時間, 變形] 依序排列；hit 是打中的那一刻。
// 要加新招：在 Moves 加同名函式，回傳 { ms 長度, hit 打中時間, parts 各關節的動作, fx 特效, quake 畫面震動, sfx 音效,
// trail 留下殘影的時間, taps 主擊之前的輕擊 [時間, x, y]（只是畫面，不算傷害） }。播放的程式在 action.js。
const CLOSE = 100; // 往前走這麼多，手剛好碰到敵人
const FOE = [262, 178]; // 敵人被打中的位置（場景座標）
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const at = (x, y = 0, r = 0, s = '') => `translate(${x}px,${y}px) rotate(${r}deg) ${s}`;
const ring = (x, y, r, c, w = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const burst = (x, y, r, c) => `<path fill="${c}" stroke="#2b2440" stroke-width="3" stroke-linejoin="round" d="M${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, k = i % 2 ? r * .5 : r; return `${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; }).join('L')}Z"/>`;
const cloud = (x, y) => `<path transform="translate(${x} ${y})" d="M-22 8q-10-2-7-11 4-8 13-5 4-12 17-9 9 2 10 10 13-2 13 8-1 7-9 7Z" fill="#fff" stroke="#8fb8dc" stroke-width="3"/>`;

// fx 每一項：[svg, 開始, 結束, 起始變形, 結束變形, 快慢曲線, 是否畫在角色後面]
const Moves = {};

// 簡寫：每列是 [時間, {要改變的關節}]，沒寫的關節維持上一列的姿勢，頭尾自動回到站姿。
// p 整個人、u 上半身、a 前手、b 後手、f 敵人：[x, y, 角度, 縮放]；l 步幅（1 是站立）
const STAND = { p: [0], u: [0], a: [0], b: [0], f: [0], l: 1 };
// 流派自己的站姿，沒寫的就是一般站姿。招式從這裡開始，也回到這裡
const STANCE = { hakkyoku: { ...STAND, u: [0, 4, 4], a: [2, 0, -34], b: [16, 2, -84], l: 1.35 }, naginata: { ...STAND, u: [0, 2, 0], a: [-2, 2, 38], b: [26, 4, -70], l: 1.3 }, seirei: { ...STAND, u: [0, 0, -3], a: [0, -6, -14], b: [0, 0, 62], l: .92 } };
const legs = l => Array.isArray(l) ? at(...l) : at(0, 0, 0, `scale(${l},1)`); // 踢腿時寫成 [x, y, 角度, 縮放]
const JOINT = { p: '#p', u: '#p .upper', a: '#p .arm', b: '#p .armB', f: '#f', l: '#p .legs' };
function pose(rows, end, base = STAND) { // end：結尾若轉了整圈，寫 360 就不會倒轉回來
  const parts = {}; let cur = base;
  for (const k in JOINT) parts[JOINT[k]] = [];
  [[0, {}], ...rows, [1, { ...base, ...end }]].forEach(([t, o]) => {
    cur = { ...cur, ...o };
    for (const k in JOINT) parts[JOINT[k]].push([t, k === 'l' ? legs(cur.l) : at(...cur[k])]);
  });
  return parts;
}
const sc = (a, b = a) => `scale(${a},${b})`;
const mid = (x, y, r) => [x, y - 72, r, 'translate(0px,72px)']; // 繞著身體中心轉
const hitFx = (k, h, c = '#ffe26a', r = 30, [x, y] = FOE) => k === 1 ? [[burst(x, y, r, c), h, h + .17, at(0, 0, 0, sc(.3)), at(0, 0, 25, sc(1.3))]] : [];
const healFx = (t, x = 0) => [[ring(88, 186, 46, '#8df0a8', 6), t, 1, at(x, 20, 0, sc(1.1, .4)), at(0, -50, 0, sc(.9, .35))], [ring(88, 196, 46, '#d6ffe0', 4), t + .05, 1, at(x, 20, 0, sc(1.1, .4)), at(0, -50, 0, sc(.8, .3))]];
