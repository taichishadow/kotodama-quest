'use strict';
// 賢者：元素魔法的八招。重點是從容：人幾乎不動，靜靜浮起，由一個個展開的魔法陣出手。
const flame = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#2b2440" stroke-width="2.500" stroke-linejoin="round"><path d="M0-34q-2 16-14 26-12 14-8 28 6 16 22 16t22-16q4-14-8-28-12-10-14-26Z" fill="#ff7a3c"/><path d="M0-4q-10 12-10 20 2 12 10 12t10-12q0-8-10-20Z" fill="#ffd35a" stroke="none"/></g>`;
const bolt = (x, top, h = 120) => `<path d="M${x} ${top}l-22 ${h * .5}h16l-14 ${h * .5} 42-${h * .6}h-18l16-${h * .4}Z" fill="#fff27a" stroke="#d89a1a" stroke-width="3" stroke-linejoin="round"/>`;
const drop = (x, y) => `<path d="M${x - 34} ${y}q20-12 44-6l18 6-18 6q-24 6-44-6Z" fill="#7ad0f8" stroke="#2f6fa8" stroke-width="3"/>`;
const ice = (x, y, h) => `<path d="M${x - 12} ${y}l4-${h * .7} 8-${h * .3} 9 ${h * .35} 5 ${h * .65}Z" fill="#d4f2ff" stroke="#4f9fcc" stroke-width="3" stroke-linejoin="round"/><path d="M${x} ${y - h * .9}v${h * .8}" stroke="#fff" stroke-width="2"/>`;
const flash = (c, t) => ['<rect x="-40" y="-40" width="440" height="340" fill="' + c + '" opacity=".6"/>', t, t + .07, at(0), at(0)];
const ORB = [150, 128]; // 舉杖時杖頭的位置
const circle = c => `<g fill="none" stroke="${c}" stroke-width="4"><ellipse cx="88" cy="236" rx="52" ry="11"/><ellipse cx="88" cy="236" rx="36" ry="7"/></g>`;

// 魔法陣，畫在原點；壓扁就是鋪在地上
const seal = (c, r = 30) => { const tri = o => Array.from({ length: 3 }, (_, i) => { const a = (i * 120 + o) * Math.PI / 180; return `${(Math.cos(a) * r * .74).toFixed(1)} ${(Math.sin(a) * r * .74).toFixed(1)}`; }).join('L'); return `<g fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"><circle r="${r}" fill="${c}" fill-opacity=".18"/><circle r="${r * .76}"/><path d="M${tri(-90)}ZM${tri(90)}Z" stroke-width="2"/><circle r="${r * .88}" stroke-width="${r * .12}" stroke-dasharray="3 7"/></g>`; };
// 在 (x, y) 展開魔法陣，sx 壓扁成側面、sy 壓扁成地面
const open = (c, r, x, y, from, to, sx = 1, sy = 1, behind) => [`<g transform="scale(${sx} ${sy})"><g>${seal(c, r)}</g></g>`, from, to, at(x, y, 0, sc(.1)), at(x, y, 0, sc(1.1)), 'cubic-bezier(0,1,.2,1)', behind];
// 從 a 到 b 的光束
const beam = ([x, y], [X, Y], t, dur = .14, w = 9, c = '#fff', e = '#a98bff') => { const len = Math.hypot(X - x, Y - y), r = Math.atan2(Y - y, X - x) * 180 / Math.PI, p = [(x + X) / 2, (y + Y) / 2, r]; return [`<path d="M${-len / 2} 0l12-${w}H${len / 2}v${w * 2}H${12 - len / 2}Z" fill="${c}" stroke="${e}" stroke-width="5" stroke-linejoin="round"/>`, t, Math.min(1, t + dur), at(...p, sc(.5, .1)), at(...p, sc(1)), SHOOT]; };
const flower = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v14" stroke="#3f9a56" stroke-width="3"/>${[0, 72, 144, 216, 288].map(a => `<ellipse transform="rotate(${a})" cy="-6" rx="4" ry="6" fill="${c}" stroke="#2b2440" stroke-width="1"/>`).join('')}<circle r="3.500" fill="#ffe26a"/></g>`;
const LIFT = [0, -8, -30]; // 靜靜舉杖

