// 별가루 용오름 스토어 그림용 화면 캡처 (후보 여러 장 찍기)
// 게임(www/index.html)을 이 PC 의 크롬(실제 그래픽 카드)으로 켜서, 스모크와 같은 방식(저장 기록 심기 + 단추 누르기)으로
// 장면을 만들고 여러 장을 찍어요. 광고 다리(window.SDAds)를 넣지 않으므로 광고 없는 빌드(noads)와 같은 화면이에요.
// 결과는 test/out/store/<묶음>/ 에 후보 PNG 와 한눈에 보는 표(sheet-*.jpg)로 남아요. 고른 것만 store/graphics/raw 로 옮겨요.
//   node tools/store-shots.mjs phone            (묶음 이름: phone tablet7 tablet10p tablet10l wide169p wide169l feature icon)
//   node tools/store-shots.mjs phone:hunt,dex   (장면만 골라서)
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '..', 'test', 'package.json'));
const { chromium } = require('playwright-core');
const ROOT = path.join(here, '..');
const OUT = path.join(ROOT, 'test', 'out', 'store');
fs.mkdirSync(OUT, { recursive: true });

// 레벨별 필요한 별가루 (www/index.html 의 XPS 와 같은 식)
const XPS = [0, 10, 28, 55, 95, 150, 215, 290, 375, 470];
while (XPS.length < 60) { const n = XPS.length; XPS.push(XPS[n - 1] + Math.min(420, 100 + 12 * (n - 9))); }

// 심는 저장 기록. 형식은 게임이 쓰는 v:1 그대로예요.
const SAVE = {
  // 레벨 14 화룡. 도감에 용 넷, 바다 친구 일곱. 태양룡을 노리는 중
  mid: { v: 1, xp: XPS[13] + 96, lv: 14, found: { turtle: 1, dolphin: 1, manta: 1, puffer: 1, whale: 1, jelly: 1, garden: 1 }, diet: [9, 2, 1, 1, 0.5, 0, 1.5, 0], eaten: [412, 148, 51, 63, 9, 0, 88, 0], form: '화룡', forms: { '화룡': 1, '빙룡': 1, '온천룡': 1, '불바람룡': 1 }, wish: '태양룡' },
  // 레벨 7 빙룡(이무기 모습). 물고기 한 마리만 더 먹으면 레벨 8
  up: { v: 1, xp: XPS[7] - 1, lv: 7, found: { turtle: 1, dolphin: 1 }, diet: [1, 8, 0.5, 1, 0, 0, 1, 0], eaten: [24, 168, 9, 15, 0, 0, 21, 0], form: '빙룡', forms: { '빙룡': 1 }, wish: '' },
};
const SETS = {
  phone: { vw: 405, vh: 720, dpr: 1080 / 405, scenes: ['onboard', 'sea', 'rise', 'sky', 'hunt', 'levelup', 'dex'] },
  tablet7: { vw: 600, vh: 960, dpr: 2, scenes: ['sea', 'sky', 'hunt', 'dex'] },
  tablet10p: { vw: 800, vh: 1280, dpr: 2, scenes: ['sky', 'hunt', 'dex'] },
  tablet10l: { vw: 1280, vh: 800, dpr: 2, scenes: ['sky', 'hunt', 'dex'] },
  wide169p: { vw: 720, vh: 1280, dpr: 2, scenes: ['sky', 'hunt', 'dex'] },
  wide169l: { vw: 1280, vh: 720, dpr: 2, scenes: ['sky', 'hunt', 'dex'] },
  feature: { vw: 1300, vh: 500, dpr: 2, clean: true, scenes: ['c-sea', 'c-rise', 'c-sky', 'c-skymid', 'c-deep'] },
  icon: { vw: 1140, vh: 1140, dpr: 1, clean: true, scenes: ['c-icon'] },
};

