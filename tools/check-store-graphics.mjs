// 스토어 그림 자료 규격 점검 (store/graphics 아래)
//   node tools/check-store-graphics.mjs          표를 찍고, 틀린 것이 있으면 종료 코드 1
//   node tools/check-store-graphics.mjs --md     마크다운 표만 찍어요(문서에 붙일 때)
// 규격 출처(2026-12-27 확인): https://support.google.com/googleplay/android-developer/answer/9866151
//   아이콘: 32비트 PNG(알파 포함), 512×512, 1024KB 이하
//   대표 이미지: JPEG 또는 24비트 PNG(알파 없음), 1024×500
//   스크린샷: JPEG 또는 24비트 PNG(알파 없음), 한 변 320~3840px, 긴 변이 짧은 변의 2.3배 이하(공식). 여기서는 더 좁게 2배 이하로 봐요
//   폰: 2~8장, 장당 8MB 이하, 9:16 또는 16:9 · 큰 화면(태블릿): 1080~7680px, 9:16 또는 16:9 권장, 4장 이상 권장
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.join(here, '..', 'store', 'graphics');
const md = process.argv.includes('--md');

function info(file) {
  const b = fs.readFileSync(file), o = { bytes: b.length };
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) {
    o.type = 'PNG'; o.w = b.readUInt32BE(16); o.h = b.readUInt32BE(20); o.depth = b[24]; o.ctype = b[25];
    let p = 8, trns = false; while (p < b.length) { const len = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8); if (t === 'tRNS') trns = true; if (t === 'IDAT') break; p += 12 + len; }
    o.alpha = o.ctype === 4 || o.ctype === 6 || trns;
    o.bits = o.depth * ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[o.ctype] || 0);
    o.kind = `PNG ${o.bits}비트${o.ctype === 3 ? '(팔레트)' : ''}`;
  } else if (b[0] === 0xff && b[1] === 0xd8) {
    o.type = 'JPEG'; o.alpha = false; let p = 2;
    while (p < b.length) { if (b[p] !== 0xff) { p++; continue; } const m = b[p + 1]; if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { o.h = b.readUInt16BE(p + 5); o.w = b.readUInt16BE(p + 7); o.bits = b[p + 4] * b[p + 9]; break; } p += 2 + b.readUInt16BE(p + 2); }
    o.kind = `JPEG ${o.bits}비트`;
  } else { o.type = '?'; o.kind = '알 수 없음'; }
  return o;
}
const KB = 1024, MB = 1024 * 1024;
const shot = (min, max) => (o, bad) => {
  if (!(o.type === 'JPEG' || (o.type === 'PNG' && o.bits === 24))) bad.push('JPEG 나 24비트 PNG 가 아님');
  if (o.alpha) bad.push('알파 있음');
  const lo = Math.min(o.w, o.h), hi = Math.max(o.w, o.h);
  if (lo < min || hi > max) bad.push(`한 변 ${min}~${max}px 밖`);
  if (hi > lo * 2) bad.push('긴 변이 짧은 변의 2배 넘음');
  if (o.bytes > 8 * MB) bad.push('8MB 넘음');
};
const RULES = {
  icon: { label: '아이콘', count: [1, 1], check(o, bad) { if (o.type !== 'PNG' || o.bits !== 32) bad.push('32비트 PNG 가 아님'); if (o.w !== 512 || o.h !== 512) bad.push('512×512 가 아님'); if (o.bytes > 1024 * KB) bad.push('1024KB 넘음'); } },
  feature: { label: '대표 이미지', count: [1, 9], check(o, bad) { if (!(o.type === 'JPEG' || (o.type === 'PNG' && o.bits === 24))) bad.push('JPEG 나 24비트 PNG 가 아님'); if (o.alpha) bad.push('알파 있음'); if (o.w !== 1024 || o.h !== 500) bad.push('1024×500 이 아님'); } },
  phone: { label: '폰', count: [2, 8], check: shot(320, 3840) },
  tablet7: { label: '태블릿 7인치', count: [1, 8], check: shot(320, 3840) },
  tablet10: { label: '태블릿 10인치', count: [1, 8], check: shot(1080, 7680) },
  'tablet-16x9': { label: '태블릿(16:9 맞춤)', count: [1, 8], check: shot(1080, 3840) },
};
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.(png|jpe?g)$/i.test(e.name) ? [path.join(d, e.name)] : []);
const ratio = (w, h) => { const lo = Math.min(w, h), hi = Math.max(w, h), r = hi / lo; const n = [[16, 9], [16, 10], [1, 1], [4, 3]].find(([a, b]) => Math.abs(r - a / b) < .002); return (n ? (w >= h ? `${n[0]}:${n[1]}` : `${n[1]}:${n[0]}`) : '') + (n ? ' ' : '') + `(${r.toFixed(3)}배)`; };

const rows = []; let fail = 0;
if (!fs.existsSync(DIR)) { console.log('store/graphics 가 없어요'); process.exit(1); }
for (const f of walk(DIR).sort()) {
  const rel = path.relative(DIR, f).split(path.sep).join('/'), top = rel.split('/')[0], o = info(f), bad = [];
  const rule = RULES[top];
  if (o.type === '?') bad.push('읽을 수 없는 파일');
  else if (rule) rule.check(o, bad);
  else if (top === 'raw') { if (o.alpha && !rel.startsWith('raw/icon')) bad.push('알파 있음'); }
  if (bad.length) fail++;
  rows.push([rel, rule ? rule.label : '원본(올리지 않음)', `${o.w}×${o.h}`, ratio(o.w, o.h), o.kind, o.alpha ? '있음' : '없음', o.bytes >= MB ? (o.bytes / MB).toFixed(2) + 'MB' : Math.round(o.bytes / KB) + 'KB', bad.length ? '틀림: ' + bad.join(', ') : '맞음']);
}
const counts = [];
for (const [k, r] of Object.entries(RULES)) { const n = rows.filter(q => q[0].startsWith(k + '/')).length; const ok = n >= r.count[0] && n <= r.count[1]; if (!ok) fail++; counts.push([r.label, `${n}장`, `${r.count[0]}~${r.count[1]}장`, ok ? '맞음' : '틀림']); }
const table = (head, body) => ['| ' + head.join(' | ') + ' |', '|' + head.map(() => '-').join('|') + '|', ...body.map(r => '| ' + r.join(' | ') + ' |')].join('\n');
console.log(table(['파일', '쓰임', '크기(px)', '비율', '형식', '알파', '용량', '결과'], rows));
console.log('\n' + table(['묶음', '장수', '기준', '결과'], counts));
if (!md) console.log(`\n파일 ${rows.length}개 · 틀린 것 ${fail}개`);
process.exit(fail ? 1 : 0);
