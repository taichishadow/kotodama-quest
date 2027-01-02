'use strict';
// 角色和妖怪的背景故事，以及招式預覽。預覽直接用戰鬥的動畫（action.js），不算傷害、不影響存檔。
// 職業：quote 一句話、story 背景（一項一段）、from 出身、good 擅長、bad 罩門
const HERO_LORE = {
  taichi: {
    quote: '能讓，就用太極；不能讓，就用八極。', from: '海邊的小武館', good: '看情況換打法，能柔也能剛', bad: '肚子餓的時候完全靜不下心',
    story: ['武館裡有兩位師父。大師父教太極拳，話很少，只用手掌把力道一點一點傳過來；二師父教八極拳，嗓門很大，一跺腳，整間屋子的碗都會跳起來。兩人吵了一輩子，爭的是「該讓」還是「該進」，而你兩邊都學。',
      '文字消失的那一夜，拳譜全變成了白紙，兩位師父也第一次安靜下來。大師父在你手心輕輕一推，二師父在地上重重一跺。你都懂了：去把話語找回來。'],
  },
  samurai: {
    quote: '話說出口，就像刀出鞘，不能後悔。', from: '看守藏書庫的武士家', good: '近了拔刀，遠了揮薙刀', bad: '太認真，開玩笑也會當真',
    story: ['你家世世代代看守一座藏書庫。家訓只有一條：「說出口的話要算數。」父親教你武士刀，要你一刀就分出勝負；祖母教你薙刀，要你守住身後的人，一步也不退。',
      '那一夜輪到你守門。你聽見書架後面傳來咀嚼聲，衝進去時，整庫的書已經一個字都不剩。你取下牆上那把打刀，發誓把每一個字都追回來。'],
  },
  mage: {
    quote: '咒文唸錯一個音，火球就會變成煙火。', from: '言靈之塔的見習生', good: '自己施法，也和精靈當朋友', bad: '房間亂到連魔杖都找不到',
    story: ['魔法來自言靈，也就是住在話語裡的力量。你是言靈之塔最年輕的見習生，背咒文總是最快，闖的禍也總是最大。',
      '巨龍佔領高塔那天，老師們的咒文一個接一個失效，只有你還記得最簡單的那一句：「ひのたま」。你靠著這顆小火球逃進森林。',
      '森林裡的精靈也快要消失了，因為再也沒有人叫牠們的名字。你試著輕輕喊了一聲「かぜ」，一陣風就停在你的肩膀上。元素聽命令，精靈聽呼喚。你決定兩種都學，再把大家的名字一個一個找回來。'],
  },
};
// 妖怪，依關卡順序：[招式, 讀音, 招式說明, 背景故事]
const FOE_LORE = [
  ['舌鞭', 'したむち', '長舌頭像鞭子一樣甩過來', '用了很多年的燈籠，有一天突然睜開眼睛、吐出舌頭，就成了妖怪。牠本來只愛嚇嚇夜裡的路人，直到有個聲音告訴牠：「文字比燈油好吃多了。」'],
  ['傘独楽', 'かさごま', '彈上天空，像陀螺一樣轉著砸下來', '被忘在屋簷下的舊雨傘，等了好多年都沒有人來拿，乾脆自己長出一隻腳去找主人。牠遮住文字，是因為希望有人停下來多看牠一眼。'],
  ['三日月爪', 'みかづきづめ', '撲上來，留下三道爪痕', '活得夠久的貓會學會用兩隻腳走路，還會趁半夜偷舔燈油。這一隻把文字當成毛線球，追著追著，就全部吞下去了。'],
  ['甲羅転がり', 'こうらころがり', '縮進殼裡，一路滾過來撞你', '住在河裡，喜歡小黃瓜和相撲。頭頂的盤子裝著水，那是牠力量的來源。牠手腳不乾淨，但很守信用：輸了，就一定把東西還你。'],
  ['一つ目光線', 'ひとつめこうせん', '大眼睛一瞪，射出一道光', '穿著小和尚的衣服，最愛躲在寺廟轉角，突然回頭嚇人。其實牠膽子很小，偷走濁音的兩點，只是想把自己畫得像有兩隻眼睛。'],
  ['木の葉風', 'このはかぜ', '扇子一揮，旋風捲著樹葉撲來', '深山裡的強者，用羽毛扇就能颳起狂風。牠看不起半途而廢的人，所以守在平假名之里的出口。能全部答對的人，牠才肯放行。'],
  ['三連火', 'さんれんび', '三顆火球接連飛來', '在海邊飄來飄去的火，靠近才發現沒有人提著燈。據說每一朵火，都是一句來不及說出口的話。現在，它連別人的話也想燒掉。'],
  ['布巻き', 'ぬのまき', '拉長身體，把你一圈圈纏住', '傍晚才出現的長長白布，會從天上飄下來把人捲住。牠以前是碼頭倉庫裡的棉布，吹了一次海風就愛上飛行，再也不肯被裁成衣服。'],
  ['壁倒し', 'かべたおし', '高高跳起，整面牆壓下來', '走夜路時，前面突然多出一面牆，怎麼繞都繞不過去，那就是牠。老人家說，拿棒子掃一掃牆腳，牠就會消失。牠話不多，因為字都藏在牆壁裡。'],
  ['熱いお茶', 'あついおちゃ', '轉著圈，潑出滾燙的茶', '狸貓變成茶壺，想報答救過牠的人，結果一放上火爐就燙得跳起來，從此變不回去。牠靠表演走鋼索出了名，現在改行煮文字茶。'],
  ['大波', 'おおなみ', '掀起巨浪，橫掃過來', '平靜的海面突然隆起一個又黑又圓的大頭，船員看見牠，連呼吸都要放輕。牠眼睛大卻看不清小字，所以把小小的 ゃゅょ 全收集起來慢慢研究。'],
  ['金棒', 'かなぼう', '跳起來，揮著鐵棒砸向地面', '頭上長角，手裡拿著鐵棒，力氣大得能把碼頭敲裂。牠其實很愛熱鬧，只是脾氣一上來就停不住。想讓牠冷靜，就好好擋下牠的棒子。'],
  ['七転八起', 'しちてんはっき', '滾過來猛撞，再彈回去', '跌倒七次，就爬起來第八次。人們許願時替牠畫上一隻眼睛，願望實現了再畫另一隻。這一隻等了太久，決定自己來考驗許願的人。'],
  ['木の葉落とし', 'このはおとし', '葉子一變就消失，再從天上掉下來', '把葉子放在頭上，就能變成任何東西。牠個子雖小，卻是變身高手，釀酒的人還把牠當成酒窖的守護者。牠最近的興趣，是混進別人家裡假裝家人。'],
  ['狐隠れ', 'きつねがくれ', '化成狐火消失，突然出現在你眼前', '小得能住進竹管裡的狐狸。主人把牠帶在身邊，要牠去打聽消息。有一天竹管破了，牠自由了，從此在雪地裡把路牌換來換去，看人迷路。'],
  ['手鞠', 'てまり', '丟出手鞠球，彈跳著打過來', '住在老房子裡的孩子，有牠在的家會帶來好運。牠分不清昨天和明天，因為對牠來說，每天都一樣：等人來玩。陪牠玩得開心，牠會幫你療傷。'],
  ['冷たい火', 'つめたいひ', '三顆藍色的火球接連飛來', '夜裡排成一列的藍色火光，傳說是狐狸們在提燈趕路。雪之村的居民拿它來冰鎮食物，直到它把菜單上的字也吃掉了。'],
  ['氷柱', 'つらら', '捲起風雪，射出冰錐', '暴風雪的夜裡，會出現一位白衣女子，呼出的氣能讓一切結冰。她曾經和人類約好保守一個祕密，那人卻說了出去。從此，她把所有話語都凍起來。'],
  ['闇の爪', 'やみのつめ', '從黑暗中撲上來，留下三道爪痕', '貓妖再活上幾十年，尾巴就會分成兩條。牠看遍了城裡人的一舉一動，吃飯、睡覺、走路、說謊，所以動詞是牠的拿手科目。'],
  ['骨独楽', 'ほねごま', '只剩骨架，也能轉著砸下來', '傘紙破光了，只剩下傘骨，牠卻覺得這樣更輕快。下雨的夜裡，牠在狐之城的屋頂上跳舞，喀啦喀啦的聲音，就是牠的音樂。'],
  ['白い爪', 'しろいつめ', '消失後瞬間現身，揮出利爪', '白色的狐狸被當成神明的使者，帶來的本來都是好消息。牠看過太多人說「大」話，乾脆把形容詞藏起來，看看人們還能怎麼誇口。'],
  ['黒い羽', 'くろいはね', '射出羽毛，同時俯衝而下', '長著烏鴉的嘴和翅膀，是山裡的劍術高手，傳說還教過年輕武士練劍。牠收弟子只問一句話：「你要困難的，還是簡單的？」從來沒有人答對。'],
  ['怪談の舌', 'かいだんのした', '幽幽的藍光裡，甩出一條長舌', '晚上聚在一起說鬼故事，每說完一個就熄掉一盞燈。說到第一百個、燈全滅的時候，牠就會現身。牠很在意數字，少數一個都不行。'],
  ['九つの火', 'ここのつのひ', '九團狐火排成扇形，一起飛來', '活了上千年的狐狸，每一條尾巴都藏著一種本事。她曾化身美人住進皇宮，靠的不是法術，而是會說話。狐之城的文字，全收在她的第九條尾巴裡。'],
  ['黒転がり', 'くろころがり', '無聲無息地滾過來撞你', '被墨水潑了一身的達磨。牠守在言靈之塔的第一層，相信只會單字不算會說話。想上樓，就說出一個完整的句子。'],
  ['渦潮転がり', 'うずしおころがり', '捲著水花，滾動衝撞', '比河童更大、更凶的水中妖怪，身上的鱗片連箭都射不穿。牠負責看守塔裡的水池，哪裡有什麼東西、少了什麼東西，全都逃不過牠。'],
  ['大目玉', 'おおめだま', '大眼睛狠狠一瞪，射出強光', '你越抬頭看牠，牠就變得越高大。破解的方法是反過來，從頭慢慢看到腳。招式名字「大目玉」在日語裡，還有「被狠狠罵一頓」的意思。'],
  ['闇巻き', 'やみまき', '黑布張開，把你捲進黑暗', '塔裡織給巨龍的黑布，每一根線都是被吃掉的願望。「想要」、「喜歡」、「想去」……披上它的人，會忘記自己本來想要什麼。'],
  ['地割り', 'じわり', '跳起來，一棒把地面敲裂', '和赤鬼一起長大的好朋友，個性卻相反，安靜又愛回想從前。牠替巨龍看守過去的話語，心裡一直記得，有一句「對不起」還沒說出口。'],
  ['文字の嵐', 'もじのあらし', '吐出文字的洪流', '很久以前，牠只是一條住在塔頂、沒有名字的小龍。聽見人們彼此呼喚，牠好羨慕，就吃下了第一個字。吃得越多，越覺得寂寞，最後吞掉了整個世界的言靈。也許牠想要的，只是有人叫牠一聲。'],
];
const REVENGE_LORE = ['影の爪', 'かげのつめ', '黑影伸長手臂，一爪抓來', '你答錯又忘記的字，會聚成一團黑影跟在身後。牠不是壞妖怪，只是不想被忘記。把那些字重新記住，牠就會安心離開。'];

