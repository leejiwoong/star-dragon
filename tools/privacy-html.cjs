// PRIVACY.md 를 웹 페이지로 바꿔요. GitHub Pages(.github/workflows/pages.yml)가 써요.
//   node tools/privacy-html.cjs _site
// 결과: _site/index.html(첫 장), _site/privacy/index.html(개인정보처리방침), _site/.nojekyll
// 처리방침 글은 PRIVACY.md 하나만 고쳐요. 웹 페이지는 이 도구가 그대로 옮겨요.
const fs = require('node:fs');
const path = require('node:path');

const out = process.argv[2] || '_site';
const root = path.join(__dirname, '..');
const md = fs.readFileSync(path.join(root, 'PRIVACY.md'), 'utf8').replace(/\r\n/g, '\n');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// 줄 안 꾸밈: `코드`, **굵게**, [글](주소), 맨 주소
const inline = s => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
  .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" rel="noopener">$2</a>');
const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());

const lines = md.split('\n');
const html = [];
let title = '개인정보처리방침';
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (!l.trim()) continue;
  let m;
  if ((m = l.match(/^(#{1,3}) (.*)$/))) {
    if (m[1].length === 1) title = m[2];
    html.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`);
  } else if (l.startsWith('|') && lines[i + 1] && /^\|[\s:|-]+\|?$/.test(lines[i + 1].trim())) {
    const head = cells(l); i++;
    const rows = [];
    while (lines[i + 1] && lines[i + 1].startsWith('|')) rows.push(cells(lines[++i]));
    html.push('<div class="tw"><table><thead><tr>' + head.map(c => `<th>${inline(c)}</th>`).join('') + '</tr></thead><tbody>'
      + rows.map(r => '<tr>' + r.map(c => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>');
  } else if (/^- /.test(l)) {
    const items = [l.slice(2)];
    while (lines[i + 1] && /^- /.test(lines[i + 1])) items.push(lines[++i].slice(2));
    html.push('<ul>' + items.map(t => `<li>${inline(t)}</li>`).join('') + '</ul>');
  } else if (/^> ?/.test(l)) {
    const q = [l.replace(/^> ?/, '')];
    while (lines[i + 1] && /^> ?/.test(lines[i + 1])) q.push(lines[++i].replace(/^> ?/, ''));
    html.push(`<blockquote>${q.map(inline).join('<br>')}</blockquote>`);
  } else {
    const p = [l];
    while (lines[i + 1] && lines[i + 1].trim() && !/^(#{1,3} |\||- |> ?)/.test(lines[i + 1])) p.push(lines[++i]);
    html.push(`<p>${p.map(inline).join('<br>')}</p>`);
  }
}

const css = `:root{color-scheme:light dark}
body{margin:0;font:17px/1.75 system-ui,-apple-system,"Noto Sans KR","Malgun Gothic",sans-serif;background:#f7f5ef;color:#1c2529}
main{max-width:760px;margin:0 auto;padding:28px 20px 64px}
h1{font-size:28px;line-height:1.3;margin:8px 0 12px}h2{font-size:21px;margin:34px 0 8px}h3{font-size:18px;margin:24px 0 6px}
p,ul{margin:8px 0}ul{padding-left:22px}
.tw{overflow-x:auto}table{border-collapse:collapse;width:100%;margin:10px 0;font-size:16px}
th,td{border:1px solid #c9c4b6;padding:8px 10px;text-align:left;vertical-align:top}th{background:#ebe6d8}
blockquote{margin:14px 0;padding:10px 14px;border-left:4px solid #b9a56a;background:#efead9}
code{font-family:ui-monospace,Consolas,monospace;font-size:.92em;word-break:break-all}
a{color:#0b5c8a}nav{font-size:15px;margin-bottom:8px}
@media(prefers-color-scheme:dark){body{background:#071720;color:#f3ecd9}th{background:#0f3a49}th,td{border-color:#2c5361}blockquote{background:#0c2f3c;border-color:#d9a24a}a{color:#7fe0cd}}`;
const page = (t, body) => `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t)}</title>
<style>${css}</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;

fs.mkdirSync(path.join(out, 'privacy'), { recursive: true });
fs.writeFileSync(path.join(out, 'privacy', 'index.html'), page(title, '<nav><a href="../">별가루 용오름</a></nav>\n' + html.join('\n')));
fs.writeFileSync(path.join(out, 'index.html'), page('별가루 용오름', [
  '<h1>별가루 용오름</h1>',
  '<p>달밤 바다의 이무기를 키워 서른일곱 가지 용으로 만드는 안드로이드 게임이에요.</p>',
  '<ul>',
  '<li><a href="privacy/">개인정보처리방침</a></li>',
  '<li><a href="https://github.com/leejiwoong/star-dragon" rel="noopener">소스 저장소</a></li>',
  '</ul>',
].join('\n')));
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log(`처리방침 페이지를 만들었어요: ${out}/privacy/index.html (${html.length}개 덩어리, 제목 "${title}")`);
