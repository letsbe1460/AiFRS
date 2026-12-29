/* AiFRS © 2026 김지호(Jiho Kim) · CC BY-NC 4.0 */
/* 답을 HTML 검토 조서 한 파일로 만든다. 글꼴(Pretendard 축소판 세 굵기, fonts.js)을 조서 안에 넣고 밖의 파일은 부르지 않으므로 이 파일 하나만 보내면 된다.
   쓰는 법: node scripts/report.js 답.json 문서.txt [조서.html] */
const fs = require('fs'), path = require('path'), C = require('./core.js'), Link = require('./links.js'), { check } = require('./check.js'), Fig = require('./figure.js'), Fx = require('./fx.js'), { S0, list } = C;
const h = s => S0(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]), br = s => h(s).replace(/\n/g, '<br>').replace(/\[(?:확인 필요|to be confirmed)\]/g, '<mark>확인 필요</mark>');
/* 글꼴 파일이 없으면 넣지 않고 PC 글꼴로 나온다 */
let FONTS = ''; try { const F = require('./fonts.js'); FONTS = Object.keys(F.face).map(w => `@font-face{font-family:"Pretendard";font-weight:${w};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${F.face[w]}) format("woff2")}`).join(''); } catch (e) {}
const CSS = `:root{--ink:#1d2430;--sub:#5b6574;--line:#d9dee6;--navy:#1f3a68;--link:#1756c9;--green:#2f6b4a;--amber:#fff3cf;--bg:#eef1f5;--paper:#fff;--tint:#f4f7fb;--tl:#cfdaea;--je:#fafbfc;--bad:#8a3b2a;--chip:#f1f3f7;--navy-soft:#e9eef8}
@media screen and (prefers-color-scheme:dark){:root{color-scheme:dark;--ink:#e8ebf3;--sub:#a6afc4;--line:#2f3850;--navy:#a9c1f5;--link:#8ab4ff;--green:#8fd0a8;--amber:#54450f;--bg:#0e121b;--paper:#161b26;--tint:#1c2434;--tl:#323e5a;--je:#1b2130;--bad:#f0a08c;--chip:#232b3c;--navy-soft:#243252}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.7 "Pretendard","Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif;font-variant-numeric:tabular-nums;word-break:keep-all;overflow-wrap:anywhere;text-wrap:pretty}
main{max-width:860px;margin:28px auto;background:var(--paper);padding:44px 52px 34px;border:1px solid var(--line)}
header{border-bottom:2px solid var(--navy);padding-bottom:14px}h1{font-size:23px;line-height:1.35;margin:0 0 6px;text-wrap:balance}header p{margin:0;color:var(--sub);font-size:13.5px}
h2{font-size:16px;margin:30px 0 9px;color:var(--navy)}p{margin:0 0 8px}.say{background:var(--tint);border:1px solid var(--tl);padding:16px 20px;margin-top:20px}.say p:first-child{font-size:16.5px;font-weight:600;line-height:1.6}
.say p:last-child,td p:last-child{margin-bottom:0}table{width:100%;border-collapse:collapse;font-size:14px}th,td{border-top:1px solid var(--line);padding:9px 12px 9px 0;text-align:left;vertical-align:top}tr:last-child>*{border-bottom:1px solid var(--line)}
th{font-weight:600;white-space:nowrap;color:var(--sub)}.flow td:first-child{min-width:170px}.r{font-weight:600;white-space:nowrap}.ok{color:var(--green)}.no{color:var(--bad)}.ask,mark{background:var(--amber);color:inherit;padding:1px 6px}
.q{color:var(--sub);font-size:13px;margin:4px 0 0}.ref a{color:var(--link);font-weight:600;text-decoration:underline;text-underline-offset:3px}.row p a{color:var(--link);font-weight:600;text-underline-offset:3px}
.ref{color:var(--sub);font-size:13px}.je{font-size:13.5px;background:var(--je);border:1px solid var(--line);padding:7px 11px;margin-top:6px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.two div{border:1px solid var(--line);padding:11px 14px}.two b{display:block;font-size:13px;color:var(--sub);font-weight:600}ul{margin:0;padding-left:19px}li{margin-bottom:5px}
.sign{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:30px}.sign div{border:1px solid var(--line);height:62px;padding:7px 12px;font-size:13px;color:var(--sub)}footer{margin-top:24px;border-top:1px solid var(--line);padding-top:12px;color:var(--sub);font-size:12.5px}
@media(max-width:640px){main{margin:0;padding:24px 18px;border:0}.two{grid-template-columns:1fr}.flow thead{display:none}.flow,.flow tbody,.flow tr,.flow td{display:block}.flow tr{padding:9px 0;border-top:1px solid var(--line)}.flow td{border:0!important;padding:1px 0}}
@media print{@page{size:A4;margin:15mm}body{background:#fff;font-size:12.5px}main{margin:0;padding:0;border:0;max-width:none}h2{break-after:avoid}tr,.say,.two,.sign{break-inside:avoid}}
main.wide{max-width:1100px}.swipe{display:none;margin:10px 0 0;color:var(--sub);font-size:12.5px}.calc-src{margin:0 0 14px;padding-left:18px;color:var(--sub);font-size:12.5px}.calc{margin-bottom:10px;font-variant-numeric:tabular-nums}.calc td,.calc thead th{text-align:right}.calc th{white-space:normal}.lead-sub{margin:8px 0 0;color:var(--sub);text-wrap:pretty}.lead{font-size:18px;font-weight:700;line-height:1.55;margin:20px 0 0;text-wrap:balance}
figure{margin:10px -14px 0;padding:12px 14px 0;overflow-x:auto;overscroll-behavior-x:contain}figure>div{min-width:860px;padding-bottom:20px}
 .key{margin:6px 0 14px;font-size:12.5px;line-height:1.7;color:var(--sub);text-wrap:pretty}
.ko{display:block;margin:6px 0 2px;padding:8px 12px;border-radius:8px;background:var(--tint);color:var(--ink);word-break:keep-all;text-wrap:pretty}.ko b{font-size:12px;color:var(--sub);margin-right:8px}.ko small{display:block;font-size:12.5px;color:var(--bad)}
.why{display:grid;grid-template-columns:24px minmax(0,1fr);gap:0 14px;padding:18px 0 10px;border-top:1px solid var(--line)}.why h3{margin:0 0 4px;font-size:15.5px;line-height:1.5;text-wrap:balance}
.n{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:linear-gradient(#3E66B2,#1C3568);color:#fff;font-size:13px;font-weight:700;line-height:1}
.fx{margin:18px 0 0;font-size:12.5px;color:var(--sub);word-break:keep-all;text-wrap:pretty}
.row{display:grid;grid-template-columns:62px 128px minmax(0,1fr) auto;gap:2px 14px;padding:9px 0;font-size:13.5px;line-height:1.65}.row+.row{border-top:1px solid var(--line)}
.row>i{justify-self:start;font-style:normal;height:22px;padding:0 8px;border-radius:6px;background:var(--chip);color:var(--sub);font-size:12px;line-height:22px;white-space:nowrap}.row[data-k=기준서]>i{background:var(--navy-soft);color:var(--navy)}
.row b{font-weight:600}.row p{margin:0;color:var(--sub)}.row em{font-style:normal;font-weight:600;white-space:nowrap}.row em.ask{color:var(--ink)}
@media screen and (max-width:900px){.swipe{display:block}}@media(max-width:640px){main.wide{max-width:none}.row{grid-template-columns:auto minmax(0,1fr) auto;align-items:center}.row p{grid-column:1/-1}}
@media print{figure{overflow:visible;margin:8px 0 0;padding:0}figure>div{min-width:0;padding-bottom:8px}main.wide{max-width:none}.why{break-inside:avoid}}`;

