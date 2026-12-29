/* AiFRS © 2026 김지호(Jiho Kim) · CC BY-NC 4.0 */
/* 이자, 할인, 날짜로 나누는 금액을 계산한다. 답의 "계산재료"를 풀어 글 속의 {{이름.값}} 자리를 채운다.
   쓰는 법: node scripts/calc.js 답.json 문서.txt [새답.json]      새답.json 을 적지 않으면 답.json 을 고쳐 쓴다
            node scripts/calc.js --one 재료.json                      재료 하나만 계산해 본다 */
const fs = require('fs'), C = require('./core.js');
const a = process.argv.slice(2), S = v => String(v == null ? '' : v).trim();
const show = (v, kind) => Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x === 'number').map(([k, x]) => [/월할/.test(kind) ? k.replace('일수', '개월') : k, /이율$/.test(k) ? Math.round(x * 1e6) / 1e4 + '%' : /일수$/.test(k) ? Math.round(x * 100) / 100 : Math.round(x).toLocaleString('en-US')]));
try {
  if (a[0] === '--one') { const v = C.CALC.run(require('./en.js').speak(C.readJson(a[1]))); if (!v) throw new Error('값이 모자라 계산하지 못했습니다. references/06-calc.md 의 칸 이름을 확인하세요.'); console.log(JSON.stringify(show(v, C.readJson(a[1])['종류']), null, 1)); }
  else {
    if (a.length < 2) throw new Error('쓰는 법: node scripts/calc.js 답.json 문서.txt [새답.json]');
    const d = require('./en.js').speak(C.readJson(a[0])), text = C.readText(a[1]), asked = [...new Set(JSON.stringify(d, (k, v) => k === '계산재료' ? undefined : v).match(/\{\{[^{}]+\}\}/g) || [])];
    const r = C.CALC.fill({ '계산재료':d['계산재료'], items:[].concat(C.list(d.items), C.list(d['빠진논점']), C.list(d['생기면'])), '판단과정':d['판단과정'], '최종처리':d['최종처리'] }, text, d['결산월']);
    /* 그림의 글에도 같은 자리를 채운다 */
    const slots = [], walk = o => Object.keys(o || {}).forEach(k => typeof o[k] === 'string' ? o[k].includes('{{') && slots.push([o, k]) : o[k] && typeof o[k] === 'object' && walk(o[k]));
    walk(d['그림']);
    if (slots.length) { const w = slots.map(([o, k]) => ({ '처리':o[k] })), g = C.CALC.fill({ '계산재료':d['계산재료'], items:w }, text, d['결산월']); slots.forEach(([o, k], i) => { o[k] = w[i]['처리']; }); r.done += g.done; r.miss += g.miss; }
    d['계산값'] = Object.fromEntries(Object.entries(r.R).map(([k, v]) => [k, show(v, (C.list(d['계산재료']).find(o => S(o['이름']) === k) || {})['종류'])]));
    /* 채우지 못한 자리가 있으면 답 파일을 고치지 않는다. 고쳐 쓰면 식이 지워져 다시 돌릴 수 없다(2026-12-29) */
    const lost = asked.filter(x => !isFinite(C.CALC.calc(JSON.parse('"' + x.slice(2, -2).trim() + '"'), r.R)));
    if (lost.length) { console.log(`채우지 못한 자리 ${lost.length}곳: ${lost.join(', ')}. 답 파일은 고치지 않았습니다. 재료의 이름과 값 이름을 확인해 고친 뒤 다시 돌리세요.`); if (r.bad.length) console.log(`값이 모자란 재료: ${r.bad.join(', ')}. 날짜와 금액 칸을 확인하세요. 유효이자와 현재가치에는 원금(액면)도 적습니다. 기간이 주기의 배수가 아니면 정기지급에 지급 한 건으로 적습니다.`); process.exitCode = 1; return; }
    fs.writeFileSync(a[2] || a[0], JSON.stringify(d, null, 1), 'utf8');
    console.log(`계산해 채운 자리 ${r.done}곳` + (r.miss ? `, 채우지 못한 자리 ${r.miss}곳` : '') + (r.bad.length ? `. 값이 모자란 재료: ${r.bad.join(', ')}` : '')); console.log(JSON.stringify(d['계산값'], null, 1)); if (r.miss || r.bad.length) process.exitCode = 1;
  }
} catch (e) { console.error(e.message); process.exitCode = 2; }