const html = () => fs.readFileSync(path.join(ROOT, 'www', 'index.html'));
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/' || u === '/index.html') { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); r.end(html()); }
  else if (u.startsWith('/shots/')) { const f = path.join(OUT, u.slice(7)); if (f.startsWith(OUT) && fs.existsSync(f)) { r.writeHead(200, { 'Content-Type': f.endsWith('.png') ? 'image/png' : 'image/jpeg' }); r.end(fs.readFileSync(f)); } else { r.writeHead(404); r.end(); } }
  else if (u === '/blank') { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end('<!doctype html><meta charset=utf-8><body style="margin:0;background:#111">'); }
  else { r.writeHead(u === '/favicon.ico' ? 204 : 404); r.end(); }
});
await new Promise(res => server.listen(0, '127.0.0.1', res));
const URL0 = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ channel: process.env.SMOKE_CHANNEL || 'chrome', headless: true, args: ['--ignore-gpu-blocklist', '--mute-audio'] });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = [];

async function open(set, save, seenGuide = true) {
  const ctx = await browser.newContext({ viewport: { width: set.vw, height: set.vh }, deviceScaleFactor: set.dpr, hasTouch: !set.clean });
  await ctx.addInitScript(([s, ob]) => { try { if (s && !localStorage.getItem('star-dragon')) localStorage.setItem('star-dragon', JSON.stringify(s)); if (ob && !localStorage.getItem('star-dragon-ui')) localStorage.setItem('star-dragon-ui', '{"ob":1}'); } catch {} }, [save || null, seenGuide]);
  // 화면을 찍는 동안 잠깐 멈추는 것을 게임이 '기기가 느리다'로 보고 화질을 낮추지 않게, 한 장면의 시간 간격을 17ms 까지만 알려 줘요.
  // 그림은 그대로이고 게임 속 시간만 조금 느려져요. 게임 파일은 건드리지 않아요.
  await ctx.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); let fake = 0, last = 0; document.addEventListener('webglcontextlost', () => console.log('CTX 그래픽 연결이 끊김'), true); document.addEventListener('webglcontextrestored', () => console.log('CTX 그래픽 연결이 돌아옴'), true); window.requestAnimationFrame = cb => raf(t => { const d = last ? Math.min(t - last, 17) : 16; last = t; fake += d; cb(fake); }); });
  const page = await ctx.newPage();
  page.on('pageerror', e => console.log('PAGE ERROR', e.message));
  page.on('console', m => { if (m.text().startsWith('CTX')) console.log('  주의', m.text()); });
  await page.goto(URL0);
  await page.waitForFunction(() => document.getElementById('toast').className === '', null, { timeout: 60000 });
  if (set.clean) await page.addStyleTag({ content: 'header,footer,#snd,#score,#open,#aim,#combo,#toast,#ob,#book{display:none!important}' });
  return { ctx, page };
}
const press = (page, id) => page.evaluate(i => document.getElementById(i).click(), id);
async function shoot(page, set, dir, name) {
  const f = path.join(dir, name + '.png');
  await page.screenshot({ path: f });
  const q = await page.evaluate(() => { const c = document.getElementById('c'), e = document.createElement('canvas').getContext('webgl'); return { w: c.width, h: c.height, cw: c.clientWidth, ch: c.clientHeight, ad: document.body.innerText.includes('광고'), toast: document.getElementById('toast').className ? document.getElementById('toast').textContent : '', ttl: document.getElementById('ttl').textContent, lv: document.getElementById('lvn').textContent, fn: document.getElementById('fn').textContent }; });
  const k = Math.min(Math.min(set.dpr, 2), Math.sqrt(1.3e6 / (q.cw * q.ch)));
  q.full = q.w === Math.max(2, Math.round(q.cw * k));   // 화질 낮추기(느릴 때)가 안 걸렸는지
  log.push({ name, ...q });
  if (!q.full || q.ad) console.log('  주의', name, JSON.stringify(q));
  return f;
}
async function burst(page, set, dir, tag, n, gap) { for (let i = 0; i < n; i++) { await shoot(page, set, dir, `${tag}-${String(i).padStart(2, '0')}`); await sleep(gap); } }
const keepAwake = page => page.evaluate(() => document.getElementById('c').dispatchEvent(new WheelEvent('wheel', { deltaY: 0, cancelable: true })));
async function drag(page, set, dx, dy) { const x = set.vw / 2, y = set.vh * .3; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 }); await page.mouse.move(x + dx, y + dy, { steps: 4 }); await sleep(250); await page.mouse.up(); }
const zoomTo = (page, z) => page.evaluate(z => document.getElementById('c').dispatchEvent(new WheelEvent('wheel', { deltaY: Math.log(z) / .0012, cancelable: true })), z);

