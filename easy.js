'use strict';
// 「完全沒學過」模式：注音標音、聯想圖卡、開打前的分行小練習

/* ---------- 注音（近似音，準確的發音以語音為準） ---------- */
const ZH_ODD = { shi: 'ㄒㄧ', chi: 'ㄑㄧ', ji: 'ㄐㄧ', su: 'ㄙ', tsu: 'ㄘ', zu: 'ㄗ', wo: 'ㄛ', n: 'ㄣ' };
const ZH_C = { '': '', k: 'ㄎ', s: 'ㄙ', t: 'ㄊ', n: 'ㄋ', h: 'ㄏ', f: 'ㄈ', m: 'ㄇ', y: 'ㄧ', r: 'ㄌ', w: 'ㄨ', g: 'ㄍ', z: 'ㄗ', d: 'ㄉ', b: 'ㄅ', p: 'ㄆ', sh: 'ㄒㄧ', ch: 'ㄑㄧ', j: 'ㄐㄧ' };
const ZH_V = { a: 'ㄚ', i: 'ㄧ', u: 'ㄨ', e: 'ㄝ', o: 'ㄛ' };
function zhuyin(romaji) {
  if (ZH_ODD[romaji]) return ZH_ODD[romaji];
  const v = romaji.at(-1), c = romaji.slice(0, -1);
  return (ZH_C[c] ?? ZH_C[c[0]] + 'ㄧ') + ZH_V[v]; // kya 這類拗音：ㄎ＋ㄧ＋ㄚ
}
// 說明文字裡的羅馬拼音也換成注音
const plain = t => S?.easy ? t.replace(/唸 (kēki|kitte|wa|o|e)(?![a-z])/g, (_, r) => '唸 ' + ({ kēki: 'ㄎㄝ～ㄎㄧ', kitte: 'ㄎㄧ・ㄊㄝ' }[r] || zhuyin(r))) : t;

/* ---------- 聯想 ---------- */
// 假名|圖|聯想（** 之間是發音相近的字）|字源
const HINTS = Object.fromEntries(`
あ|😮|看牙醫張大嘴：「**啊**～」，下面的圈就是嘴巴|安
い|🪑|兩個人並排坐在**椅**子上|以
う|👴|戴帽子的老人彎著腰，腰好痛：「**嗚**～」|宇
え|🏃|頭上一點、邁開腿追人：「**欸**，等等我！」|衣
お|⛳|右上那點是飛出去的球，大家：「**喔**～」|於
か|🔪|**喀**嚓一刀，右上飛出一小塊|加
き|🔑|像有齒的鑰匙，英文是 **key**|幾
く|😭|側面張得大大的嘴，在**哭**|久
け|🚪|左邊是門，右邊站著人**客**（台語）|計
こ|👄|上下兩片嘴唇，就是一個**口**|己
さ|🧂|上面是手，下面是碗，**撒**鹽進去|左
し|🎣|像魚鉤，垂進小**溪**裡|之
す|🧵|一條**絲**線，中間打了個圈往下垂|寸
せ|🌏|長得就像「世」，台語**世**界的世|世
そ|🌀|像彈簧，彎彎折折**縮**起來|曽
た|🏚️|左邊架子歪了，右邊兩塊板子掉下來：**塌**了|太
ち|7️⃣|看起來像 5，其實唸**七**|知
つ|🌵|一根彎彎的**刺**|川
て|✋|像伸出去拿東西的手。日語的「手」就唸 **て**|天
と|🤲|下面是手掌，**托**住一根棒子|止
な|🪢|手裡**拿**著繩子，右下角打了個結|奈
に|🫵|左邊像人字旁，就是「**你**」的亻|仁
ぬ|😡|線越纏越亂，尾巴還打圈，發**怒**了|奴
ね|🐱|柱子旁的貓捲起尾巴，好想**捏**。貓就是 **ね**こ|祢
の|🚫|像禁止標誌：「**No**！」|乃
は|😂|柱子旁有人笑到打滾：「**哈**哈！」|波
ひ|😁|咧開的大嘴，笑出聲：「**ㄏㄧ**ㄏㄧㄏㄧ」|比
ふ|🗻|中間是山，兩旁是雲，**富**士山|不
へ|⛰️|像注音「**ㄟ**」，前面多呼一口氣|部
ほ|🎅|「は」多戴一頂帽子，聖誕老人：「**Ho** Ho Ho！」|保
ま|👩|**媽**媽穿圍裙，下面打個結|末
み|🐝|蜜蜂繞一圈飛走，去採**蜜**|美
む|🐮|右上那點是耳朵，是一頭**母**牛|武
め|👧|長得像「女」，是妹**妹**|女
も|🐟|「し」的魚鉤掛了兩條魚，在**摸**魚|毛
や|🦆|**鴨**子的側臉，頭上翹著毛|也
ゆ|🐠|像一條魚，**游**啊游|由
よ|🪀|線下面掛著一個圈，是溜溜球（**yo**-yo）|与
ら|💪|上面那點是頭，彎著腰用力**拉**|良
り|🗡️|就是「**利**」右邊的刂|利
る|🛣️|彎彎的**路**，路尾繞了一圈|留
れ|😮‍💨|靠著柱子把腳往外伸，好**累**|礼
ろ|🍂|「る」尾巴的圈掉**落**了|呂
わ|🤰|柱子旁一個大肚子：「**哇**，好大！」|和
を|💦|抬腳跨過水窪：「**喔**，好險！」跟「お」同音，只當助詞|遠
ん|🔤|長得就像注音「**ㄣ**」|无`.trim().split('\n').map(l => { const [k, pic, say, from] = l.split('|'); return [k, { pic, say: say.replace(/\*\*(.+?)\*\*/g, '<mark class="snd">$1</mark>'), from }]; }));
const ALIKE = [['ぬめ', 'ぬ 尾巴有圈，め 沒有'], ['るろ', 'る 尾巴有圈，ろ 沒有'], ['ねれわ', 'ね 尾巴打圈，れ 往外翹，わ 往內收'], ['さち', 'さ 的肚子開口朝右，ち 的開口朝左'], ['はほ', 'は 右邊一橫，ほ 右邊兩橫']];