function report(data, text, ix, rates) {
  ix = ix || C.loadIndex(); const r = check(data, text, ix), raw = data, fxUsed = new Set();
  // 외화 옆에 원화 약산(fx.js 가 만든 fx.json 이 있을 때). 대조는 고치기 전 글(raw)로 한다
  Fx.lang(data.lang === 'en');
  if (rates && data['환율기준일'] && Math.abs(Date.parse(rates['날짜']) - Date.parse(data['환율기준일'])) > 31 * 864e5) rates = null;
  // 화면에 먼저 보이는 결론(r['판단'])부터 환산한다. 같은 금액은 뒤에서 다시 붙이지 않는다
  if (rates) { if (r['판단']) r['판단'] = Fx.apply(r['판단'], rates, fxUsed); data = Fx.apply(data, rates, fxUsed); if (r['빠진금액']) r['빠진금액'] = Fx.apply(r['빠진금액'], rates, fxUsed, []); }
  const f = r['판단'] || {}, gs = data['거래구조'] || {}, no = S0(data['기준서번호']).replace(/^제\s*|\s*호$/g, ''), std = ix[no] || { name:'' }, doc = data['문서'] || {}, last = data['최종처리'] || {};
  // 문단 번호를 누르면 공식 기관의 그 문단 위치가 새 창으로 열린다(한글 한국회계기준원, 영어 EUR-Lex)
  const nums = (n, p) => S0(p).split(/,\s*/).map(x => { const t = x.trim(), at = ix[n] && C.find(ix[n], t), u = t && Link.url(n, at && at.ok ? at.no : t, data.lang === 'en' ? 'en' : 'ko'); return u && u.at === 'paragraph' ? `<a href="${h(u.href)}" target="_blank" rel="noopener">${h(t)}</a>` : h(t); }).join(', ');
  const label = n => /^\d/.test(n) ? '제' + n + '호' : (ix[n] || {}).name || n, ref = (n, p) => S0(p).trim() ? `<span class="ref">${h(label(n))} 문단 ${nums(n, p)}</span>` : n && n !== no ? `<span class="ref">${h(label(n))}</span>` : '', tr = (a, b) => S0(b).trim() ? `<tr><th>${h(a)}</th><td>${br(b)}</td></tr>` : '', sec = (t, b) => b ? `<h2>${t}</h2>${b}` : '';
  // 항목마다 열 하나, 값 이름은 행 머리. 내부 이름(L1, E2)은 '항목 1'로 보인다. 모두 0인 행은 뺀다
  const calcTable = (cal, en) => {
    if (!cal.length) return '';
    /* 한글 조서의 줄 이름도 읽는 말로 푼다(2026-12-29). 결산일까지의 기간이라는 뜻이 드러나게 */
    const KO = { '당기금액':'결산일까지 금액', '남은금액':'결산일 뒤 남은 금액', '당기개월':'결산일까지 개월 수', '전체개월':'전체 개월 수', '당기일수':'결산일까지 일수', '전체일수':'전체 일수', '당기이자':'이번 기간 이자', '당기지급액':'이번 기간 지급액', '당기표면이자':'이번 기간 표면이자', '기말장부금액':'기말 장부금액', '유동금액':'유동 금액', '비유동금액':'비유동 금액', '지급합계':'지급 합계', '차액':'현재가치와의 차액', '최초금액':'처음 금액', '시작일지급':'시작일 지급액', '미지급이자':'미지급 이자' };
    const E = en ? require('./en.js').CALC_EN : KO, keys = [...new Set(cal.flatMap(([, o]) => Object.keys(o)))].filter(k => cal.some(([, o]) => S0(o[k]).replace(/[0,.\s]/g, '')));
    const nice = k => { const m = k.match(/^([가-힣 ]+?)\s*(\d+)$/); return !m ? k : cal.filter(([x]) => x.replace(/\s*\d+$/, '') === m[1]).length > 1 ? m[1] + ' ' + m[2] : m[1]; };
    const name = ([k], i) => /^[A-Za-z]{0,2}\d+$/.test(k) || (en && /[가-힣]/.test(k)) ? (en ? 'Item ' : '항목 ') + (i + 1) : nice(k);
    const out = [];
    /* 같은 값을 내는 계산끼리 한 표에 놓고(빈칸 많은 표를 막는다), 표 아래에 계산에 쓴 재료를 적어 다시 계산해 볼 수 있게 한다(2026-12-29) */
    const sig = ([, o]) => keys.filter(k => S0(o[k]).replace(/[0,.\s-]/g, '')).join('|'), order = [...new Set(cal.map(sig))], sorted = order.flatMap(g => cal.filter(c => sig(c) === g)), cuts = new Set(order.map(g => sorted.findIndex(c => sig(c) === g)));
    const src = list(data['계산재료']), pc = v => { const t = S0(v).trim(); return !t ? '' : /%/.test(t) ? t : isFinite(+t) ? (Math.abs(+t) < 1 ? Math.round(+t * 1e6) / 1e4 : +t) + '%' : t; };
    const used = ([k], i) => { const m = src.find(o => S0(o && o['이름']).trim() === k); if (!m) return ''; const r = pc(m['할인율'] != null ? m['할인율'] : m['이율']), cp = m['표면이율'] != null ? pc(m['표면이율']) : '', to = S0(m['만기일'] || m['종료일']), bits = [r && (en ? 'rate ' : '이율 ') + r, cp && (en ? 'coupon ' : '표면이율 ') + cp, m['시작일'] && S0(m['시작일']) + (to ? (en ? ' to ' : ' ~ ') + to : ''), m['결산일'] && (en ? 'reporting date ' : '결산일 ') + S0(m['결산일'])].filter(Boolean); return bits.length ? `<li>${h(name([k], i))}: ${h(bits.join(', '))}</li>` : ''; };
    for (let a = 0; a < sorted.length;) { let z = a + 1; while (z < sorted.length && z - a < 4 && !cuts.has(z)) z++; const part = sorted.slice(a, z), at = a; a = z;
      out.push(`<table class="calc"><thead><tr><th>${en ? 'Value' : '값'}</th>${part.map((c, i) => `<th>${h(name(c, at + i))}</th>`).join('')}</tr></thead><tbody>${keys.filter(k => part.some(([, o]) => S0(o[k]).replace(/[0,.\s-]/g, '')) && !(k === '최초금액' && part.every(([, o]) => S0(o[k]) === S0(o['현재가치']))) && !(k === '기간이율' && part.every(([, o]) => S0(o[k]) === S0(o['연이율'])))).map(k => `<tr><th>${h(E[k] || k)}</th>${part.map(([, o]) => `<td>${h(S0(o[k]).replace(/^\d{4,}$/, v => (+v).toLocaleString('en-US')))}</td>`).join('')}</tr>`).join('')}</tbody></table>${(u => u ? `<ul class="calc-src">${u}</ul>` : '')(part.map((c, i) => used(c, at + i)).join(''))}`); }
    return out.join('');
  };
  const cls = s => /미충족/.test(s) ? 'no' : /확인/.test(s) ? 'ask' : 'ok', v = f['견해'];
  const items = list(data.items), more = list(data['빠진논점']), later = list(data['생기면']), ask = (Array.isArray(data['확인할사실']) ? data['확인할사실'] : []).map(x => S0(x).replace(/\s*\(?\[(?:확인 필요|to be confirmed)\]\)?/g, '')).filter(x => x.trim());
  const cal = Object.entries(data['계산값'] || {}), say = f['처리'] || S0(last['처리']);
  // 첫 문장만 제목으로 크게 두고 나머지는 아래 보통 글로 (일곱 줄 덩어리를 막는다)
  const cut = /(?:다|요)\.\s+|(?<!approx|e\.g|i\.e|No|Inc|Ltd|Co)\.\s+(?=[A-Z])/.exec(say), head = cut ? say.slice(0, cut.index + cut[0].trimEnd().length) : say, after = cut ? say.slice(cut.index + cut[0].length) : '';
  /* 그림과 그 아래 근거. 그릴 수 없는 자료면 까닭만 남기고 그림 없는 모양으로 만든다 */
  let fig = null, miss = '';
  if (data['그림']) miss = C.GUARD.figWhy(raw['그림'], text, raw);
  if (data['그림'] && !miss) try { const st = f['단계'] || []; fig = Fig.build(data['그림'], { them:gs['상대방'], role:gs['당사역할'], total:st.length, unsure:st.filter(x => x['결과'] === '확인 필요').map(x => x['번']) }); } catch (e) { miss = e.message; }
  // 영문 인용에는 아래에 번역을 붙인다. 판단과정의 "번역"을 인용 문장으로 찾는다
  const flat = t => S0(t).replace(/\s+/g, ''), KO = new Map(list(data['판단과정']).map(x => [flat(x['근거문장']), S0(x['번역']).trim()]));
  // HTML 앱과 같은 모양과 같은 숫자 대조(번역에 원문의 숫자가 빠졌으면 알린다)
  const trBad = (a, b) => { const n = t => S0(t).replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) || [], k = n(b); return !/[万亿億]/.test(S0(a)) && n(a).some(x => !k.includes(x)); };
  const ko = q => { const t = KO.get(flat(q)); return t ? `<span class="ko"><b>번역</b>${h(t)}${trBad(q, t) ? '<small>번역의 숫자가 원문과 다를 수 있습니다. 원문을 확인해 주세요.</small>' : ''}</span>` : ''; };
  const flow = f['단계'] || [], src = flow.length === list(data['판단과정']).length ? flow : list(data['판단과정']), used = new Set();
  const other = x => { const o = S0(x['기준서'] || x['기준서번호']).replace(/^제\s*|\s*호$/g, ''); return o === no ? '' : o; };
  const row = (k, name, text, tail) => `<div class="row" data-k="${k}"><i>${k}</i><b>${name}</b><p>${text}</p>${tail || '<span></span>'}</div>`;
  /* 문단은 답에 적은 그대로 보인다. 판단 결과는 번호를 셋까지만 남기고 '26~28'을 양 끝 둘로 풀어 가운데 문단이 사라졌다(2026-12-29). 목록에 없는 번호가 섞였으면 걸러진 쪽을 쓴다 */
  const wrote = list(data['판단과정']), asWritten = (v, s) => { const t = S0(Array.isArray(v) ? v.join(', ') : v).replace(/제?\s*\d{4}\s*호|(?:K-?IFRS|IFRS|IAS|IFRIC|SIC)\s*\d+|문단|paragraphs?|paras?\.?/gi, ' ').replace(/\s*[~∼～]\s*/g, '~').split(/[,，·]|\s+and\s+|\s+/).map(x => x.trim()).filter(x => /\d/.test(x)); return t.length && (!s || C.ends(t.join(', ')).every(q => C.find(s, q).ok)) ? t.join(', ') : ''; };
  const shown = {};   // 같은 근거를 두 판단이 함께 쓰면 뒤에서는 되풀이하지 않고 앞 번호를 가리킨다
  const why = fig ? fig.steps.map(s => `<div class="why"><span class="n">${s.n}</span><div><h3>${h(s.title || s.ask)}</h3>${(s.refs.length ? s.refs : fig.steps.length === src.length ? [s.n] : []).map(k => { const x = src[k - 1]; if (!x) return ''; if (shown[k]) return `<p>근거는 위 ${shown[k]}번에 함께 적었습니다.</p>`; shown[k] = s.n; used.add(k - 1); const o = other(x), p = asWritten((flow.length === wrote.length ? wrote[k - 1] : x)['문단'], ix[o || no]) || [].concat(x['문단'] || []).join(', ');
    return row('기준서', p ? (o ? h(label(o)) + ' ' : '') + '문단 ' + nums(o || no, p) : h(x['단계']), (p && x['단계'] && S0(x['단계']) !== S0(s.title || s.ask) && !(data.lang === 'en' && /[가-힣]/.test(S0(x['단계']))) ? '<b>' + h(x['단계']) + '</b><br>' : '') + br(x['까닭']), `<em class="${cls(S0(x['결과']))}">${h(x['결과'])}</em>`) + (x['근거문장'] ? row('문서', h(x['조항']), '“' + h(x['근거문장']) + '”' + ko(x['근거문장'])) : ''); }).join('')}</div></div>`).join('') : '';
  const rest = flow.filter((x, i) => !used.has(i));
  const body = `<header><h1>${h(doc['이름'] || '회계처리 검토 조서')}</h1><p>${h(label(no))} 「${h(std.name)}」 기준 검토${data['검토일'] ? ', ' + h(data['검토일']) : ''}</p></header>
${fig ? `<p class="lead">${br(head)}</p>${after ? `<p class="lead-sub">${br(after)}</p>` : ''}<p class="swipe">그림은 옆으로 밀어 볼 수 있습니다</p><figure tabindex="0" aria-label="그림. 좁은 화면에서는 옆으로 밀어 볼 수 있습니다"><div>${Fig.svg(fig)}</div></figure><p class="key">그림의 ₩는 돈, 상자는 물건이나 권리, &lt;/&gt;는 용역이며 화살표는 받는 쪽을 가리킵니다.<br>충족은 요건을 채움, 미충족은 채우지 않아 다른 처리로 감, 확인 필요는 자료에 없는 사실이 있음을 뜻합니다.</p>${why}` : ''}`
  + `<section class="say">${fig ? '' : `<p>${br(head)}</p>${after ? `<p style="font-weight:400">${br(after)}</p>` : ''}`}${f['까닭'] ? `<p${fig ? ' style="font-size:15px;font-weight:400"' : ''}>${br(f['까닭'])}</p>` : ''}<p>${/\d{4}\s*호/.test(S0(last['근거문단']).replace('제' + no + '호', '')) ? h(S0(last['근거문단'])) : ref(no, asWritten(last['근거문단'], ix[no]) || (f['근거문단'] || []).join(', '))}</p></section>`
  + sec('답에서 다루지 않은 금액', (r['빠진금액'] || []).length ? `<ul>${r['빠진금액'].map(x => `<li><strong>${h(x['금액'])}</strong> <span class="ref">${h(x['문장'])}</span></li>`).join('')}</ul>` : '')
  + sec('이 문서로 정할 것', f['쟁점'] ? `<p>${br(f['쟁점'])}</p>` + (v ? `<div class="two"><div><b>고른 처리</b>${br(v['고른'])}</div><div><b>고르지 않은 처리</b>${br(v['다른'])}</div></div><p style="margin-top:9px">${br(v['까닭'])}</p>` : '') : '')
  + sec('거래를 이렇게 읽었습니다', `<table>${tr('우리 회사', gs['당사위치'] || gs['당사역할'])}${tr('상대방', gs['상대방'])}${tr('돈의 방향', gs['대금방향'])}${tr('계약·거래 상태', /^해당\s*없음$|^없음$|^기타$/.test(S0(gs['계약상태']).trim()) ? '' : gs['계약상태'])}${tr('핵심', gs['경제적실질'] || gs['핵심회계논점'])}</table>`)
  + sec(used.size ? '그 밖에 따진 것' : '판단 순서', rest.length ? `<table class="flow"><thead><tr><th>따진 것</th><th>결과</th><th>까닭과 근거</th></tr></thead><tbody>${rest.map(x => `<tr><td>${h(x['단계'])}<br>${ref(other(x) || no, x['문단'].join(', '))}</td><td><span class="r ${cls(x['결과'])}">${h(x['결과'])}</span></td><td>${br(x['까닭'])}${x['근거문장'] ? `<p class="q">${x['조항'] ? h(x['조항']) + ' ' : ''}“${h(x['근거문장'])}”</p>${ko(x['근거문장'])}` : ''}</td></tr>`).join('')}</tbody></table>` : '')
  + sec('항목별 처리', items.length ? `<table>${items.map(x => `<tr><td><p><strong>${h(x['체크항목'])}</strong> ${ref(S0(x['기준서번호'] || no), x['조문번호'])}</p><p>${br(x['검토포인트'])}</p>${x['분개예시'] ? `<div class="je">${br(x['분개예시'])}</div>` : ''}${x['표시방법'] ? `<p class="ref" style="margin-top:6px">${br(x['표시방법'])}</p>` : ''}</td></tr>`).join('')}</table>` : '')
  + sec('계산한 값', calcTable(cal, data.lang === 'en'))
  + sec(more.some(x => S0(x['기준서']).replace(/\D/g, '') === S0(no)) ? '함께 챙길 것' : '다른 기준서에서 챙길 것', more.length ? `<ul>${more.map(x => `<li><strong>${h(x['논점'])}</strong> ${ref(S0(x['기준서']), x['문단'])}<br>${br(x['처리'])}</li>`).join('')}</ul>` : '')
  + sec('일이 생기면 달라지는 것', later.length ? `<ul>${later.map(x => `<li><strong>${h(x['일'])}</strong>${x['조항'] ? ` <span class="ref">${h(x['조항'])}</span>` : ''}<br>${br(x['처리'])}</li>`).join('')}</ul>` : '')
  + sec('답이 서려면 맞아야 하는 것', f['전제'] || f['바뀌는경우'] || ask.length ? `<ul>${[f['전제'], f['바뀌는경우']].filter(Boolean).map(x => `<li>${br(x)}</li>`).join('')}${ask.map(x => `<li><mark>확인 필요</mark> ${h(S0(x).replace(/\[확인 필요\]\s*/g, ''))}</li>`).join('')}</ul>` : '')
  + sec('대조 결과', `<p>문단 번호 ${r['본것']['문단']}개, 옮긴 문장 ${r['본것']['인용']}개, 산식 ${r['본것']['산식']}개를 기준서 문단 목록과 문서에 맞춰 보았습니다. ${cal.length ? `계산표의 금액 ${cal.length}묶음은 프로그램이 계산했습니다. ` : ''}${r['고칠것'].length ? `<mark>고칠 것이 ${r['고칠것'].length}건 있습니다.</mark>` : '고칠 것은 없습니다.'}</p>${r['고칠것'].length ? `<ul>${r['고칠것'].map(x => `<li>${h(x)}</li>`).join('')}</ul>` : ''}`)
  + (fxUsed.size ? `<p class="fx">${h(Fx.line(rates, fxUsed))}${rates['대신'] ? ' ' + h(rates['대신']) + '.' : ''}</p>` : '')
  + `<div class="sign"><div>작성</div><div>검토</div></div>
<footer>AiFRS 스킬로 만든 검토 초안입니다. 번호와 문장, 산식이 맞는지만 기계로 대조했고 회계 결론은 담당자가 확인해야 합니다. 기준서는 시행일과 개정 여부를 원문에서 함께 확인하세요.<br>AiFRS, 김지호(Jiho Kim), © 2026</footer>`;
  const out = { html:`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="author" content="김지호 (Jiho Kim)"><meta name="generator" content="AiFRS"><title>${h(doc['이름'] || 'AiFRS 검토 조서')}</title><style>${FONTS}${CSS}${fig ? Fig.css : ''}</style></head><body><main${fig ? ' class="wide"' : ''}>${body}</main></body></html>`, r, drawio:fig ? Fig.drawio(fig) : '', miss };
  if (data.lang === 'en') { out.html = require('./en.js').en(out.html); out.drawio = require('./en.js').money(require('./en.js').en(out.drawio)).replace(/공제(?=\s*-)/g, 'Deducted'); }
  return out;
}
module.exports = { report };
if (require.main === module) {
  const a = process.argv.slice(2); if (a.length < 2) { console.error('쓰는 법: node scripts/report.js 답.json 문서.txt [조서.html]'); process.exit(2); }
  try { const data = require('./en.js').speak(C.readJson(a[0])), eng = data.lang === 'en', o = a[2] || a[0].replace(/\.json$/i, '') + (eng ? '_review.html' : '_조서.html'), fxf = path.join(path.dirname(path.resolve(a[0])), 'fx.json'), x = report(data, C.readText(a[1]), null, fs.existsSync(fxf) ? C.readJson(fxf) : null); fs.writeFileSync(o, x.html, 'utf8');
    const base = path.basename(o).replace(/\.html?$/i, ''), d = x.drawio ? path.join(path.dirname(o), (base === (eng ? 'review' : '검토조서') ? '' : base + '_') + (eng ? 'transaction-flow.drawio' : '거래흐름도.drawio')) : '';
    if (d) fs.writeFileSync(d, x.drawio, 'utf8');
    console.log('만든 파일: ' + o + (d ? '\n만든 파일: ' + d : '') + (x.miss ? '\n그림은 뺐습니다. 까닭: ' + x.miss + '. answer.json 의 그림을 고쳐 다시 만드세요.' : '') + (x.r['고칠것'].length ? `\n고칠 것이 ${x.r['고칠것'].length}건 남아 있습니다. check.js 로 확인하고 고친 뒤 다시 만드세요.` : '')); } catch (e) { console.error(e.message); process.exitCode = 2; }
}
