'use strict';
// 職業、招式、裝備、關卡與數值。調難度改這裡。
const MAX_LV = 30, RES_MAX = 5, STYLE_LV = 5;
const maxHp = lv => 60 + 10 * (lv - 1), atkOf = lv => 10 + 3 * (lv - 1), xpNeed = lv => 30 * lv;
const TIER = [0, .12, .25]; // 第 1、2、3 階裝備的加成
const EL = { fire: '火', water: '水', bolt: '雷' };

// 每個職業有一到兩個流派（styles），第二個流派到 STYLE_LV 才開放。等級、經驗、裝備共用，技能點每派各算一份。
// rule 是流派取得資源和戰鬥的規則：guard 格擋成功 [普通, 完美] 得多少；hit 攻擊答對 [普通, 爆擊] 得多少（連擊只算第一下）；
// each 每答對一題得多少；miss 答錯扣多少；base 用不耗資源的招式答對得多少；combo 每 1 點資源加多少威力；crit 爆擊倍率；counter 格擋後反擊；
// steady 格擋成功時傷害再乘上多少。流派的武器名稱不同時，另外寫 weapons（階級和價格共用）
// 招式依序是：根、左1、右1、左2、右2、左3、右3、奧義。左右兩條路線各自往下學。
// power 威力；hits 連擊；all 耗盡全部資源並乘上數量；heal 回復比例；charge 下一擊倍率；
// guard 下次受傷減半且作答時間 +4 秒；weaken 敵人兩回合攻擊力下降；el 屬性；
// spirit 召喚精靈留場 3 回合，每回合攻擊答對後：atk 追加攻擊、heal 回復、ward 擋掉多少傷害、res 得到資源；echo 有精靈在場時威力乘上多少
const JOBS = {
  taichi: {
    zh: '武術家', jp: '武術家', yomi: 'ぶじゅつか', res: '氣', start: 0, tip: '太極以柔克剛，八極貼身爆發',
    styles: [
      {
        id: 'taichi', zh: '太極拳', jp: '太極拳', tip: '格擋累積「氣」，借力反擊',
        how: '<b>格擋</b>會反擊並累積氣，2.5 秒內答對更強。存夠氣再放大招。',
        rule: { guard: [1, 2], counter: true },
        skills: [
          { id: 'suishu', jp: '推手', yomi: 'すいしゅ', cost: 0, lv: 1, zh: '貼身黏住，再近身一推', power: 1 },
          { id: 'unshu', jp: '雲手', yomi: 'うんしゅ', cost: 1, lv: 2, zh: '攻擊並回復 20% 體力', power: .7, heal: .2 },
          { id: 'tanben', jp: '単鞭', yomi: 'たんべん', cost: 2, lv: 3, zh: '二連擊，第二題限時', power: 1.3, hits: 2 },
          { id: 'hakkei', jp: '発勁', yomi: 'はっけい', cost: 3, lv: 4, zh: '耗盡所有氣，越多越痛', power: .9, all: true },
          { id: 'enshu', jp: '掩手肱捶', yomi: 'えんしゅこうすい', cost: 2, lv: 6, zh: '纏絲一拳，單發重擊', power: 2.5 },
          { id: 'hakkaku', jp: '白鶴亮翅', yomi: 'はっかくりょうし', cost: 1, lv: 8, zh: '護身：下次受傷減半、反擊三倍', power: .8, guard: true },
          { id: 'kongo', jp: '金剛搗碓', yomi: 'こんごうとうたい', cost: 3, lv: 10, zh: '震地，敵人兩回合變弱', power: 2.9, weaken: true },
          { id: 'inyo', jp: '陰陽', yomi: 'いんよう', cost: 5, lv: 13, zh: '奧義：重創並回復 30% 體力', power: 5.2, heal: .3 },
        ],
      },
      {
        id: 'hakkyoku', zh: '八極拳', jp: '八極拳', tip: '攻擊累積「氣」，貼身爆發',
        how: '<b>攻擊答對</b>氣 +1，<b>爆擊 +2</b>。格擋只能減傷，不會反擊，所以要搶先把敵人打倒。先用「震脚」蓄力，再接重擊最痛。',
        rule: { hit: [1, 2] },
        skills: [
          { id: 'shosui', jp: '衝捶', yomi: 'しょうすい', cost: 0, lv: 1, zh: '踏步衝進去，直直一拳', power: 1.3 },
          { id: 'shinkyaku', jp: '震脚', yomi: 'しんきゃく', cost: 0, lv: 2, zh: '蓄力：下一擊威力 2.2 倍', power: 0, charge: 2.2 },
          { id: 'chushin', jp: '頂心肘', yomi: 'ちょうしんちゅう', cost: 1, lv: 3, zh: '瞬間貼身，一記肘擊', power: 2.1 },
          { id: 'sodosho', jp: '双撞掌', yomi: 'そうどうしょう', cost: 2, lv: 4, zh: '敵人兩回合變弱', power: 2.7, weaken: true },
          { id: 'renkan', jp: '連環腿', yomi: 'れんかんたい', cost: 2, lv: 6, zh: '飛踢二連擊，第二題限時', power: 1.55, hits: 2 },
          { id: 'tetsuzan', jp: '鉄山靠', yomi: 'てつざんこう', cost: 2, lv: 8, zh: '用背撞，單發重擊', power: 3 },
          { id: 'tsuten', jp: '立地通天炮', yomi: 'りっちつうてんほう', cost: 3, lv: 10, zh: '往上轟，把敵人打飛', power: 4 },
          { id: 'mouko', jp: '猛虎硬爬山', yomi: 'もうここうはざん', cost: 3, lv: 13, zh: '奧義：耗盡氣連續猛攻', power: 1.3, all: true },
        ],
      },
    ],
    weapons: [['布の腕輪', '布手環'], ['翡翠の腕輪', '翡翠手環'], ['龍の籠手', '龍之護手']],
    outfits: [['白い道着', '白色練功服'], ['黒い道着', '黑色練功服'], ['紅い長衣', '紅色長衣']],
  },
  samurai: {
    zh: '武士', jp: '侍', yomi: 'さむらい', res: '剣気', start: 0, tip: '武士刀一擊必殺，薙刀攻守平均',
    styles: [
      {
        id: 'katana', zh: '武士刀', jp: '刀', tip: '連續答對累積剣気，一擊必殺',
        how: '<b>每答對一題</b>剣気 +1，也讓攻擊更強；<b>答錯就歸零</b>。用「構え」蓄力，再一刀決勝負。',
        rule: { each: 1, miss: 5, combo: .08, crit: 1.7 },
        skills: [
          { id: 'kesa', jp: '袈裟斬り', yomi: 'けさぎり', cost: 0, lv: 1, zh: '斜劈一刀', power: 1 },
          { id: 'kamae', jp: '構え', yomi: 'かまえ', cost: 0, lv: 2, zh: '蓄力：下一擊威力 2.4 倍', power: 0, charge: 2.4 },
          { id: 'tsuki', jp: '突き', yomi: 'つき', cost: 1, lv: 3, zh: '瞬間突刺', power: 1.6 },
          { id: 'mikiri', jp: '見切り', yomi: 'みきり', cost: 1, lv: 4, zh: '閃身一斬，下次受傷減半', power: .9, guard: true },
          { id: 'tsubame', jp: '燕返し', yomi: 'つばめがえし', cost: 2, lv: 6, zh: '二連斬，第二題限時', power: 1.25, hits: 2 },
          { id: 'tsukikage', jp: '月影', yomi: 'つきかげ', cost: 2, lv: 8, zh: '月下一斬，回復 20% 體力', power: 1.6, heal: .2 },
          { id: 'midare', jp: '乱れ桜', yomi: 'みだれざくら', cost: 3, lv: 10, zh: '三連斬，後兩題限時', power: 1.1, hits: 3 },
          { id: 'iai', jp: '居合斬り', yomi: 'いあいぎり', cost: 3, lv: 13, zh: '奧義：耗盡剣気的一閃', power: 1, all: true },
        ],
      },
      {
        id: 'naginata', zh: '薙刀', jp: '薙刀', tip: '答錯只扣 1 點剣気，攻守平均',
        how: '<b>每答對一題</b>剣気 +1，<b>答錯只扣 1 點</b>，不會歸零。格擋成功時受的傷再減半。沒有「剣気越多越痛」的加成，所以存到就用，靠連擊穩穩取勝。',
        rule: { each: 1, miss: 1, steady: .5 },
        weapons: [['無銘の薙刀', '無名薙刀'], ['業物の薙刀', '名匠薙刀'], ['妖薙刀・村雨', '妖薙刀村雨']],
        skills: [
          { id: 'nagi', jp: '薙ぎ払い', yomi: 'なぎはらい', cost: 0, lv: 1, zh: '長柄大橫掃', power: 1.15 },
          { id: 'ishizuki', jp: '石突き', yomi: 'いしづき', cost: 1, lv: 2, zh: '用柄尾頂開，下次受傷減半', power: 1, guard: true },
          { id: 'sune', jp: '脛斬り', yomi: 'すねぎり', cost: 1, lv: 3, zh: '掃腿，敵人兩回合變弱', power: 1.3, weaken: true },
          { id: 'kazaguruma', jp: '風車', yomi: 'かざぐるま', cost: 2, lv: 4, zh: '旋轉二連斬，第二題限時', power: 1.35, hits: 2 },
          { id: 'tomoe', jp: '巴返し', yomi: 'ともえがえし', cost: 2, lv: 6, zh: '化開反斬，回復 20% 體力', power: 1.6, heal: .2 },
          { id: 'mizuguruma', jp: '水車', yomi: 'みずぐるま', cost: 2, lv: 8, zh: '由下往上，單發重擊', power: 2.7 },
          { id: 'tsumuji', jp: '旋風', yomi: 'つむじかぜ', cost: 3, lv: 10, zh: '三連掃，後兩題限時', power: 1.25, hits: 3 },
          { id: 'daisharin', jp: '大車輪', yomi: 'だいしゃりん', cost: 3, lv: 13, zh: '奧義：耗盡剣気的大旋斬', power: 1.1, all: true },
        ],
      },
    ],
    weapons: [['無銘の打刀', '無名打刀'], ['業物の打刀', '名匠打刀'], ['妖刀・村雨', '妖刀村雨']],
    outfits: [['藍の着物', '靛藍和服'], ['臙脂の着物', '胭脂和服'], ['白銀の羽織', '白銀羽織']],
  },
  mage: {
    zh: '賢者', jp: '賢者', yomi: 'けんじゃ', res: '魔力', start: 2, tip: '元素打弱點，精靈當幫手',
    styles: [
      {
        id: 'genso', zh: '元素魔法', jp: '元素魔法', tip: '火、水、雷，打中弱點更痛',
        how: '看準敵人的<b>弱點屬性</b>，威力 1.4 倍。你常會遇到<b>排列假名</b>的題目，那是咒文，答對再多 15%。火の玉答對會回復魔力。',
        rule: { guard: [1, 1], base: 1 },
        skills: [
          { id: 'hinotama', jp: '火の玉', yomi: 'ひのたま', cost: 0, lv: 1, zh: '火球，答對回復 1 魔力', power: 1, el: 'fire' },
          { id: 'mizunoya', jp: '水の矢', yomi: 'みずのや', cost: 1, lv: 2, zh: '三支水箭', power: 1.3, el: 'water' },
          { id: 'ikazuchi', jp: '雷', yomi: 'いかずち', cost: 1, lv: 3, zh: '召喚落雷', power: 1.3, el: 'bolt' },
          { id: 'iyashi', jp: '癒やし', yomi: 'いやし', cost: 2, lv: 4, zh: '回復 45% 體力', power: 0, heal: .45 },
          { id: 'kaen', jp: '火炎嵐', yomi: 'かえんあらし', cost: 2, lv: 6, zh: '火焰二連擊，第二題限時', power: 1, hits: 2, el: 'fire' },
          { id: 'koori', jp: '氷の壁', yomi: 'こおりのかべ', cost: 1, lv: 8, zh: '冰牆護身，下次受傷減半', power: .9, guard: true, el: 'water' },
          { id: 'inazuma', jp: '稲妻', yomi: 'いなずま', cost: 3, lv: 10, zh: '雷擊，敵人兩回合變弱', power: 2, weaken: true, el: 'bolt' },
          { id: 'ryusei', jp: '流星', yomi: 'りゅうせい', cost: 3, lv: 13, zh: '奧義：耗盡魔力召喚流星', power: .95, all: true },
        ],
      },
      {
        id: 'seirei', zh: '精靈魔法', jp: '精霊魔法', tip: '召喚精靈留在場上幫忙',
        how: '召喚的精靈會<b>停留 3 回合</b>。每回合只要<b>攻擊答對</b>，牠就幫你一次；答錯，牠那回合就不動。場上只能有一隻，叫出新的會取代舊的。有精靈在場時，「共鳴」的威力大增。光の玉答對會回復魔力。',
        rule: { guard: [1, 1], base: 1 },
        skills: [
          { id: 'hikari', jp: '光の玉', yomi: 'ひかりのたま', cost: 0, lv: 1, zh: '光球，答對回復 1 魔力', power: 1 },
          { id: 'kazesei', jp: '風の精霊', yomi: 'かぜのせいれい', cost: 1, lv: 2, zh: '召喚：每回合追加攻擊', power: .9, spirit: { atk: .5 } },
          { id: 'izumisei', jp: '泉の精霊', yomi: 'いずみのせいれい', cost: 1, lv: 3, zh: '召喚：每回合回復體力', power: .9, spirit: { heal: .1 } },
          { id: 'kisei', jp: '樹の精霊', yomi: 'きのせいれい', cost: 1, lv: 4, zh: '召喚：每回合擋 40% 傷害', power: .9, spirit: { ward: .4 } },
          { id: 'tsuru', jp: '蔓縛り', yomi: 'つるしばり', cost: 2, lv: 6, zh: '敵人兩回合變弱', power: 2, weaken: true },
          { id: 'tsukisei', jp: '月の精霊', yomi: 'つきのせいれい', cost: 1, lv: 8, zh: '召喚：每回合多 1 魔力', power: .9, spirit: { res: 1 } },
          { id: 'kyomei', jp: '共鳴', yomi: 'きょうめい', cost: 2, lv: 10, zh: '有精靈在場，威力加倍', power: 1.5, echo: 2 },
          { id: 'seireio', jp: '精霊王', yomi: 'せいれいおう', cost: 5, lv: 13, zh: '奧義：重擊，並留場幫忙', power: 4, spirit: { atk: .6, heal: .1 } },
        ],
      },
    ],
    weapons: [['木の杖', '木杖'], ['月の杖', '月之杖'], ['星の杖', '星之杖']],
    outfits: [['紫のローブ', '紫色長袍'], ['碧のローブ', '碧色長袍'], ['星空のローブ', '星空長袍']],
  },
};
const SKILLS = {}; // st 是第幾個流派，ult 是奧義
for (const j in JOBS) JOBS[j].styles.forEach(({ skills }, st) => skills.forEach((s, i) => {
  SKILLS[s.id] = { ...s, job: j, st, ult: i === 7, need: i < 1 ? [] : i < 3 ? [skills[0].id] : i < 7 ? [skills[i - 2].id] : [skills[5].id, skills[6].id] };
}));