const SCENES = {
  // 처음 켠 사람: 첫 실행 안내
  async onboard(set, dir) {
    const { ctx, page } = await open(set, null, false);
    await page.waitForFunction(() => !document.getElementById('ob').hidden, null, { timeout: 8000 });
    await sleep(4500);
    await shoot(page, set, dir, 'onboard-1');
    await page.click('#obn'); await sleep(300); await shoot(page, set, dir, 'onboard-2');
    await page.click('#obn'); await sleep(300); await shoot(page, set, dir, 'onboard-3');
    await page.click('#obn'); await sleep(300); await shoot(page, set, dir, 'onboard-4');
    await ctx.close();
  },
  // 레벨 1 이무기가 달밤 바다를 헤엄치는 첫 화면
  async sea(set, dir) {
    const { ctx, page } = await open(set, null);
    await sleep(8000);
    await burst(page, set, dir, 'sea', 6, 1300);
    await ctx.close();
  },
  // 승천 구슬을 눌러 물기둥을 타고 오르는 중(용오름) → 다 오른 뒤(청룡)
  async rise(set, dir) {
    const { ctx, page } = await open(set, null);
    await sleep(7000);
    await page.click('#go');
    await sleep(2600);
    await burst(page, set, dir, 'rise', 8, 550);
    await ctx.close();
  },
  // 레벨 14 화룡이 달 앞을 나는 모습
  async sky(set, dir) {
    const { ctx, page } = await open(set, SAVE.mid);
    await sleep(3000);
    await page.click('#go');
    await sleep(11500);
    await burst(page, set, dir, 'sky', 12, 1500);
    await ctx.close();
  },
  // 잠수해서 사냥하는 중
  async hunt(set, dir) {
    const { ctx, page } = await open(set, SAVE.mid);
    await sleep(3000);
    await page.click('#dive');
    await sleep(6000);
    for (let r = 0; r < 3; r++) {
      await page.click('#hunt');
      await sleep(1500);
      await burst(page, set, dir, 'hunt' + r, 6, 900);
      await sleep(2500);
    }
    await ctx.close();
  },
  // 물고기를 먹어 레벨이 오르는 순간(노란 큰 알림 + 별가루로 흩어졌다 다시 모임)
  async levelup(set, dir) {
    const { ctx, page } = await open(set, SAVE.up);
    await sleep(3000);
    await page.click('#dive');
    await sleep(5000);
    await page.click('#hunt');
    await page.waitForFunction(() => document.getElementById('toast').className === 'on big', null, { timeout: 60000, polling: 50 });
    await burst(page, set, dir, 'levelup', 5, 250);
    await ctx.close();
  },
  // 도감 세 탭
  async dex(set, dir) {
    const { ctx, page } = await open(set, SAVE.mid);
    await sleep(6000);
    await page.click('#open'); await sleep(400);
    await shoot(page, set, dir, 'dex-dragon');
    await page.click('#t1'); await sleep(400); await shoot(page, set, dir, 'dex-food');
    await page.click('#t2'); await sleep(400); await shoot(page, set, dir, 'dex-friends');
    await ctx.close();
  },
  // ── 글·단추를 가린 깨끗한 화면(대표 이미지·아이콘 재료) ──
  async 'c-sea'(set, dir) { const { ctx, page } = await open(set, null); await sleep(8000); await burst(page, set, dir, 'c-sea', 8, 1200); await ctx.close(); },
  async 'c-rise'(set, dir) { const { ctx, page } = await open(set, null); await sleep(7000); await press(page, 'go'); await sleep(2200); await burst(page, set, dir, 'c-rise', 12, 500); await ctx.close(); },
  async 'c-sky'(set, dir) { const { ctx, page } = await open(set, null); await sleep(6000); await press(page, 'go'); await sleep(11000); await burst(page, set, dir, 'c-sky', 14, 1300); await zoomTo(page, .62); await sleep(1500); await burst(page, set, dir, 'c-skyz', 14, 1300); await ctx.close(); },
  async 'c-skymid'(set, dir) { const { ctx, page } = await open(set, SAVE.mid); await sleep(3000); await press(page, 'go'); await sleep(11000); await burst(page, set, dir, 'c-skymid', 12, 1300); await zoomTo(page, .62); await sleep(1500); await burst(page, set, dir, 'c-skymidz', 12, 1300); await ctx.close(); },
  async 'c-deep'(set, dir) { const { ctx, page } = await open(set, SAVE.mid); await sleep(3000); await press(page, 'dive'); await sleep(7000); await burst(page, set, dir, 'c-deep', 10, 1300); await ctx.close(); },
  // 앱 아이콘과 같은 그림: 레벨 1 청룡의 머리와 여의주, 왼쪽 위에 달. 가까이 당기고 옆으로 조금 돌려요
  async 'c-icon'(set, dir) {
    for (const [tag, z, dx] of [['a', .40, 95], ['b', .40, 95], ['c', .44, 80], ['d', .40, 95]]) {
      const { ctx, page } = await open(set, null);
      await sleep(6000); await press(page, 'go'); await sleep(11000);
      await zoomTo(page, z); await drag(page, set, dx, -30); await sleep(1500);
      for (let i = 0; i < 14; i++) { await shoot(page, set, dir, `c-icon${tag}-${String(i).padStart(2, '0')}`); await sleep(tag === 'b' ? 900 : 600); if (i % 5 === 4) await keepAwake(page); }
      await ctx.close();
    }
  },
};