function hintText(it) {
  const h = HINTS[it.jp];
  if (h) return { pic: h.pic, say: h.say, more: [`字源：${h.from}`, ...ALIKE.filter(a => a[0].includes(it.jp)).map(a => `別搞混：${a[1]}`)] };
  if (it.script === 'k') { const o = ITEMS['k' + toHira(it.jp)]; return { pic: o.jp, say: `就是平假名的「${o.jp}」，聲音一樣`, more: [] }; }
  if (it.yo) return { pic: '🤝', say: `「${it.jp[0]}」加上小小的「${it.jp[1]}」，連成一個音：${zhuyin(ITEMS['k' + it.jp[0]].ans)}＋${zhuyin({ ゃ: 'ya', ゅ: 'yu', ょ: 'yo' }[it.jp[1]])} → ${zhuyin(it.ans)}`, more: [] };
  const [base, mark] = it.jp.normalize('NFD'), two = mark === '\u3099', twin = { ぢ: 'じ', づ: 'ず' }[it.jp];
  return { pic: two ? '✌️' : '⭕', say: `「${base}」${two ? '加兩點' : '加圈圈'}：${zhuyin(ITEMS['k' + base].ans)} → ${zhuyin(it.ans)}`, more: twin ? [`跟「${twin}」同音`] : [] };
}
function kanaCard(it) {
  const h = hintText(it);
  return `<div class="kcard"><div class="kc-top ${it.yo ? 'yo' : ''}">${ja(it.jp, 'kana')}<span class="kc-pic">${h.pic}</span><b>${zhuyin(it.ans)}<small>${it.ans}</small></b></div><p>${h.say}</p>${h.more.map(t => `<small>${t}</small>`).join('')}</div>`;
}
// 提示的內容：假名給圖卡，單字給意思和讀音，句子給句型說明
const hintCard = it => it.type === 'kana' ? kanaCard(it) : `<div class="kcard"><p>${it.type === 'word' ? full(it) : `${ja(PATTERNS[it.p][1])}：${plain(PATTERNS[it.p][2])}`}</p></div>`;