const foeOf = g => g < 0 ? REVENGE : STAGES[g], loreOf = g => g < 0 ? REVENGE_LORE : FOE_LORE[g];
const foePic = s => s.g < 0 ? Art.revenge('？') : foeArt(s);
const foeIcon = s => s.g < 0 ? Art.icon(foePic(s)) : palIcon(s);
const met = g => g < 0 || isOpen(g);

/* ---------- 圖鑑裡的角色和妖怪清單 ---------- */
const bookTabs = on => `<div class="zones">${[['book', '文字'], ['heroes', '角色'], ['foes', '妖怪']].map(([a, n]) => `<button data-act="${a}" aria-pressed="${a === on}">${n}</button>`).join('')}</div>`;
const heroLook = k => S ? { sex: S.sex, job: k, st: styleNo(k), w: S.gear[k].w, o: S.gear[k].o } : { sex: draft.sex, job: k, st: 0 };
function heroes() {
  show('heroes', `${head('圖鑑', 'map')}${bookTabs('heroes')}<p class="hint">點一下看背景故事和招式預覽。</p>
    ${Object.entries(JOBS).map(([k, j]) => `<button class="stage" data-act="who" data-k="${k}">${body(heroLook(k))}<span><b>${j.zh}</b><small>${HERO_LORE[k].from}</small><small>「${HERO_LORE[k].quote}」</small></span></button>`).join('')}`);
}
function foes() {
  const cell = s => met(s.g) ? `<button data-act="foe" data-i="${s.g}">${foeIcon(s)}<b>${ja(s.jp)}</b><small>${s.zh}</small></button>` : `<button class="dark" disabled>${foeIcon(s)}<b>？？？</b><small>還沒遇過</small></button>`;
  show('foes', `${head('圖鑑', 'map')}${bookTabs('foes')}<p class="hint">已經遇到 ${STAGES.filter(s => met(s.g)).length} / ${STAGES.length} 隻。點一下看背景故事和招式預覽。</p>
    ${ZONES.map((z, i) => `<h3>${z.zh}</h3><div class="foegrid">${STAGES.filter(s => s.zone === i).map(cell).join('')}</div>`).join('')}<h3>特別的妖怪</h3><div class="foegrid">${cell(REVENGE)}</div>`);
}

