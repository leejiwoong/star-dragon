// 별가루 용오름 스토어 그림 만들기 (원본 캡처 → 올릴 그림)
// store/graphics/raw 의 원본 캡처로 아래를 만들어요. 같은 원본이면 몇 번을 돌려도 같은 그림이 나와요.
//   폰 스크린샷(설명 한 줄 + 화면)  → store/graphics/phone/*.png      1080×1920, 24비트 PNG
//   대표 이미지 두 안                → store/graphics/feature/*.png    1024×500, 24비트 PNG
//   아이콘                           → store/graphics/icon/icon-512.png 512×512, 32비트 PNG
// 글꼴은 게임 파일(www/index.html)에 든 East Sea Dokdo · Gowun Batang 을 그대로 써요(게임 화면과 같은 글씨).
//   node tools/store-compose.mjs            전부
//   node tools/store-compose.mjs phone      phone | feature | icon 만
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decode, encode } from './png.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '..', 'test', 'package.json'));
const { chromium } = require('playwright-core');
const ROOT = path.join(here, '..'), G = path.join(ROOT, 'store', 'graphics'), RAW = path.join(G, 'raw');

// 폰 스크린샷: [원본 파일 이름, 설명 한 줄]. 설명은 게임 안 안내 글에 있는 사실만 써요.
const PHONE = [
  ['01-dragon', '불꽃고기를 많이 먹으면 화룡이 돼요'],
  ['02-hunt', '사냥을 누르면 물고기를 쫓아가 덮쳐요'],
  ['03-yongoreum', '구슬을 누르면 물기둥을 타고 올라요'],
  ['04-levelup', '레벨이 오르면 모습이 달라져요'],
  ['05-dex-dragon', '먹은 물고기에 따라 서른일곱 가지 용'],
  ['06-dex-food', '여덟 가지 물고기, 먹은 비중이 용을 정해요'],
  ['07-dex-friends', '바다 친구 열다섯을 찾아요'],
  ['08-guide', '처음 켜면 안내가 나와요'],
];
// 대표 이미지: 원본에서 잘라 낼 자리(원본 픽셀)와 글 자리. 글은 가장자리(좌우 130px, 위아래 70px) 안쪽에만 둬요.
const FEATURE = [
  { out: 'feature-a', src: 'feature/a-source.png', crop: { x: 142, y: 30, w: 1900 }, title: { mode: 'rows', x: 140, y: 245, size: 140, align: 'left' }, sub: { text: '달밤 바다의 이무기를 용으로', x: 144, y: 388, size: 30, align: 'left' }, shade: 'left' },
  { out: 'feature-b', src: 'feature/b-source.png', crop: { x: 552, y: 0, w: 2048 }, title: { mode: 'cols', x: 858, y: 96, size: 108 }, sub: null, shade: 'right' },
];
const ICON = { out: 'icon-512', src: 'icon/icon-source.png', crop: { x: 70, y: 170, s: 600 } };
try { const o = JSON.parse(fs.readFileSync(path.join(here, 'store-compose.json'), 'utf8')); for (const f of FEATURE) Object.assign(f, o[f.out] || {}); Object.assign(ICON, o[ICON.out] || {}); } catch {}

const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(RAW, u.replace(/^\/raw\//, ''));
  if (u.startsWith('/raw/') && f.startsWith(RAW) && fs.existsSync(f)) { r.writeHead(200, { 'Content-Type': 'image/png' }); r.end(fs.readFileSync(f)); }
  else if (u === '/') { r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end('<!doctype html><meta charset=utf-8>' + fs.readFileSync(path.join(ROOT, 'www', 'index.html'), 'utf8').match(/<style id="fonts">[\s\S]*?<\/style>/)[0] + '<body style="margin:0;background:#000">'); }
  else { r.writeHead(404); r.end(); }
});
await new Promise(res => server.listen(0, '127.0.0.1', res));
const browser = await chromium.launch({ channel: process.env.SMOKE_CHANNEL || 'chrome', headless: true });
const page = await (await browser.newContext({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1 })).newPage();
page.on('pageerror', e => console.log('PAGE ERROR', e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.evaluate(async () => {
  await document.fonts.load('40px "East Sea Dokdo"', '별가루'); await document.fonts.load('40px "Gowun Batang"', '별가루'); await document.fonts.ready;
  const m = document.createElement('canvas').getContext('2d');
  // 게임 글꼴에 없는 글자를 찾아요(없으면 다른 글꼴이 섞여 보여요)
  window.missing = (fam, text) => [...new Set([...text].filter(ch => { if (!ch.trim()) return false; const w = f => { m.font = '80px ' + f; return m.measureText(ch).width; }; return w(`"${fam}", monospace`) === w('monospace') && w(`"${fam}", serif`) === w('serif'); }))].join('');
  window.img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('그림을 못 읽음 ' + src)); i.src = src; });
  // 줄일 때는 절반씩 여러 번(한 번에 많이 줄이면 거칠어져요)
  window.fit = (im, sx, sy, sw, sh, dw, dh) => {
    let c = document.createElement('canvas'); c.width = sw; c.height = sh; c.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh);
    while (c.width / 2 >= dw && c.height / 2 >= dh) { const d = document.createElement('canvas'); d.width = Math.round(c.width / 2); d.height = Math.round(c.height / 2); const x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, d.width, d.height); c = d; }
    const d = document.createElement('canvas'); d.width = dw; d.height = dh; const x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, dw, dh); return d;
  };
  window.out = c => c.toDataURL('image/png').split(',')[1];
});
const write = (file, b64, alpha) => { const png = encode(decode(Buffer.from(b64, 'base64')), { alpha }); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, png); console.log(path.relative(ROOT, file).split(path.sep).join('/'), Math.round(png.length / 1024) + 'KB'); };
const want = process.argv.slice(2), on = k => !want.length || want.includes(k);
let bad = 0;

