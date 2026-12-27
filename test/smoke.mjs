// 별가루 용오름 자동 스모크 테스트
// 게임(www/index.html)을 크롬으로 켜서 첫 실행 안내, 버튼 자리, 도감 창, 사냥 → 저장,
// 1.4.0·1.5.0 저장 기록 읽기, 뒤로 가기 처리, 광고 다리(없을 때·가짜를 넣었을 때), 개인정보 안내 창,
// 1.6.1: 도감이 열린 채 광고가 준비되는 경우, 화면이 가려질 때 한 번 더 저장하는 안전망을 확인해요.
// 실제 광고 SDK 는 여기서 돌지 않아요. 가짜 다리(window.SDAds)로 게임 쪽 흐름만 봐요. 실패가 하나라도 있으면 종료 코드 1.
//   node smoke.mjs            (시스템 크롬, 소프트웨어 WebGL)
//   node smoke.mjs --headed   (눈으로 볼 때)
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const WWW = path.join(here, '..', 'www');
const OUT = path.join(here, 'out');
fs.mkdirSync(OUT, { recursive: true });
const headed = process.argv.includes('--headed');

const html = fs.readFileSync(path.join(WWW, 'index.html'));
const server = http.createServer((q, r) => {
  const u = q.url.split('?')[0];
  if (u === '/' || u === '/index.html') { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); r.end(html); }
  else if (u === '/favicon.ico') { r.writeHead(204); r.end(); }   // 브라우저가 알아서 찾는 파일(앱에는 없어요)
  else { r.writeHead(404); r.end('not found'); }
});
await new Promise(res => server.listen(0, '127.0.0.1', res));
const URL0 = `http://127.0.0.1:${server.address().port}/`;

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail: String(detail) }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  · ' + detail : ''}`); };

const browser = await chromium.launch({
  channel: process.env.SMOKE_CHANNEL || 'chrome',
  headless: !headed,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'],
});

