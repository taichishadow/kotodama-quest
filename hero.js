'use strict';
// 主角：一副骨架，依性別、職業、流派 st、武器階級 w、服裝階級 o 換裝。
// .legs / .upper / .arm（拿武器的前手）/ .armB（後手）是招式動作會用到的關節。
const WEAR = { // [上衣, 飾邊, 下身]
  taichi: [['#fdfbf5', '#3b6ea8', '#2f3350'], ['#343a57', '#e0ad35', '#22263c'], ['#c03a33', '#ffd76a', '#5e1720']],
  samurai: [['#3f5f8f', '#f2ead8', '#2b2f45'], ['#8a3442', '#f0cf7a', '#33253f'], ['#f5f2ea', '#c8453b', '#54618f']],
  mage: [['#6a57b0', '#f4c542', '#4b3b8c'], ['#2f8a92', '#e2f7f4', '#1f626e'], ['#2c2558', '#ffe26a', '#1c1740']],
};
// 打刀，橫著畫再轉到手上：x=0 是刀鐔，右邊是刀身，左邊是刀柄。刀刃朝 +y（往下劈的方向），刀身往刀背彎。
const KATANA = [ // 刀身、刃紋、刀鐔、柄卷、刀鞘、鞘繩
  ['#b9c6d6', '#fbfdff', '#4a4650', '#2f3a55', '#2c2a38', '#c9a24a'],
  ['#aebfd4', '#ffffff', '#d9a83c', '#1f2338', '#8a2f33', '#f0cf7a'],
  ['#9c86d8', '#f1e8ff', '#3a2a5c', '#6a2140', '#3b2466', '#d8433a'],
];
const katana = w => {
  const [steel, edge, guard, wrap] = KATANA[w];
  return `<g transform="translate(111 89) rotate(-50)"><path d="M8 3.800Q42 4.500 66-1 71-3 74-9 42-3.500 8-3.800Z" fill="${steel}" stroke-width="2.500"/>
      <path d="M9 2.600Q42 3.300 65-2 69-3.500 71-6.500 67-5.500 62-4.500q-4 2.500-8 1.500-4 2.800-9 1.300-4 2.800-9 1.400-4 2.200-9 .8-5 1.800-9 .4-4 1.200-9 .2Z" fill="${edge}" stroke="none"/><path d="M63.500-6.500l1.500 5" stroke-width="1"/>
      <path d="M2-4h7v8H2Z" fill="#e0b04a" stroke-width="2"/>
      <path d="M-36-3.500Q-18-3 0-4V4Q-18 4.500-36 4.500Z" fill="${wrap}" stroke-width="2.500"/><path d="M-33 .5l3-2.600 3 2.600-3 2.600ZM-26 .5l3-2.600 3 2.600-3 2.600ZM-19 .5l3-2.600 3 2.600-3 2.600ZM-12 .5l3-2.600 3 2.600-3 2.600Z" fill="#f5ecd6" stroke="none"/><path d="M-38-4h4v9h-4Z" fill="${guard}" stroke-width="2"/>
      <ellipse cx="0" cy="0" rx="3.200" ry="9.500" fill="${guard}" stroke-width="2.500"/></g>`;
};
// 薙刀：長柄加上往後彎的刀刃，和打刀用同一組顏色
const naginata = w => {
  const [steel, edge, guard, , shaft, cord] = KATANA[w];
  return `<g transform="translate(111 89) rotate(-50)"><path d="M-62-2.800H38V2.800H-62Z" fill="${shaft}" stroke-width="2.500"/><path d="M-50-2.800v5.600M-22-2.800v5.600M16-2.800v5.600M22-2.800v5.600M28-2.800v5.600" stroke="${cord}" stroke-width="2.500"/><path d="M-69-3.800h9v7.600h-9Z" fill="${guard}" stroke-width="2"/>
      <path d="M40 4Q58 7 70-2 78-9 78-20 68-9 57-6.500 48-4.500 40-4Z" fill="${steel}" stroke-width="2.500"/><path d="M42 2.600Q58 5.200 69-3.200 75-8.500 76.500-15 71-8 64-4.500q-4 3.500-8 2.700-3 2.500-7 1.800-3 1.500-7 1Z" fill="${edge}" stroke="none"/><ellipse cx="38" cy="0" rx="2.800" ry="7" fill="${guard}" stroke-width="2"/></g>`;
};
const arms = (w, st) => st ? naginata(w) : katana(w);
// 刀鞘插在左腰，畫在身體後面，跟著上半身動
const saya = w => `<path d="M56 108Q28 112 1 131l4 7Q32 121 58 117Z" fill="${KATANA[w][4]}"/><path d="M1 131l4 7 5-3.500-4-7Z" fill="${KATANA[w][2]}" stroke-width="2"/><path d="M30 114q-4 10 2 18M34 112q2 10 8 16" fill="none" stroke="${KATANA[w][5]}" stroke-width="3"/>`;
Art.hero = ({ sex = 'm', job = 'taichi', st = 0, w = 0, o = 0 } = {}) => {
  const f = sex === 'f', hair = f ? '#5a3a2e' : '#2f2b45', skin = '#ffd9b8', [top1, trim, low] = WEAR[job][o];
  const sleeve = 'M76 86q20 2 27 10l-5 9q-10-6-24-4Z', sleeveB = 'M44 88Q26 96 30 110l9 3q0-9 12-13Z';
  const wide = job !== 'taichi'; // 武士和賢者是寬袖
  const legs = {
    taichi: `<path d="M44 112l-10 30h19l8-22 10 22h19l-12-30Z" fill="${low}"/><path d="M32 142h22v5H29ZM70 142h20l3 5H70Z" fill="#1d1f33"/>`,
    samurai: `<path d="M34 142h18v5H30ZM72 142h18l3 5H72Z" fill="#e8d3a8"/><path d="M43 112L28 142h30l3-16 4 16h30L80 112Z" fill="${low}"/><path d="M50 118l-7 22M72 118l8 22" fill="none" stroke-width="2"/>`,
    mage: `<path d="M38 140h18v7H32ZM68 140h18l6 7H68Z" fill="#6b4a35"/><path d="M43 112L29 141q32 8 65 0L80 112Z" fill="${top1}"/><path d="M30 137q32 8 63 0" fill="none" stroke="${trim}" stroke-width="5"/>`,
  }[job];
  const chest = {
    taichi: `<path d="M61 82v36" fill="none"/><path d="M56 92h10M56 101h10M56 110h10" stroke="${trim}" fill="none"/>${o === 2 ? `<path d="M70 96q8 2 6 10-8 0-6-10Z" fill="${trim}" stroke-width="2"/>` : ''}`,
    samurai: `<path d="M50 82l12 20 12-20" fill="#fff"/><path d="M48 82l14 24 14-24" fill="none" stroke="${trim}" stroke-width="5"/>${o === 2 ? `<path d="M42 86l-8-6M81 86l9-6" stroke="${trim}" stroke-width="6"/>` : ''}`,
    mage: `<path d="M44 84q17 14 35 0l4 12q-22 12-43 0Z" fill="${low}"/><circle cx="62" cy="99" r="5" fill="${trim}"/>${o === 2 ? `<path d="M50 110l2-5 2 5 5 1-5 2-2 5-2-5-5-2ZM74 112l1-4 2 4 4 1-4 1-2 4-1-4-4-1Z" fill="${trim}" stroke="none"/>` : ''}`,
  }[job];
  const weapon = {
    taichi: '',
    samurai: job === 'samurai' ? arms(w, st) : '',
    mage: `<path d="M113 46l-4 96" stroke="#2b2440" stroke-width="9"/><path d="M113 46l-4 96" stroke="${['#a8763e', '#d8dfee', '#f0cf7a'][w]}" stroke-width="4"/>${[
      '<circle cx="114" cy="38" r="9" fill="#e4572e"/>',
      '<path d="M118 22a15 15 0 1 0 8 24 12 12 0 1 1-8-24Z" fill="#cfe8ff"/>',
      '<path d="M114 18l5 12 13 1-10 8 4 13-12-7-12 7 4-13-10-8 13-1Z" fill="#ffe26a"/>'][w]}`,
  }[job];
  const band = job === 'taichi' ? [`<path d="M97 93l6 11" stroke="#8a94a8" stroke-width="5"/>`, `<path d="M97 93l6 11" stroke="#3fae7c" stroke-width="7"/>`, `<path d="M90 88l12 4 4 12-14 0Z" fill="#e0ad35"/><path d="M96 92l3 9" stroke="#b5322c"/>`][w] : '';
  const hairBack = f ? (job === 'samurai' ? `<path d="M34 26Q8 40 18 88q10 0 12-10Q24 52 44 36Z" fill="${hair}"/>` : `<path d="M36 50Q20 78 28 104q6 4 9-2Q34 78 46 62Z" fill="${hair}"/><circle cx="32" cy="103" r="4" fill="#e4572e"/>`) : '';
  const fringe = f ? `<path d="M29 56Q24 18 61 17q38 1 33 39-5-14-14-21-20 9-41 4-6 7-10 17Z" fill="${hair}"/>` : `<path d="M29 54Q24 18 61 17q38 1 33 37l-7-14-9 2-6-10-10 9-12-7-6 9-7-1Z" fill="${hair}"/>`;
  const topHair = {
    taichi: f ? `<circle cx="36" cy="22" r="11" fill="${hair}"/><circle cx="84" cy="20" r="11" fill="${hair}"/>` : `<path d="M52 20q-4-17 9-17t9 17Z" fill="${hair}"/><path d="M52 18h18" stroke="${trim}" stroke-width="5"/>`,
    samurai: f ? `<path d="M34 30q2-12 14-14" stroke="#e4572e" stroke-width="6" fill="none"/>` : `<path d="M48 20Q36 2 54 2q20-2 20 8l-10 10Z" fill="${hair}"/><path d="M50 18h16" stroke="#e4572e" stroke-width="5"/>`,
    mage: '',
  }[job];
  const over = {
    taichi: f ? '<path d="M30 29l12-6M78 21l12 6" stroke="#e4572e" stroke-width="4"/>' : '',
    samurai: `<path d="M30 40q32-14 63 0" fill="none" stroke="#2b2440" stroke-width="9"/><path d="M30 40q32-14 63 0" fill="none" stroke="${trim}" stroke-width="5"/>`,
    mage: `<path d="M34 30Q44 4 40-14 62-12 88 28Z" fill="${low}"/><path d="M14 36Q60 8 108 34q-4 8-14 4-34-12-66 2-12 4-14-4Z" fill="${low}"/><path d="M35 28q26-10 52-1" fill="none" stroke="${trim}" stroke-width="6"/>${o === 2 ? `<path d="M52 4l2-6 2 6 6 1-5 3 1 6-5-3-5 3 2-6-5-3Z" fill="${trim}" stroke="none"/>` : ''}`,
  }[job];
  return `<g class="legs" ${L}>${legs}</g><g class="upper"><g ${L}>${job === 'samurai' && !st ? saya(w) : ''}${hairBack}
      <path d="M42 84Q60 76 80 84l4 34q-23 7-46 0Z" fill="${top1}"/>${chest}<path d="M39 112q22 7 45 0v7q-23 7-46 0Z" fill="${trim}"/>
      <g class="armB"><path d="${sleeveB}" fill="${top1}"/>${wide ? `<path d="M30 110l9 3-3 9-12-5Z" fill="${top1}"/>` : ''}<circle cx="34" cy="113" r="6" fill="${skin}"/></g>
      <g class="arm">${job === 'samurai' ? '' : weapon}<path d="${sleeve}" fill="${top1}"/>${wide ? `<path d="M88 88l14 8-5 9-6 14q-10-6-8-20Z" fill="${top1}"/>` : ''}${job === 'samurai' ? weapon : ''}<path d="M100 95l9-7q6 2 4 9l-9 9q-6 0-6-5Z" fill="${skin}"/>${band}</g>
      <circle cx="61" cy="50" r="31" fill="${skin}"/>${topHair}${fringe}${over}</g>${eye(58, 56)}${eye(80, 56)}
      <circle cx="50" cy="66" r="4.500" fill="#ff9d8a" opacity=".7"/><circle cx="86" cy="66" r="4.500" fill="#ff9d8a" opacity=".7"/>
      <path d="M65 68q5 4 9 0" fill="none" ${L}/>${f ? `<path d="M52 50l-4-3M86 50l4-3" ${L}/>` : `<path d="M53 46l9 1M76 47l9-1" ${L}/>`}</g>`;
};
