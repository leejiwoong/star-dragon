// 등록 글(store/LISTING.md) 글자 수 점검: 앱 이름 30자 · 짧은 설명 80자 · 자세한 설명 4000자
// 한도 출처(2026-12-27 확인): 짧은 설명 80자 https://support.google.com/googleplay/android-developer/answer/9866151
//   앱 이름 30자 · 자세한 설명 4000자 https://support.google.com/googleplay/android-developer/answer/9859152
//   node tools/check-listing.mjs      한도를 넘으면 종료 코드 1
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
if (process.argv.includes('--show')) for (const [k, v] of rows) console.log(`\n--- ${k}\n${v}`);
process.exit(bad ? 1 : 0);