/* ---------- 介紹頁 ---------- */
let goBack = null;
// 記住從哪一頁、捲到哪裡來的，按返回就回到原處
function remember() {
  const from = { create, jobpage: jobs, shop, skillpage: skills, lesson: () => lesson(lessonAt), pals: () => pals(), heroes, foes }[app.className], y = window.scrollY;
  if (from) goBack = () => { from(); window.scrollTo(0, y); };
}
function leave() { B = null; (goBack || title)(); }
// 每次預覽都重畫舞台，上一招演到一半也能馬上換
function setStage(s, o) {
  $('.cutin')?.remove();
  $('#stage').innerHTML = `<svg viewBox="0 0 360 260" aria-hidden="true"><g id="cam">${Art.bg(s.bg)}<g id="bx"></g>
    <g transform="${s.boss ? 'translate(200 72) scale(1.12)' : 'translate(208 92)'}"><g id="f" class="idle late">${foePic(s)}</g></g>
    <g transform="translate(28 92)"><g id="p" class="idle">${Art.hero(o)}</g></g><g id="fx"></g></g></svg>`;
  stand(o);
  return B = { demo: true, s, look: o };
}
const profile = (name, line, html) => show('profile', `${head(name, 'leave')}<div class="scene"><div id="stage"></div><p id="log" aria-live="polite">${line}</p></div>${calm.matches ? '<p class="hint">這台裝置開啟了「減少動態效果」，所以招式只顯示說明，不播放動畫。</p>' : ''}${html}`);
const facts = rows => `<dl class="facts">${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
const moveCard = (attr, s, note, zh, cls = '') => `<button class="mvb ${cls}" ${attr} aria-pressed="false"><b lang="ja">${rb(s)}</b><small>${note}</small><span>${zh}</span></button>`;
const marked = el => $$('.mvb').forEach(x => x.setAttribute('aria-pressed', x === el));

// 試穿：介紹頁上的角色現在穿什麼。只換畫面，不會真的換裝或花錢
let fit = null;
const gearIcon = (o, t, i) => t === 'w' && o.job === 'samurai' ? Art.icon(`<g ${L}>${arms(i, o.st)}</g>`, o.st ? '56 24 114 120' : '78 26 90 98') : Art.icon(Art.hero({ ...o, [t]: i }), t === 'w' ? (o.job === 'taichi' ? '78 78 44 44' : '80 6 80 110') : '14 60 96 92');
const gearNames = (k, t, st = 0) => t === 'o' ? JOBS[k].outfits : JOBS[k].styles[st].weapons || JOBS[k].weapons;
function gearRow(k, t) {
  const own = S?.gear[k][t + 'o'] ?? 0;
  return `<h4>${t === 'w' ? '武器' : '服裝'}</h4><div class="foegrid">${gearNames(k, t, fit.st).map(([jp, zh], i) => `<button class="gear" data-act="tryon" data-t="${t}" data-i="${i}" aria-pressed="${fit[t] === i}">${gearIcon(fit, t, i)}<b>${ja(jp)}</b><small>${zh}</small><small>${i <= own ? '<span class="ok">已擁有</span>' : `${PRICE[t][i]} 金`}</small></button>`).join('')}</div>`;
}
function tryOn(t, i) {
  fit = { ...fit, [t]: i }; setStage(STAGES[0], fit); marked(null);
  $$('.gear').forEach(x => x.setAttribute('aria-pressed', fit[x.dataset.t] === +x.dataset.i));
  const [jp, zh] = gearNames(fit.job, t, fit.st)[i];
  $('#log').innerHTML = `${ja(jp)}　${zh}・${i ? `${t === 'w' ? '攻擊' : '體力'} +${TIER[i] * 100}%` : '基本裝備'}`;
}
// m 直接示範這一招；t、i 直接試穿這件裝備；st 看第幾個流派
function who(k, m, t, i, st) {
  remember(); fit = heroLook(k); fit.st = m ? SKILLS[m].st : st ?? fit.st;
  const j = JOBS[k], sty = j.styles[fit.st], l = HERO_LORE[k], mine = (S?.jobs[k] && (fit.st ? hasAlt(k) && S.jobs[k].alt.skills : S.jobs[k].skills)) || [];
  profile(j.zh, `「${l.quote}」`, `<div class="zones">${Object.entries(JOBS).map(([x, y]) => `<button data-act="who" data-k="${x}" aria-pressed="${x === k}">${y.zh}</button>`).join('')}</div>
    ${j.styles[1] ? `<div class="zones">${j.styles.map((x, n) => `<button data-act="who" data-k="${k}" data-st="${n}" aria-pressed="${n === fit.st}"><b>${x.zh}</b><small>${n ? `Lv ${STYLE_LV} 開放` : '一開始就會'}</small></button>`).join('')}</div>` : ''}
    <h3>招式預覽</h3><p class="hint">點一招就會示範，還沒學會的也能看。</p>
    <div class="mvs">${sty.skills.map((s, i) => moveCard(`data-act="demo" data-k="${s.id}"`, s, `${ja(costText(s, j.res))}${s.el ? `・${EL[s.el]}屬性` : ''}・${mine.includes(s.id) ? '<span class="ok">已學會</span>' : `Lv ${s.lv}`}`, s.zh, i === 0 || i === 7 ? 'wide' : '')).join('')}</div>
    <section class="story" id="gear"><h3>裝備預覽</h3><p class="hint">點一下就會換上，只是試穿，不會花金幣。</p>${gearRow(k, 'w')}${gearRow(k, 'o')}<button class="main" data-act="demo" data-k="${sty.skills[0].id}">▶ 穿這套出招</button></section>
    <section class="story"><h3>背景故事</h3>${l.story.map(t => `<p>${t}</p>`).join('')}${facts([['出身', l.from], ['擅長', l.good], ['罩門', l.bad]])}</section>
    <section class="story"><h3>${j.styles[1] ? sty.zh + '的' : ''}打法</h3><p>${sty.how}</p></section>`);
  setStage(STAGES[0], fit);
  if (t) { tryOn(t, i); $('#gear').scrollIntoView({ block: 'end' }); }
  if (m) demo(m, $(`.mvb[data-k="${m}"]`));
}
function foe(g) {
  remember();
  const s = foeOf(g), [jp, yomi, zh, story] = loreOf(g);
  profile(s.zh, s.say, `<div class="foe-head"><p class="foe-name" lang="ja">${rb(s)}</p><small>${g < 0 ? '由你常答錯的字變成' : `${ZONES[s.zone].zh}・${s.boss ? '頭目' : `第 ${s.n + 1} 關`}・${s.label}`}</small></div>
    <h3>招式預覽</h3><div class="mvs">${moveCard('data-act="strike"', { jp, yomi }, '一般攻擊', zh, 'wide')}${s.heavy ? `<button class="mvb wide" data-act="strike" data-h="1" aria-pressed="false"><b>${s.heavy}</b><small class="ng">頭目大招</small><span>先蓄力，再連續攻擊兩次</span></button>` : ''}</div>
    <section class="story"><h3>背景故事</h3><p>${story}</p>${g < 0 ? '' : facts([['棲息地', placeOf(s)], ['弱點', `${EL[s.weak]}屬性`], ['抵抗', `${EL[s.resist]}屬性`], ['當夥伴', `${PAL_TYPES[PAL_OF[g]].zh}型`]])}</section>${traitIntro(s)}`);
  setStage(s, look());
}

/* ---------- 播放 ---------- */
async function demo(key, el) {
  const s = SKILLS[key], b = setStage(STAGES[0], fit);
  marked(el); $('#log').innerHTML = `${ja(s.jp)}　${s.zh}`;
  if (s.echo) { b.spirit = { id: 'kazesei', atk: 1, left: 3 }; showSpirit(b); } // 示範有精靈在場的樣子
  await wait(b, 200);
  for (let h = 0; h < (s.hits || 1); h++) {
    await playMove(b, key, true, h, sfx => Snd.fx(s.power ? sfx || 'hit' : 'heal'), false);
    if (h) continue; // 附加效果只提示一次
    if (s.heal) pop('p', '回復', 'heal');
    if (s.guard) pop('p', '護身', 'block');
    if (s.charge) pop('p', '蓄力', 'crit');
    if (s.weaken) pop('f', '變弱', 'block');
    if (s.spirit) { // 精靈留下來，示範牠之後每回合會做什麼
      b.spirit = { ...s.spirit, id: key, left: 3 }; showSpirit(b); await wait(b, 600);
      await spiritMove(b, b.spirit, () => { const p = s.spirit; Snd.fx(p.atk ? 'hit' : p.ward ? 'block' : 'heal'); if (p.atk) pop('f', '追加', 'crit'); if (p.heal) pop('p', '回復', 'heal'); if (p.ward) pop('p', '守護', 'block'); if (p.res) pop('p', '魔力 +1', 'heal'); });
    }
  }
}
async function strike(heavy, el) {
  const b = setStage(B.s, look()), s = b.s, [jp, , zh] = loreOf(s.g);
  marked(el); $('#log').innerHTML = heavy ? `${s.heavy}　連續攻擊兩次` : `${ja(jp)}　${zh}`;
  await wait(b, 200);
  if (heavy) await cutin(b, foePic(s), '-20 -24 150 120', s.heavy, true);
  for (let h = 0; h < (heavy ? 2 : 1); h++) {
    windup(b, heavy); await wait(b, h ? 250 : 520);
    await foeStrike(b, { ok: false }, heavy, () => Snd.fx('hurt'));
  }
}
