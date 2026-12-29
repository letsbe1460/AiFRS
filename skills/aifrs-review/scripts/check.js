/* AiFRS © 2026 김지호(Jiho Kim) · CC BY-NC 4.0 */
/* 답을 기준서 문단 목록과 원래 문서에 대 본다. 문단 번호, 옮긴 문장, 산식, 앞뒤 어긋남을 본다.
   회계 결론이 맞는지는 판단하지 않는다.
   쓰는 법: node scripts/check.js 답.json 문서.txt [--json]
   고칠 것이 있으면 1, 없으면 0 으로 끝난다 */
const C = require('./core.js'), { S0, key, list } = C;
const TEXT = ['검토포인트', '분개예시', '표시방법', '처리', '까닭', '전제', '바뀌는경우', '쟁점', '버린까닭'];
const P1 = '(?:한|[A-Z]{1,3})?\\d+(?:\\.\\d+)*[A-Z]?(?:[⑴-⒇]|\\(\\d+\\))?', REF = new RegExp('(?:제\\s*(\\d{4})\\s*호\\s*)?문단\\s*(' + P1 + '(?:\\s*[~∼～,]\\s*' + P1 + '(?![\\d.,]*\\s*(?:원|%|개월|년|일|명)))*)', 'g');
const grams = s => { const k = key(s), o = new Set(); for (let i = 0; i + 1 < k.length; i++) o.add(k.slice(i, i + 2)); return o; };
const money = t => (t.match(/\d{1,3}(?:,\d{3})+/g) || []).reduce((a, v) => a + +v.replace(/,/g, ''), 0);