const PRICE = { w: [0, 350, 1200], o: [0, 300, 1000] };
const POTIONS = [
  { jp: '薬草', yomi: 'やくそう', zh: '回復 40% 體力', price: 30 },
  { jp: '霊薬', yomi: 'れいやく', zh: '招式資源 +3', price: 50 },
];
const POT_MAX = 9;

const ZONES = [
  { jp: 'ひらがなの里', zh: '平假名之里', sub: '平假名' },
  { jp: 'カタカナの港', zh: '片假名之港', sub: '片假名與拗音' },
  { jp: '雪の村', zh: '雪之村', sub: '生活單字' },
  { jp: '狐の城', zh: '狐之城', sub: '動詞與形容詞' },
  { jp: '言霊の塔', zh: '言靈之塔', sub: '基礎句型' },
];
// [圖, 名字, 讀音, 中文, 弱點, 抗性, 內容, 台詞, 棲息地（places.js）, 換色]
const FOES = [
  ['chochin', '提灯お化け', 'ちょうちんおばけ', '燈籠妖怪', 'water', 'fire', 'あ行・か行', '「あ」到「こ」的文字，是我吃掉的！', 'alley'],
  ['kasa', 'から傘', 'からかさ', '雨傘妖怪', 'fire', 'water', 'さ行・た行', '下雨天，文字都被沖走囉～', 'eaves'],
  ['neko', '化け猫', 'ばけねこ', '貓妖', 'water', 'bolt', 'な行・は行', '喵！這些字是我的玩具。', 'bamboo'],
  ['kappa', '河童', 'かっぱ', '河童', 'bolt', 'water', 'ま行・や行・ら行', '想要文字？先跟我比相撲！', 'river'],
  ['kozo', '一つ目小僧', 'ひとつめこぞう', '獨眼小和尚', 'fire', 'bolt', 'わ行・濁音・半濁音', '嘿嘿，加兩點、加圈圈，你分得出來嗎？', 'oldtemple'],
  ['tengu', '天狗', 'てんぐ', '天狗', 'bolt', 'fire', '平假名總複習', '人類，把平假名全部答對，我就把言靈還你！', 'tengumt', null, '大旋風'],
  ['onibi', '鬼火', 'おにび', '鬼火', 'water', 'fire', 'ア行・カ行・サ行', '燒掉！片假名通通燒掉！', 'nightbeach'],
  ['momen', '一反木綿', 'いったんもめん', '飛布妖怪', 'fire', 'water', 'タ行・ナ行・ハ行', '輕飄飄～字也輕飄飄～', 'warehouse'],
  ['kabe', '塗り壁', 'ぬりかべ', '牆壁妖怪', 'water', 'bolt', 'マ行・ヤ行・ラ行・ワ行', '此路……不通……', 'stonewall'],
  ['chagama', '分福茶釜', 'ぶんぶくちゃがま', '茶壺狸貓', 'bolt', 'fire', '片假名濁音・半濁音', '咕嚕咕嚕，字都煮成茶了！', 'teahouse'],
  ['umi', '海坊主', 'うみぼうず', '海和尚', 'bolt', 'water', '拗音・促音', '小小的 ゃゅょ，你看得清楚嗎？', 'stormsea'],
  ['oni', '赤鬼', 'あかおに', '赤鬼', 'water', 'fire', '片假名總複習', '哇哈哈！用我的鐵棒考考你！', 'onipier', null, '鐵棒連打'],
  ['daruma', '達磨', 'だるま', '達磨', 'fire', 'water', '學過的詞換上漢字', '七顛八起！漢字來了！', 'darumahall'],
  ['tanuki', '豆狸', 'まめだぬき', '狸貓', 'bolt', 'water', '人與家', '我變我變我變變變！', 'brewery'],
  ['fox', '管狐', 'くだぎつね', '管狐', 'water', 'fire', '場所', '想去哪裡？我帶你迷路～', 'crossroad'],
  ['warashi', '座敷童子', 'ざしきわらし', '座敷童子', 'fire', 'bolt', '時間', '昨天、今天、明天，都陪我玩！', 'oldroom'],
  ['onibi', '狐火', 'きつねび', '狐火', 'bolt', 'fire', '吃的與物品', '冷冷的火，也會燙喔。', 'foxfire', { '#ff8a3c': '#58b8e8', '#ffd35a': '#d4f4ff', '#e4572e': '#3a7cc0' }],
  ['yuki', '雪女', 'ゆきおんな', '雪女', 'fire', 'water', '生活單字總複習', '把你的話語，全都凍起來……', 'icecave', null, '暴風雪'],
  ['neko', '猫又', 'ねこまた', '貓又', 'bolt', 'fire', '動詞（一）', '活了一百年，動詞我最熟。', 'market', { '#fbf3e4': '#4b4562', '#eee3d2': '#4b4562', '#e58a3a': '#8f7fc0', '#4a4058': '#2e2942' }],
  ['kasa', '骨傘', 'ほねからかさ', '骨傘', 'fire', 'bolt', '動詞（二）', '喀啦喀啦，動起來！', 'rooftop', { '#7d5ba6': '#b8453a', '#573a7d': '#7d2620' }],
  ['fox', '白狐', 'びゃっこ', '白狐', 'bolt', 'water', '形容詞（一）', '大的？小的？別看走眼了。', 'inari', { '#e8903f': '#f4f1fa', '#b8622a': '#b9a8d8' }],
  ['karasu', '烏天狗', 'からすてんぐ', '烏鴉天狗', 'bolt', 'fire', '形容詞（二）', '嘎！困難的，還是簡單的？', 'cliff'],
  ['chochin', '青行灯', 'あおあんどん', '青燈妖怪', 'water', 'bolt', '數字與方位', '數到一百，我就會出現……', 'hundred', { '#f28a3c': '#5aa7d6', '#c9602a': '#2f6f9f' }],
  ['kyubi', '九尾の狐', 'きゅうびのきつね', '九尾狐', 'water', 'fire', '動詞與形容詞總複習', '九條尾巴，九道難題。', 'keep', null, '九尾狐火'],
  ['daruma', '黒達磨', 'くろだるま', '黑達磨', 'bolt', 'fire', 'は・の・ですか', '單字會了，句子呢？', 'archive', { '#d5382f': '#3d3654', '#a32620': '#262038' }],
  ['kappa', '水虎', 'すいこ', '水虎', 'bolt', 'water', 'あります・います・を', '在這裡的，是誰呢？', 'pool', { '#7cc576': '#5b9fd0', '#6fb86a': '#4f8fc0', '#2f5a3d': '#26466b' }],
  ['kozo', '大入道', 'おおにゅうどう', '大入道', 'fire', 'bolt', 'へ・に・で', '你要去哪裡？怎麼去？', 'stairs', { '#54618f': '#7a3b4a', '#4a7bc8': '#c84a4a' }],
  ['momen', '黒い反物', 'くろいたんもの', '黑布妖怪', 'fire', 'water', '形容詞・好き・たい', '說說看，你想要什麼？', 'loom', { '#fdfaf0': '#5a4f7c', '#d8cfb8': '#3b3358' }],
  ['oni', '青鬼', 'あおおに', '青鬼', 'fire', 'water', '過去・否定・てください', '過去的事，你說得出來嗎？', 'memory', { '#d8433a': '#3f74c4', '#a82c26': '#294f8c' }],
  ['koto', '言喰い', 'ことくい', '噬言之龍', 'bolt', 'fire', '最終決戰', '所有的言靈……都是我的……', 'summit', null, '噬言咆哮'],
];
// 復仇怪由常答錯的字變成，不屬於任何關卡；體力和攻擊力在 battle.js 依等級計算
const REVENGE = { g: -1, foe: 'revenge', jp: '復讐の影', yomi: 'ふくしゅうのかげ', zh: '復仇怪', bg: 'oblivion', say: '你忘記我了，對吧……？' };
// 妖怪夥伴：四種類型，v 是 1～3 級的效果；頭目再乘 1.25
const PAL_TYPES = { atk: { zh: '攻擊', v: [.5, .65, .8] }, guard: { zh: '守護', v: [.3, .4, .5] }, heal: { zh: '治癒', v: [.04, .05, .06] }, res: { zh: '助氣', v: [1, 1, 1] } };
const PAL_COST = [1, 2, 3]; // 收服、升 2 級、升 3 級要幾個御守
// 依關卡順序，一區一行
const PAL_OF = `res guard heal res res atk
atk guard guard heal res atk
guard heal heal heal atk guard
heal guard heal atk res atk
guard res guard res atk atk`.split(/\s+/);
// 妖怪特性（程式在 traits.js）
const TRAITS = {
  hide: { zh: '遮字', what: '牠攻擊時，會遮住一個選項。', tip: '看得到的都不對，就是被遮住的那個。' },
  eat: { zh: '吃字', what: '你每答錯一題，牠就回復體力。', tip: '不確定時慢慢想，別亂猜。' },
  steal: { zh: '偷竊', what: '沒擋住，就會被偷走 1 點資源；沒得偷時會更痛。', tip: '存夠資源就快點用掉。' },
  trick: { zh: '幻術', what: '你答錯的字，過一會兒會再出現。', tip: '記住正解，第二次答對必定爆擊或完美格擋！' },
  float: { zh: '飄忽', what: '很會閃躲，攻擊只有七成傷害。', tip: '連續答對 2 題以上（格擋也算），就能打個正著。' },
  burn: { zh: '灼燒', what: '沒擋住就會著火，每回合扣一點體力。', tip: '下一次攻擊答對就能滅火。' },
  wall: { zh: '硬殼', what: '有兩層硬殼，攻擊只有六成多的傷害。', tip: '攻擊每答對一題就破一層，先用連擊或小招。' },
  rage: { zh: '發怒', what: '每次沒擋住，攻擊力就上升，最多 3 層。', tip: '成功格擋一次，就消一層怒氣。' },
  gift: { zh: '福氣', what: '牠喜歡聰明的孩子。', tip: '每連續答對 3 題，會幫你回復體力。' },
  freeze: { zh: '凍結', what: '沒擋住，下回合只能用不耗資源的招式。', tip: '重要的大招，趁沒被凍住時用。' },
};
// 依關卡順序，一區一行；- 是沒有特性，+ 是兩種
const TRAIT_OF = `- hide eat steal trick float
burn float wall burn steal rage
wall steal trick gift burn freeze
eat hide trick float hide trick+burn
wall steal rage float rage eat+hide`.split(/\s+/).map(t => t === '-' ? [] : t.split('+'));
// 第一區的數值是手調的；之後依「建議等級」推算
const TUNED = [[42, 12], [64, 15], [105, 18], [120, 21], [175, 22], [500, 22]];
const STAGES = FOES.map(([foe, jp, yomi, zh, weak, resist, label, say, bg, tint, heavy], g) => {
  const zone = Math.floor(g / 6), n = g % 6, boss = n === 5, lv = Math.min(MAX_LV, g + 1);
  const hp = g < 6 ? TUNED[g][0] : Math.round(atkOf(lv) * (boss ? 22 + zone * 2.8 : 8 + zone * .7 + n * .5));
  const atk = g < 6 ? TUNED[g][1] : Math.round(maxHp(lv) * (boss ? .2 : .19));
  return { g, zone, n, foe, jp, yomi, zh, weak, resist, label, say, bg, tint, heavy, boss, traits: TRAIT_OF[g], hp, atk, lv, xp: Math.round(30 * (g + 1) * (boss ? 1.33 : 1)), gold: g < 6 ? [20, 30, 40, 50, 60, 150][g] : boss ? 150 + zone * 50 : 50 + g * 4 };
});
