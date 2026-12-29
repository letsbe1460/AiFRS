/* AiFRS © 2026 김지호(Jiho Kim) · CC BY-NC 4.0 */
/* 판단 순서와 자주 틀리는 곳에서 고른 기준서 부분만 보여 준다. 통째로 열면 읽는 양이 열 배가 된다.
   쓰는 법: node scripts/guide.js 1115 [1109 ...]   밖으로 보내는 것은 없다 */
const fs = require('fs'), path = require('path');
const EN = process.argv.includes('--en');   // 영어 요청: 영어 지시문을 읽고 영어로 찍는다
const read = n => fs.readFileSync(path.join(__dirname, '..', EN ? 'en' : '', 'references', n), 'utf8').replace(/\r\n/g, '\n').trim();
const nos = process.argv.slice(2).map(x => x.replace(/\D/g, '')).filter(x => x.length === 4);
if (!nos.length) { console.error('쓰는 법: node scripts/guide.js 1115 [1109 ...]  (references/01-deal-and-standard.md 로 기준서를 먼저 고릅니다)'); process.exit(2); }
/* 영문 지시문의 구역 제목은 번호가 아니라 이름이다(1115 → IFRS 15, 1037 → IAS 37, 2101 → IFRIC 1, 2032 → SIC-32). 번호로만 찾으면 영문에서는 아무것도 못 찾는다(2026-12-29) */
const enName = no => { const n = +no; return n > 2100 ? 'IFRIC ' + (n - 2100) : n > 2000 ? 'SIC-' + (n - 2000) : n > 1100 ? 'IFRS ' + (n - 1100) : 'IAS ' + (n - 1000); };
const part = (file, no) => { const key = EN ? enName(no) : no, t = read(file).split(/\n(?=## )/).find(s => s.startsWith('## ' + key) && !/\d/.test(s.charAt(3 + key.length))); return t ? t.trim() : ''; };
const out = [];
nos.slice(0, 4).forEach(no => {
  out.push(part('02-gates.md', no) || `## ${EN ? enName(no) : no}\n\n${EN ? 'There is no fixed sequence. Use only the steps this transaction needs: definition, recognition, measurement, timing.' : '정해 둔 판단 순서가 없습니다. 정의, 인식, 측정, 시점 가운데 이 거래에 필요한 단계만 씁니다.'}`);
  const p = part('08-pitfalls.md', no); if (p) out.push((EN ? '# Common mistakes\n\n' : '# 자주 틀리는 곳\n\n') + p);
});
const all = read('08-pitfalls.md').split(/\n(?=## )/).filter(s => s.startsWith('## ') && !/^## (?:\d{4}|IAS |IFRS |IFRIC |SIC-)/.test(s));
if (all.length) out.push((EN ? '# Common mistakes under any standard\n\n' : '# 어느 기준서든 자주 틀리는 곳\n\n') + all.join('\n\n').trim());
console.log(out.join('\n\n'));
