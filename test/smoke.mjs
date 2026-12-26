// 별가루 용오름 자동 스모크 테스트
// 게임(www/index.html)을 크롬으로 켜서 첫 실행 안내, 버튼 자리, 도감 창, 사냥 → 저장,
// 1.4.0 저장 기록 읽기, 뒤로 가기 처리를 확인해요. 실패가 하나라도 있으면 종료 코드 1.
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
  if (init) await ctx.addInitScript(init.fn, init.arg);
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

  // ── 5. 오류·바깥 요청 ──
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
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### 스모크 ${results.length - fail.length}/${results.length} 통과\n\n` + results.map(r => `- ${r.ok ? '✅' : '❌'} ${r.name}${r.detail ? ' · ' + r.detail.replace(/\n/g, ' ').slice(0, 160) : ''}`).join('\n') + '\n');
process.exit(fail.length ? 1 : 0);
