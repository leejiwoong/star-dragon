// 빈칸 채우기: 개발자 이름과 문의 이메일이 정해지면 문서의 빈칸을 한 번에 채워요. (store/BLANKS.md)
//   node tools/fill-blanks.mjs                                  지금 남은 빈칸만 보여 줘요
//   node tools/fill-blanks.mjs --name "이름" --email a@b.c       바뀔 줄만 보여 줘요(파일은 그대로)
//   node tools/fill-blanks.mjs --name "이름" --email a@b.c --write   실제로 고쳐요
// 고치는 것은 문서뿐이에요. 게임 파일(www/index.html), 버전, 워크플로는 건드리지 않아요.
// Play Console 칸은 이 도구가 못 채워요. 이지웅이 직접 넣어요.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAME_PH = '(스토어에 올릴 개발자 이름)';
const EMAIL_PH = '(스토어에 올릴 문의 이메일)';
// 빈칸이 있는 문서. store/BLANKS.md 는 목록이라 고치지 않아요.
const FILES = ['PRIVACY.md', 'store/LISTING.md', 'store/CONSOLE.md', 'store/SURVEY.md', 'store/testers/TESTER-GUIDE.md', 'store/testers/RECRUIT.md'];
// 채운 뒤에는 필요 없는 안내 줄(빈칸이라고 알리는 줄). 이 줄은 지워요.
const NOTE = [/^> 위 괄호 두 곳은 .*$/, /^> `\(스토어에 올릴 문의 이메일\)`, `\(스토어에 올릴 개발자 이름\)` 은 아직 빈칸이에요.*$/];

const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const name = arg('--name'), email = arg('--email'), write = process.argv.includes('--write');
const today = arg('--date') || new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);   // 한국 날짜

const read = f => { const p = path.join(root, f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
let blanks = 0;
const found = [];
for (const f of FILES) {
  const s = read(f); if (s == null) continue;
  s.replace(/\r/g, '').split('\n').forEach((l, i) => {
    if (l.includes(NAME_PH) || l.includes(EMAIL_PH)) { blanks++; found.push([f, i + 1, l]); }
  });
}
if (!name && !email) {
  console.log(`남은 빈칸 ${blanks}줄 (개발자 이름 = ${NAME_PH}, 문의 이메일 = ${EMAIL_PH})`);
  for (const [f, n, l] of found) console.log(`${f}:${n}: ${l.trim().slice(0, 140)}`);
  console.log('\n채우려면: node tools/fill-blanks.mjs --name "이름" --email a@b.c   (먼저 바뀔 줄만 보여 줘요. --write 를 붙여야 고쳐요)');
  process.exit(0);
}
const errs = [];
if (!name || !name.trim() || name.length > 50 || /[|`<>\n]/.test(name)) errs.push('--name 이 비었거나 너무 길거나( 50자 넘음 ) 쓸 수 없는 글자(| ` < >)가 있어요');
if (!email || !/^[^\s@|`<>()]+@[^\s@|`<>()]+\.[^\s@|`<>()]{2,}$/.test(email)) errs.push('--email 이 이메일 모양이 아니에요');
if (errs.length) { for (const e of errs) console.error('멈춤: ' + e); process.exit(2); }

let changed = 0;
for (const f of FILES) {
  const s0 = read(f); if (s0 == null) continue;
  const crlf = s0.includes('\r\n');
  const out = [];
  let touched = false;
  const lines = s0.replace(/\r/g, '').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (NOTE.some(r => r.test(l))) {
      console.log(`${f}:${i + 1}\n  - ${l}\n  + (이 안내 줄은 지워요)`);
      if (out.length && out[out.length - 1] === '' && (lines[i + 1] ?? '') === '') out.pop();   // 빈 줄이 두 개 남지 않게
      touched = true; changed++; continue;
    }
    const n = l.split(NAME_PH).join(name).split(EMAIL_PH).join(email);
    if (n !== l) { console.log(`${f}:${i + 1}\n  - ${l}\n  + ${n}`); touched = true; changed++; }
    out.push(n);
  }
  if (f === 'PRIVACY.md' && touched) {
    // 처리방침은 바뀐 내용을 맨 위에 적기로 돼 있어요(PRIVACY.md 8장).
    const k = out.findIndex(l => l.startsWith('> 바뀐 내용('));
    const note = `> 바뀐 내용(${today}): 9장 문의 칸에 개발자 이름과 이메일을 넣었어요. 다른 내용은 그대로예요.`;
    if (k >= 0 && !out.includes(note)) { out.splice(k, 0, note); console.log(`${f}:${k + 1}\n  + ${note}`); }
  }
  if (touched && write) fs.writeFileSync(path.join(root, f), out.join(crlf ? '\r\n' : '\n'));
}
console.log(`\n${write ? '고쳤어요' : '미리 보기예요(파일은 그대로). 실제로 고치려면 --write 를 붙여요'}: ${changed}줄`);
if (write) {
  console.log('다음: node tools/check-listing.mjs → 커밋 · main 에 올리기 → 처리방침 페이지가 다시 올라가는지 확인(pages.yml)');
  console.log('문서 말고 직접 넣을 곳(Play Console 칸 등)은 store/BLANKS.md 에 있어요.');
}