function check(data, text, ix) {
  ix = ix || C.loadIndex(); const T = key(text), bad = [], warn = [], seen = [], n = { '문단':0, '인용':0, '산식':0 };
  const std4 = v => S0(v).trim().replace(/^제\s*|\s*호$/g, ''), main = std4(data['기준서번호']);
  const flow = list(data['판단과정']), last = data['최종처리'] && typeof data['최종처리'] === 'object' ? data['최종처리'] : {}, items = list(data.items), more = list(data['빠진논점']), later = list(data['생기면']), gs = data['거래구조'] || {};
  const no = x => std4(x['기준서번호'] || x['기준서']) || main;
  const rows = [...flow.map((x, i) => ['판단 순서 ' + (i + 1), x, no(x), x['문단']]), ['최종 처리', last, main, last['근거문단']], ...items.map((x, i) => ['검토 항목 ' + (i + 1), x, no(x), x['조문번호']]), ...more.map((x, i) => ['함께 챙길 것 ' + (i + 1), x, no(x), x['문단']]), ...later.map((x, i) => ['일이 생기면 ' + (i + 1), x, no(x), x['문단']])];

  /* 1. 문단 번호 */
  const one = (where, std, ref, also) => {
    const s = ix[std]; if (!s) { warn.push(`${where}: 제${std}호는 이 스킬의 목록에 없는 기준서입니다. 원문으로 직접 확인하세요.`); return; }
    n['문단']++; const r = C.find(s, ref); if (r.ok) { seen.push(`제${std}호 ${r.no} ${r.title || '(제목 없음)'}`); return; }
    if (r.gone) { bad.push(`${where}: 제${std}호 문단 ${r.no}은 삭제된 문단입니다.`); return; }
    const other = (also || []).find(k => ix[k] && C.find(ix[k], ref).ok); if (other) { seen.push(`제${other}호 ${ref} ${C.find(ix[other], ref).title}`); return; }
    const L = C.near(s, ref); bad.push(`${where}: 제${std}호에 문단 ${S0(ref)}이 없습니다.` + (L.length ? ` 가까운 번호는 ${L.join(', ')}입니다.` : ''));
  };
  if (!ix[main]) (main === '1118' ? warn : bad).push(main === '1118' ? '제1118호는 이 스킬에 문단 목록이 없어 문단 번호를 기계로 대조하지 않았습니다. 원문으로 확인하세요.' : `기준서번호 "${S0(data['기준서번호'])}"를 목록에서 찾지 못했습니다.`);
  C.GUARD.label(main, JSON.parse(JSON.stringify(data)), (no, r) => !!(ix[no] && C.find(ix[no], r).ok)).forEach(x => bad.push(`다른 기준서의 문단에 호수가 없습니다. '${x['전']}'를 '${x['후']}'로 적으세요.`));
  const byStd = ref => { const t = (Array.isArray(ref) ? ref.join(', ') : S0(ref)).replace(/[;；]/g, ','), out = [], re = /제\s*(\d{4})\s*호|\b(IAS|IFRS|IFRIC|SIC)[\s-]*(\d{1,2})\b/g, base = { IAS: 1000, IFRS: 1100, IFRIC: 2100, SIC: 2000 }; let cur = '', at = 0, m; /* 영문 답은 호수를 이름으로 적는다(IAS 16, IFRS 9). 이름도 경계로 본다(2026-12-29) */ while ((m = re.exec(t))) { out.push([cur, t.slice(at, m.index)]); cur = m[1] || String(base[m[2]] + +m[3]); at = re.lastIndex; } out.push([cur, t.slice(at)]); return out.filter(x => /\d/.test(x[1])); };
  rows.forEach(([where, x, std, ref]) => {
    /* 한 칸에 다른 기준서를 함께 적으면('… / 제1023호 문단 8, 12') 토막마다 그 호수의 목록에서 찾는다(2026-12-29) */
    byStd(ref).forEach(([k, t]) => C.ends(t).forEach(r => one(where, k || std, r)));
    TEXT.forEach(k => { const s = S0(x[k]), also = [...s.matchAll(/제\s*(\d{4})\s*호/g)].map(m => m[1]); for (const m of s.matchAll(REF)) C.ends(m[2]).forEach(r => one(where + '의 글', m[1] || std, r, also)); });
    if (x['문단제목'] && x['문단'] && ix[std] && !(data.lang === 'en' && !/[가-힣]/.test(x['문단제목']))) { const r = C.find(ix[std], C.ends(x['문단'])[0]); if (r.ok && r.title && key(r.title) !== key(x['문단제목'])) warn.push(`${where}: 제${std}호 문단 ${r.no}의 제목은 "${r.title}"입니다. "${S0(x['문단제목'])}"이라고 적었으니 번호와 내용을 다시 맞춰 보세요.`); }
  });

  /* 2. 옮긴 문장 */
  const sent = S0(text).split(/\n+|(?<=다\.)\s+/).map(s => s.trim()).filter(s => s.length > 5);
  const quote = (where, q) => {
    q = S0(q).trim(); if (!q) return; const parts = q.split(/\s*(?:…|\.{3})\s*/).filter(Boolean); n['인용']++;
    if (key(q).length < 8) { warn.push(`${where}: 옮긴 문장이 너무 짧아 맞춰 볼 수 없습니다. "${q}"`); return; }
    if (T.includes(key(q)) || (parts.length > 1 && parts.every(p => key(p).length >= 8 && T.includes(key(p))))) return;
    const a = grams(q); let best = '', top = 0; sent.forEach(s => { const b = grams(s); let k = 0; a.forEach(g => { if (b.has(g)) k++; }); const v = k / Math.max(1, a.size); if (v > top) { top = v; best = s; } });
    bad.push(`${where}: 문서에 없는 문장을 옮겼습니다. "${q}"` + (top > .5 ? ` 문서에는 "${best.slice(0, 160)}"라고 적혀 있습니다.` : ''));
  };
  (Array.isArray(gs['근거인용']) ? gs['근거인용'] : []).forEach((q, i) => quote('거래 읽기 근거 ' + (i + 1), q)); rows.forEach(([where, x]) => quote(where, x['근거문장']));

  /* 3. 산식, 분개, 남은 계산 자리 */
  rows.forEach(([where, x]) => TEXT.forEach(k => {
    const s = S0(x[k]).replace(/ \(다시 계산하면 [^)]*\)/g, ''); if (!s) return; n['산식'] += (s.match(/\d\s*(?:원|%|개월|월|일|명|개|년)?\s*\)*\s*=\s*(?:(?:약|approximately|about)\s*)?(?:(?:USD|KRW|EUR|JPY)\s*|[$₩€¥]\s*)?\d/g) || []).length;
    for (const m of C.sums(s).matchAll(/([^.。\n]*?)=\s*(?:(?:약|approximately|about)\s*)?(?:(?:USD|KRW|EUR|JPY)\s*|[$₩€¥]\s*)?([\d,.]+)\s*(원|%)?\s*\(다시 계산하면 ([^)]*)\)/g)) bad.push(`${where}: 산식이 맞지 않습니다. "${(m[1] + '= ' + m[2] + (m[3] || '')).trim()}"은 다시 계산하면 ${m[4]}입니다.`);
    if (/\{\{|\[계산 필요\]/.test(s)) bad.push(`${where}: 계산하지 않은 자리가 남았습니다. calc.js 를 먼저 돌리세요.`);
    /* 억·만이 섞인 덧셈·뺄셈(26억 4,000만원 + 2,000만원 = …)은 위 검사가 건너뛰므로 여기서 따로 푼다(2026-12-29) */
    { const KA = '(?=\\d)(?:\\d[\\d,]*(?:\\.\\d+)?\\s*억)?\\s*(?:\\d[\\d,]*\\s*만)?\\s*(?:\\d[\\d,]*)?\\s*원', kv = t => { const m = t.match(/(?:([\d,.]+)\s*억)?\s*(?:([\d,]+)\s*만)?\s*([\d,]+)?\s*원/) || [], f = v => +(String(v || 0).replace(/,/g, '')); return Math.round(f(m[1]) * 1e8 + f(m[2]) * 1e4 + f(m[3])); };
      for (const m of s.matchAll(new RegExp('(?<![\\d,.억만×xX*÷\\/]\\s*)(' + KA + '(?:\\s*[+\\-−]\\s*' + KA + ')+)\\s*=\\s*(약\\s*)?(' + KA + ')(?!\\s*[×xX*÷\\/])', 'g'))) { if (!/[억만]/.test(m[0])) continue; let v = 0; m[1].split(/(?=[+\-−])/).forEach(t => { v += (/^[\-−]/.test(t.trim()) ? -1 : 1) * kv(t); }); const w = kv(m[3]); if (Math.abs(v - w) > Math.max(1.5, Math.abs(v) * (m[2] ? .01 : 0))) { n['산식']++; bad.push(`${where}: 산식이 맞지 않습니다. "${m[0].trim()}"은 다시 계산하면 ${v.toLocaleString('en-US')}원입니다.`); } else n['산식']++; } }
    /* 분개 한 묶음은 (차)로 시작해 다음 묶음의 (차) 앞까지다. 산식이 섞인 줄은 건너뛴다 */
    if (k === '분개예시') s.replace(/\(Dr\)|\bDr\b\.?/g, '(차)').replace(/\(Cr\)|\bCr\b\.?/g, '(대)').split(/(?<=\(대\)[^\n]*)\n(?=[^\n]*\(차\))/).map(e => { if (/[×=]/.test(e)) return null; let D = 0, R = 0; e.split(/(?=\((?:차|대)\))/).forEach(p => { if (p.startsWith('(차)')) D += money(p) || 0; else if (p.startsWith('(대)')) R += money(p) || 0; }); return [D, R]; }).filter(Boolean).forEach(([D, R], i, all) => {
      /* 여러 줄에 걸친 한 묶음(자산 여럿과 대가 여럿)은 줄마다는 안 맞아도 칸 전체의 합이 맞으면 된다(2026-12-29) */
      const sum = j => all.reduce((a, x) => a + x[j], 0); if (D && R && D !== R && sum(0) !== sum(1)) bad.push(`${where}: 분개의 차변 ${D.toLocaleString('en-US')}과 대변 ${R.toLocaleString('en-US')}이 다릅니다.`); });
  }));

  /* 4. 앞뒤와 확인 필요 */
  const gates = C.GATES[main] || [], f = C.GUARD.flowAll(main, data, text, (no, r) => !!(ix[no] && C.find(ix[no], r).ok), no => no === main ? gates : C.GATES[no] || []);
  /* 통화 단위: 문서가 엔, 달러, 위안처럼 다른 통화로 적은 금액을 답에서 '원'으로 옮기면 금액이 틀린 것이다(円을 원으로 적는 실수) */
  const nums = (t, re) => new Set(Array.from(String(t || '').matchAll(re), m => (m[1] || m[2]).replace(/,/g, '')).filter(v => v.length > 2));
  const other = nums(text, /(?:[$€£¥]|USD|JPY|CNY|EUR|GBP|HKD|TWD|VND|HK\$|NT\$)\s*(\d[\d,]*)|(\d[\d,]*)\s*(?:円|엔|元|달러|위안|유로|đồng|VND|USD|JPY|CNY|EUR|HKD|TWD)/g);
  const krw = nums(text, /(?:₩|KRW)\s*(\d[\d,]*)|(\d[\d,]*)\s*(?:원(?![가-힣])|KRW|ウォン|韩元|韓元)/g);
  const wrong = [...nums(JSON.stringify(data, (k, v) => k === '근거문장' || k === '계산재료' ? undefined : v), /(\d[\d,]*)()\s*원(?![가-힣]{2})/g)].filter(v => other.has(v) && !krw.has(v));
  if (wrong.length) bad.push(`금액 단위: 문서에서 원이 아닌 통화로 적은 금액(${wrong.slice(0, 4).map(v => Number(v).toLocaleString('en-US')).join(', ')})을 '원'으로 적었습니다. 문서의 단위를 그대로 적으세요.`);
  if (!f) bad.push('판단 순서나 최종 처리가 비어 있습니다.');
  else {
    if (f['어긋남']) bad.push('앞의 판단에서 요건이 미충족인데, 최종 처리는 그 기준서의 자산이나 부채, 수익으로 잡는다고 적었습니다.');
    f['단계'].forEach((x, i) => { if (x['결과'] === '확인 필요' && flow.some(y => S0(y['까닭']).trim().startsWith(x['까닭'].slice(0, 20)) && /^충족/.test(S0(y['결과']).trim()))) warn.push(`판단 순서 ${i + 1}: 충족이라고 했지만 문서에서 옮긴 문장이 확인되지 않아 보고서에는 확인 필요로 나옵니다. 근거 문장을 바로잡거나 결과를 고치세요.`); });
    if (S0(last['고른견해']).trim() && S0(last['다른견해']).trim() && !f['견해']) warn.push('두 견해가 같거나 버린 까닭이 없어 보고서에 싣지 않습니다.');
  }
  rows.forEach(([where, x]) => TEXT.forEach(k => { const s = S0(x[k]); if (/\[(?:확인 필요|to be confirmed)\]/.test(s) && C.GUARD.plainEnd(s) !== s) warn.push(`${where}: [확인 필요]를 붙였지만 문서에 무엇이 없는지 적지 않았습니다. 없는 사실의 이름을 적거나 결론을 내세요.`); }));
  /* 글에 손으로 옮긴 금액이 계산값과 조금만 다르면 옮겨 적다 틀린 것이다 */
  const calc = Object.values(data['계산값'] || {}).flatMap(o => Object.values(o || {})).map(v => Number(String(v).replace(/,/g, ''))).filter(v => v >= 100000);
  const typed = new Set(JSON.stringify(data, (k, v) => k === '계산값' || k === '계산재료' || k === '그림' ? undefined : v).match(/\d{1,3}(?:,\d{3})+(?=원)/g) || []);
  typed.forEach(t => { const n = Number(t.replace(/,/g, '')); if (n < 100000 || calc.includes(n) || text.includes(t)) return; const v = calc.find(c => Math.abs(c - n) / c < 0.001); if (v) warn.push(`글의 ${t}원이 계산값 ${v.toLocaleString('en-US')}원과 조금 다릅니다. 계산값을 쓰려면 {{이름.값}} 자리로 적으세요.`); });
  C.GUARD.absent(text, k => !!ix[k]).forEach(a => warn.push(`이 문서에는 제${a.no}호 「${a.name}」가 걸릴 수 있습니다. 이 스킬의 목록에 없는 기준서라 원문을 따로 확인해야 합니다.`));
  C.GUARD.others(data['그림'], text).forEach(n => warn.push(`계약 머리말의 당사자 「${n}」가 그림에 없습니다. 그림의 당사자에 넣고, 내거나 받는 것이 있으면 흐름에 "주체"로 적으세요.`));
  [].concat(data['판단과정'] || []).forEach((x, i) => { const q = S0(x && x['근거문장']); const F = (q.match(/[A-Za-zÀ-ỹ\u3040-\u30ff\u4e00-\u9fff]/g) || []).length; if (data.lang === 'en' && !/[가-힣\u3040-\u30ff\u4e00-\u9fff]/.test(q)) return;   // 영어로 물으면 영어 인용에는 번역이 필요 없다
    if (F >= 8 && (data.lang === 'en' || (q.match(/[가-힣]/g) || []).length < F * .2) && !S0(x['번역']).trim()) warn.push(`판단과정 ${i + 1}: 외국어 근거문장 아래에 보일 한국어 번역이 없습니다. "번역"에 숫자와 날짜를 그대로 살려 옮겨 적으세요.`); });
  { const way = S0((data['거래구조'] || {})['대금방향']).trim(), F = [].concat((data['그림'] || {})['흐름'] || []).filter(f => f && !f['주체']);
    const has = (d, k) => F.some(f => (S0(f['방향']) || '보냄') === d && k.test(S0(f['종류'])));
    if (way === '당사 수취' && has('보냄', /용역|물건/) && !F.some(f => S0(f['종류']) === '돈' && S0(f['방향']) !== '보냄')) warn.push('그림에 우리가 받는 돈 흐름이 없습니다. 거래를 "당사 수취"로 읽었으면 대가를 "방향": "받음", "종류": "돈"으로 넣으세요.');
    if (way === '당사 지급' && has('받음', /용역|물건/) && !F.some(f => S0(f['종류']) === '돈' && S0(f['방향']) !== '받음')) warn.push('그림에 우리가 내는 돈 흐름이 없습니다. 거래를 "당사 지급"으로 읽었으면 대가를 "방향": "보냄", "종류": "돈"으로 넣으세요.'); }
  [].concat((data['그림'] || {})['흐름'] || []).forEach((f, i) => {
    if (!f) return;
    [].concat(f['판단'] || []).forEach(x => { if (x && x['아니오'] && [].concat(x['아니오'])[0] && !S0(x['답']).trim() && !x['둘다']) bad.push(`그림 흐름 ${i + 1}: 판단 「${S0(x['물음'])}」에 "답"이 없습니다. 이 문서에서 답이 예인지 아니오인지 적고, 그 칸이 처리와 맞는지 보세요. 비우면 "예"로 칠해집니다.`); });
    [].concat(f['판단'] || []).forEach(x => { if (!x || typeof x !== 'object') return; const k = /^\s*아니/.test(S0(x['답'])) && !x['둘다'] ? '예' : '아니오'; if (!S0([].concat(x[k] || [])[0]).trim()) bad.push(`그림 흐름 ${i + 1}: 판단 「${S0(x['물음'])}」에 "${k}" 쪽 처리가 없습니다. 판단은 두 갈래를 다 그립니다. 고르지 않은 쪽의 처리를 계정과 시점으로 적고, 반대쪽 처리가 없는 물음이면 판단을 빼고 "결과"로만 적으세요.`); });
    if (((data['그림'] || {})['당사자'] || []).length && !f['주체'] && !S0(f['상대']).trim()) bad.push(`그림 흐름 ${i + 1}: 당사자가 셋 이상인 거래입니다. 「${S0(f['무엇'])}」을 누구와 주고받는지 "상대"에 적으세요. 비우면 첫 상대방의 흐름으로 그려집니다.`);
    if (!f['주체'] && S0(f['방향']) === '보냄' && /용역|물건/.test(S0(f['종류'])) && /(수수료|교육비|홍보비|이전비|자문료|임차료|사용료|보험료|관리비|운송비|용역비|실사비)/.test(S0(f['무엇']))) warn.push(`그림 흐름 ${i + 1}: 「${S0(f['무엇'])}」은 우리가 비용을 내고 사는 것으로 읽힙니다. 방향은 용역이 움직이는 쪽이라, 사는 용역이면 "받음"이고 돈이면 종류를 "돈"으로 적습니다.`);
  });
  const ours = [].concat((data['그림'] || {})['우리'] || []);
  const terms = C.GUARD.table(text, ours[0] || '', null); terms.side = /지급(?!\s*받)|고객|발주|구매/.test(ours[1] || '') ? '고객' : '';
  C.GUARD.faults(data, terms, text).forEach(x => bad.push(`${x.at[0] === 'items' ? `items ${x.at[1] + 1}번 ` : ''}${x.at[2]}: ${x.why.join('. ')}.`));
  const miss = C.GUARD.unsaid(text, data);
  miss.forEach(m => warn.push(`문서에 있는데 답에 없는 금액 ${m['금액']}: "${m['문장']}". 장부에 올릴 것이면 답에 넣고, 아니면 까닭을 적으세요.`));
  /* 돈이나 위험을 정하는 조항인데 답이 한 번도 짚지 않은 것. 앱의 조항 확인표와 같은 고르기를 쓴다 */
  const said = JSON.stringify(data, (k, v) => k === '그림' || k === '계산재료' ? undefined : v).replace(/\s+/g, '');
  const left = C.PICK.must(text).filter(x => x.top && !new RegExp(String(x.no).replace(/\s+/g, '') + '(?!의?\\d)').test(said));
  if (left.length) warn.push(`답에 한 번도 나오지 않은 조항: ${left.slice(0, 8).map(x => x.no + (x.title ? '(' + x.title + ')' : '')).join(', ')}. 돈, 위험, 권리에 영향이 있으면 items 에 처리를 한 줄씩 더하고, 없으면 그대로 둡니다.`);
  /* 계산하지 않고 남은 자리는 어느 칸에 있든 고친다 */
  const hole = JSON.stringify(data, (k, v) => k === '계산재료' ? undefined : v).match(/\{\{[^}]{0,40}\}\}/);
  if (hole && !bad.some(x => x.includes('calc.js'))) bad.push(`계산하지 않은 자리 ${hole[0]}가 남았습니다. calc.js 를 먼저 돌리세요.`);
  return { '빠진금액':miss, '고칠것':[...new Set(bad)], '볼것':[...new Set(warn)], '본것':n, '문단제목':[...new Set(seen)], '판단':f };
}
module.exports = { check };

