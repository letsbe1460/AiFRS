/* AiFRS © 2026 김지호(Jiho Kim) · CC BY-NC 4.0 */
/* 글 파일을 인코딩에 맞춰 읽는다. 한글 윈도우의 메모장과 엑셀 CSV는 CP949인 경우가 많아 그대로 열면 깨진다.
   쓰는 법: node scripts/text.js 파일1 [파일2 ...] [-o doc.txt]
   UTF-8, UTF-16, CP949, Shift_JIS, GB18030 순서로 맞춰 본다. 밖으로 보내는 것은 없다 */
const fs = require('fs'), path = require('path');

function decode(b) {
  if (b[0] === 0xff && b[1] === 0xfe) return ['UTF-16', new TextDecoder('utf-16le').decode(b)];
  if (b[0] === 0xfe && b[1] === 0xff) return ['UTF-16', new TextDecoder('utf-16be').decode(b)];
  for (const [name, enc] of [['UTF-8', 'utf-8'], ['CP949', 'euc-kr'], ['Shift_JIS', 'shift_jis'], ['GB18030', 'gb18030']]) {
    try { return [name, new TextDecoder(enc, { fatal: true }).decode(b)]; } catch (e) { /* 다음 인코딩 */ }
  }
  return ['UTF-8(일부 깨짐)', new TextDecoder('utf-8').decode(b)];
}

const args = process.argv.slice(2), at = args.indexOf('-o'), out = at >= 0 ? args.splice(at, 2)[1] : null;
if (!args.length) { console.error('쓰는 법: node scripts/text.js 파일1 [파일2 ...] [-o doc.txt]'); process.exit(2); }
const parts = args.map(f => {
  const [enc, t] = decode(fs.readFileSync(f));
  return [enc, path.basename(f), t.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim()];
});
const text = parts.map(([, n, t]) => parts.length > 1 ? `[파일: ${n}]\n${t}` : t).join('\n\n') + '\n';
if (out) fs.writeFileSync(out, text, 'utf8');
console.log(parts.map(([e, n, t]) => `${n}: ${e}, ${t.length}자`).join('\n'));
console.log('\n' + text);
