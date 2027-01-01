// 產生遊戲的日語語音。先啟動 VOICEVOX 引擎（127.0.0.1:50021），再執行：
//   node voice-tools/make-voice.js check   只列出讀音和重音，不產生檔案
//   node voice-tools/make-voice.js         產生 voice/*.mp3 和 voice/index.js（已有且沒變的會略過）
// 需要 ffmpeg。讀音和課文不一致時會停下來，不會產生錯的語音。
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFile } = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'voice'), API = 'http://127.0.0.1:50021';
const SPEAKER = '九州そら', STYLE = 'ノーマル', VERSION = 1;
const ALL = new Function(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8') + ';return ALL')();

// 只寫假名的單字，給引擎看漢字，重音才會正確
const KANJI = Object.fromEntries('あか赤 あお青 いえ家 かお顔 えき駅 いけ池 こえ声 あき秋 うえ上 すし寿司 あさ朝 いす椅子 くち口 くつ靴 とけい時計 つくえ机 あした明日 そと外 つき月 おかしお菓子 ちかてつ地下鉄 いぬ犬 ねこ猫 はな花 ひと人 ほし星 さかな魚 なつ夏 にく肉 はこ箱 ふね船 ひこうき飛行機 やま山 あめ雨 ゆき雪 くるま車 よる夜 はる春 ふゆ冬 さくら桜 みみ耳 むし虫 もり森 とり鳥 さむらい侍 わたし私 ほん本 にほん日本 みず水 かぜ風 ごはんご飯 かばん鞄 でんわ電話 えんぴつ鉛筆 てがみ手紙 たまご卵 どうぶつ動物 みどり緑 ぶた豚 くだもの果物 ともだち友達 いしゃ医者 りょこう旅行 きって切手 ざっし雑誌'
  .split(' ').map(t => { const k = ALL.find(x => x.type === 'word' && !x.kj && t.startsWith(x.jp) && t.length > x.jp.length); if (!k) throw new Error('KANJI ' + t); return [k.jp, t.slice(k.jp.length)]; }));
// 引擎判斷錯時，在這裡直接指定讀音和重音（' 是重音下降處，放在最後代表平板）
const FIX = JSON.parse(fs.readFileSync(path.join(__dirname, 'fix.json'), 'utf8'));

const kata = t => t.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
const VOWEL = ['アカサタナハマヤラワガザダバパァャヮ', 'イキシチニヒミリギジヂビピィ', 'ウクスツヌフムユルグズヅブプゥュ', 'エケセテネヘメレゲゼデベペェ', 'オコソトノホモヨロヲゴゾドボポォョ'];
const vowel = c => 'アイウエオ'[VOWEL.findIndex(r => r.includes(c))] || '';
// 長音寫法統一成母音，再比對讀音
const norm = t => [...kata(t).replace(/[。？、\s'／/_]/g, '').replace(/ヲ/g, 'オ').replace(/ヂ/g, 'ジ').replace(/ヅ/g, 'ズ')].reduce((a, c) => { const v = vowel(a.at(-1)); return a + (c === 'ー' ? v : c === 'ウ' && v === 'オ' ? 'オ' : c === 'イ' && v === 'エ' ? 'エ' : c); }, '');

const clips = new Map(); // key -> {text, want}
for (const x of ALL) {
  if (x.type === 'kana') { const k = kata(x.jp); clips.set(k, { text: k, want: k }); }
  else if (x.type === 'word') { const t = x.kj || KANJI[x.jp] || x.jp; clips.set(t, { text: t, want: x.jp }); }
  else clips.set(x.jp, { text: x.jp + (/か$/.test(x.jp) ? '？' : '。'), want: x.toks.map(t => t === 'は' ? 'わ' : t === 'へ' ? 'え' : t.replace(/[一-鿿々]+\[([^\]]+)\]/g, '$1')).join('') });
}
const keyOf = x => x.type === 'kana' ? kata(x.jp) : x.type === 'word' ? x.kj || KANJI[x.jp] || x.jp : x.jp;

const post = async (url, body) => { const r = await fetch(API + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) }); if (!r.ok) throw new Error(url + ' ' + r.status + ' ' + await r.text()); return r; };
const ffmpeg = args => new Promise((ok, no) => execFile('ffmpeg', args, e => e ? no(e) : ok()));
(async () => {
  const check = process.argv[2] === 'check', sp = (await (await fetch(API + '/speakers')).json()).find(s => s.name === SPEAKER), id = sp.styles.find(s => s.name === STYLE).id;
  const bad = [], index = {}, used = new Set(); let made = 0;
  fs.mkdirSync(OUT, { recursive: true });
  for (const [key, c] of clips) {
    const q = await (await post(`/audio_query?speaker=${id}&text=${encodeURIComponent(c.text)}`)).json();
    if (FIX[key]) { q.accent_phrases = await (await post(`/accent_phrases?speaker=${id}&is_kana=true&text=${encodeURIComponent(FIX[key])}`)).json(); q.kana = FIX[key]; }
    c.kana = q.kana;
    if (norm(q.kana) !== norm(c.want)) bad.push(`${key}: 引擎 ${q.kana}，課文 ${c.want}`);
    if (check) continue;
    if (bad.length) break;
    const sent = c.text.length > 6 && /[。？]$/.test(c.text);
    Object.assign(q, { speedScale: sent ? .9 : .85, prePhonemeLength: .08, postPhonemeLength: .15, outputSamplingRate: 24000, outputStereo: false });
    const name = crypto.createHash('sha1').update([VERSION, SPEAKER, STYLE, key, q.kana, q.speedScale].join('|')).digest('hex').slice(0, 10), mp3 = path.join(OUT, name + '.mp3');
    used.add(name + '.mp3'); c.name = name;
    if (fs.existsSync(mp3)) continue;
    const wav = path.join(OUT, name + '.wav'); fs.writeFileSync(wav, Buffer.from(await (await post(`/synthesis?speaker=${id}`, q)).arrayBuffer()));
    await ffmpeg(['-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-18:TP=-2', '-ar', '24000', '-ac', '1', '-b:a', '48k', mp3]); fs.unlinkSync(wav); made++;
  }
  if (check) console.log([...clips].map(([k, c]) => `${k} ${c.kana}`).join(' | '));
  if (bad.length) { console.log('\n讀音不一致：\n' + bad.join('\n')); process.exit(1); }
  if (check) return console.log('\n讀音全部一致，共', clips.size);
  for (const x of ALL) index[x.id] = clips.get(keyOf(x)).name;
  fs.writeFileSync(path.join(OUT, 'index.js'), `// 由 voice-tools/make-voice.js 產生：學習項目 -> 語音檔名\nconst VOICE = ${JSON.stringify(index)};\n`);
  const stale = fs.readdirSync(OUT).filter(f => f.endsWith('.mp3') && !used.has(f));
  console.log(`新產生 ${made}，共 ${used.size} 個檔案${stale.length ? `；不再使用的舊檔（請自行刪除）：${stale.join(' ')}` : ''}`);
})().catch(e => { console.error(e); process.exit(1); });
