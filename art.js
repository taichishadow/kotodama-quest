'use strict';
// 全部圖都是 SVG。角色畫在 120x150 的格子裡，腳底在 y=145。
const L = 'stroke="#2b2440" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const eye = (x, y, r = 4) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.35}" fill="#2b2440"/><circle cx="${x + r * .35}" cy="${y - r * .5}" r="${r * .38}" fill="#fff"/>`;
const bigEye = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${L}/><g class="look"><circle cx="${x - r * .2}" cy="${y}" r="${r * .55}" fill="${c}"/><circle cx="${x - r * .2}" cy="${y}" r="${r * .28}" fill="#2b2440"/><circle cx="${x}" cy="${y - r * .3}" r="${r * .17}" fill="#fff"/></g>`;

const Art = {
  chochin: () => `<g ${L}><path d="M60 12v12" /><rect x="42" y="22" width="36" height="9" rx="3" fill="#3a3045"/>
    <path d="M40 31Q12 50 16 82t26 42h36q24-14 27-42T80 31Z" fill="#f28a3c"/>
    <path d="M25 50q35 9 71 0M17 70q43 9 87 0M18 92q42 9 84 0M28 110q32 7 64 0" fill="none" stroke="#c9602a"/>
    <rect x="42" y="124" width="36" height="9" rx="3" fill="#3a3045"/>
    <path d="M28 88q32 16 64 0-3 22-32 22T28 88Z" fill="#5d1f2b"/><path d="M50 99q12-6 22 0 4 30-8 36-15-2-14-36Z" fill="#ff7c8f"/></g>${bigEye(60, 62, 18, '#b8452f')}<path d="M40 40l22 5" ${L} stroke-width="5"/>`,
  kasa: () => `<g ${L}><path d="M54 92h13v42H54Z" fill="#f3cda4"/><path d="M40 134h40v6H40Z" fill="#8a5a3b"/><path d="M47 140v6M73 140v6" stroke-width="6"/>
    <path d="M60 6Q66 30 108 98q-12 8-24 0-12 8-24 0-12 8-24 0-12 8-24 0Q54 30 60 6Z" fill="#7d5ba6"/>
    <path d="M60 8L36 98M60 8l24 90" fill="none" stroke="#573a7d"/>
    <path d="M42 78q18 10 37 0-3 12-18 12T42 78Z" fill="#4b1b2c"/><path d="M56 85h11q3 21-6 22-7-3-5-22Z" fill="#ff7c8f"/></g>${bigEye(60, 56, 15, '#3f8f6b')}`,
  neko: () => `<g ${L}><path d="M88 120q28-4 22-36-2-9-9-4 4 24-16 26M88 124q36 8 32-24" fill="none" stroke="#2b2440" stroke-width="12"/><path d="M88 120q26-4 20-34M88 124q32 6 31-22" fill="none" stroke="#eee3d2" stroke-width="6"/>
    <path d="M32 140q-4-44 28-46 34 2 30 46Z" fill="#fbf3e4"/><path d="M40 134h14v11H36ZM68 134h14l4 11H68Z" fill="#fbf3e4"/>
    <path d="M22 26L40 36Q60 28 80 36l18-10q6 26 0 42-10 28-38 28T22 68q-6-16 0-42Z" fill="#fbf3e4"/><path d="M22 26l18 10-16 16Z" fill="#e58a3a"/><path d="M98 26L80 36l16 14Z" fill="#4a4058"/>
    <path d="M36 62q8-8 15 0M70 62q8-8 15 0" fill="none"/><path d="M60 72l-4-4h8ZM60 72q-5 9-12 4M60 72q5 9 12 4" fill="#ff8a9a"/>
    <path d="M14 66l16 3M14 78l16-2M106 66l-16 3M106 78l-16-2" stroke-width="2"/><path d="M46 97q14 7 29 0" stroke="#d5483c" stroke-width="6"/><circle cx="60" cy="104" r="6" fill="#f4c542"/></g>
    <g class="wisp"><path d="M12 30q-8-10 0-20 1 7 7 9 4 9-7 11Z" fill="#7ad0f0"/></g>`,
  kappa: () => `<g ${L}><ellipse cx="66" cy="106" rx="36" ry="34" fill="#7a5c35"/><path d="M36 138q-6-46 24-46t26 46Z" fill="#6fb86a"/><ellipse cx="58" cy="118" rx="16" ry="19" fill="#e6e0a6"/>
    <path d="M38 134l-12 12h24l4-9M68 137l2 9h24l-10-12" fill="#6fb86a"/><path d="M36 102q-20 2-22 18l10 4q4-8 15-8" fill="#6fb86a"/>
    <circle cx="58" cy="58" r="33" fill="#7cc576"/><path d="M26 46l-6 12 12-3 2 10 9-10 7 7M92 46l6 12-12-3-2 10-9-10-7 7" fill="#2f5a3d"/>
    <path d="M26 42Q58 18 91 42l-8 8q-24-10-50 0Z" fill="#2f5a3d"/><ellipse cx="58" cy="31" rx="22" ry="7" fill="#a8e3f5"/>
    <path d="M42 72q16-9 32 0-2 12-16 12T42 72Z" fill="#f4c542"/><path d="M44 74h28" /></g>${eye(43, 61)}${eye(73, 61)}<path d="M35 52l10 3M81 52l-10 3" ${L}/>`,
  kozo: () => `<g ${L}><path d="M34 142q-2-48 26-50 30 2 28 50Z" fill="#54618f"/><path d="M50 94l11 16 12-16" fill="#fff"/><path d="M33 120h56v8H33Z" fill="#e0b04a"/>
    <path d="M38 102q-20 4-18 20l10 2q2-10 14-12M84 102q18 4 16 20l-10 2q-2-10-12-12" fill="#54618f"/>
    <circle cx="60" cy="54" r="37" fill="#ffdcbc"/><path d="M42 78q18 14 37 0" fill="#5d1f2b"/><path d="M56 84q8-6 13 0-2 12-8 11-6-2-5-11Z" fill="#ff7c8f"/></g>${bigEye(60, 52, 19, '#4a7bc8')}<path d="M44 27q16-7 32 0" fill="none" ${L} stroke-width="5"/>
    <path d="M30 34l6-5" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`,
  tengu: () => `<g ${L}><path d="M34 90Q0 70-14 30q0 50 12 66 10 18 36 20ZM86 90q34-20 48-60 0 50-12 66-10 18-36 20Z" fill="#34304a"/>
    <path d="M28 142q0-52 32-52t32 52Z" fill="#f2ead8"/><path d="M50 92l10 20 11-20" fill="#c8453b"/><path d="M28 124h64v8H28Z" fill="#6b4aa0"/>
    <circle cx="46" cy="112" r="5" fill="#e4572e"/><circle cx="75" cy="112" r="5" fill="#e4572e"/><path d="M36 142v6h14v-6M70 142v6h14v-6" fill="#8a5a3b"/>
    <path d="M26 62Q10 24 60 16q50 8 34 46l4 20-16 8H38l-16-8Z" fill="#f6f3ec"/><circle cx="60" cy="56" r="29" fill="#d8402f"/>
    <path d="M52 18l8-14 9 14-3 8H55Z" fill="#2b2440"/>
    <path d="M44 74q16 10 32 0-2 16-16 20-14-4-16-20Z" fill="#f6f3ec"/><path d="M58 62Q36 58 10 66q-8 5 0 9 26 2 50-3Z" fill="#e8604c"/></g>
    <circle cx="48" cy="52" r="6" fill="#ffe26a"/><circle cx="74" cy="52" r="6" fill="#ffe26a"/><circle cx="46" cy="52" r="3"/><circle cx="72" cy="52" r="3"/><path d="M37 40l17 6M85 40l-17 6" stroke="#f6f3ec" stroke-width="6" stroke-linecap="round"/>
    <g class="arm2" ${L}><path d="M30 112q-18 0-22-10" fill="none" stroke-width="9" stroke="#d8402f"/><path d="M8 104Q-22 92-22 70q12 4 15 10 0-12 7-18 6 6 6 16 6-8 14-8 0 20-12 34Z" fill="#4f9d5d"/></g>`,
  revenge: txt => `<g ${L}><path d="M18 140Q4 96 22 62 34 26 62 26t40 38q16 36 2 76-10-12-20 0-12-12-23 0-12-12-22 0-10-12-21 0Z" fill="#4b3b78"/></g>
    <circle cx="44" cy="62" r="8" fill="#ffe26a"/><circle cx="78" cy="62" r="8" fill="#ffe26a"/><circle cx="42" cy="63" r="3"/><circle cx="76" cy="63" r="3"/><path d="M34 48l16 7M88 48l-16 7" ${L}/>
    <text x="61" y="112" text-anchor="middle" font-size="26" font-weight="700" fill="#fff" lang="ja">${txt}</text>`,
  bg(kind, still) { // still：不畫飄動的天氣
    const [sky, fg, far, { near = '', air: wind, moon = '#fff3cf' } = {}] = BG[kind], g = 'sky' + kind;
    return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><svg width="360" height="260">
      <rect width="360" height="260" fill="url(#${g})"/>${moon && `<circle cx="286" cy="48" r="24" fill="${moon}" opacity=".9"/>`}${far}
      <path d="M0 186q180-14 360 0v74H0Z" fill="${fg}"/>${near}${wind && !still ? air(wind) : ''}<ellipse cx="88" cy="236" rx="56" ry="9" fill="#000" opacity=".2"/><ellipse cx="268" cy="236" rx="60" ry="9" fill="#000" opacity=".2"/></svg>`; // 內層的 svg 會把超出場景的部分裁掉
  },
  icon: (inner, box = '0 0 120 150') => `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`,
};
// 場景：[天空上下色, 地面色, 遠景]
const BG = {
  street: [['#2b2f5e', '#e0705a'], '#57496e', '<path d="M0 190V130l40-22 40 22v10l34-20 44 24v-26l50-26 50 26v20l40-20 50 24v68Z" fill="#3c315c"/><g fill="#ffd36b"><path d="M26 146h10v14H26ZM46 146h10v14H46ZM186 140h12v16h-12ZM216 140h12v16h-12ZM300 150h10v14h-10Z"/></g>'],
  forest: [['#173f4a', '#6fb59a'], '#4c8a55', '<path d="M0 190V90h16v-50h16v60h40V60h12v60h50V76h10v50h60V50h16v70h50V66h12v60h50V40h16v150Z" fill="#1e5a52"/><path d="M0 190v-36q50-20 100 0t110-4 100 2 50-6v44Z" fill="#2b7564"/>'],
  temple: [['#3a1f4d', '#e58a5a'], '#7b5468', '<path d="M60 190V92H40l10-16h260l10 16h-20v98h-18V92H78v98Z" fill="#b93b32"/><path d="M30 66q150 20 300 0v12q-150 14-300 0Z" fill="#8e2a2a"/><path d="M0 190v-20q60-24 120-6t130-2 110 2v26Z" fill="#4d2f5e"/>'],
};