if (on('phone')) for (const [name, text] of PHONE) {
  if (!fs.existsSync(path.join(RAW, 'phone', name + '.png'))) { console.log('원본 없음', name); bad++; continue; }
  const r = await page.evaluate(async ([name, text]) => {
    const miss = missing('East Sea Dokdo', text); if (miss) return { miss };
    const W = 1080, H = 1920, im = await img(`/raw/phone/${name}.png`);
    if (im.naturalWidth !== W || im.naturalHeight !== H) return { miss: `원본 크기 ${im.naturalWidth}x${im.naturalHeight}` };
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0c3340'); g.addColorStop(.35, '#07202b'); g.addColorStop(1, '#03080f'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    let s = 20260101; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;   // 늘 같은 자리의 작은 별
    for (let i = 0; i < 90; i++) { const px = rnd() * W, py = rnd() * 300, r = .8 + rnd() * 1.6; x.fillStyle = `rgba(243,236,217,${(.15 + rnd() * .45).toFixed(2)})`; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
    // 화면: 0.815배, 아래쪽. 설명 글은 위 300px(전체의 16%) 안에
    const sw = 880, sh = Math.round(880 * H / W), sx = (W - sw) / 2, sy = H - sh - 56, rad = 40;
    x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 60; x.shadowOffsetY = 18; x.beginPath(); x.roundRect(sx, sy, sw, sh, rad); x.fillStyle = '#03080f'; x.fill(); x.restore();
    x.save(); x.beginPath(); x.roundRect(sx, sy, sw, sh, rad); x.clip(); x.drawImage(fit(im, 0, 0, W, H, sw, sh), sx, sy); x.restore();
    x.lineWidth = 3; x.strokeStyle = 'rgba(127,224,205,.45)'; x.beginPath(); x.roundRect(sx, sy, sw, sh, rad); x.stroke();
    let size = 104; x.textAlign = 'center'; x.textBaseline = 'middle';
    do { x.font = `400 ${size}px "East Sea Dokdo"`; size -= 2; } while (x.measureText(text).width > 940 && size > 50);
    x.shadowColor = '#020810'; x.shadowBlur = 16; x.fillStyle = '#f3ecd9'; x.fillText(text, W / 2, sy / 2 + 6);
    return { b64: out(c), size: size + 2, tw: Math.round(x.measureText(text).width) };
  }, [name, text]);
  if (r.miss) { console.log('만들지 못함', name, r.miss); bad++; continue; }
  write(path.join(G, 'phone', name + '.png'), r.b64, false);
}

if (on('feature')) for (const f of FEATURE) {
  if (!fs.existsSync(path.join(RAW, f.src))) { console.log('원본 없음', f.src); bad++; continue; }
  const r = await page.evaluate(async f => {
    const W = 1024, H = 500, im = await img('/raw/' + f.src), T = '별가루 용오름';
    const miss = missing('East Sea Dokdo', T) + (f.sub ? missing('Gowun Batang', f.sub.text) : ''); if (miss) return { miss };
    const cr = f.crop || (() => { const h = Math.min(im.naturalHeight, im.naturalWidth * H / W), w = h * W / H; return { x: (im.naturalWidth - w) / 2, y: (im.naturalHeight - h) / 2, w, h }; })();
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.drawImage(fit(im, Math.round(cr.x), Math.round(cr.y), Math.round(cr.w), Math.round(cr.w * H / W), W, H), 0, 0);
    if (f.shade) { const g = f.shade === 'left' ? x.createLinearGradient(0, 0, W * .62, 0) : f.shade === 'right' ? x.createLinearGradient(W, 0, W * .45, 0) : x.createLinearGradient(0, H, 0, H * .35); g.addColorStop(0, `rgba(3,8,15,${f.shadeA || .72})`); g.addColorStop(1, 'rgba(3,8,15,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    x.fillStyle = '#f3ecd9'; x.shadowColor = '#020810'; x.shadowBlur = 22; const t = f.title; x.font = `400 ${t.size}px "East Sea Dokdo"`;
    const box = [1e9, 1e9, -1e9, -1e9], mark = (l, tp, r, b) => { box[0] = Math.min(box[0], l); box[1] = Math.min(box[1], tp); box[2] = Math.max(box[2], r); box[3] = Math.max(box[3], b); };
    if (t.mode === 'line') { x.textAlign = t.align || 'center'; x.textBaseline = 'alphabetic'; x.fillText(T, t.x, t.y); x.fillText(T, t.x, t.y); const w = x.measureText(T).width, l = t.align === 'left' ? t.x : t.align === 'right' ? t.x - w : t.x - w / 2; mark(l, t.y - t.size * .8, l + w, t.y + t.size * .2); }
    else if (t.mode === 'rows') { x.textAlign = t.align || 'left'; x.textBaseline = 'alphabetic'; T.split(' ').forEach((s, i) => { const y = t.y + i * t.size * .86 - t.size * .86 * .5; x.fillText(s, t.x + i * (t.step || 0), y); x.fillText(s, t.x + i * (t.step || 0), y); const w = x.measureText(s).width, l = (t.align === 'right' ? t.x - w : t.align === 'center' ? t.x - w / 2 : t.x) + i * (t.step || 0); mark(l, y - t.size * .8, l + w, y + t.size * .2); }); }
    else { x.textAlign = 'center'; x.textBaseline = 'middle'; T.split(' ').forEach((s, i) => { const cx = t.x - i * t.size * .98; [...s].forEach((ch, j) => { const cy = t.y + (t.drop || 0) * i + t.size * .5 + j * t.size * .88; x.fillText(ch, cx, cy); x.fillText(ch, cx, cy); mark(cx - t.size * .5, cy - t.size * .5, cx + t.size * .5, cy + t.size * .5); }); }); }   // 게임 머리글처럼 세로로, 오른쪽 줄부터
    if (f.sub) { const s = f.sub; x.shadowBlur = 10; x.font = `400 ${s.size}px "Gowun Batang"`; x.textBaseline = 'alphabetic'; if (s.vertical) { x.textAlign = 'center'; [...s.text].forEach((ch, j) => { if (ch.trim()) x.fillText(ch, s.x, s.y + j * s.size * 1.08); }); mark(s.x - s.size * .5, s.y - s.size, s.x + s.size * .5, s.y + s.text.length * s.size * 1.08); } else { x.textAlign = s.align || 'left'; x.fillText(s.text, s.x, s.y); const w = x.measureText(s.text).width, l = s.align === 'right' ? s.x - w : s.align === 'center' ? s.x - w / 2 : s.x; mark(l, s.y - s.size, l + w, s.y + s.size * .3); } }
    return { b64: out(c), box: box.map(Math.round), src: [im.naturalWidth, im.naturalHeight] };
  }, f);
  if (r.miss) { console.log('만들지 못함', f.out, r.miss); bad++; continue; }
  const [l, t, rr, b] = r.box, edge = l < 100 || t < 50 || rr > 924 || b > 450;
  console.log(`  ${f.out} 글 자리 x ${l}~${rr}, y ${t}~${b} (그림 1024×500)${edge ? ' ← 가장자리에 너무 가까워요' : ''}`); if (edge) bad++;
  write(path.join(G, 'feature', f.out + '.png'), r.b64, false);
}

if (on('icon')) {
  if (!fs.existsSync(path.join(RAW, ICON.src))) { console.log('원본 없음', ICON.src); bad++; }
  else {
    const r = await page.evaluate(async f => { const im = await img('/raw/' + f.src), s = Math.min(im.naturalWidth, im.naturalHeight), cr = f.crop || { x: (im.naturalWidth - s) / 2, y: (im.naturalHeight - s) / 2, s }; return { b64: out(fit(im, Math.round(cr.x), Math.round(cr.y), Math.round(cr.s), Math.round(cr.s), 512, 512)), scale: (cr.s / 512).toFixed(2) }; }, ICON);
    console.log(`  아이콘: 원본의 ${r.scale}배 크기 영역을 512로 줄였어요(1배보다 커야 선명해요)`); if (+r.scale < 1) bad++;
    write(path.join(G, 'icon', ICON.out + '.png'), r.b64, true);
  }
}
await browser.close(); server.close();
process.exit(bad ? 1 : 0);
