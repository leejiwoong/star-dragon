// 등록 글(store/LISTING.md) 글자 수 점검: 앱 이름 30자 · 짧은 설명 80자 · 자세한 설명 4000자
// 한도 출처(2026-12-27 확인): 짧은 설명 80자 https://support.google.com/googleplay/android-developer/answer/9866151
//   앱 이름 30자 · 자세한 설명 4000자 https://support.google.com/googleplay/android-developer/answer/9859152
//   node tools/check-listing.mjs      한도를 넘으면 종료 코드 1
// store/CONSOLE.md(붙여 넣을 글)의 상자가 LISTING.md 의 noads 글과 글자 하나까지 같은지도 봐요. 다르면 종료 코드 1.
// 짧은 설명에 가격 · 홍보 낱말(무료, 광고, 결제, 1위 등)이 있으면 알려 줘요(공식 도움말 권장, answer/9866151).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const md = fs.readFileSync(path.join(here, '..', 'store', 'LISTING.md'), 'utf8').replace(/\r/g, '');
const len = s => [...s].length;   // 글자 수(코드 포인트). 한글은 한 글자가 1
const cell = (label, col) => { const l = md.split('\n').find(l => l.startsWith('| ' + label)); return l ? l.split('|')[col].trim() : null; };
const name = cell('앱 이름', 2), sN = cell('짧은 설명', 2), sA = cell('짧은 설명', 3);
const sec = md.split('\n## ').find(s => s.startsWith('2. 자세한 설명')).split('\n').slice(1).join('\n');
const head = sec.split('\n(가)')[0].trim();
const tailN = sec.split('\n(가)')[1].split('\n(나)')[0].split('\n').slice(1).join('\n').trim();
const tailA = sec.split('\n(나)')[1].split('\n- ')[0].split('\n').slice(1).join('\n').trim();
const rows = [['앱 이름', name, 30], ['짧은 설명 (noads)', sN, 80], ['짧은 설명 (ads)', sA, 80], ['자세한 설명 (noads)', head + '\n\n' + tailN, 4000], ['자세한 설명 (ads)', head + '\n\n' + tailA, 4000]];
let bad = 0;
console.log('| 항목 | 글자 수 | 한도 | 결과 |\n|-|-|-|-|');
for (const [k, v, max] of rows) { const n = v == null ? -1 : len(v); const ok = n > 0 && n <= max; if (!ok) bad++; console.log(`| ${k} | ${n} | ${max} | ${ok ? '맞음' : '틀림'} |`); }
// 짧은 설명의 가격 · 홍보 낱말
const promo = /무료|공짜|광고|결제|할인|세일|1위|최고|인기|다운로드|설치하세요/;
for (const [k, v] of [['짧은 설명 (noads)', sN], ['짧은 설명 (ads)', sA]]) {
  const m = v && v.match(promo);
  console.log(`| ${k} 가격·홍보 낱말 | ${m ? m[0] : '없음'} | - | ${m ? '틀림' : '맞음'} |`);
  if (m) bad++;
}
// store/CONSOLE.md 의 상자가 원본과 같은지
const cpath = path.join(here, '..', 'store', 'CONSOLE.md');
if (fs.existsSync(cpath)) {
  const c = fs.readFileSync(cpath, 'utf8').replace(/\r/g, '');
  const block = h => { const m = c.match(new RegExp('\\n### ' + h + '[^\\n]*\\n+```\\n([\\s\\S]*?)\\n```')); return m ? m[1] : null; };
  for (const [h, want] of [['앱 이름', name], ['짧은 설명', sN], ['자세한 설명', head + '\n\n' + tailN]]) {
    const got = block(h); const ok = got != null && got === want; if (!ok) bad++;
    console.log(`| CONSOLE.md '${h}' 상자 = LISTING.md | ${got == null ? -1 : len(got)} | ${len(want || '')} | ${ok ? '맞음' : '틀림'} |`);
  }
} else { console.log('| store/CONSOLE.md | 없음 | - | 틀림 |'); bad++; }
if (process.argv.includes('--show')) for (const [k, v] of rows) console.log(`\n--- ${k}\n${v}`);
process.exit(bad ? 1 : 0);