Object.assign(Moves, {
  // 火の玉：舉杖，面前展開一個小魔法陣，火球由陣中射出
  hinotama: k => ({
    ms: 1200, hit: .66, sfx: 'hit',
    parts: pose([[.2, { p: [0, -6], u: [0, 0, -4], a: LIFT, b: [2, 0, 40] }], [.44, { p: [0, -8] }], [.52, { p: [-5, -6], u: [0, 0, 5], a: [6, 0, 18] }], [.66, { p: [0, -5], f: [0] }], [.74, { f: [24 * k, 0, 12 * k] }], [.86, { p: [0], f: [10 * k] }]]),
    fx: [open('#ffb03a', 32, 168, 150, .14, .72, .55), [flame(0, 0, 1), .2, .5, at(168, 150, 0, sc(.1)), at(168, 150, 0, sc(.9))], [flame(0, 0, 1.1), .48, .69, at(172, 150, 80), at(256, 176, 100, sc(1.4))], ...hitFx(k, .66, '#ff9d3a', 40)],
  }),
  // 水の矢：背後並排展開三個魔法陣，水箭依序貫穿
  mizunoya: k => ({
    ms: 1450, hit: .62, sfx: 'magic', taps: k === 1 ? [[.5, 250, 160], [.56, 268, 186]] : [],
    parts: pose([[.2, { p: [0, -10], a: LIFT, b: [0, 0, 70] }], [.42, { p: [0, -14] }], [.5, { a: [6, 0, 14], u: [0, 0, 5], f: [5 * k, 0, 4 * k] }], [.56, { f: [10 * k, 0, 7 * k] }], [.62, { f: [14 * k, 0, 9 * k] }], [.7, { f: [30 * k, -4 * k, 15 * k] }], [.86, { p: [0], f: [8 * k] }]]),
    fx: [...[[44, 92], [104, 62], [164, 92]].flatMap(([x, y], i) => [open('#7ad0f8', 26, x, y, .1 + i * .06, .74, .7, 1, true), beam([x + 8, y + 6], [256 + i * 6, 158 + i * 14], .46 + i * .06, .16, 6, '#d4f2ff', '#2f8fd0')]),
      ...(k === 1 ? [0, 1, 2].map(i => [ring(256 + i * 6, 160 + i * 14, 18, '#bfeaff', 5), .5 + i * .06, .7 + i * .06, at(0, 0, 0, sc(.3)), at(0, 0, 0, sc(1.7))]) : [])],
  }),
  // 雷：敵人頭上展開魔法陣，輕輕點一下杖，落雷
  ikazuchi: k => ({
    ms: 1300, hit: .6, sfx: 'boom',
    parts: pose([[.22, { p: [0, -6], a: [0, -12, -24], b: [2, 0, 50] }], [.5, { p: [0, -10], a: [0, -16, -28] }], [.57, { p: [0, 0], a: [2, 6, 0], u: [0, 0, 5] }], [.6, { f: [0] }], [.64, { f: [-6 * k, -4 * k, -8 * k] }], [.69, { f: [8 * k, -6 * k, 8 * k] }], [.74, { f: [-5 * k, 0, -5 * k] }], [.82, { f: [0] }]]),
    fx: [open('#fff27a', 54, 262, 44, .1, .84, 1, .32), open('#fff27a', 34, 262, 70, .22, .8, 1, .32), [bolt(262, 52, 150), .57, .76, at(0, -20, 0, sc(1.3, 1)), at(0, 4, 0, sc(1.1, 1))], flash('#fff', .58), ...hitFx(k, .6, '#fff27a', 36, [262, 196])],
  }),
  // 癒やし：杖尖點地，花田從腳邊一路開出去
  iyashi: k => ({
    ms: 1700, hit: .55, sfx: 'heal',
    parts: pose([[.14, { a: [0, -12, -6], b: [4, 0, 40] }], [.24, { a: [0, 5, 0], u: [0, 2, 4] }], [.42, { p: [0, -6], u: [0, 0, -4], a: [0, -6, -16], b: [0, -2, 90] }], [.8, { p: [0, -10] }]]),
    fx: [open('#8df0a8', 60, 92, 236, .16, .92, 1, .2, true), ...(k === 1 ? [...Array.from({ length: 16 }, (_, i) => { const d = (i >> 1) * (i % 2 ? -1 : 1) * 24, x = 100 + d; return x < -10 ? [flower(340 + x, 236, '#fff'), .4, .98, at(0, 16, 0, sc(.1)), at(0)] : [flower(x, 228 + (i * 5) % 18, ['#9fb8ff', '#fff', '#ffb7cf', '#c9a6ff'][i % 4], 1.1), .22 + i * .018, .98, at(0, 16, 0, sc(.1)), at(0, 0, 0, sc(1)), 'cubic-bezier(0,1,.2,1)']; }),
      ...Array.from({ length: 7 }, (_, i) => [`<ellipse rx="6" ry="4" fill="${['#9fb8ff', '#fff', '#ffb7cf'][i % 3]}" stroke="#2b2440" stroke-width="1"/>`, .4 + i * .04, .9 + i * .012, at(30 + i * 24, 220), at(60 + i * 30, 60 + (i * 31) % 60, 300)]), ...healFx(.5)] : [])],
  }),
  // 火炎嵐：敵人腳下的魔法陣噴出火柱；接著整個人浮起，層層魔法陣捲成火龍捲
  kaen: (k, h) => h ? {
    ms: 1450, hit: .6, quake: k === 1, sfx: 'boom',
    parts: pose([[.24, { p: [0, -24], a: LIFT, b: [0, 0, 90], l: .9 }], [.5, { p: [0, -30], a: [0, -12, -34] }], [.57, { a: [8, 0, 22], u: [0, 0, 6] }], [.6, { f: [0] }], [.7, { f: mid(0, -44 * k, k === 1 ? 180 : 6) }], [.84, { p: [0, -14], f: mid(6 * k, -10 * k, k === 1 ? 360 : 0) }]], { f: [0, 0, k === 1 ? 360 : 0] }),
    fx: [...[0, 1, 2].map(i => open(['#ffd35a', '#ff9d3a', '#ff7a3c'][i], 56 - i * 8, 262, 232 - i * 70, .1 + i * .08, .9, 1, .28)), ...[0, 1, 2, 3].map(i => [`<ellipse cx="262" cy="${226 - i * 32}" rx="${26 + i * 11}" ry="${10 + i * 2}" fill="none" stroke="${['#ffd35a', '#ff9d3a', '#ff7a3c', '#e4572e'][i]}" stroke-width="12" stroke-dasharray="${60 + i * 20} 12"/>`, .46 + i * .03, .92, at(0, 20, 0, sc(.3)), at(6, -6, 0, sc(1.25))]), ...[0, 1, 2, 3].map(i => [flame(232 + i * 20, 196 - i * 22, .7), .52 + i * .03, .88, at(-20, 10), at(24 - i * 16, -50, 60)]), ...hitFx(k, .6, '#ffd35a', 40)],
  } : {
    ms: 1100, hit: .6, sfx: 'hit',
    parts: pose([[.24, { p: [0, -6], a: LIFT, b: [0, 0, 60] }], [.5, { p: [0, -10], a: [0, -12, -32] }], [.57, { a: [4, 0, 12], u: [0, 0, 5] }], [.6, { f: [0] }], [.68, { f: [8 * k, -32 * k, 8 * k] }], [.82, { p: [0, -4], f: [4 * k] }]]),
    fx: [open('#ff9d3a', 62, 262, 234, .12, .86, 1, .24), ...[0, 1, 2].map(i => [flame(226 + i * 36, 200, 1.2 + (i === 1) * .6), .5 + i * .04, .8 + i * .06, at(0, 50, 0, sc(.5, .2)), at(0, -16, 0, sc(1.1, 1.4))]), ...hitFx(k, .6, '#ff9d3a', 26)],
  },
  // 氷の壁：六角形的防禦魔法一片片拼起來，再化成冰晶射出去
  koori: k => ({
    ms: 1600, hit: .7, sfx: 'magic', taps: k === 1 ? [[.64, 250, 160]] : [],
    parts: pose([[.16, { p: [0, -4], a: [4, -6, -10], b: [30, 0, -110] }], [.5, { p: [0, -8] }], [.58, { p: [-4, -6], u: [0, 0, 6], a: [8, 0, 16] }], [.66, { f: [4 * k, 0, 3 * k] }], [.7, { f: [8 * k] }], [.76, { f: [24 * k, 0, 10 * k] }], [.88, { p: [0], f: [6 * k] }]]),
    fx: [...[[160, 176], [160, 136], [160, 216], [184, 156], [184, 196], [184, 116], [184, 236]].map(([x, y], i) => ['<path d="M0-23L20-11V11L0 23-20 11V-11Z" fill="#bfeaff" fill-opacity=".55" stroke="#4f9fcc" stroke-width="3"/>', .14 + i * .035, .98, at(x, y, 40, sc(.1)), at(x, y, 0, sc(1)), 'cubic-bezier(0,1,.1,1)']),
      ...[0, 1, 2, 3].map(i => [`<path d="M-20 0l22-6 18 6-18 6Z" fill="#d4f2ff" stroke="#4f9fcc" stroke-width="2"/>`, .54 + i * .03, .72 + i * .03, at(180, 130 + i * 28), at(262, 158 + i * 12)]), ...[0, 1, 2].map(i => [ice(244 + i * 20, 240, [50, 74, 56][i]), .68 + i * .02, .96, at(0, 40, 0, sc(.7, .1)), at(0)]), ...hitFx(k, .7, '#d4f2ff', 30)],
  }),
  // 稲妻：飛到半空，六個魔法陣包圍敵人，雷光從四面八方同時射穿
  inazuma: k => ({
    ms: 1900, hit: .62, quake: k === 1, sfx: 'boom', taps: k === 1 ? [[.56, 250, 160], [.59, 274, 190]] : [],
    parts: pose([[.1, { p: [0, 0, 0, sc(1.04, .95)] }], [.28, { p: [-8, -66, -4], a: LIFT, b: [0, 0, 80], l: .85 }], [.5, { p: [-8, -72, -2], a: [0, -12, -34] }], [.56, { p: [-8, -70, 3], a: [8, 2, 30], f: [0] }], [.64, { f: [-9 * k, -10 * k, -10 * k] }], [.69, { f: [10 * k, -14 * k, 10 * k] }], [.74, { f: [-9 * k, -10 * k, -9 * k] }], [.79, { f: [7 * k, -4 * k, 7 * k] }], [.9, { p: [0, -10], a: [0], f: [0] }]]),
    fx: [open('#c9a6ff', 46, 84, 238, .08, .9, 1, .2, true), ...[[180, 84], [262, 46], [340, 84], [346, 176], [178, 196]].flatMap(([x, y], i) => [open('#fff27a', 24, x, y, .2 + i * .05, .84), beam([x, y], FOE, .55 + i * .02, .2, 6, '#fffbd0', '#e0a81a')]), flash('#fff8c8', .6), ...hitFx(k, .62, '#fff27a', 48)],
  }),
  // 流星：夜空中展開滿天魔法陣，先是光束齊射，最後一道巨大的光與流星一起落下
  ryusei: k => ({
    ms: 2700, hit: .74, quake: k === 1, sfx: 'boom', taps: k === 1 ? [[.5, 240, 190], [.54, 280, 170], [.58, 256, 150], [.62, 270, 196]] : [],
    parts: pose([[.12, { p: [0, -20], a: [0, -4, -14], b: [0, 0, 60] }], [.3, { p: [-6, -52], a: LIFT, b: [0, -2, 110], l: .9 }], [.46, { p: [-6, -58] }], [.5, { a: [4, -4, 10], u: [0, 0, 4], f: [4 * k, 0, 4 * k] }], [.56, { f: [-4 * k, 0, -4 * k] }], [.62, { f: [4 * k, 0, 3 * k] }], [.66, { p: [-6, -62], a: [0, -14, -36], f: [0] }], [.72, { a: [8, 2, 28], u: [0, 0, 7] }], [.74, { f: [0, 0, 0] }], [.79, { f: [10 * k, 0, 12 * k, sc(1 + .14 * k, 1 - .34 * k)] }], [.88, { p: [0, -16], f: [16 * k, 0, 8 * k] }]]),
    fx: [['<rect x="-60" y="-60" width="480" height="380" fill="#120f2c" opacity=".78"/>', .05, .94, at(0), at(0), 0, true], ...Array.from({ length: 10 }, (_, i) => [`<circle cx="${(i * 83) % 350}" cy="${10 + (i * 47) % 120}" r="${2 + i % 2}" fill="#fff"/>`, .1 + i * .02, .9, at(0), at(0), 0, true]),
      ...[[30, 40], [96, 20], [170, 46], [236, 18], [320, 40], [340, 104]].flatMap(([x, y], i) => [open(['#ffe26a', '#c9a6ff'][i % 2], 22 + (i % 3) * 5, x, y, .14 + i * .035, .8, 1, 1, true), beam([x, y], [240 + (i * 17) % 50, 156 + (i * 23) % 50], .48 + i * .028, .11, 5, '#fff', i % 2 ? '#a98bff' : '#ffcb3a')]),
      open('#ffe26a', 74, 262, 30, .46, .9, 1, .34), [`<g transform="rotate(68)"><path d="M-120-4L0-26V26Z" fill="#ffd35a" opacity=".85"/><circle r="27" fill="#ff9d3a" stroke="#fff3cf" stroke-width="5"/></g>`, .64, .77, at(210, -60), at(262, 166)],
      ...(k === 1 ? [beam([262, -60], [262, 238], .73, .17, 34, '#fffbe6', '#ffcb3a')] : []), flash('#fff3cf', .74), ...hitFx(k, .74, '#ff9d3a', 62), ...(k === 1 ? [[ring(262, 232, 50, '#fff3cf', 9), .74, .95, at(0, 0, 0, sc(.3, .1)), at(0, 0, 0, sc(4, .6))]] : [])],
  }),
});