/* ---------- 什麼時候給輔助 ---------- */
const aid = () => !!S?.easy && !B?.exam; // 跳級測驗不給輔助
const novice = () => !!S?.easy && (!S.clear[5] || (!!B && B.g >= 0 && B.g < 6)); // 還在第一區
const wrongs = it => { const m = rec(it.id)[0]; return m < 2 ? 1 : m < 3 ? 2 : 3; };

/* ---------- 分行小練習 ---------- */
const ROW_SIZE = { 0: [5, 5], 1: [5, 5], 2: [5, 5], 3: [5, 3, 5], 4: [3, 5, 5, 5, 5, 5], 6: [5, 5, 5], 7: [5, 5, 5], 8: [5, 3, 5, 3], 9: [5, 5, 5, 5, 5], 10: [6, 6, 6, 6, 6, 3, 6, 7] };
function rowsOf(g) {
  const list = ALL.filter(x => x.type === 'kana' && x.stage === g);
  let at = 0;
  return (ROW_SIZE[g] || []).map(n => list.slice(at, at += n));
}
const rowId = row => row[0].jp, drilled = row => S.drill.includes(rowId(row));
const ready = g => !S.easy || S.clear[g] > 0 || rowsOf(g).every(drilled);

function easyRows(g) {
  const rows = rowsOf(g), next = rows.findIndex(r => !drilled(r));
  return rows.map((row, i) => `<section class="pat"><h3>${ja(rowId(row))} 行${drilled(row) ? ' <span class="ok">✓ 練過了</span>' : ''}</h3><div class="kgrid ${row[0].yo ? 'three' : ''}">${row.map(cellOf).join('')}</div>
    <button class="${i === next ? 'main' : ''}" data-act="drill" data-g="${g}" data-i="${i}" ${drilled(row) || i === next ? '' : 'disabled'}>${drilled(row) ? '再練一次' : i === next ? '練習這一行' : '先練上一行'}</button></section>`).join('');
}
async function drill(g, i) {
  const row = rowsOf(g)[i], b = B = { drill: true };
  Snd.load?.(row);
  show('train', `${head(`${ja(rowId(row))} 行小練習`, 'map')}<p class="hint" id="tn"></p><div id="panel"></div>`);
  const panel = $('#panel'), note = t => { $('#tn').textContent = t; };
  for (let n = 0; n < row.length; n++) {
    note(`先認識 ${n + 1} / ${row.length}・不用急，看完再按下一個`);
    panel.innerHTML = `${kanaCard(row[n])}<div class="row"><button data-again>🔊 再聽一次</button><button class="main" data-next>${n < row.length - 1 ? '下一個' : '開始練習'}</button></div>`;
    Snd.say(row[n]);
    await new Promise(done => { panel.onclick = e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.again !== undefined) return Snd.say(row[n]); panel.onclick = null; Snd.fx('tap'); done(); }; });
    if (B !== b) return;
  }
  // 每個假名答對兩次：先看字選音，再聽音選字；答錯的排到最後再來一次
  const second = x => ODD.test(x.jp) ? 'read' : Snd.canSpeak() && !NO_HEAR.test(x.jp) ? 'hear' : 'find';
  const queue = [...shuffle(row).map(x => [x, 'read']), ...shuffle(row).map(x => [x, second(x)])], all = queue.length;
  while (queue.length) {
    note(`答對 ${all - queue.length} / ${all}・不限時，答錯會再出現`);
    const [it, kind] = queue.shift(), r = await ask(panel, makeQ(it, false, false, { only: kind, from: row }), { soft: true });
    if (B !== b) return;
    if (!r.ok || r.hint) queue.push([it, kind]);
  }
  B = null;
  if (!drilled(row)) S.drill.push(rowId(row));
  if (today().c === 'drill') bump(2);
  save(); lesson(g); Snd.fx('win'); toast(ready(g) ? '這一關的假名都練完了，可以開戰！' : `${rowId(row)} 行練完了！`);
}
