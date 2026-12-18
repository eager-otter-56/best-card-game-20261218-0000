// Verification harness for The Night Conductor (dev only, not part of the game).
// Usage: node scripts/verify.mjs [shots|smoke|sim]   (serve.ts must be running on :8199)
// Uses puppeteer if installed; set PUPPETEER_DIR to a node_modules folder containing it.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const req = createRequire(import.meta.url);
let puppeteer;
try { puppeteer = req('puppeteer'); }
catch { puppeteer = req(join(process.env.PUPPETEER_DIR || join(here, 'node_modules'), 'puppeteer')); }
const BASE = 'http://localhost:8199';
const mode = process.argv[2] || 'shots';
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/opt/meta-chromium/chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 1000 });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
const sleep = ms => new Promise(r => setTimeout(r, ms));

if (mode === 'shots') {
  const shots = [['1-cover.jpg', '?shot=cover&seed=7'], ['2-title.jpg', '?shot=title&seed=7'],
                 ['3-reward.jpg', '?shot=reward&seed=7'], ['4-victory.jpg', '?shot=victory&seed=7']];
  for (const [name, q] of shots) {
    await page.goto(BASE + '/' + q, { waitUntil: 'load' });
    await sleep(900);
    await page.screenshot({ path: join(here, '..', 'screenshots', name), type: 'jpeg', quality: 72 });
    console.log('shot', name);
  }
} else if (mode === 'smoke') {
  await page.goto(BASE + '/?seed=42', { waitUntil: 'load' });
  await sleep(400);
  const r = await page.evaluate(async () => {
    const out = {}; const g = window.__game, G = g.G;
    out.titleVisible = document.getElementById('titleScr').classList.contains('on');
    g.startRun();
    out.afterStart = { screen: G.screen, hand: G.hand.length, enemy: G.enemy.n, ehand: G.enemyHand.length, steam: G.steam };
    const idx = G.hand.findIndex(h => g.CARDS[h.id].c <= G.steam && !g.CARDS[h.id].unplayable);
    const ehpBefore = G.enemy.hp, handBefore = G.hand.length;
    out.played = g.playCard(idx);
    out.afterPlay = { hand: G.hand.length, handBefore, ehp: G.enemy.hp, ehpBefore, steam: G.steam, logLines: document.querySelectorAll('.logline').length };
    out.ended = g.endTurn();
    await new Promise(r2 => setTimeout(r2, 1100));
    out.afterEnemy = { turn: G.turn, hand: G.hand.length, hp: G.hp, busy: G.busy };
    G.enemy.hp = 1;
    const di = G.hand.findIndex(h => g.CARDS[h.id].dmg && g.CARDS[h.id].c <= G.steam);
    if (di >= 0) g.playCard(di); else { G.enemy.hp = 0; }
    await new Promise(r2 => setTimeout(r2, 1400));
    out.rewardVisible = document.getElementById('sheetScr').classList.contains('on');
    out.rewardCards = document.querySelectorAll('[data-reward]').length;
    const deckBefore = G.deck.length;
    document.querySelector('[data-reward]').click();
    await new Promise(r2 => setTimeout(r2, 300));
    out.afterReward = { station: G.station, deck: G.deck.length, deckBefore, screen: G.screen, enemy: G.enemy && G.enemy.n };
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
} else if (mode === 'sim') {
  // Greedy-bot balance check across seeds; timers fast-forwarded in-page.
  const seeds = (process.argv[3] || '1,2,3,4,5,6,7,8,9,10,11,12').split(',').map(Number);
  for (const seed of seeds) {
    await page.goto(BASE + '/?seed=' + seed, { waitUntil: 'load' });
    await sleep(120);
    const res = await page.evaluate(() => {
      const realST = window.setTimeout;
      window.setTimeout = (fn) => { fn(); return 0; };
      const g = window.__game, G = g.G;
      g.startRun();
      let guard = 0;
      while (G.screen !== 'end' && guard++ < 4000) {
        if (G.screen === 'battle') {
          let acted = true, inner = 0;
          while (acted && inner++ < 30 && G.screen === 'battle') {
            acted = false;
            const playable = G.hand.map((h, i) => ({ h, i, d: g.CARDS[h.id] }))
              .filter(x => !x.d.unplayable && x.d.c <= G.steam);
            if (!playable.length) break;
            const mv = G.enemyHand[0];
            const incoming = (mv[2] === 'atk' || mv[2] === 'atkweak') ? mv[3] + G.enemy.str : 0;
            playable.sort((a, b) => {
              const score = x => (x.d.dmg ? x.d.dmg * (x.d.hits || 1) : 0) * 2
                + (x.d.block && incoming > G.sat ? x.d.block * 1.6 : (x.d.block || 0) * .5)
                + (x.d.draw || 0) * 4 + (x.d.steam || 0) * 5 + (x.d.heal || 0) * 2
                + (x.d.power ? 9 : 0) + (x.d.stamp ? 3 : 0) - x.d.c;
              return score(b) - score(a);
            });
            acted = g.playCard(playable[0].i);
          }
          if (G.screen === 'battle') g.endTurn();
        } else if (G.screen === 'reward') {
          const keep = document.querySelector('[data-keep]'); if (keep) keep.click();
          const cards = [...document.querySelectorAll('[data-reward]')];
          if (cards.length) {
            const val = el => { const d = g.CARDS[el.dataset.reward];
              return (d.dmg ? d.dmg * (d.hits || 1) : 0) * 2 + (d.block || 0) + (d.draw || 0) * 5
                + (d.heal || 0) * 2 + (d.power ? 12 : 0) + (d.r === 'rare' ? 8 : d.r === 'uncommon' ? 4 : 0) - d.c * 2; };
            cards.sort((a, b) => val(b) - val(a))[0].click();
          } else break;
        } else if (G.screen === 'rest') {
          const opts = [...document.querySelectorAll('[data-rest]')];
          const pickEl = opts.find(o => o.dataset.rest === (G.hp < 19 ? 'heal' : 'upgrade')) || opts[0];
          if (!pickEl) { // upgrade sub-picker
            const p = document.querySelector('[data-pick]'); if (p) { p.click(); continue; } break;
          }
          pickEl.click();
          const p = document.querySelector('[data-pick]'); if (p) p.click();
        } else break;
      }
      window.setTimeout = realST;
      return { won: G.station >= 7 && G.hp > 0 && G.screen === 'end', station: G.station,
               hp: G.hp, score: G.score, deck: G.deck.length, turns: G.stats.played };
    });
    console.log('seed', seed, JSON.stringify(res));
  }
}
console.log('ERRORS', errors.length, JSON.stringify(errors.slice(0, 6)));
await browser.close();