async function sheet(setName, set, dir, scene) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.png') && (f.startsWith(scene + '-') || f.startsWith(scene.replace(/^c-/, 'c-')) && f.startsWith(scene))).sort();
  if (!files.length) return;
  const tw = set.vw > set.vh ? 520 : set.vw === set.vh ? 380 : 300, th = Math.round(tw * set.vh / set.vw), cols = Math.max(1, Math.min(files.length, Math.floor(1600 / (tw + 8))));
  const ctx = await browser.newContext({ viewport: { width: cols * (tw + 8) + 8, height: 600 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(URL0 + 'blank');
  await page.setContent(`<body style="margin:0;background:#111;color:#fff;font:14px sans-serif"><div style="display:flex;flex-wrap:wrap;gap:8px;padding:8px">${files.map(f => `<figure style="margin:0"><img src="${URL0}shots/${setName}/${f}" width="${tw}" height="${th}" style="display:block"><figcaption>${f.replace('.png', '')}</figcaption></figure>`).join('')}</div>`, { waitUntil: 'load' });
  await page.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0));
  await page.screenshot({ path: path.join(dir, `sheet-${scene}.jpg`), type: 'jpeg', quality: 82, fullPage: true });
  await ctx.close();
}

try {
  for (const arg of process.argv.slice(2)) {
    const [setName, only] = arg.split(':');
    const set = SETS[setName]; if (!set) { console.log('모르는 묶음', setName); continue; }
    const dir = path.join(OUT, setName); fs.mkdirSync(dir, { recursive: true });
    for (const scene of only ? only.split(',') : set.scenes) {
      const t0 = Date.now();
      for (const f of fs.readdirSync(dir)) if (f.startsWith(scene + '-') || f === `sheet-${scene}.jpg` || (scene === 'c-sky' && f.startsWith('c-skyz-')) || (scene === 'c-skymid' && f.startsWith('c-skymidz-'))) fs.rmSync(path.join(dir, f));
      try { await SCENES[scene](set, dir); } catch (e) { console.log('  실패', setName, scene, e.message.split('\n')[0]); }
      await sheet(setName, set, dir, scene);
      console.log(`${setName} ${scene} ${((Date.now() - t0) / 1000).toFixed(0)}초`);
    }
    fs.writeFileSync(path.join(dir, 'log-' + Date.now() + '.json'), JSON.stringify(log, null, 1));
  }
} finally { await browser.close(); server.close(); }
const bad = log.filter(q => !q.full || q.ad);
console.log(`찍은 장수 ${log.length} · 화질이 낮아진 장 ${log.filter(q => !q.full).length} · 광고 글이 보인 장 ${log.filter(q => q.ad).length}`);