if (require.main === module) {
  const a = process.argv.slice(2).filter(x => !x.startsWith('--')); if (a.length < 2) { console.error('쓰는 법: node scripts/check.js 답.json 문서.txt [--json]'); process.exit(2); }
  try {
    const asked = require('./en.js').speak(C.readJson(a[0])), r = check(asked, C.readText(a[1]));
    if (asked.lang === 'en') r['문단제목'] = r['문단제목'].map(require('./en.js').heading);
    if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 1));
    else {
      console.log(`문단 번호 ${r['본것']['문단']}개, 옮긴 문장 ${r['본것']['인용']}개, 산식 ${r['본것']['산식']}개를 보았습니다.`);
      console.log(r['고칠것'].length ? `\n고칠 것 ${r['고칠것'].length}건\n- ` + r['고칠것'].join('\n- ') : '\n고칠 것은 없습니다.');
      if (r['볼것'].length) console.log(`\n한 번 더 볼 것 ${r['볼것'].length}건\n- ` + r['볼것'].join('\n- '));
      if (r['문단제목'].length) console.log('\n답에 적은 문단의 제목입니다. 글의 내용과 제목이 맞는지 읽어 보세요.\n- ' + r['문단제목'].join('\n- '));
    }
    process.exitCode = r['고칠것'].length ? 1 : 0;
  } catch (e) { console.error(e.message); process.exitCode = 2; }
}
