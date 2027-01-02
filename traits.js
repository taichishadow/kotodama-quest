'use strict';
// 妖怪特性。每一種都能靠答對日語破解；哪隻妖怪有什麼特性寫在 rules.js 的 TRAIT_OF
const has = (b, t) => b.tr.includes(t);
const newTraits = s => ({ tr: s.traits || [], streak: 0, wall: s.traits?.includes('wall') ? 2 : 0, rage: 0, burn: false, ice: false, again: null, seen: false });
const traitIntro = s => (s.traits || []).map(t => `<p class="trait-tip"><b>特性：${TRAITS[t].zh}</b><br>${TRAITS[t].what}<br><span class="ok">對策：${TRAITS[t].tip}</span></p>`).join('');
// 敵人血條下面的狀態
const traitHud = b => b.tr.map(t => TRAITS[t].zh + (t === 'wall' ? (b.wall ? ` ${'◆'.repeat(b.wall)}` : '（已破）') : t === 'rage' && b.rage ? ` ×${b.rage}` : '')).join('・');
const selfHud = b => (b.burn ? '<em>燃</em>' : '') + (b.ice ? '<em>凍</em>' : '');

// 看破：答錯的字隔一題會再考一次
function traitQ(b) {
  const a = b.again;
  b.seen = false;
  if (!a || b.n < a.at) return null;
  b.again = null; b.seen = true;
  return a.it;
}
// 遮字：敵人攻擊時遮住一個選項，可以用刪去法
function traitCover(b, q, mode) { if (mode === 'guard' && has(b, 'hide') && q.opts) q.cover = rnd(q.opts.length); return q; }
// 每答一題之後
function traitAnswer(b, r) {
  b.streak = r.ok ? b.streak + 1 : 0;
  if (has(b, 'trick')) {
    if (r.ok && b.seen) r.fast = r.saw = true; // 看破：必定爆擊或完美格擋
    if (!r.ok) b.again = { it: r.it, at: b.n + 1 };
  }
  if (has(b, 'eat') && !r.ok && b.foe > 0) { const v = Math.min(b.s.hp - b.foe, Math.round(b.s.hp * (b.s.boss ? .012 : .035))); b.foe += v; if (v) pop('f', '+' + v, 'heal'); }
  if (has(b, 'gift') && r.ok && b.streak % 3 === 0) { const v = Math.min(b.max - b.hp, Math.round(b.max * .06)); b.hp += v; if (v) pop('p', '+' + v, 'heal'); }
}
// 我方攻擊的倍率與說明
function traitHit(b, r) {
  if (b.wall) return { x: .65, t: r.ok ? '硬殼裂開了！' : '被硬殼擋住了……' };
  if (has(b, 'float') && b.streak < 2) return { x: .7, t: '牠飄開了，只擦到一點！' };
  return { x: 1, t: r.saw ? '看破幻術！' : '' };
}
const traitCrack = (b, r) => { if (b.wall && r.ok) b.wall--; };
// 沒擋住：回傳傷害倍率和說明。擋住：消氣
function traitMiss(b) {
  if (has(b, 'steal')) { if (b.res > 0) { gain(b, -1); return { x: 1, t: `${jobInfo().res}被偷走了 1 點！` }; } return { x: 1.15, t: '沒東西可偷，牠更用力了！' }; }
  if (has(b, 'freeze')) { b.ice = true; return { x: 1, t: '被凍住了！下回合只能用不耗資源的招式。' }; }
  if (has(b, 'rage')) { b.rage = Math.min(3, b.rage + 1); return { x: 1, t: '牠更生氣了！攻擊力上升！' }; }
  if (has(b, 'burn')) { b.burn = true; return { x: 1, t: '著火了！下一次攻擊答對就能滅火。' }; }
  return { x: 1, t: '' };
}
const traitBlock = b => { if (b.rage) b.rage--; };
// 回合開始：著火會扣一點體力，但不會因此倒下
async function traitTurn(b) {
  if (!b.burn) return;
  const d = Math.min(b.hp - 1, Math.round(b.max * .04));
  if (d > 0) { b.hp -= d; pop('p', d, 'hurt'); }
  Snd.fx('hurt'); log('火還在燒！這次答對就能滅火。'); hud(); await wait(b, 500);
}