const errors = [];
async function open(size, init) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 1, hasTouch: true });
  for (const i of [].concat(init || [])) await ctx.addInitScript(i.fn, i.arg);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(`[${size.width}x${size.height}] ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`[${size.width}x${size.height}] console: ${m.text()}`); });
  page.on('requestfailed', q => errors.push(`[${size.width}x${size.height}] request failed: ${q.url()}`));
  await page.goto(URL0);
  // '별가루를 모으는 중이에요' 알림이 사라지면 준비 끝
  await page.waitForFunction(() => document.getElementById('toast').className === '' , null, { timeout: 60000 });
  return { ctx, page };
}
const rect = (page, id) => page.evaluate(i => { const e = document.getElementById(i); const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return { x: r.left, y: r.top, w: r.width, h: r.height, shown: s.display !== 'none' && !e.hidden && r.width > 0 }; }, id);

try {
  // ── 1. 버전 표기가 서로 같은지 (화면 · 안드로이드 설정) ──
  const gradle = fs.readFileSync(path.join(here, '..', 'android', 'app', 'build.gradle'), 'utf8');
  const vName = (gradle.match(/versionName '([^']+)'/) || [])[1];
  const vMeta = (html.toString('utf8').match(/<meta name="app-version" content="([^"]+)"/) || [])[1];
  check('버전 표기 일치', vName && vName === vMeta, `gradle ${vName} · 화면 ${vMeta}`);

  // ── 2. 새로 시작: 첫 실행 안내 ──
  {
    const { ctx, page } = await open({ width: 390, height: 844 });
    check('WebGL 화면이 켜짐', await page.evaluate(() => document.getElementById('no').hidden));
    await page.waitForFunction(() => !document.getElementById('ob').hidden, null, { timeout: 8000 }).catch(() => {});
    check('새 사용자에게 첫 안내가 뜸', await page.evaluate(() => !document.getElementById('ob').hidden));
    const titles = [];
    for (let i = 0; i < 4; i++) {
      titles.push(await page.evaluate(() => document.getElementById('obt').textContent));
      const b = await rect(page, 'obn');
      if (b.w < 48 || b.h < 48 || b.y + b.h > 844) check(`안내 ${i + 1}단계 버튼 크기·자리`, false, JSON.stringify(b));
      if (i === 0) await page.screenshot({ path: path.join(OUT, 'onboarding-390x844.png') });
      await page.click('#obn');
    }
    check('안내 4단계를 지나면 닫힘', await page.evaluate(() => document.getElementById('ob').hidden), titles.join(' → '));
    check('안내를 봤다는 표시만 따로 저장', await page.evaluate(() => { try { return JSON.parse(localStorage.getItem('star-dragon-ui')).ob === 1 && localStorage.getItem('star-dragon') === null; } catch { return false; } }));

    // 사냥 → 물고기를 먹으면 저장이 생김
    await page.click('#hunt');
    const saved = await page.waitForFunction(() => localStorage.getItem('star-dragon'), null, { timeout: 90000 }).then(() => true).catch(() => false);
    const sv = await page.evaluate(() => localStorage.getItem('star-dragon'));
    check('사냥으로 물고기를 먹으면 기록이 저장됨', saved, (sv || '').slice(0, 80));
    let fmt = false; try { const o = JSON.parse(sv); fmt = o.v === 1 && Array.isArray(o.diet) && o.diet.length === 8 && Array.isArray(o.eaten) && typeof o.found === 'object'; } catch {}
    check('저장 형식이 1.4.0과 같음 (v:1)', fmt);

    // 다시 열면 안내가 다시 안 뜸
    await page.reload();
    await page.waitForFunction(() => document.getElementById('toast').className === '', null, { timeout: 60000 });
    await page.waitForTimeout(2200);
    check('다시 열면 안내가 다시 뜨지 않음', await page.evaluate(() => document.getElementById('ob').hidden));

    // 도감 → 안내 다시 보기
    await page.click('#open');
    await page.click('#help');
    check("도감의 '안내 다시 보기'로 다시 열림", await page.evaluate(() => !document.getElementById('ob').hidden && document.getElementById('book').hidden));
    check('뒤로 가기: 안내가 열려 있으면 닫음', await page.evaluate(() => window.starDragonBack() === true && document.getElementById('ob').hidden));
    await page.click('#open');
    check('뒤로 가기: 도감이 열려 있으면 닫음', await page.evaluate(() => window.starDragonBack() === true && document.getElementById('book').hidden));
    check('뒤로 가기: 열린 창이 없으면 앱에 넘김(false)', await page.evaluate(() => window.starDragonBack() === false));
    await ctx.close();
  }

  // ── 3. 화면 크기별 버튼 자리 ──
  for (const size of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 800, height: 360 }, { width: 1280, height: 800 }]) {
    const tag = `${size.width}x${size.height}`;
    const { ctx, page } = await open(size, { fn: () => { try { localStorage.setItem('star-dragon-ui', '{"ob":1}'); } catch {} } });
    await page.waitForTimeout(600);
    const ids = ['snd', 'score', 'open', 'stick', 'dive', 'dash', 'hunt', 'go'];
    const rs = {}; for (const id of ids) rs[id] = await rect(page, id);
    const bad = [];
    for (const id of ids) { const r = rs[id]; if (!r.shown) bad.push(id + ' 안 보임'); else { if (r.w < 48 || r.h < 48) bad.push(`${id} 작음 ${Math.round(r.w)}x${Math.round(r.h)}`); if (r.x < 0 || r.y < 0 || r.x + r.w > size.width + .5 || r.y + r.h > size.height + .5) bad.push(id + ' 화면 밖'); } }
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const a = rs[ids[i]], b = rs[ids[j]]; if (a.shown && b.shown && a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1) bad.push(`${ids[i]}·${ids[j]} 겹침`); }
    check(`버튼 8개 크기(48 이상)·자리·겹침 ${tag}`, bad.length === 0, bad.join(', '));
    await page.screenshot({ path: path.join(OUT, `play-${tag}.png`) });

    await page.click('#open');
    const row = await page.evaluate(() => ['again', 'help', 'shut'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); return { i, y: r.top, b: r.bottom, h: r.height }; }));
    const top = await page.evaluate(() => { const r = document.getElementById('bt').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
    check(`도감 창: 제목이 보이고 닫기 줄이 화면 안 ${tag}`, top && row.every(r => r.y >= 0 && r.b <= size.height + .5 && r.h >= 44), JSON.stringify(row.map(r => [r.i, Math.round(r.y), Math.round(r.b)])));
    const n0 = await page.evaluate(() => document.querySelectorAll('#dex li').length);
    await page.click('#t1'); const n1 = await page.evaluate(() => document.querySelectorAll('#dex li').length);
    await page.click('#t2'); const n2 = await page.evaluate(() => document.querySelectorAll('#dex li').length);
    check(`도감 세 탭 내용 수(용 37 · 먹이 8 · 바다 친구 15) ${tag}`, n0 === 37 && n1 === 8 && n2 === 15, `${n0}/${n1}/${n2}`);
    await page.screenshot({ path: path.join(OUT, `book-${tag}.png`) });
    await page.click('#shut');
    check(`도감 닫힘 ${tag}`, await page.evaluate(() => document.getElementById('book').hidden));

    // 1.6.0: 광고 다리가 없으면 광고 표시가 화면 어디에도 없음 (놀이 화면 · 도감)
    const seenAd = [];
    seenAd.push(await page.evaluate(() => document.body.innerText.includes('광고')));
    await page.click('#open');
    seenAd.push(await page.evaluate(() => document.body.innerText.includes('광고')));
    seenAd.push((await rect(page, 'adr')).shown, (await rect(page, 'adb')).shown, (await rect(page, 'adq')).shown);
    check(`광고 다리 없음: 광고 단추·글이 전혀 안 보임 ${tag}`, seenAd.every(v => v === false), JSON.stringify(seenAd));
    // 개인정보 안내 창: 단추 크기, 글, 닫기 단추가 화면 안
    await page.click('#pvo');
    const pv = await page.evaluate(() => { const b = document.getElementById('pvc').getBoundingClientRect(), t = document.getElementById('pvt').getBoundingClientRect(); return { open: !document.getElementById('pv').hidden, text: document.getElementById('pvx').innerText, by: b.top, bb: b.bottom, bh: b.height, ty: t.top }; });
    check(`개인정보 안내 창: 제목·닫기가 화면 안, 광고 없는 글 ${tag}`, pv.open && pv.ty >= 0 && pv.by >= 0 && pv.bb <= size.height + .5 && pv.bh >= 48 && pv.text.includes('이 기기 안에만') && pv.text.includes('광고와 결제가 없어요') && !pv.text.includes('AdMob'), JSON.stringify([Math.round(pv.ty), Math.round(pv.by), Math.round(pv.bb)]));
    await page.screenshot({ path: path.join(OUT, `privacy-${tag}.png`) });
    check(`뒤로 가기: 개인정보 안내 → 도감 차례로 닫힘 ${tag}`, await page.evaluate(() => { const a = window.starDragonBack() === true && document.getElementById('pv').hidden && !document.getElementById('book').hidden; const b = window.starDragonBack() === true && document.getElementById('book').hidden; return a && b && window.starDragonBack() === false; }));
    await ctx.close();
  }

  // ── 4. 1.4.0에서 쓰던 저장 기록이 그대로 읽히는지 ──
  {
    const old = { v: 1, xp: 300, lv: 8, found: { turtle: 1, whale: 1 }, diet: [9, 1, 0, 0, 0, 0, 0, 0], eaten: [30, 4, 0, 0, 0, 0, 0, 0], form: '화룡', forms: { '화룡': 1 }, wish: '' };
    const { ctx, page } = await open({ width: 390, height: 844 }, { fn: o => { try { if (!localStorage.getItem('star-dragon')) localStorage.setItem('star-dragon', JSON.stringify(o)); } catch {} }, arg: old });
    await page.waitForTimeout(2200);
    const st = await page.evaluate(() => ({ lv: document.getElementById('lvn').textContent, fn: document.getElementById('fn').textContent, ob: document.getElementById('ob').hidden, raw: localStorage.getItem('star-dragon') }));
    check('1.4.0 기록: 레벨·모습이 그대로', st.lv === '8' && st.fn === '화룡', `레벨 ${st.lv} ${st.fn}`);
    check('1.4.0 기록: 쓰던 사람에게는 첫 안내가 안 뜸', st.ob);
    let same = false; try { const o = JSON.parse(st.raw); same = o.v === 1 && o.lv === 8 && o.forms['화룡'] === 1 && o.found.turtle === 1; } catch {}
    check('1.4.0 기록: 저장 내용이 바뀌지 않음', same);
    await page.click('#open');
    const dx = await page.evaluate(() => document.getElementById('dxh').textContent);
    check('1.4.0 기록: 도감 수가 그대로', /만난 용 1 \/ 37/.test(dx), dx.slice(0, 16));
    await ctx.close();
  }

  // ── 5. 1.5.0에서 쓰던 기록(게임 기록 + 안내를 봤다는 표시)이 그대로 읽히는지 ──
  const save150 = { v: 1, xp: 2140, lv: 20, found: { turtle: 1, dolphin: 1, manta: 1, puffer: 1, seahorse: 1, whale: 1, wshark: 1, shark: 1, jelly: 1, octopus: 1, angler: 1, garden: 1, forest: 1, gate: 1, palace: 1 }, diet: [3.2, 6.75, 0, 1, 0, 0, 0.5, 0], eaten: [41, 77, 3, 9, 1, 2, 12, 5], form: '빙룡', forms: { '화룡': 1, '빙룡': 1 }, wish: '화룡' };
  const seed150 = { fn: o => { try { if (!localStorage.getItem('star-dragon')) { localStorage.setItem('star-dragon', JSON.stringify(o)); localStorage.setItem('star-dragon-ui', '{"ob":1}'); } } catch {} }, arg: save150 };
  {
    const { ctx, page } = await open({ width: 390, height: 844 }, seed150);
    await page.waitForTimeout(2200);
    const st = await page.evaluate(() => ({ lv: document.getElementById('lvn').textContent, fn: document.getElementById('fn').textContent, ob: document.getElementById('ob').hidden, raw: localStorage.getItem('star-dragon'), ui: localStorage.getItem('star-dragon-ui') }));
    check('1.5.0 기록: 레벨·모습이 그대로, 첫 안내 안 뜰', st.lv === '20' && st.fn === '빙룡' && st.ob, `레벨 ${st.lv} ${st.fn}`);
    check('1.5.0 기록: 저장 내용·안내 표시가 한 글자도 안 바뀜', st.raw === JSON.stringify(save150) && st.ui === '{"ob":1}', st.ui);
    await page.click('#open');
    const dx = await page.evaluate(() => document.getElementById('dxh').textContent);
    check('1.5.0 기록: 도감 수·노리는 용이 그대로', /만난 용 2 \/ 37/.test(dx) && dx.includes('화룡을 노리는 중'), dx.slice(0, 30));
    await ctx.close();
  }

  // ── 6. 가짜 광고 다리: 단추 자리(화면 4종)와 보상 흐름 ──
  // 앱(ads 갈래)이 넣어 주는 window.SDAds 를 흉내 내요. mode: ok(끝까지 봄) · close(중간에 닫음) · fail(못 띄움)
  const fake = { fn: () => {
    window.__ad = { mode: 'ok', ready: true, shown: 0, loads: 0 };
    window.SDAds = {
      isReady: () => window.__ad.ready,
      load: () => { window.__ad.loads++; },
      show: () => { const a = window.__ad, m = a.mode; a.shown++; setTimeout(() => { const f = window.starDragonAd; if (m === 'ok') { f('earned'); f('closed'); } else if (m === 'close') f('closed'); else if (m === 'fail') f('failed'); }, 60); },
    };
  } };
  const hit = (a, b) => a.shown && b.shown && a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
  for (const size of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 800, height: 360 }, { width: 1280, height: 800 }]) {
    const tag = `${size.width}x${size.height}`;
    const { ctx, page } = await open(size, [seed150, fake]);
    await page.waitForTimeout(600);
    // 놀이 화면에는 광고 단추가 없음(도감 안에만 있음) → 조이스틱·놀이 단추와 겹칠 일이 없음
    const play = await page.evaluate(() => document.body.innerText.includes('광고'));
    await page.click('#open');
    const ids = ['adb', 'adl', 't0', 't1', 't2', 'again', 'help', 'shut'];
    const rs = {}; for (const id of ids) rs[id] = await rect(page, id);
    const bad = [];
    if (play) bad.push('놀이 화면에 광고 글');
    const b = rs.adb;
    if (!b.shown) bad.push('광고 단추 안 보임'); else { if (b.h < 48 || b.w < 160) bad.push(`작음 ${Math.round(b.w)}x${Math.round(b.h)}`); if (b.x < 0 || b.y < 0 || b.x + b.w > size.width + .5 || b.y + b.h > size.height + .5) bad.push('화면 밖'); }
    for (const id of ids.slice(1)) if (hit(b, rs[id])) bad.push(`adb·${id} 겹침`);
    const label = await page.evaluate(() => document.getElementById('adb').innerText.replace(/\s+/g, ' '));
    if (!/^광고/.test(label) || !label.includes('별가루 10개')) bad.push('표시 글: ' + label);
    check(`광고 단추: '광고' 표시·크기·자리·겹침 ${tag}`, bad.length === 0, bad.join(', ') || label);
    await page.screenshot({ path: path.join(OUT, `ad-button-${tag}.png`) });
    // 한 번 더 묻는 칸: 두 단추가 같은 크기, 화면 안, 아래 닫기 줄과 안 겹침
    await page.click('#adb');
    const q = {}; for (const id of ['adb', 'adq', 'adn', 'ady', 'again', 'help', 'shut', 't0']) q[id] = await rect(page, id);
    const bad2 = [];
    if (q.adb.shown || !q.adq.shown) bad2.push('묻는 칸이 안 열림');
    if (Math.abs(q.adn.w - q.ady.w) > 1 || Math.abs(q.adn.h - q.ady.h) > 1) bad2.push(`크기 다름 ${Math.round(q.adn.w)}x${Math.round(q.adn.h)} / ${Math.round(q.ady.w)}x${Math.round(q.ady.h)}`);
    for (const id of ['adn', 'ady']) { const r = q[id]; if (r.h < 48 || r.w < 96) bad2.push(id + ' 작음'); if (r.x < 0 || r.y < 0 || r.x + r.w > size.width + .5 || r.y + r.h > size.height + .5) bad2.push(id + ' 화면 밖'); for (const o of ['again', 'help', 'shut', 't0']) if (hit(r, q[o])) bad2.push(`${id}·${o} 겹침`); }
    if (hit(q.adn, q.ady)) bad2.push('두 단추 겹침');
    check(`광고 묻는 칸: '안 볼래요'·'볼래요' 같은 크기·자리·겹침 ${tag}`, bad2.length === 0, bad2.join(', '));
    await page.screenshot({ path: path.join(OUT, `ad-ask-${tag}.png`) });
    await page.click('#adn');
    check(`광고 묻는 칸: '안 볼래요'를 누르면 광고를 안 띄우고 원래대로 ${tag}`, await page.evaluate(() => window.__ad.shown === 0 && document.getElementById('adq').hidden && !document.getElementById('adb').hidden && !document.getElementById('book').hidden));
    await ctx.close();
  }
  {
    const size = { width: 390, height: 844 };
    let { ctx, page } = await open(size, [seed150, fake]);
    await page.waitForTimeout(600);
    const state = () => page.evaluate(() => { const s = JSON.parse(localStorage.getItem('star-dragon')), u = JSON.parse(localStorage.getItem('star-dragon-ui') || '{}'); return { xp: s.xp, lv: s.lv, keys: Object.keys(s).join(','), raw: localStorage.getItem('star-dragon'), ob: u.ob, n: u.ad ? u.ad.n : 0, d: u.ad ? u.ad.d : '', shown: window.__ad.shown, loads: window.__ad.loads, book: !document.getElementById('book').hidden, row: !document.getElementById('adr').hidden, toast: document.getElementById('toast').textContent, left: document.getElementById('adl').textContent }; });
    const watch = async mode => { await page.evaluate(m => { window.__ad.mode = m; }, mode); if (await page.evaluate(() => document.getElementById('book').hidden)) await page.click('#open'); await page.click('#adb'); await page.click('#ady'); await page.waitForTimeout(400); return state(); };
    const s0 = await state();
    check('광고: 단추를 누르기 전에는 광고를 한 번도 안 띄움', s0.shown === 0 && s0.raw === JSON.stringify(save150));
    const s1 = await watch('close');
    check('광고: 중간에 닫으면 보상 없음, 기록 그대로, 횟수도 안 줌', s1.shown === 1 && s1.raw === s0.raw && s1.n === 0 && s1.book && s1.row, JSON.stringify([s1.shown, s1.xp, s1.n]));
    const s2 = await watch('fail');
    check('광고: 못 띄우면 보상 없음, 기록 그대로, 알림 없이 원래 화면', s2.shown === 2 && s2.raw === s0.raw && s2.n === 0 && s2.book && s2.toast !== '별가루 10개를 받았어요', JSON.stringify([s2.shown, s2.xp, s2.n]));
    const fakeCall = await page.evaluate(() => { window.starDragonAd('earned'); window.starDragonAd('closed'); return JSON.parse(localStorage.getItem('star-dragon')).xp; });
    check('광고: 단추를 안 눌렀는데 온 신호로는 보상 없음', fakeCall === s0.xp);
    const s3 = await watch('ok');
    check('광고: 끝까지 보면 별가루 +10, 도감이 닫히고 알림이 뜰', s3.shown === 3 && s3.xp === s0.xp + 10 && !s3.book && s3.toast === '별가루 10개를 받았어요', JSON.stringify([s3.xp, s3.toast]));
    check('광고: 보상 뒤에도 저장 형식이 같음 (v:1, 칸 이름 그대로, 횟수는 star-dragon-ui 에만)', s3.keys === Object.keys(save150).join(',') && s3.keys === 'v,xp,lv,found,diet,eaten,form,forms,wish' && s3.ob === 1 && s3.n === 1 && /^\d{4}-\d\d-\d\d$/.test(s3.d), s3.keys + ' · ui ' + JSON.stringify({ ob: s3.ob, n: s3.n, d: s3.d }));
    const s4 = await watch('ok');
    await page.click('#open');
    const s4b = await state();
    check('광고: 한 번 켠 동안 2번까지 (세 번째는 단추가 안 보임)', s4.xp === s0.xp + 20 && s4.n === 2 && s4b.book && !s4b.row, JSON.stringify([s4.xp, s4.n, s4b.row]));
    // 앱을 다시 켬 셈: 오늘 3번째까지만
    await page.reload(); await page.waitForFunction(() => document.getElementById('toast').className === '', null, { timeout: 60000 }); await page.waitForTimeout(600);
    await page.click('#open');
    const s5a = await state();
    const s5 = await watch('ok');
    await page.click('#open');
    const s5b = await state();
    check('광고: 하루 3번까지 (다시 켜면 1번 더, 그 뒤로는 단추가 안 보임)', s5a.row && /1번 더/.test(s5a.left) && s5.xp === s0.xp + 30 && s5.n === 3 && !s5b.row, JSON.stringify([s5a.left, s5.xp, s5.n, s5b.row]));
    await page.reload(); await page.waitForFunction(() => document.getElementById('toast').className === '', null, { timeout: 60000 }); await page.waitForTimeout(600);
    await page.click('#open');
    const s6 = await state();
    check('광고: 하루 횟수를 다 쓰면 다시 켜도 단추가 안 보임', !s6.row && s6.xp === s0.xp + 30);
    // 날짜가 바뀌면 다시 보임 · 광고가 준비 안 됐으면 안 보이고 미리 받기를 부탁함
    await page.evaluate(() => { localStorage.setItem('star-dragon-ui', JSON.stringify({ ob: 1, ad: { d: '2000-01-01', n: 3 } })); document.getElementById('shut').click(); });
    await page.click('#open');
    const s7 = await state();
    await page.evaluate(() => { document.getElementById('shut').click(); window.__ad.ready = false; });
    await page.click('#open');
    const s8 = await state();
    check('광고: 날이 바뀌면 다시 보이고, 광고가 준비 안 됐으면 안 보임', s7.row && !s8.row && s8.loads > s7.loads, JSON.stringify([s7.row, s8.row, s7.loads, s8.loads]));
    // 뒤로 가기: 묻는 칸이 열려 있으면 그것만 닫음 · 개인정보 안내는 광고 빌드용 글
    await page.evaluate(() => { document.getElementById('shut').click(); window.__ad.ready = true; });
    await page.click('#open'); await page.click('#adb');
    check('뒤로 가기: 광고 묻는 칸이 열려 있으면 그것만 닫음', await page.evaluate(() => window.starDragonBack() === true && document.getElementById('adq').hidden && !document.getElementById('book').hidden));
    await page.click('#pvo');
    const pvA = await page.evaluate(() => document.getElementById('pvx').innerText);
    check('개인정보 안내 창: 광고 빌드에서는 광고·받는 정보 안내가 나옴', pvA.includes('Google AdMob') && pvA.includes('맞춤 광고는 나오지 않고') && !pvA.includes('광고와 결제가 없어요'), pvA.slice(0, 40));
    await ctx.close();
  }

  // ── 6-1. 1.6.1: 도감이 열려 있는 동안 광고가 준비되는 경우 ──
  // 앱을 켜고 곧바로 도감을 열면 광고가 아직 준비 전이에요. 그 뒤 'ready' 가 오면 다시 열지 않아도 줄이 보여야 해요.
  {
    const size = { width: 390, height: 844 };
    const late = { fn: () => {
      window.__ad = { ready: false, shown: 0, loads: 0 };
      window.SDAds = { isReady: () => window.__ad.ready, load: () => { window.__ad.loads++; }, show: () => { window.__ad.shown++; } };   // show 뒤 끝 신호는 테스트가 직접 보내요
    } };
    const { ctx, page } = await open(size, [seed150, late]);
    await page.waitForTimeout(600);
    await page.click('#open');
    const view = () => page.evaluate(() => { const d = document.querySelector('#book>div'), li = document.querySelector('#dex li:nth-child(9)').getBoundingClientRect(); return { row: !document.getElementById('adr').hidden && document.getElementById('adb').getBoundingClientRect().height > 0, ask: !document.getElementById('adq').hidden, adr: !document.getElementById('adr').hidden, book: !document.getElementById('book').hidden, focus: document.activeElement ? document.activeElement.id : '', top: d.scrollTop, liY: Math.round(li.top), shown: window.__ad.shown, raw: localStorage.getItem('star-dragon') }; });
    const a0 = await view();
    await page.evaluate(() => { document.querySelector('#book>div').scrollTop = 260; });   // 도감을 조금 내려서 읽는 중
    const a1 = await view();
    // 준비 신호가 오고, 같은 순간에 단추 자리를 누른 셈(막 나타난 단추는 잠깐 눌리지 않아야 해요)
    await page.evaluate(() => { window.__ad.ready = true; window.starDragonAd('ready'); document.getElementById('adb').click(); });
    const a2 = await view();
    check('1.6.1 광고: 도감이 열려 있는 동안 준비되면 다시 열지 않아도 광고 줄이 보임', !a0.row && a0.book && a2.row && a2.book, JSON.stringify([a0.row, a2.row]));
    check('1.6.1 광고: 줄이 나타날 때 초점·읽던 자리가 그대로', a1.top > 0 && a2.focus === a1.focus && a1.focus === 'shut' && Math.abs(a2.liY - a1.liY) <= 1, JSON.stringify([a1.focus, a2.focus, a1.top, a2.top, a1.liY, a2.liY]));
    check('1.6.1 광고: 막 나타난 광고 단추는 잠깐(0.8초) 눌리지 않음', a2.row && !a2.ask && a2.shown === 0);
    await page.screenshot({ path: path.join(OUT, 'ad-late-ready-390x844.png') });
    await page.waitForTimeout(900);
    await page.click('#adb', { timeout: 3000 }).catch(() => {});   // 줄이 안 보이면 아래 점검이 실패로 남아요
    const a3 = await view();
    await page.evaluate(() => { window.starDragonAd('ready'); window.__ad.ready = false; window.starDragonAd('ready'); window.__ad.ready = true; });
    const a4 = await view();
    check('1.6.1 광고: 묻는 칸이 열려 있을 때 준비 신호가 와도 닫히지 않고 초점도 그대로', a3.ask && a4.ask && a4.adr && a4.focus === a3.focus && a3.focus === 'adn', JSON.stringify([a3.ask, a4.ask, a3.focus, a4.focus]));
    await page.click('#ady', { timeout: 3000 }).catch(() => {});
    const a5 = await view();
    await page.evaluate(() => window.starDragonAd('ready'));
    const a6 = await view();
    await page.evaluate(() => window.starDragonAd('closed'));
    const a7 = await view();
    check('1.6.1 광고: 광고를 보는 중에는 준비 신호가 와도 줄이 안 보이고, 중간에 닫으면 보상 없이 다시 보임', a5.shown === 1 && !a5.row && !a6.row && a7.row && a7.book && a7.raw === JSON.stringify(save150), JSON.stringify([a5.shown, a5.row, a6.row, a7.row]));
    await ctx.close();
  }

  // ── 6-2. 1.6.1: 화면이 가려지거나 떠날 때 한 번 더 저장(안전망) ──
  // 코드로 읽으면 별가루가 바뀌는 길은 모두 그 자리에서 저장해요. 그래서 '저장이 한 번 안 된 상태'를 일부러 만들어서 봐요.
  {
    const size = { width: 390, height: 844 };
    let { ctx, page } = await open(size, seed150);
    await page.waitForTimeout(600);
    // type: 'hidden' = 화면이 가려짐(visibilitychange) · 'pagehide' = 페이지를 떠남
    const hide = type => page.evaluate(t => {
      if (t === 'pagehide') { window.dispatchEvent(new PageTransitionEvent('pagehide')); return; }
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
      delete document.hidden; delete document.visibilityState;
      document.dispatchEvent(new Event('visibilitychange'));
    }, type);
    const stored = () => page.evaluate(() => { const raw = localStorage.getItem('star-dragon'); let o = null; try { o = JSON.parse(raw); } catch {} return { raw, xp: o && o.xp, lv: o && o.lv, forms: o && o.forms ? Object.keys(o.forms).join(',') : '', keys: o ? Object.keys(o).join(',') : '' }; });
    // 저장이 실패하게 막아 두고 별가루를 받음 → 기록에는 안 들어감
    const gift = n => page.evaluate(n => { const real = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'star-dragon') throw new DOMException('full', 'QuotaExceededError'); return real.call(this, k, v); }; let ok = false; try { ok = window.starDragonGift(n); } finally { Storage.prototype.setItem = real; } return ok; }, n);

    await page.click('#open');
    const ad = await page.evaluate(() => { window.starDragonAd('ready'); return { row: !document.getElementById('adr').hidden, text: document.body.innerText.includes('광고') }; });
    check('1.6.1 광고 다리 없음: 도감이 열린 채 준비 신호가 와도 광고 줄·글이 안 보임', !ad.row && !ad.text, JSON.stringify(ad));
    await page.click('#shut');

    await hide('hidden'); await hide('pagehide');
    const b0 = await stored();
    check('1.6.1 저장: 달라진 것이 없으면 가려져도 기록을 다시 쓰지 않음(한 글자도 안 바뀜)', b0.raw === JSON.stringify(save150));
    const g1 = await gift(5);
    const b1 = await stored();
    await hide('hidden');
    const b2 = await stored();
    check('1.6.1 저장: 저장되지 못한 별가루가 화면이 가려질 때 저장됨 (visibilitychange)', g1 && b1.xp === save150.xp && b2.xp === save150.xp + 5 && b2.keys === 'v,xp,lv,found,diet,eaten,form,forms,wish', JSON.stringify([b1.xp, b2.xp]));
    const g2 = await gift(3);
    const b3 = await stored();
    await hide('pagehide');
    const b4 = await stored();
    check('1.6.1 저장: 저장되지 못한 별가루가 페이지를 떠날 때 저장됨 (pagehide)', g2 && b3.xp === save150.xp + 5 && b4.xp === save150.xp + 8, JSON.stringify([b3.xp, b4.xp]));
    // 처음부터 다시 키우기: 레벨 1로 돌아간 기록이 가려진 뒤에도, 다시 켠 뒤에도 그대로
    await page.click('#open'); await page.click('#again'); await page.click('#again');
    await hide('hidden'); await hide('pagehide');
    const b5 = await stored();
    await page.reload(); await page.waitForFunction(() => document.getElementById('toast').className === '', null, { timeout: 60000 }); await page.waitForTimeout(600);
    const b6 = await stored();
    const lv6 = await page.evaluate(() => document.getElementById('lvn').textContent);
    check("1.6.1 저장: '처음부터 다시 키우기' 뒤 가려져도·다시 켜도 레벨 1 (용 도감은 남음)", b5.lv === 1 && b5.xp === 0 && b6.lv === 1 && b6.xp === 0 && lv6 === '1' && b6.forms === '화룡,빙룡', JSON.stringify([b5.lv, b5.xp, b6.lv, lv6, b6.forms]));
    await ctx.close();

    // 저장 기록을 읽기 전에 가려지면(켜자마자 홈으로) 빈 상태로 덮어쓰지 않음
    const early = { fn: () => { addEventListener('DOMContentLoaded', () => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
      delete document.hidden;
      window.dispatchEvent(new PageTransitionEvent('pagehide'));
      window.__early = localStorage.getItem('star-dragon');
    }); } };
    ({ ctx, page } = await open(size, [seed150, early]));
    await page.waitForTimeout(600);
    const e = await page.evaluate(() => ({ early: window.__early, now: localStorage.getItem('star-dragon'), lv: document.getElementById('lvn').textContent }));
    check('1.6.1 저장: 기록을 읽기 전에 가려져도 빈 상태로 덮어쓰지 않음', e.early === JSON.stringify(save150) && e.now === JSON.stringify(save150) && e.lv === '20', '레벨 ' + e.lv);
    await ctx.close();

    // 새 사용자: 아무것도 안 하고 나가면 기록이 생기지 않음(첫 안내가 다음에도 뜨게)
    ({ ctx, page } = await open(size));
    await page.waitForTimeout(300);
    await hide('hidden'); await hide('pagehide');
    check('1.6.1 저장: 새 사용자가 아무것도 안 하고 나가면 기록을 만들지 않음', await page.evaluate(() => localStorage.getItem('star-dragon') === null));
    await ctx.close();
  }

  // ── 7. 오류·바깥 요청 ──
  check('화면 오류·실패한 요청 없음', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  check('테스트가 끝까지 돌았는지', false, e.stack || e.message);
} finally {
  await browser.close();
  server.close();
}

const fail = results.filter(r => !r.ok);
fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify({ at: new Date().toISOString(), pass: results.length - fail.length, fail: fail.length, results }, null, 2));
console.log(`\n${results.length - fail.length}/${results.length} 통과`);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### 스모크 ${results.length - fail.length}/${results.length} 통과\n\n` + results.map(r => `- ${r.ok ? '통과' : '**실패**'} · ${r.name}${r.detail ? ' · ' + r.detail.replace(/\n/g, ' ').slice(0, 160) : ''}`).join('\n') + '\n');
process.exit(fail.length ? 1 : 0);
