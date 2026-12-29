/* AiFRS © 2026 김지호(Jiho Kim) · CC BY-NC 4.0 */
/* AiFRS 앱의 계산과 대조 코드를 그대로 옮긴 파일이다. 손으로 고치지 않는다. 밖으로 보내는 것은 없다 */
const CALC = (() => {
  const N = v => typeof v === 'number' ? v : /\d\s*(?:원\s*)?[+×xX*÷\/−-]\s*[\d{(]/.test(String(v)) ? NaN : parseFloat(String(v == null ? '' : v).replace(/[,\s원%]/g, '')), D = s => { const m = String(s || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); if (!m) return null; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCMonth() === +m[2] - 1 ? d : null; };
  const DAY = 864e5, dim = d => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(), next = d => new Date(+d + DAY), won = v => Math.round(v).toLocaleString('en-US'), pct = v => (Math.round(v * 1e6) / 1e4).toString();
  const mon = (s, d) => { let k = (d.getUTCFullYear() - s.getUTCFullYear()) * 12 + d.getUTCMonth() - s.getUTCMonth(); const at = n => { const y = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth() + n, 1)); y.setUTCDate(Math.min(s.getUTCDate(), dim(y))); return y; }; if (at(k) > d) k--; const a = at(k), b = at(k + 1); return k + (d - a) / (b - a); };
  const root = f => { let a = -.5, b = 2; if (f(a) * f(b) > 0) return NaN; for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; };
  function flows(o) {
    const P = N(o['원금']), i = N(o['표면이율']) / 100, m = N(o['이자주기월']) || 12, s = D(o['시작일']), e = D(o['만기일']); if (!(P > 0) || !isFinite(i) || !s || !e || e <= s) return null;
    let L = mon(s, e); if (Math.abs(L - Math.round(L)) > .02 && Math.abs(mon(s, next(e)) - Math.round(mon(s, next(e)))) < .001) L = mon(s, next(e)); const n = Math.max(1, Math.round(L / m)); if (n > 600 || Math.abs(L / m - n) > .1) return null;
    const pay = Array(n + 1).fill(0); (Array.isArray(o['상환']) ? o['상환'] : []).forEach(r => { const d = D(r['날짜']), v = N(r['금액']); if (d && v > 0) pay[Math.min(n, Math.max(1, Math.round(mon(s, d) / m)))] += v; });
    let bal = P; const cf = [0], cp = [0]; for (let k = 1; k <= n; k++) { const c = bal * i * m / 12; let r = Math.min(bal, pay[k]); if (k === n) r = bal; bal -= r; cp.push(c); cf.push(c + r); }
    const top = N(o['만기상환액']); if (top > 0) cf[n] += top - (cf[n] - cp[n]); return { P, m, s, e, n, cf, cp };
  }
  const pv = (f, r) => f.cf.reduce((a, c, k) => a + c / (1 + r) ** k, 0);
  function eir(o) {
    const f = flows(o); if (!f) return null; const start = N(o['최초금액']) > 0 ? N(o['최초금액']) : f.P - (N(o['거래원가']) || 0), r = root(x => pv(f, x) - start); if (!isFinite(r)) return null;
    const book = [start]; for (let k = 1; k <= f.n; k++) book[k] = book[k - 1] * (1 + r) - f.cf[k];
    const acc = (x, g) => { let t = 0; for (let k = 1; k <= f.n && x > (k - 1) * f.m; k++) t += g(k) * Math.min(1, x / f.m - k + 1); return t; }, I = k => book[k - 1] * r, C = k => f.cp[k];
    const to = d => { /* 3월 31일에서 12월 31일까지는 9개월이다. 끝 날을 하루 더 세어 9와 1/31개월이 되지 않게 한다(2026-12-29) */ const x = mon(f.s, d); return Math.max(0, Math.abs(x - Math.round(x)) < .001 ? Math.round(x) : mon(f.s, next(d))); }, span = (a, b, g) => acc(to(b), g) - acc(Math.max(0, mon(f.s, a)), g), z = D(o['결산일']), out = { '최초금액':start, '기간이율':r, '연이율':(1 + r) ** (12 / f.m) - 1 };
    out['기간이자'] = (a, b) => span(a, b, I); out['기간표면이자'] = (a, b) => span(a, b, C);
    if (z && z >= f.s) { const y = new Date(Date.UTC(z.getUTCFullYear(), 0, 1)), a = D(o['회계연도시작']) || (y > f.s ? y : f.s), x = to(z), k = Math.min(f.n, Math.floor(x / f.m + 1e-9)), part = k < f.n ? x / f.m - k : 0;
      out['당기이자'] = span(a, z, I); out['당기표면이자'] = span(a, z, C); out['당기이자'] = Math.round(out['당기이자']); out['당기표면이자'] = Math.round(out['당기표면이자']); out['상각액'] = out['당기이자'] - out['당기표면이자'];   /* 원 단위로 맞춘 뒤에 뺀다. 따로 반올림하면 이자 = 표면이자 + 상각액이 1원 어긋난다(2026-12-29) */ out['기말장부금액'] = book[k] + (k < f.n ? part * (book[k] * r - f.cp[k + 1]) : 0); out['미지급이자'] = k < f.n ? part * f.cp[k + 1] : 0; }
    return out;
  }
  function annuity(o) {
    const s = D(o['시작일']), i = N(o['할인율'] != null && o['할인율'] !== '' ? o['할인율'] : o['표면이율']) / 100, m = N(o['주기월'] || o['이자주기월']) || 1, z = D(o['결산일']); if (!s || !isFinite(i) || i < 0) return null;
    const L = []; let bad = 0; const put = (d, v) => { if (!d || !(v > 0) || d < s) bad++; else L.push([d, v]); }; (Array.isArray(o['지급']) ? o['지급'] : []).forEach(x => put(D(x && x['날짜']), N(x && x['금액'])));
    const a = D(o['첫지급일']), b = D(o['마지막지급일']), A = N(o['금액']);
    if (a && A > 0) { const n = N(o['횟수']) || (b && b >= a ? Math.floor(mon(a, b) / m + 1e-6) + 1 : 0); if (!(n >= 1 && n <= 1200)) return null; const end = a.getUTCDate() === dim(a); for (let k = 0; k < n; k++) { const d = new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + Math.round(k * m), 1)); d.setUTCDate(end ? dim(d) : Math.min(a.getUTCDate(), dim(d))); put(d, A); } }
    if (bad || !L.length) return null; L.sort((x, y) => x[0] - y[0]);
    const whole = x => Math.abs(x - Math.round(x)) < .001, at = d => { const x = mon(s, d), y = mon(s, next(d)); return !whole(x) && whole(y) ? Math.round(y) : x; }, r = i * m / 12, up = x => (1 + r) ** (x / m), later = L.filter(x => x[0] > s), now = L.filter(x => +x[0] === +s).reduce((t, x) => t + x[1], 0);
    const paid = (u, v) => later.reduce((t, x) => t + (x[0] >= u && x[0] <= v ? x[1] : 0), 0), P = later.reduce((t, x) => t + x[1] / up(at(x[0])), 0), left = d => d < s ? P : later.reduce((t, x) => t + (x[0] > d ? x[1] / up(at(x[0]) - mon(s, next(d))) : 0), 0);
    const span = (u, v) => { const f = u > s ? u : s; return v < f ? 0 : left(v) + paid(f, v) - (f > s ? left(new Date(+f - DAY)) : P); }, sum = later.reduce((t, x) => t + x[1], 0) + now;
    const out = { '현재가치':P, '최초금액':P, '시작일지급':now, '지급합계':sum, '차액':sum - now - P, '기간이자':span };
    if (z && z >= s) { const y = new Date(Date.UTC(z.getUTCFullYear(), 0, 1)), f = D(o['회계연도시작']) || (y > s ? y : s), g = new Date(Date.UTC(z.getUTCFullYear() + 1, z.getUTCMonth(), 1)); g.setUTCDate(Math.min(z.getUTCDate(), dim(g))); if (z.getUTCDate() === dim(z)) g.setUTCDate(dim(g)); out['당기이자'] = span(f, z); out['당기지급액'] = paid(f, z) + (f <= s ? now : 0); out['기말장부금액'] = left(z); out['유동금액'] = Math.max(0, left(z) - left(g)); out['비유동금액'] = left(z) - out['유동금액']; }   /* 1년 안에 갚을 것이 없으면 이자가 붙어 남은 빚이 늘 뿐이다. 유동금액이 음수로 나오지 않게 한다 */
    return out;
  }
  function year0(z, close, text) {
    const said = +close || +((String(text || '').match(/(\d{1,2})\s*월\s*(?:말\s*)?결산|결산(?:월|일)[^\n\d]{0,12}(?:매년\s*)?(\d{1,2})\s*월|사업\s*연도[^\n]{0,30}?(\d{1,2})\s*월\s*(?:말일|3[01]일|28일)/) || []).slice(1).find(Boolean)) || 0;
    const zm = z.getUTCMonth() + 1, m = said >= 1 && said <= 12 ? said : zm === 12 || /반기|분기|중간\s*(?:결산|재무)/.test(String(text || '')) ? 12 : zm;
    const y = z.getUTCFullYear() - (zm > m ? 0 : 1); return new Date(Date.UTC(y, m, 1));
  }
  function run(o) {
    const k = String(o && o['종류'] || '');
    if (/정기|연금|리스료|할부/.test(k)) return annuity(o);
    if (/유효/.test(k) && !(N(o['원금']) > 0) && !(N(o['최초금액']) > 0) && Array.isArray(o['상환']) && o['상환'].length) return annuity(Object.assign({}, o, { '지급':o['상환'], '금액':0 }));
    if (/유효/.test(k)) return eir(o);
    if (/현재|할인/.test(k)) { const f = flows(o), R = N(o['할인율']) / 100; if (!f || !isFinite(R)) return null; const v = pv(f, R * f.m / 12); return { '현재가치':v, '차액':(N(o['받은금액']) || f.P) - v }; }
    if (/단리/.test(k)) { const A = N(o['원금']), i = N(o['이율']) / 100, s = D(o['시작일']), e = D(o['종료일']); if (!isFinite(A) || !isFinite(i) || !s || !e || e < s) return null; const n = Math.round((e - s) / DAY) + 1; return { '이자':A * i * n / 365, '일수':n }; }
    if (/일할|월할|기간/.test(k)) { const A = N(o['금액']), s = D(o['시작일']), e = D(o['종료일']), z = D(o['결산일']); if (!isFinite(A) || !s || !e || !z || e < s) return null; const y = D(o['회계연도시작']) || new Date(Date.UTC(z.getUTCFullYear(), 0, 1)), a = y > s ? y : s, b = z < e ? z : e;
      const q = /월할/.test(k) ? (u, v) => v < u ? 0 : mon(u, next(v)) : (u, v) => v < u ? 0 : Math.round((v - u) / DAY) + 1, all = q(s, e), now = q(a, b), left = b < s ? all : q(next(b), e); return { '당기금액':A * now / all, '남은금액':A * left / all, '당기일수':now, '전체일수':all }; }
    return null;
  }
  const near = (o, k) => { if (!o) return undefined; if (k in o) return o[k]; const L = Object.keys(o).filter(x => x.length === k.length && [...x].every((c, i) => c === k[i] || /[\u4e00-\u9fff]/.test(k[i]))); return L.length === 1 ? o[L[0]] : undefined; };
  function calc(e0, R0) {
    let e = String(e0), R = R0 || {}; const odd = Object.keys(R).filter(n => !/^[가-힣A-Za-z][가-힣A-Za-z0-9_\u4e00-\u9fff]*$/.test(n) && e.includes(n + '.')).sort((a, b) => b.length - a.length);
    if (odd.length) { R = Object.assign({}, R); odd.forEach((n, i) => { const k = 'zzAlias' + 'abcdefghijklmnopqrstuvwxyz'[i % 26] + 'x'.repeat(Math.floor(i / 26)); R[k] = R0[n]; e = e.split(n + '.').join(k + '.'); }); }
    const T = []; let rest = e.replace(/[원,](?=\s*(?:[×xX*÷\/+\-−)]|$))/g, ''); const re = /^\s*(?:([가-힣A-Za-z][가-힣A-Za-z0-9_\u4e00-\u9fff]*)\.([가-힣\u4e00-\u9fff]+)(?:\(\s*([\d.\-\/년월 ]+일?)\s*,\s*([\d.\-\/년월 ]+일?)\s*\))?|(\d[\d,]*(?:\.\d+)?)\s*(%?)|([×xX*÷\/+\-−()^]))/;
    while (rest.trim()) { const m = rest.match(re); if (!m) return NaN; rest = rest.slice(m[0].length); if (m[1]) { const own = Object.keys(R); let v = near(near(R, m[1]) || R[own.filter(x => x.startsWith(m[1]) && !/\d$/.test(x)).length === 1 ? own.find(x => x.startsWith(m[1])) : ''], m[2]); if (typeof v === 'function') { const a = D(m[3]), b = D(m[4]); v = a && b ? v(a, b) : NaN; } if (typeof v !== 'number' || !isFinite(v)) return NaN; T.push(v); } else if (m[5]) T.push(N(m[5]) / (m[6] ? 100 : 1)); else T.push(m[7]); }
    let i = 0; const atom = () => { const t = T[i++]; if (t === '(') { const v = ex(); return T[i++] === ')' ? v : NaN; } if (t === '-' || t === '−') return -atom(); return typeof t === 'number' ? t : NaN; }, pow = () => { const v = atom(); return T[i] === '^' ? (i++, v ** atom()) : v; }, term = () => { let v = pow(); while (/^[×xX*÷\/]$/.test(T[i])) { const o = T[i++], w = pow(); v = /[÷\/]/.test(o) ? v / w : v * w; } return v; }, ex = () => { let v = term(); while (/^[+\-−]$/.test(T[i])) { const o = T[i++], w = term(); v = o === '+' ? v + w : v - w; } return v; };
    const v = ex(); return i === T.length ? v : NaN;
  }
  const rate = (v, P) => { const n = N(v); if (!isFinite(n) || n >= 1 || n <= 0 || /%/.test(String(v))) return n; const h = Math.round(n * 1e6) / 1e4; return P.includes(h) ? h : P.includes(n) ? n : n < .3 ? h : n; };
  const FIELD = ['검토포인트', '분개예시', '표시방법', '까닭', '처리', '전제', '바뀌는경우', '쟁점', '버린까닭'];
  const FX = '달러|유로|엔화?|위안|파운드|USD|EUR|JPY|CNY|GBP', FXL = new RegExp('(?:' + FX + '|[$€¥£])\\s*$', 'i');
  let DOCCUR = '';
  const docCur = t => { const s = String(t || ''); if (/\d\s*(?:천|백만|억|만)?\s*원|KRW|₩/.test(s)) return ''; const n = {}; (s.match(/\b(?:USD|EUR|JPY|CNY|GBP)\b/g) || []).forEach(k => { n[k] = (n[k] || 0) + 1; }); (s.match(/[$£€¥](?=\s*\d)/g) || []).forEach(k => { const c = { '$':'USD', '£':'GBP', '€':'EUR', '¥':'JPY' }[k]; n[c] = (n[c] || 0) + 1; }); /* 통화가 어디에도 없고 한글도 없는 문서는 단위를 붙이지 않는다(2026-12-29) */ return Object.keys(n).sort((x, y) => n[y] - n[x])[0] || (/[가-힣]/.test(s) || !/[A-Za-z]{3}/.test(s) ? '' : '-'); };
  const unit = (e, L, before) => { if (FXL.test(before)) return ''; const c = L.filter(o => o && e.includes(String(o['이름'] || '').trim() + '.')).map(o => String(o['통화'] || '').trim()).find(x => x && !/^(?:원화?|KRW|₩)$/i.test(x)) || DOCCUR; return c === '-' ? '' : !c ? '원' : /^[^.()+×xX*÷\/−-]+\.[^.()+×xX*÷\/−-]+$/.test(e.trim()) ? (/^[A-Za-z]/.test(c) ? ' ' : '') + c : ''; };
  function fill(data, text, close) {
    DOCCUR = docCur(text);
    const P = (String(text || '').match(/\d+(?:\.\d+)?(?=\s*(?:%|퍼센트|프로))/g) || []).map(Number);
    const L = data && Array.isArray(data['계산재료']) ? data['계산재료'] : [], R = {}, bad = []; L.forEach(o => { const n = String(o && o['이름'] || '').trim(); let v = null; if (o) ['표면이율', '할인율', '이율'].forEach(k => { if (o[k] != null) o[k] = rate(o[k], P); }); ['최초금액', '거래원가', '원금', '금액', '만기상환액', '받은금액'].forEach(k => { if (o && typeof o[k] === 'string' && /[가-힣A-Za-z×*÷\/+(^]|\d[\d,.\s]*[−-]/.test(o[k].replace(/원/g, ''))) o[k] = calc(o[k].replace(/[{}]/g, ''), R); }); const z0 = o && !D(o['회계연도시작']) && D(o['결산일']); if (z0) o['회계연도시작'] = year0(z0, close, text).toISOString().slice(0, 10); try { v = run(o); } catch (e) {} if (n && v) R[n] = v; else if (n) bad.push(n); });
    let done = 0, miss = 0;
    const put = s => s.replace(new RegExp('\\{\\{\\s*([^{}]+?)\\s*\\}\\}(\\s*(?:원|%|' + FX + '))?', 'gi'), (a, e, u, at, all) => { const v = calc(e, R); if (!isFinite(v)) { miss++; return bad.some(n => e.includes(n + '.')) ? '[계산 필요]' : '[확인 필요]'; } done++; const rate = /^[^.()+×÷*\/−-]+\.(?:기간이율|연이율)$/.test(e.trim()); return rate ? pct(v) + '%' : (() => { const day = /일수$/.test(e.trim()), n = day ? String(Math.round(v * 100) / 100) : won(v), w = u || (day ? '' : unit(e, L, all.slice(0, at))); return /^ [A-Za-z]{3}$/.test(w) ? w.trim() + ' ' + n : n + w; })(); }).replace(/(\d원)(로|와|를|는|가)(?=[\s,.)]|$)/g, (m, w, j) => w + ({ '로':'으로', '와':'과', '를':'을', '는':'은', '가':'이' })[j]);
    (data && data.items || []).concat(data && Array.isArray(data['판단과정']) ? data['판단과정'] : [], data && data['최종처리'] && typeof data['최종처리'] === 'object' ? [data['최종처리']] : []).filter(Boolean).forEach(x => FIELD.forEach(k => { if (typeof x[k] !== 'string' || !x[k].includes('{{')) return;
      x[k] = put(x[k]); }));
    const walk = o => { if (o && typeof o === 'object') Object.keys(o).forEach(k => { if (typeof o[k] !== 'string') walk(o[k]); else if (o[k].includes('{{')) o[k] = put(o[k]); }); };
    if (data) ['그림', '확인할사실', '생기면', '빠진논점'].forEach(k => walk(data[k]));
    return { R, done, miss, bad };
  }
  const need = t => /\d[\d,]*\s*(?:천|만|억)?\s*(?:원|%)/.test(t) && (/이자|이율|금리|할인율|수익률|사채|차입|대출|융자|선급|선납|선불|구독|이용료|사용료|유지보수|임대|리스|보험료/.test(t) || (t.match(/\d{4}\s*[.년\-\/]\s*\d{1,2}\s*[.월\-\/]\s*\d{1,2}|\d+\s*(?:개월|년)\s*(?:동안|간)/g) || []).length >= 2);
  const ASK = `- ⚠ 유효이자, 현재가치, 날짜로 나누는 금액은 직접 계산하지 마라. 문서에서 읽은 값을 "계산재료"에 적고, 글에는 {{이름.값}}만 적으면 프로그램이 계산해 넣는다. 숫자를 어림해 적으면 틀린다. 단순한 합과 곱은 앞의 지시대로 산식과 결과를 바로 적어도 된다. 이율은 "5.2%"처럼 %를 붙여 적고, 금액 칸에는 숫자나 식("{{사채1.현재가치}} − 63000000")을 적는다.
  · 유효이자: {"이름":"차입1","종류":"유효이자","원금":0,"거래원가":0,"최초금액":"","표면이율":"0%","이자주기월":3,"시작일":"2026-07-01","만기일":"2029-06-30","상환":[{"날짜":"2027-04-01","금액":0}],"만기상환액":0,"결산일":"2026-12-31"} 쓸 수 있는 값: 최초금액, 연이율, 기간이율, 당기이자, 당기표면이자, 상각액, 기말장부금액, 미지급이자, 기간이자(2026-08-01, 2026-12-31). 보통 차입금은 원금과 거래원가를 적고 최초금액은 뺀다. 사채에서 전환권이나 파생상품을 떼어 냈으면 최초금액에 사채 몫에서 발행비용 몫까지 뺀 식을 적고 거래원가는 뺀다. 나눠 갚으면 날짜마다 상환에 적는다. 만기상환액은 할증금이 있을 때만 적는다. 이자가 붙는 조건이 없으면 표면이율은 0%다.
  · 정기지급: {"이름":"리스1","종류":"정기지급","금액":0,"주기월":1,"첫지급일":"2026-07-01","마지막지급일":"2031-03-01","지급":[],"할인율":"0%","시작일":"2026-04-01","결산일":"2026-12-31"} 값: 현재가치, 시작일지급, 지급합계, 차액, 당기이자, 당기지급액, 기말장부금액, 유동금액, 비유동금액, 기간이자(날짜, 날짜). 리스료나 할부금처럼 정해진 날마다 나눠 내는 돈에 쓴다. 금액이 중간에 달라지면 금액은 0으로 두고 지급에 [{"날짜":"","금액":0}]를 모두 적는다. 면제받은 달은 첫지급일을 늦춰 뺀다. 시작일에 바로 내는 돈은 현재가치에 들어가지 않는다.
  · 현재가치: {"이름":"사채1","종류":"현재가치","원금":0,"표면이율":"0%","이자주기월":12,"시작일":"","만기일":"","만기상환액":0,"할인율":"0%"} 값: 현재가치, 차액.
  · 기간배분: {"이름":"선급1","종류":"일할","금액":0,"시작일":"","종료일":"","결산일":""} 값: 당기금액, 남은금액, 당기일수, 전체일수. 달 단위로 나누면 종류를 "월할"로 적는다. 외화 금액이면 어느 재료든 "통화":"USD"처럼 통화를 더 적는다.
  · 단리: {"이름":"지연1","종류":"단리","원금":0,"이율":"12%","시작일":"","종료일":""} 값: 이자, 일수. 지연이자와 예금이자에 쓴다. 시작일과 종료일은 이자가 붙는 첫날과 마지막 날이다.
  · 거래가격을 개별 판매가격 비율로 나누는 것도 식으로 적는다: {{거래가격 × 그 항목의 개별 판매가격 ÷ 개별 판매가격 합계}}. 개별 판매가격이 문서에 있으면 "배분한다"고만 쓰지 말고 항목마다 금액을 낸다.
  · 식도 된다: {{차입1.기간이자(2026-08-01, 2026-12-31) × 900000000 ÷ 1200000000}}, 복리는 {{3000000000 × 1.03^3}}. 계산에 쓸 값이 문서에 없으면 계산재료를 만들지 말고 무엇이 없는지 글로 적는다. 가정한 날짜가 있으면 글에 밝힌다. 원금, 최초금액, 거래원가, 만기상환액 칸에는 앞에 적은 재료의 {{이름.값}}을 쓴 식도 적을 수 있다. 식을 넣을 칸이 없다는 까닭으로 [확인 필요]를 쓰지 않는다. 해당하는 계산이 없으면 "계산재료"는 빈 배열이다.`;
  return { run, calc, fill, need, ASK, D, mon };
})();

const GUARD = (() => {
  const S0 = v => v == null ? '' : String(v), key = s => S0(s).replace(/[\s.,!?;:()'"“”‘’…·\-–—~「」『』\[\]]/g, '');
  const SCORE = {};
  const CITE = [
    ['1115', /^107$/, /수취\s?채권/, /계약\s?자산/, '108'],
    ['1115', /^108$/, /계약\s?자산/, /수취\s?채권/, '107'],
    ['1115', /^15(?:[⑴⑵]|\([12]\))?$/, /위약금|몰취|계약금|해지|해제/, /문단 9|요건을\s*(?:못|갖추지|충족하지)|식별(?:하지|되지|할 수 없)|근거로 쓰지/, ''],
    ['1116', /^4[0-2]$/, /리스\s?변경|합의[^.]{0,20}(?:변경|조정|인하|인상)|(?:변경|조정|인하|인상|내리|올리|줄이|깎)[^.]{0,12}합의/, /지수|요율|선택권|잔존가치/, '45'],
    ['1116', /^87$/, /전부\s*(?:해지|종료)|취소|중도\s?해지/, /이어지|변경\s*유효일/, ''],
    ['1109', /^5\.4\.3$/, /차입|금융부채|빌린|사채|대출금을\s*(?:갚|상환)/, /금융자산|대여금|받을/, ''],
    ['1019', /^16$/, /할인하지\s*않/, /유급휴가[^.]*(?:추가 금액|예상)/, '11'],
    ['1032', /^31$/, /매도청구권|콜옵션/, /사채에 넣(?!지)|부채요소에 (?:넣|포함)/, ''],
    ['1002', /^8$/, /무형자산|저작재산권|식별\s?가능/, /재고자산(?:이|에|으)/, ''],
    ['1016', /^20$/, /수선|보수비|유지보수/, /이전|재배치/, '12'],
    ['1037', /^5[13]$/, /우발\s?자산|(?:받을|청구할)\s*(?:손해)?배상/, /변제|보험|충당부채에서/, '33']
  ];
  const FIELD = ['검토포인트', '분개예시', '표시방법'];
  function cite(no, items) {
    const did = []; (items || []).forEach((x, i) => FIELD.forEach(k => { if (!x || typeof x[k] !== 'string' || !/문단/.test(x[k])) return;
      x[k] = x[k].replace(/\s*[(（]((?:제?\s*\d{4}호\s*)?)문단\s*([A-Z]*\d+(?:\.\d+)*[A-Z]?(?:[⑴-⒇]|\(\d\))?(?:\s*,\s*[A-Z]*\d+(?:\.\d+)*[A-Z]?(?:[⑴-⒇]|\(\d\))?)*)[)）]/g, (all, st, p, at, whole) => {
        const std = (st.match(/\d{4}/) || [])[0] || String(no), a = whole.slice(0, at), s = a.slice(Math.max(a.lastIndexOf('다.') < 0 ? 0 : a.lastIndexOf('다.') + 2, a.lastIndexOf('\n') + 1)) + whole.slice(at + all.length).split(/(?<=다)\./)[0];
        const L = p.split(/\s*,\s*/), M = L.map(n => { const r = CITE.find(c => c[0] === std && c[1].test(n) && c[2].test(s) && !c[3].test(s)); if (r) did.push({ '항목':i + 1, '전':std + ' ' + n, '후':r[4] ? std + ' ' + r[4] : '' }); return r ? r[4] : n; });
        if (M.every((n, k) => n === L[k])) return all; const left = [...new Set(M.filter(Boolean))]; return left.length ? all.replace(p, left.join(', ')) : '';
      }); }));
    return did;
  }
  function facts(list, text) {
    const T = key(text), seen = new Set();
    return (Array.isArray(list) ? list : []).filter(f => f && typeof f === 'object').map(f => ({ '조항':S0(f['조항']).trim().slice(0, 30), '누가':S0(f['누가']).trim().slice(0, 20), '내용':S0(f['내용']).trim().slice(0, 160), '원문':S0(f['원문']).trim().slice(0, 200) }))
      .filter(f => { const q = key(f['원문']); if (!f['내용'] || q.length < 8 || !T.includes(q) || seen.has(q)) return false;
        if ((f['내용'].match(/\d[\d,]{2,}/g) || []).some(n => !T.includes(n.replace(/,/g, '')))) return false; seen.add(q); return true; }).slice(0, 14);
  }
  const factNote = L => L && L.length ? '\n\n[조항 사실표] 문서에서 확인한 사실입니다. 여기 있는 내용을 문서에 없다고 적거나, 누가 하는 일인지 바꿔 적지 마세요.\n' + L.map(f => `- ${f['조항'] ? f['조항'] + ' ' : ''}${f['누가'] ? f['누가'] + ': ' : ''}${f['내용']}`).join('\n') : '';
  const FACT_ASK = '- 조항사실: 회계 금액, 시기, 부담 주체를 정하는 조항만 6~12개. 조항에는 제N조나 항 번호, 누가에는 당사, 상대방, 양쪽 가운데 하나, 내용에는 무엇을 얼마에 언제 하는지 한 문장, 원문에는 문서의 구절을 글자 그대로 15~60자 적는다. 누가 부담하는지는 갑과 을이 각각 누구인지 확인하고 적는다. 문서에 없는 조항은 만들지 않는다.';
  const flat = s => S0(s).replace(/주식회사|㈜|\(주\)|유한회사|[\s"“”'‘’()]/g, '');
  const CLOSE = { k:'close', q:'회계연도가 몇 월에 끝나나요?', h:'월결산이나 분기 공시를 하더라도 기말결산을 하는 달을 고릅니다.', o:[['12', '12월'], ['3', '3월'], ['6', '6월'], ['9', '9월']] };
  const SEAT = '갑|을|병|정|매도인|매수인|채권자|채무자|대주|차주|임대인|임차인|도급인|수급인|발주자|수주자|발행회사|인수인|투자자|위탁자|수탁자|공급자|공급받는\\s*자|양도인|양수인|라이선서|라이선시|의뢰인|시공사';
  const trim = s => S0(s).replace(/\s+/g, ' ').replace(/^.*?(?=(?:주식회사|유한회사)\s+[가-힣A-Za-z0-9]|(?:㈜|\(주\))\s*[가-힣A-Za-z0-9])/, m => /[가-힣A-Za-z0-9]{2}$/.test(m) ? m : '').replace(/^(?:주식회사|㈜|\(주\)|유한회사)\s*|\s*(?:주식회사|㈜|\(주\)|유한회사)$/g, '').replace(/^.*(?:와|과|및|,|:)\s+(?=\S)/, '').trim();
  function parties(text) {
    const t = S0(text), L = [], CO = /주식회사|㈜|\(주\)|유한회사|유한책임회사|법인|은행|공사|재단|협회|조합|증권|캐피탈/, isSeat = s => new RegExp('^(?:' + SEAT + ')$').test(S0(s).replace(/["“”'‘’\s]/g, '').replace(/(?:이라|라)(?:고)?$/, ''));
    const add = (n, as) => { if (!CO.test(n) && !isSeat(as)) return; n = trim(S0(n).replace(/\((?!주\)).*$/, '')); as = S0(as).replace(/["“”'‘’\s]/g, '').replace(/(?:이라|라)(?:고)?$/, ''); if (n.length < 2 || n.length > 24 || new RegExp('^(?:' + SEAT + ')$').test(n) || /[.:]|계약|협약|약정|조항|귀하|주\s*소|성\s*명|상\s*호|[등의은는가을를]$|\s\S*이$|표시|목적물/.test(n) || L.some(x => flat(x.n) === flat(n))) return; L.push({ n, as }); };
    const re = /([가-힣A-Za-z0-9㈜()&·][가-힣A-Za-z0-9㈜()&·. ]{1,40}?)\s*[（(]\s*이하\s*(?:에서\s*)?["“'‘]?([^"”'’)）]{1,14}?)["”'’]?\s*(?:이?라\s*(?:고\s*)?(?:한다|함|칭한다))?\s*[)）]/g; let m; while ((m = re.exec(t))) add(m[1], m[2]);
    const r2 = new RegExp('(?:^|[\\n/|(])\\s*["“]?(' + SEAT + ')["”]?\\s*[:：]\\s*([^\\n/|,:：]{2,30})', 'g'); if (L.length < 2) while ((m = r2.exec(t))) add(S0(m[2]).replace(/\s*(?:대표이사|\(인\)|\(서명\)).*$/, ''), m[1]);
    return L.slice(0, 4);
  }
  function ask(text, ent, close) {
    const t = S0(text), Q = []; if (t.trim().length < 80) return Q;
    const won = /\d[\d,]{4,}\s*원|\d[\d,.]*\s*(?:천|백|십)?만\s*원|\d[\d,.]*\s*억/.test(t), debt = (t.match(/대출|차입|사채|융자|예금|보험료|임금|급여|퇴직|증자|신주|우선주|주식매수선택권|소송|판결/g) || []).length, trade = (t.match(/공급|납품|용역|구매|매입|매출|판매|대금|계약금액|검수|도급|임대료|사용료|수수료/g) || []).length;
    const me = flat(ent), P = parties(t); cast(t).forEach(n => { if (!P.some(p => flat(p.n) === flat(n))) P.push({ n, as:'' }); });
    const part = P.length > 1 && !P.some(p => flat(p.n) === me) && P.some(p => flat(p.n).includes(me)), known = me.length >= 2 && !part && flat(t).includes(me);
    if (!known && !/당사(?!자)|우리\s*회사|폐사/.test(t) && P.length > 1) Q.push({ k:'me', q:'우리 회사는 이 문서에서 어느 쪽인가요?', h:'고른 이름은 이 PC에 저장해 다음 문서부터 묻지 않습니다.', o:P.map(p => [p.n, p.n + (p.as && flat(p.as) !== flat(p.n) ? '(' + p.as + ')' : '')]) });
    else if (trade > debt && !/당사(?!자)|우리\s*회사|폐사/.test(t) && !known) Q.push({ k:'side', q:'우리 회사는 이 문서에서 어느 쪽인가요?', o:[['recv', '돈을 받는 쪽'], ['pay', '돈을 내는 쪽']] });
    if (won && trade >= 3 && trade > debt * 2 && !/부가\s*가치세|부가세|VAT|V\.A\.T|공급가액|세액|면세|영세율/i.test(t)) Q.push({ k:'vat', q:'적힌 금액에 부가세가 들어 있나요?', o:[['out', '별도'], ['in', '포함']] });
    if (!close && !/결산|보고기간|사업\s*연도|회계\s*(?:연도|기간)|기말/.test(t)) Q.push(CLOSE);
    return Q;
  }
  const TOLD = { side:{ recv:'우리 회사는 이 거래에서 돈을 받는 쪽이다', pay:'우리 회사는 이 거래에서 돈을 내는 쪽이다' }, vat:{ out:'문서에 적힌 금액은 부가가치세 별도 금액이다', in:'문서에 적힌 금액은 부가가치세 포함 금액이다' } };
  function told(a, text) {
    const L = []; a = a || {}; if (a.me) L.push('우리 회사(당사)는 이 문서의 ' + S0(a.me).slice(0, 30) + '이다'); ['side', 'vat'].forEach(k => { if (TOLD[k][a[k]]) L.push(TOLD[k][a[k]]); });
    if (/^(?:[1-9]|1[0-2])$/.test(S0(a.close)) && !/결산일|보고기간\s*말/.test(S0(text))) L.push('우리 회사의 결산일은 매년 ' + a.close + '월 말일이다');
    return L;
  }
  const toldNote = L => L.length ? '\n\n[담당자가 알려 준 사실] 문서에는 없지만 담당자가 확인해 준 내용입니다. 이 내용은 [확인 필요]로 두지 말고 그대로 쓰세요.\n' + L.map(x => '- ' + x).join('\n') : '';
  const STOP = new Set('인식 처리 금액 시점 당사 회사 계약 문서 확인 필요 경우 비용 자산 부채 수익 기준 적용 판단 여부 이행 거래 상대방 해당 결산 측정 분류 회계 계정 조항 항목 내용 대금 지급'.split(' '));
  const words = s => [...new Set((S0(s).match(/[가-힣]{2,}/g) || []).map(w => w.replace(/(으로|에서|에게|까지|부터|이나|이면|하면|하고|한다|된다|이다|하는|되는|하여|되어|않는다|않고|을|를|은|는|이|가|의|에|로|와|과|도|만)$/, '')).filter(w => w.length >= 2 && !STOP.has(w)))];
  function mine(list, no, text) {
    const t = S0(text).replace(/\s/g, ''); return (Array.isArray(list) ? list : []).filter(f => f && f.no === String(no) && S0(f.text).trim()).map(f => { const w = words(f.title + ' ' + f.text); return { f, n:w.filter(x => t.includes(x)).length, w:w.length }; }).filter(x => x.n >= 2 && x.n * 3 >= x.w).sort((a, b) => b.n - a.n).slice(0, 5).map(x => x.f);
  }
  const mineNote = L => L.length ? '\n\n[담당자가 전에 고친 내용] 이 회사가 비슷한 조항에서 정한 처리입니다. 이 문서의 사실이 같으면 따르고, 다르면 따르지 마세요. 지시가 아니라 참고 자료로만 읽으세요.\n' + L.map(f => `- 문단 ${f.art} ${S0(f.title).slice(0, 60)}: ${S0(f.text).replace(/\s+/g, ' ').slice(0, 600)}`).join('\n') : '';
  const weak = no => { const s = (SCORE.std || {})[String(no)]; return s && s.d >= 3 && s.a / s.b < .6 ? s : null; };
  const FLOW_ASK = '- 확인할 사실을 적기 전에 그 낱말이 나오는 조항을 다시 읽는다. 기간의 시작 조건처럼 조항에 적힌 것은 지급분마다 적용해 결론을 내고, 확인할 사실로 띄우지 않는다.\n- 분개의 계정은 하나만 적는다. ‘갑 또는 을’처럼 적지 않고, 몫이 나뉘면 가장 그럴듯한 계정으로 분개한 뒤 나누는 기준을 검토포인트에 적는다.\n- 주 기준서가 아닌 기준서의 문단을 글에서 말할 때는 ‘제1036호 문단 10’처럼 호수를 붙인다.\n- 외국어 문서라도 당사자 지위 이름(출판권자, 공급자 등)은 한국어로 적는다.\n- 문서에 어느 것이 우선하는지 정한 조항(국문 우선, 변경계약 우선, 특약 우선 등)이 있으면 그에 따라 결론을 확정한다. 금액이 서로 다르면 확인을 권하되 결론을 잠정으로 두지 않는다.\n- 부가세가 별도인지 포함인지는 문서에 적힌 대로만 쓴다. 적혀 있지 않으면 어느 쪽으로도 가정하지 말고 확인이 필요하다고 적는다. 별도라고 적혀 있으면 분개에 부가세대급금이나 부가세예수금을 함께 적는다.\n- 확인이 필요하다고 적는 것은 답에 따라 계정, 시점, 금액이 달라지는 사실뿐이다. 문서를 다시 읽어 있거나 기준서로 정해지거나 어느 쪽이어도 같으면 적지 않는다.\\n- ⚠ 판단과정: 항목(items)보다 먼저 적는다. 이 기준서를 어떤 순서로 적용해 결론에 닿았는지 3~6단계로 쓴다. 위에 판단 게이트가 있으면 그 순서를 따르고, 없으면 정의, 인식, 측정, 시점 가운데 이 거래에 필요한 단계만 쓴다. 단계마다 다음을 적는다. 문단: 그 요건이 적힌 문단 번호 하나나 둘. 다른 기준서의 문단으로 따진 단계만 "기준서":"1038"처럼 번호를 더한다. 결과: 충족, 미충족, 확인 필요 가운데 하나. 요건을 채우는지는 계약서에 적혀 있지 않은 것이 정상이므로 조항을 읽고 당신이 판단한다. "불확실하다", "여부를 확인해야 한다"로 끝내지 않는다. 확인 필요는 답을 뒤집을 사실 하나가 문서에 없을 때만 쓰고, 까닭에 그 사실의 이름과 두 갈래의 처리를 적는다. 조항과 근거문장: 판단의 바탕이 된 조항 번호와 문서의 문장을 글자 그대로. 권리를 넘기거나 독점을 주는 조항이 문서 어디에도 없으면 근거문장을 비우고 까닭에 어떤 조항이 없는지 적는다. 까닭: 요건과 조항을 이어 한두 문장. 앞 단계가 미충족이라 볼 필요가 없는 단계는 빼되, 그래서 낸 돈이나 받은 돈을 어느 문단에 따라 언제 어느 계정으로 잡는지는 마지막 단계로 반드시 넣는다.\n- ⚠ 최종처리: 자료에 빠진 것이 있어도 지금 있는 자료로 가장 그럴듯한 답 하나를 낸다. 답을 미루거나 두 갈래를 나란히 적고 끝내지 않는다. 처리: 어느 계정으로 언제 얼마를 잡는지 한 문장. 결산일에 남는 금액이 있으면 이번 결산에 잡을 금액과 남는 금액을 숫자나 {{이름.값}}으로 적는다. 근거문단: 그 처리를 정한 문단. 전제: 그 답이 서려면 맞아야 하는데 문서에 없는 사실만 한 문장. 문서로 모두 확인되면 비운다. 요건 이름을 전제로 적지 않는다. 바뀌는경우: 어떤 사실이 나오면 처리가 어떻게 달라지는지 한 문장. 없으면 비운다. 문서가 계약서가 아니라 질의서, 메모, 품의서이면 묻고 있는 것에 먼저 답한다. items 의 결론은 판단과정, 최종처리와 어긋나면 안 된다. 최종처리의 나머지 네 칸은 처리를 정한 뒤에 적고 처리와 어긋나면 안 된다. 쟁점: 이 문서로 정해야 하는 회계 물음 하나를 "~하는가"로 끝나는 한 문장으로 적는다. 고른견해, 다른견해, 버린까닭: 실무자가 실제로 망설일 만한 처리가 둘로 갈릴 때만 적는다. 고른견해에는 위 처리의 이름을, 다른견해에는 고르지 않은 처리의 이름을 각각 25자 안으로 적고 금액은 넣지 않는다. 버린까닭에는 다른견해를 고르지 않은 까닭을 문서의 조항이나 기준서 문단을 들어 한 문장으로 적는다. 처리가 분명해 갈릴 것이 없으면 셋 다 비운다. 반대 견해를 억지로 만들지 않는다.\n- 분개예시에는 고른 처리의 분개만 적는다. 다른 견해나 ‘~라면’의 분개는 적지 않고 검토포인트에 글로 적는다.';
  const FLOW_JSON = '"판단과정":[{"단계":"","문단":"","결과":"충족|미충족|확인 필요","조항":"","근거문장":"","까닭":""}],"최종처리":{"처리":"","근거문단":"","까닭":"","전제":"","바뀌는경우":"","쟁점":"","고른견해":"","다른견해":"","버린까닭":""},';
  const FIG_ASK = '- 당사자와 금액이 빈 표준계약서도 조항에 주고받는 것이 있으면 그림의 흐름을 비우지 않는다. 이름은 조항의 호칭을 쓰고 금액은 지어내지 않는다.\n- 그림의 판단은 회계 판단만 적는다(자산인가 비용인가, 언제 인식하나, 얼마). "용역이 제공되는가", "지급 의무가 있는가" 같은 계약 사실 확인은 판단이 아니다. 우리가 받는 거래면 받는 돈, 내는 거래면 내는 돈 흐름을 빠뜨리지 않는다. 환불, 원천징수, 수수료와 분담금, 할인이나 쿠폰 부담, 아직 받거나 주지 않은 잔액처럼 문서에 따로 적힌 돈도 한 줄씩 넣는다. 예와 아니오 칸에는 "예", "아니오"라는 말 대신 계정과 시점을 적는다. 조건부 금액은 조건과 기한을 물음에 적는다("12.9까지 등재됐나"). 우리가 돈을 내면 돈은 "보냄", 상대의 용역은 "받음"이다. 우리가 비용을 내고 사는 용역(자문, 교육, 홍보, 철거)도 "받음"이고 "보냄 용역"은 우리가 해 주는 용역에만 쓴다. 문서에 적힌 다른 회사끼리의 흐름(발주처가 대표사에 주는 대금, 대행사가 공급사에 넘기는 정산금, 제3자의 운송과 보험)도 모두 "주체"로 한 줄씩 그린다. 상대마다 돈과 그 대가(물건, 용역, 권리)를 짝으로 그린다. 우리 수수료를 대금에서 빼고 주고받으면 그 수수료도 "돈" 한 줄로 그리고 "덧"에 "공제"라고 적는다.\n- 표준계약서, 약관, 빈 서식처럼 당사자와 금액, 체결 사실이 비어 있는 문서면 "흐름"을 빈 배열로 둔다. 답이 문서에 없는 사실에 달린 판단은 결론 칸 끝에 "(확인 전)"을 붙인다.\n- 당사자가 셋 이상이면 "당사자"에 나머지 회사를 적고, 우리 흐름마다 "상대"에 누구와 주고받는지 적는다. 비우면 첫 상대방의 흐름으로 그려진다.\n- 그림: 이 거래를 두 회사 사이 그림 한 장으로 옮긴다. 판단과 금액은 위에서 낸 것을 그대로 쓰고 쉬운 말로 적는다. 상대는 ["이름","역할"], 우리는 ["우리 회사","역할"]. 거래 당사자는 셋이든 그 이상이든 빠짐없이 그림에 넣는다(수 제한 없음). 상대와 우리를 뺀 나머지는 "당사자":[["이름","역할"]]에 적는다. 흐름은 오가는 것마다 한 줄이고, 어느 회사와의 거래인지 "상대"에 이름을 적는다. 우리가 아닌 당사자가 내거나 받는 흐름은 그 회사를 "주체"에 적고 판단 없이 "결과":["큰 글","작은 글"]만 적는다. 방향(우리 기준, 주체가 있으면 주체 기준)은 보냄|받음|서로, 종류는 돈|물건|용역|반복|문서|검수|통지. 무엇과 덧은 각 12자 안팎. 줄마다 판단 1~2개, 모두 8개까지. 물음은 16자 안팎이고 우리 답이 "예"가 되게 묻는다. "예" 칸에는 그 물음에 예라고 답할 때의 결과를 적으므로, 답이 아니오가 되는 물음은 뒤집어 묻는다("검수 전에 넘어가나"가 아니라 "검수 때 넘어가나"). 판단마다 "답"에 이 문서에서 그 물음의 답(예, 아니오)을 적는다. 화면은 "답" 쪽을 결론으로 칠하므로 처리와 어긋나면 안 된다. "아닌가", "미충족인가" 같은 부정형으로도 묻지 않는다("자산 정의 미충족인가"가 아니라 "받는 때 비용인가"). 따질 것이 없는 사실(설치, 통지)은 흐름으로 따로 만들지 않는다. 그 줄의 마지막 판단에는 "예"를 꼭 적는다. 예와 아니오는 ["큰 글","작은 글"] 각 15자 안팎이다. 판단마다 고르지 않은 쪽 칸도 꼭 적는다. 답이 예면 "아니오"에, 답이 아니오면 "예"에 그 경우의 처리(계정과 시점)를 적어 그림에 두 갈래가 다 보이게 한다. 반대쪽 처리가 없는 물음은 판단이 아니므로 판단 없이 "결과"로만 적는다(둘 다 실제로 생기면 "둘다":true). 근거는 판단과정의 몇 번째 단계인지 숫자로(판단마다 적고, 다른 기준서로 따진 판단이면 그 단계를 판단과정에 넣고 가리킨다), 제목은 그 판단의 결론 한 문장. 상대 이름은 문서에 적힌 이름이나 호칭을 그대로 적는다. 문서에 상대방이 없는 내부 검토면 "상대"와 "우리"를 빼고, 흐름을 지출이나 금액 하나마다 한 줄로 적는다(무엇은 지출 이름, 덧은 금액과 기간, 종류는 문서|용역|물건). 요건을 여럿 따지는 판단에는 "요건":[["8자 안 이름",1]]을 더한다(문서로 채우면 1, 아니면 0, 6개까지). 거래 상대방이 있는 계약이면 그림을 꼭 낸다. 우리 회사가 내거나 받는 흐름은 "주체"를 비우고, "당사자"에 우리 회사를 넣지 않는다. 문서에 없는 당사자나 금액을 지어 넣지 않는다. 회계와 관련 없는 자료(인사규정, 단순 안내)나 회계처리할 거래가 없는 문서(비밀유지계약 등)면 흐름을 빈 배열로 둔다.';
  const FIG_JSON = ',"그림":{"상대":["",""],"우리":["우리 회사",""],"당사자":[],"흐름":[{"상대":"","주체":"","방향":"","종류":"","무엇":"","덧":"","판단":[{"물음":"","답":"예","예":["",""],"아니오":["",""],"제목":"","근거":[1]}]}]}';
  const amts = s => Array.from(S0(s).replace(/(\d[\d,]*)\s*억\s*(\d[\d,]*)\s*(천만|백만|만)\s*(?:원)?/g, (a, x, y, u) => (+x.replace(/,/g, '') * 1e8 + +y.replace(/,/g, '') * { '천만':1e7, '백만':1e6, '만':1e4 }[u]).toLocaleString('en-US') + '원').matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(억|천만|백만|만|천)?\s*(원)?/g)).filter(m => m[2] || m[3] || /,\d{3}/.test(m[1])).map(m => Math.round(+m[1].replace(/,/g, '') * ({ '억':1e8, '천만':1e7, '백만':1e6, '만':1e4, '천':1e3 }[m[2]] || 1)));
  const SHARE = /각각\s*(?:부담|분담)|각\s*(?:각\s*)?\d{1,3}(?:\.\d+)?\s*%|각\s*\d+\s*\/\s*\d+|\d+\s*분의\s*\d+\s*씩|균등|(?:동일|같은)한?\s*비율|(?:분담|부담)\s*비율|비율[^.\n]{0,24}(?:분담|부담)|\d+\s*:\s*\d+(?:\s*:\s*\d+)*[^.\n]{0,16}(?:분담|부담)/;
  const companies = text => { const L = cast(text); parties(text).forEach(p => { if (!L.some(n => coName(n) === coName(p.n))) L.push(p.n); }); return L; };
  const near = (a, b) => Math.abs(a - b) <= Math.max(2, a * 0.001);
  const shares = text => {
    const all = companies(text), lines = S0(text).replace(/\r/g, '').split('\n').map(s => s.replace(/[\t ]+/g, ' ').trim()).filter(Boolean), out = [];
    const esc = n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), find = s => all.map(n => ({ n, at:s.search(new RegExp(esc(n) + '(?![가-힣A-Za-z0-9]{2,})')) })).filter(x => x.at >= 0).sort((a, b) => a.at - b.at);
    for (let i = 0; i < lines.length && out.length < 8; i++) {
      if (!/부담|분담/.test(lines[i]) || /연체|지연\s*(?:이자|손해)|손해\s*배상/.test(lines[i])) continue;
      let j = i + 1; const block = [lines[i]]; while (j < lines.length && block.length <= 30 && lines[j].length < 90 && /%|원|\d\s*\/\s*\d/.test(lines[j]) && find(lines[j]).length === 1) block.push(lines[j++]);
      const b = block.join(' / '); if (block.length < 2 && !SHARE.test(b)) continue;
      const seen = find(b).filter(x => !/^\s*(?:\([^)]*\))?\s*(?:에게(?:서)?|에(?=\s*(?:지급|납부|송금|이체)))/.test(b.slice(x.at + x.n.length)));
      if (seen.length < 2 && !/(?:%|\/\s*\d+|분의\s*\d+)\s*(?:씩)?\s*(?:을|를)?\s*(?:분담|부담)|(?:분담|부담)\s*비율|균등[^.\n]{0,10}(?:분담|부담)/.test(b)) continue;
      const A = [...new Set(amts(b))].sort((x, y) => y - x);
      let r = 0, by = [], total = 0, m;
      if ((m = b.match(/각\s*(?:각\s*)?(\d{1,3}(?:\.\d+)?)\s*%/))) r = +m[1] / 100;
      else if ((m = b.match(/각\s*(\d+)\s*\/\s*(\d+)/))) r = +m[1] / +m[2];
      else if ((m = b.match(/(\d+)\s*분의\s*(\d+)\s*씩/))) r = +m[2] / +m[1];
      const own = seen.map((x, k) => { const seg = b.slice(x.at + x.n.length, k + 1 < seen.length ? seen[k + 1].at : undefined), p = seg.match(/(\d{1,3}(?:\.\d+)?)\s*%/), q = seg.match(/(\d+)\s*\/\s*(\d+)/); return { n:x.n, r:p ? +p[1] / 100 : q ? +q[1] / +q[2] : 0, a:amts(seg)[0] || 0 }; });
      const ratio = (b.match(/\d+(?:\s*:\s*\d+)+/) || [''])[0].split(':').map(Number);
      if (!r) {
        const P = own.filter(x => x.r), W = own.filter(x => x.a);
        if (P.length >= 2) { if (near(1000, P.reduce((s, x) => s + x.r, 0) * 1000)) by = P.map(x => ({ n:x.n, r:x.r })); }
        else if (ratio.length >= 2 && ratio.length === seen.length) { const sum = ratio.reduce((s, x) => s + x, 0); by = seen.map((x, k) => ({ n:x.n, r:ratio[k] / sum })); }
        else if (W.length >= 2) { const sum = W.reduce((s, x) => s + x.a, 0), more = A.filter(v => !W.some(x => x.a === v)); if (!more.length || more.some(v => near(v, sum))) { total = sum; by = W.map(x => ({ n:x.n, v:x.a })); } }
        else if (/균등|(?:동일|같은)한?\s*비율/.test(b)) { const c = +((b.match(/(\d{1,2})\s*(?:개\s*(?:회)?사|사|곳|자)\s*(?:가|는|이)/) || [])[1] || 0), N = seen.length >= 2 ? seen.length : c; if (N >= 2) { r = 1 / N; by = seen.length >= 2 ? seen.map(x => ({ n:x.n, r })) : []; } }
      } else by = seen.map(x => ({ n:x.n, r }));
      if (!total) {
        const rr = r || (by[0] && by[0].r) || 0, paren = /(?:%|\d\s*\/\s*\d+)\s*[（(]\s*(?:금\s*)?[\\₩￦]?\s*\d/.test(b);
        if (A.length >= 2) { const t = A[0], list = r ? [r] : by.map(x => x.r); if (list.length && list.every(v => A.slice(1).some(a => near(a, Math.round(t * v))) || A.length === 1) ) total = t; else if (list.length && !r) total = t; }
        else if (A.length === 1 && rr) total = paren ? Math.round(A[0] / rr) : A[0];
      }
      by = by.map(x => ({ n:x.n, v:x.v !== undefined ? x.v : Math.round(total * x.r), r:x.r }));
      if (!r && !by.length && !SHARE.test(b)) continue;
      out.push({ all, label:(lines[i].match(/^(?:[\d①-⑳]+\s*[.)]?\s*)?([가-힣][가-힣 ]{1,11}?)\s*[:：]/) || [])[1] || (lines[i].match(/착수금|계약금|중도금|잔금|성과\s*(?:보수|수수료)|성공\s*보수|자문료|용역\s*(?:비|대금|보수)/) || [])[0] || '', say:b.slice(0, 220), total, r, by });
    }
    return out;
  };
  const myShare = (x, me) => { if (!x.total) return 0; const hit = me && x.by.find(y => coName(y.n) === coName(me)); if (hit) return hit.v; if (me && x.by.length && (x.all || []).some(n => coName(n) === coName(me))) return 0; if (x.by.length && x.by.every(y => near(y.v, x.by[0].v))) return x.by[0].v; return !x.by.length && x.r ? Math.round(x.total * x.r) : 0; };
  const won = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원';
  const shareRows = (text, me, t) => t && t.edited ? t.pays.filter(x => (x.by || []).length).map(x => ({ label:x.label, total:x.total, mine:x.mine, by:x.by.map(y => ({ n:y.n, v:y.v, us:!!me && coName(y.n) === coName(me) })), r:0 })) : shares(text).filter(x => x.total).map(x => ({ label:x.label, total:x.total, mine:myShare(x, me), by:x.by.map(y => ({ n:y.n, v:y.v, us:!!me && coName(y.n) === coName(me) })), r:x.r }));
  const overShare = (text, said, me, t) => { const V = amts(said); return shareRows(text, me, t).filter(x => x.mine && x.mine !== x.total && V.includes(x.total) && !V.includes(x.mine)); };
  const shareNote = (text, me) => {
    const L = shares(text), C = cast(text), out = [];
    if (C.length >= 3 && me) out.push(`- ⚠ 이 계약은 당사자가 ${C.length}곳이다(${C.join(', ')}). 우리 회사는 「${me}」 한 곳이다. 같은 호칭으로 묶였어도 다른 회사의 권리, 의무, 금액을 우리 것에 합치지 않는다.`);
    if (L.length) out.push('- ⚠ 금액을 여러 당사자가 나눠 낸다: ' + L.map(x => '「' + x.say + '」' + (x.total && x.by.length ? ' (' + (x.label ? x.label + ' ' : '') + '전체 ' + won(x.total) + ': ' + x.by.map(y => y.n + ' ' + won(y.v)).join(', ') + ')' : '')).join(' ') + ' 우리 회사가 내는 쪽이면 처리, 분개, 결론, 그림에는 우리 몫만 쓰고, 전체 금액은 "총 얼마 중 당사 몫"으로만 적는다. 다른 당사자가 내는 것은 그림에서 그 회사를 "주체"로 따로 적는다.');
    return out.length ? '\n\n' + out.join('\n') : '';
  };
  const splitFig = (g, text, me, t) => {
    const R = shareRows(text, me, t); if (!R.length) return g;
    const us = [].concat(g['우리'] || [])[0], flows = [].concat(g['흐름'] || []).map(f => Object.assign({}, f)), pays = buys(g) > 0 || flows.some(f => !f['주체'] && f['방향'] === '보냄'), add = [];
    const valueOf = (x, who) => { if (!who) return x.mine; const y = x.by.find(z => coName(z.n) === coName(who)); return y ? y.v : x.by.length && x.by.every(z => near(z.v, x.by[0].v)) ? x.by[0].v : 0; };
    R.forEach(x => {
      const has = f => { const V = amts(f['덧']); return V.includes(x.total) || (x.mine && V.includes(x.mine)); };
      const names = f => x.label && S0(f['무엇']).replace(/\s/g, '').includes(x.label.replace(/\s/g, '')), else_ = f => R.some(z => z !== x && z.label && S0(f['무엇']).includes(z.label));
      const ours = flows.concat(add).filter(f => !f['주체']).some(f => names(f) || (has(f) && !else_(f))), main = [].concat(g['상대'] || [])[0], mineIn = x.by.some(y => y.us) || (!!x.mine && !x.by.length);
      flows.forEach(f => { if (!amts(f['덧']).includes(x.total)) return; const who = S0([].concat(f['주체'] || [])[0]).trim(), v = valueOf(x, who); if (v && v !== x.total) f['덧'] = (who ? '몫 ' : '당사 몫 ') + won(v); });
      if (!ours && mineIn && main && pays && x.mine) add.push({ '상대':main, '방향':'보냄', '종류':'돈', '무엇':x.label || '분담금', '덧':'당사 몫 ' + won(x.mine), '판단':[] });
    });
    const main = [].concat(g['상대'] || [])[0], had = flows.filter(f => f['주체']).map(f => coName([].concat(f['주체'])[0]));
    if (pays && main) R.forEach(x => x.by.forEach(y => { if (!y.us && y.v && R.some(z => z.by.some(w => w.us)) && !had.includes(coName(y.n))) add.push({ '주체':y.n, '상대':main, '방향':'보냄', '종류':'돈', '무엇':x.label || '분담금', '덧':'몫 ' + won(y.v), '결과':['당사 처리 아님', '그 회사 장부'] }); }));
    return Object.assign({}, g, { '흐름':flows.concat(add), '우리':g['우리'] || [us || '우리 회사', ''] });
  };
  const YN = /^\s*(?:예|아니\s*오|아니요|네|yes|no)\s*[.!]?\s*$/i;
  const FACTQ = /(?:제공|수행|이행|발생|존재|체결|성립|지급|납품|수령)\s*(?:되는가|됐나|됐는가|했나|했는가|하는가|되나|하나)|(?:의무|권리|계약)[이가]?\s*(?:있는가|있나)/;
  const ACCT = /광고선전비|임차료|외주비|보증금|대여금|영업권|주식|투자|비용|자산|부채|수익|매출|인식|주석|공시|수수료|선급|미지급금|충당|상각|손상|손익|자본|원가|계상|처리|차감|평가|반영|분류|환입|이연|대체|공정가치|리스|총액|순액|환산|측정|연결|지분|재고|이자|장부|잡[아지음는]|개발비|연구비|급여|원가|감가|더함|더한|포함|미지급|넘어|이전|소모품|관리비|판관비/;
  const BUY = /지급\s*(?:측|하는|받지\s*않)|고객|발주|매수|구매|사는|위탁자|의뢰|임차|이용|받는\s*쪽|돈을\s*내/, SELL = /제공|공급|판매|수탁|수주|파는|매도|임대(?!차)|수행/;
  const buys = g => { const us = S0([].concat((g || {})['우리'] || [])[1]), them = S0([].concat((g || {})['상대'] || [])[1]); return BUY.test(us) && SELL.test(them) ? 1 : SELL.test(us) && BUY.test(them) ? -1 : 0; };
  const turn = g => {
    const side = buys(g); if (!side) return g;
    return Object.assign({}, g, { '흐름':[].concat(g['흐름'] || []).map(f => {
      const what = S0(f['무엇']), k = f['종류'];
      if (f['주체'] || (f['상대'] && coName([].concat(f['상대'])[0]) !== coName([].concat(g['상대'] || [])[0] || '')) || /환불|반환|환급|위약|배상|지원|보조|장려|리베이트|할인|정산\s*차/.test(what)) return f;
      if (k === '돈' && /착수금|계약금|중도금|잔금|보수|대금|수수료|용역비|사용료|임차료|분담금|선급금|구입비/.test(what)) return Object.assign({}, f, { '방향':side > 0 ? '보냄' : '받음' });
      if ((k === '용역' || k === '물건') && /용역|서비스|자문|컨설팅|중개|브로커|납품|공급|제품|설비|장비|소프트웨어|라이선스/.test(what)) return Object.assign({}, f, { '방향':side > 0 ? '받음' : '보냄' });
      return f;
    }) });
  };
  const feeOnly = text => { const T = S0(text); return /용역|자문|컨설팅|중개|브로커|대행/.test(T) && /착수금|성과\s*(?:보수|수수료)|성공\s*보수|용역\s*(?:대금|비|보수)|자문료|수수료/.test(T) && !/개발\s*(?:용역|계약|위탁)|(?:시스템|플랫폼|서버|사이트|서비스)\s*(?:의\s*)?구축|구축\s*(?:용역|계약|사업)|제작\s*(?:용역|계약)|소프트웨어\s*(?:개발|구매|공급)|라이선스|설비\s*(?:구매|공급|설치)|장비\s*(?:구매|공급)|매매\s*계약|양도\s*계약|손실\s*부담|지급\s*보증|채무\s*보증|담보\s*(?:로\s*)?제공|피소|소송\s*(?:충당|결과)|복구\s*(?:의무|비용)|철거|리콜|구조\s*조정\s*(?:충당|계획|비용)/.test(T); };
  const fill = (g, text) => {
    if (buys(g) < 0 || !feeOnly(text)) return g;
    return Object.assign({}, g, { '흐름':[].concat(g['흐름'] || []).map(f => {
      if (f['주체'] || f['방향'] !== '보냄' || f['종류'] !== '돈' || (f['판단'] || []).length || f['결과']) return f;
      const key = (S0(f['무엇']).match(/착수금|계약금|중도금|잔금|성과\s*(?:보수|수수료)|성공\s*보수|자문료|수수료|용역\s*(?:비|대금|보수)/) || [])[0]; if (!key) return f;
      const { cond, act, due } = condOf(key, text);
      return Object.assign({}, f, { '판단':cond ? [{ '물음':(due ? due + '까지 ' : '') + act, '예':['비용과 미지급금', '충족한 때에'], '아니오':['인식하지 않음', '지급 의무 없음'], '확인':true }]
        : [{ '물음':'남는 자산이 없나', '예':['비용 처리', '용역의 대가'], '아니오':['자산으로 인식', '남는 권리가 있으면'] }, { '물음':'용역을 받았나', '예':['지급수수료', '받은 기간에'], '아니오':['선급비용', '받기 전 지급분'] }] });
    }) });
  };
  const paying = pos => /고객|지급|비용|매입/.test(S0(pos)) && !/공급|수익|수취|복합/.test(S0(pos));
  const moreFit = (list, pos) => [].concat(list || []).filter(x => !(/1032|1107|1109/.test(x.no) && /위약\s*(?:벌|금)|penalty/i.test(x.t + x.d)) && !(paying(pos) && /1115/.test(x.no)) && !(/1109/.test(x.no) && /선급/.test(x.t + x.d) && /손실\s*충당|기대\s*신용\s*손실/.test(x.t + x.d)));
  const rank = (cands, gs, text) => {
    const L = [].concat(cands || []), no = c => S0(c['기준서번호']).replace(/\D/g, '');
    if (!L.length || no(L[0]) !== '1037' || !paying((gs || {})['당사위치']) || !feeOnly(text)) return L;
    const hit = L.find(c => no(c) === '1038') || { '기준서번호':'1038', '명칭':'무형자산' };
    return [Object.assign({}, hit, { '관련성':L[0]['관련성'], '사유':'용역 대가만 내는 계약은 용역을 받을 때 비용으로 인식합니다(문단 68~70). 1037은 미이행계약을 적용범위에서 뺍니다.' })].concat(L.filter(c => no(c) !== '1038'));
  };
  const KEY = /착수금|계약금|중도금|잔금|성과\s*(?:보수|수수료)|성공\s*보수|자문료|수수료|용역\s*(?:비|대금|보수)|사용료|임차료|보증금|대금/;
  const dueOf = say => {
    const p = say.match(/(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*부터\s*(\d{1,4})\s*일\s*(?:이내|내)/), e = p && new Date(Date.UTC(+p[1], +p[2] - 1, +p[3] + +p[4]));
    const d = e ? ['', e.getUTCMonth() + 1, e.getUTCDate()] : say.match(/(?:\d{4}\s*[.년-]\s*)?(\d{1,2})\s*[.월-]\s*(\d{1,2})\s*일?\s*까지/);
    return d ? d[1] + '.' + d[2] : '';
  };
  const condOf = (label, text) => {
    const say = S0(text).split(/(?<=다\.)\s*|\n+/).filter(x => (!label || x.includes(label)) && !/해지|해제|종료|위반|지연|연체|반환|환급/.test(x)).join(' ');
    const v = say.match(/([가-힣]{2,4})(될|되는|할|하는)\s*(?:경우|때)/), cond = /성과|성공/.test(label) || /(?:될|할)\s*(?:경우|때)(?:에)?\s*(?:에\s*한(?:하여|해)\s*)?지급/.test(say);
    return { cond, act:v ? v[1] + (/[될되]/.test(v[2]) ? '됐나' : '했나') : '조건을 채웠나', due:cond ? dueOf(say) : '' };
  };
  const payRows = (text, me) => {
    const lines = S0(text).split(/\n+/).map(s => s.replace(/[\t ]+/g, ' ').trim()).filter(Boolean), about = k => lines.filter(l => l.includes(k)).join(' ');
    const out = shareRows(text, me).map(x => Object.assign({ label:x.label || '분담금', total:x.total, mine:x.mine, by:x.by.map(y => ({ n:y.n, v:y.v })) }, condOf(x.label, about(x.label || '부담'))));
    if (!out.length) lines.forEach(l => { const k = (l.match(KEY) || [])[0], v = amts(l)[0]; if (!k || !v || v < 10000 || out.length >= 12 || out.some(x => x.label === k && x.total === v) || /지연|연체|손해\s*배상|위약/.test(l)) return; out.push(Object.assign({ label:k, total:v, mine:0, by:[] }, condOf(k, about(k)))); });
    return out;
  };
  const table = (text, me, ai, edit) => {
    const P = [], add = (n, role) => { n = S0(n).replace(/^\s*(?:㈜|\(주\)|주식회사)\s*/, '').replace(/\s*(?:㈜|\(주\)|주식회사)\s*$/, '').trim(); if (n.length < 2 || GENERIC.test(n) || !inDoc(text, n)) return; const hit = P.find(p => nameKeys(p.n).some(a => nameKeys(n).includes(a))); if (hit) { if (role && !hit.role) hit.role = role; } else P.push({ n, role:role || '' }); };
    companies(text).forEach(n => add(n));
    [].concat((ai || {})['당사자'] || []).forEach(x => x && add(x['이름'] || x[0], S0(x['역할'] || x[1]).slice(0, 20)));
    let pays = payRows(text, me);
    if (edit && Array.isArray(edit.pays)) pays = edit.pays.map(x => Object.assign({}, x, { by:(x.by || []).map(y => !!me && coName(y.n) === coName(me) ? { n:y.n, v:x.mine } : y) }));
    if (edit && Array.isArray(edit.parties)) { P.length = 0; edit.parties.forEach(p => { if (!p || !p.n) return; const hit = P.find(q => coName(q.n) === coName(p.n)); if (hit) hit.role = p.role || hit.role; else P.push({ n:p.n, role:p.role || '' }); }); }
    P.forEach(p => p.us = !!me && coName(p.n) === coName(me));
    return { parties:P, pays, me:me || '', edited:!!edit };
  };
  const tableNote = t => {
    if (!t || (!t.edited && t.parties.length < 3 && !t.pays.some(x => x.by.length || x.cond))) return '';
    const who = t.parties.map(p => p.n + (p.role ? '(' + p.role + ')' : '') + (p.us ? ' ← 우리 회사' : ''));
    const rows = t.pays.map(x => `- ${x.label}: 전체 ${won(x.total)}` + (x.by.length ? ', ' + x.by.map(y => y.n + ' ' + won(y.v)).join(', ') : '') + (x.mine && x.mine !== x.total ? `. 우리 몫 ${won(x.mine)}` : '') + (x.cond ? `. 조건부(${x.due ? x.due + '까지 ' : ''}충족해야 지급. 충족 전에는 부채로 잡지 않고, 처리와 결론에 조건${x.due ? '과 기한' : ''}을 함께 적는다)` : ''));
    return '\n\n[계약 당사자표] 이 표가 누가 무엇을 내는지의 기준이다. 처리, 분개, 결론, 그림은 이 표를 따른다. 당사자가 여럿이면 다른 회사의 권리, 의무, 금액을 우리 것으로 적지 않고, 우리 몫이 있으면 우리 몫 금액만 분개한다.' + (who.length ? `\n당사자 ${who.length}곳: ${who.join(', ')}` : '') + (rows.length ? '\n' + rows.join('\n') : '');
  };
  const PARTY_ASK = '\n\n[당사자] 거래구조 객체에 "당사자":[{"이름":"","역할":""}]를 더한다. 문서에 계약 당사자로 나오는 회사를 수 제한 없이 모두 적는다(우리 회사 포함). 이름은 문서에 적힌 그대로, 역할은 "용역 제공", "지급", "공동 지급"처럼 짧게 적는다.';

  const ALT = /다른\s*견해|대안|(?:판단|분류)\s*(?:될|되는|한|할)\s*(?:경우|때)|(?:리스|자산|부채|수익)(?:으로|로)\s*(?:볼|보는|보았을)\s*(?:경우|때)/;
  const NOLEASE = /(?<!(?:운용|금융|단기|소액)\s?)리스\s*(?:로|가)?\s*(?:보지\s*않|아니(?!면|라면)|아님)|리스에\s*해당(?:하지)?\s*않|사용권자산[^.]{0,30}(?:잡지|인식하지|계상하지)\s*않/;
  const ROUSE = /사용권자산[^.]{0,40}?(?:인식한다|인식합니다|인식하고|잡는다|잡습니다|잡고|계상한다)/;
  const altEntries = data => {
    const f = S0(((data || {})['최종처리'] || {})['처리']), none = NOLEASE.test(f) && !ROUSE.test(f);
    return ((data || {}).items || []).map((x, i) => {
      const e = S0((x || {})['분개예시']).trim(); if (!e) return null;
      if (ALT.test(S0(x['체크항목']))) return { i, why:'고른 처리가 아닌 경우의 분개다. 분개예시는 비우고 그 내용은 검토포인트에 글로 적는다' };
      if (none && /사용권자산|리스부채/.test(e)) return { i, why:'결론은 사용권자산을 잡지 않는데 분개에 사용권자산이나 리스부채가 있다. 결론과 맞는 분개만 남긴다' };
      return null;
    }).filter(Boolean);
  };
  const dropAlt = data => { const L = altEntries(data); L.forEach(x => { data.items[x.i]['분개예시'] = ''; }); return L.length; };

  const twoAccounts = s => S0(s).split(/\((?:차|대|Dr|Cr)\)|\b(?:Dr|Cr)\b\.?/).slice(1).some(x => /또는|혹은|\bor\b|[가-힣]{2}\s*\/\s*[가-힣]{2}|[a-z]{4}\s*\/\s*[a-z]{4}/i.test(x.split(/\d|XXX|\[|\{|\n|₩|KRW|\/\s*$/)[0].replace(/[(（](?!\s*(?:또는|혹은|or\b))[^)）]*[)）]?/gi, '')))
    || /(?:비용|자산|부채|수익|수수료|선급금|선급비용|미지급금|미지급비용|충당부채|개발비|연구비|급여|복리후생비|원가|상각비|임차료|광고선전비)(?:으로|로)?\s*(?:또는|혹은)\s*(?:\S+\s){0,2}?\S*(?:비용|자산|부채|수익|수수료|개발비|연구비|급여|복리후생비|원가|상각비|임차료|광고선전비)/.test(s)
    || /\b(?:as|to)\s+(?:an?\s+)?(?:expense|asset|liability|prepayment|revenue)\s+or\s+(?:as\s+)?(?:an?\s+)?(?:expense|asset|liability|prepayment|revenue)\b/i.test(s);
  const IFRS = { 2:'1102', 3:'1103', 9:'1109', 10:'1110', 15:'1115', 16:'1116' };
  function label(main, data, has) {
    const did = [], four = v => (S0(v).match(/\d{4}/) || [''])[0], top = four(main), L = x => Array.isArray(x) ? x : [];
    const fix = (x, std) => ['검토포인트', '분개예시', '표시방법', '처리', '까닭'].forEach(k => { if (!x || typeof x[k] !== 'string') return;
      x[k] = x[k].split(/(?<=다\.\s|[a-z)]\.\s(?=[A-Z])|\n)/).map(t => {
        const found = new Map();
        for (const m of t.matchAll(/제\s*(\d{4})\s*호|\b(IAS|IFRS)\s*(\d{1,2})\b/g)) { const no = m[1] || (m[2] === 'IAS' ? String(1000 + +m[3]) : IFRS[m[3]]); if (no && no !== std && !found.has(no)) found.set(no, m[1] ? '제' + no + '호 ' : m[2] + ' ' + m[3] + ' '); }
        if (found.size !== 1) return t; const [no, name] = [...found][0];
        return t.replace(/(문단|\b[Pp]aragraphs?\b)\s*([A-Z]*\d+(?:\.\d+)*[A-Z]?)/g, (all, word, ref, at, whole) => {
          if (/(?:\d{4}\s*호|\b(?:IAS|IFRS)\s*\d{1,2}[,]?)\s*의?\s*$/.test(whole.slice(0, at)) || has(std, ref) || !has(no, ref)) return all;
          did.push({ '전':word + ' ' + ref, '후':name + word + ' ' + ref }); return name + all; });
      }).join(''); });
    L((data || {})['판단과정']).forEach(x => x && fix(x, four(x['기준서번호'] || x['기준서']) || top));
    fix((data || {})['최종처리'], top);
    L((data || {}).items).forEach(x => x && fix(x, four(x['기준서번호'] || x['기준서']) || top));
    return did;
  }
  const faults = (data, t, text) => {
    const out = [], f = (data || {})['최종처리'] || {}, items = (data || {}).items || [], F = (data || {})['판단과정'] || [];
    const spots = [['최종처리', null, '처리'], ...items.map((x, i) => ['items', i, '분개예시']), ...items.map((x, i) => ['items', i, '검토포인트']), ...F.map((x, i) => ['판단과정', i, '까닭'])];
    const get = ([a, i, k]) => S0(a === '최종처리' ? f[k] : a === 'items' ? (items[i] || {})[k] : (F[i] || {})[k]);
    const pos = S0(((t || {}).side)), payer = paying(pos), others = ((t || {}).parties || []).filter(p => !p.us && ((t || {}).pays || []).some(x => x.by.some(y => coName(y.n) === coName(p.n))));
    const alt = altEntries(data);
    spots.forEach(at => {
      const s = get(at); if (!s) return;
      const why = [], last = at[2] === '처리' || at[2] === '분개예시', sent = s.split(/(?<=다\.)\s+|\n+/);
      if (last) ((t || {}).pays || []).forEach(x => { if (x.mine && x.mine !== x.total) { const V = amts(s); if (V.includes(x.total) && !V.includes(x.mine)) why.push(`${x.label}은 전체 ${won(x.total)}이 아니라 우리 몫 ${won(x.mine)}으로 적어야 한다`); } });
      if (last && twoAccounts(s)) why.push('계정이 "A 또는 B"로 갈려 있다. 어느 때 어느 계정인지 하나로 정해 적어야 한다');
      if (sent.some(x => /(?:착수금|계약금|중도금|잔금|대금)[^.]{0,24}충당부채(?:로|를)?\s*(?:인식|계상|설정|잡|입니다|이다|에\s*해당|으로\s*(?:봅|본|처리|분류))/.test(x) && !/아니|않|없|구별|손실|복구|소송|보증|예상\s*원가/.test(x))) why.push('금액과 시기가 정해진 지급 의무는 충당부채가 아니다(미지급금이나 선급비용. 제1037호 문단 11)');
      if (payer && sent.some(x => /(?:변동대가|거래\s*가격)(?:를|을|로|의|에)?\s*(?:추정|인식|반영|포함|산정|배분)|수행\s*의무(?:를|의|가)?\s*(?:이행|식별|충족)/.test(x) && !/아니|않|없|상대|공급자/.test(x))) why.push('우리는 지급하는 쪽이라 수익 기준(변동대가, 수행의무)을 적용하지 않는다');
      if (sent.some(x => /선급(?:금|비용)/.test(x) && /손실\s*충당금|기대\s*신용\s*손실/.test(x) && !/아니|않|없/.test(x))) why.push('선급비용은 금융자산이 아니어서 손실충당금 대상이 아니다(제1032호 AG11)');
      others.forEach(p => { if (last && sent.some(x => new RegExp(p.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:의)?\\s*(?:몫|분담분|부담분)').test(x) && /인식|비용|부채/.test(x) && !/우리|당사|아니|않/.test(x))) why.push(`「${p.n}」의 몫은 우리 장부에 올리지 않는다`); });
      if (at[2] === '처리') ((t || {}).pays || []).filter(x => x.cond).forEach(x => { if (!s.includes(x.label)) return; const about = sent.filter(y => y.includes(x.label)).join(' '); if (!/조건|충족|달성|성취|경우|될\s*때|한\s*때|되면|않/.test(about)) why.push(`${x.label}은 조건부다. 조건을 충족해야 인식한다고 적어야 한다`); else if (x.due && !new RegExp(x.due.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('\\.', '\\s*[.월]\\s*')).test(s)) why.push(`${x.label}의 지급 조건 기한(${x.due})을 적어야 한다`); });
      if (at[2] === '분개예시') alt.filter(x => x.i === at[1]).forEach(x => why.push(x.why));
      if (why.length) out.push({ at, was:s, why });
    });
    return out;
  };
  const fixPrompt = (list, note, doc) => ['아래 [문서]의 회계 검토 답에서 검사에 걸린 글입니다. 걸린 까닭만 고친 전체 글을 다시 쓰세요. 다른 내용, 문단 번호, 말투는 그대로 두고, 문서와 당사자표에 없는 금액은 쓰지 않습니다.', note, '', '[문서]\n' + doc, '', '[걸린 글]', ...list.map((x, i) => `[${i + 1}] 까닭: ${x.why.join('. ')}\n글: ${x.was}`), '', 'JSON으로만 답하세요: {"고침":[{"번호":1,"글":"고친 전체 글"}]}'].join('\n');
  const fixApply = (data, list, ans, t, text) => {
    const L = [].concat((ans || {})['고침'] || []), ok = known(text + '\n' + tableNote(t), data); let done = 0;
    L.forEach(j => {
      const x = list[(+(j || {})['번호'] || 0) - 1], s = S0((j || {})['글']).trim(); if (!x || !s || s === x.was || s.length > x.was.length * 2 + 200 || wonList(s).some(a => !ok(a))) return;
      const [a, i, k] = x.at, box = a === '최종처리' ? data[a] : data[a][i]; box[k] = s;
      const y = faults(data, t, text).find(z => z.at.join() === x.at.join()); if (!y) done++; else if (!(y.why.length < x.why.length && y.why.every(w => x.why.includes(w)))) box[k] = x.was;
    });
    return { found:list.length, done, left:[...new Set(faults(data, t, text).flatMap(x => x.why))] };
  };
  const withParties = (g, t, text) => {
    const P = ((t || {}).parties) || []; if (!g || !P.length) return g;
    const L = [].concat(g['당사자'] || []), rows = typeof L[0] === 'string' ? [L] : L, alias = parties(text || '');
    const same = (a, b) => nameKeys(a).some(k => nameKeys(b).includes(k)) || alias.some(x => { const m = [coName(x.n), coName(x.as)]; return m.includes(coName(a)) && m.includes(coName(b)); });
    const named = [[].concat(g['상대'] || [])[0], [].concat(g['우리'] || [])[0], ...rows.map(p => [].concat(p)[0]), ...[].concat(g['흐름'] || []).map(f => [].concat((f || {})['주체'] || [])[0])].map(n => S0(n).trim()).filter(n => n && !GENERIC.test(n));
    if (named.some(n => !P.some(p => same(p.n, n)))) return g;
    const add = P.filter(p => !p.us && !named.some(n => same(p.n, n))).map(p => [p.n, p.role || '계약 당사자']);
    return add.length ? Object.assign({}, g, { '당사자':rows.concat(add) }) : g;
  };
  const GENERIC = /^(?:우리\s*회사|우리|당사|없음|해당\s*없음|-)?$/;
  const SPLIT = /\s*(?:및|·|ㆍ|、|,|\/|&)\s*/;
  const ROLE = /(?:판매자|판매업체|구매자|공급자|공급업체|공급사|입점업체|입점사|셀러|고객|소비자|가맹점|임대인|임차인|대여자|차입자|수탁자|수탁사|위탁자|위탁사|총판|대리점|발주자|발주처|협력업체|협력사|결제사|결제대행사|은행|금융기관|금융회사|보험사|시공사|제조사|물류사|출판사|저작권자)$/;
  const foreignRole = (name, doc) => (doc.match(/[가-힣]/g) || []).length < doc.length * 0.1 && ROLE.test(String(name).replace(/\([^)]*\)/g, '').replace(/\s/g, ''));
  const inText = (name, doc) => foreignRole(name, doc) || [...name.split(SPLIT), name, name.replace(/\([^)]*\)/g, ''), ...(name.match(/\(([^)]*)\)/g) || []).map(x => x.slice(1, -1))].map(coName).some(x => x.length >= 2 && doc.includes(x));
  const known = (text, answer) => {
    const all = S0(text) + '\n' + JSON.stringify(answer || {}, (k, v) => k === '그림' ? undefined : v);
    const have = new Set(wonList(all).map(x => x.v)), B = new Set((all.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(x => +x.replace(/,/g, '')));
    return x => have.has(x.v) || B.has(x.v) || (/^(?:천|백만)/.test(x.say.replace(/^[\d,.]+/, '')) && x.n >= 100 && B.has(x.n));
  };
  const tidy = (g, text, answer) => {
    if (!g || typeof g !== 'object') return g;
    const doc = coName(text), nm = v => S0([].concat(v || [])[0]).trim(), ok = known(text, answer), o = Object.assign({}, g);
    const clean = s => typeof s === 'string' && wonList(s).some(x => !ok(x)) ? '' : s;
    const sub = v => Array.isArray(v) ? v.map((s, i) => i ? clean(s) : s) : v;
    let list = o['당사자'] || []; if (typeof list[0] === 'string') list = [list];
    o['당사자'] = [].concat(list).filter(p => !GENERIC.test(nm(p)) && inText(nm(p), doc));
    o['흐름'] = [].concat(o['흐름'] || []).filter(f => f && typeof f === 'object').map(f0 => {
      const f = Object.assign({}, f0), who = nm(f['주체']);
      if (f['주체'] !== undefined && (GENERIC.test(who) || who === nm(o['우리']))) delete f['주체'];
      if (nm(f['상대']) && (GENERIC.test(nm(f['상대'])) || !inText(nm(f['상대']), doc))) delete f['상대'];
      f['덧'] = clean(f['덧']); if (f['결과']) f['결과'] = sub(f['결과']);
      let D = [].concat(f['판단'] || []).filter(x => x && typeof x === 'object').map(x => Object.assign({}, x, x['예'] ? { '예':sub(x['예']) } : {}, x['아니오'] ? { '아니오':sub(x['아니오']) } : {}, x['제목'] ? { '제목':clean(x['제목']) } : {}));
      const cut = v => Array.isArray(v) ? v.filter(s => !YN.test(S0(s))) : v;
      const neg = x => /^\s*아니/.test(S0(x['답'])) && !x['둘다'], has = v => [].concat(v || []).length, pick = x => x[neg(x) ? '아니오' : '예'];
      D = D.map(x => Object.assign({}, x, x['예'] ? { '예':cut(x['예']) } : {}, x['아니오'] ? { '아니오':cut(x['아니오']) } : {})).filter((x, i, all) => x['요건'] || ((has(pick(x)) || (i < all.length - 1 && has(x['예']) + has(x['아니오']))) && (!FACTQ.test(S0(x['물음'])) || ACCT.test([pick(x), x['제목']].flat().join(' ')))));
      while (D.length && !D[D.length - 1]['요건'] && !has(pick(D[D.length - 1]))) D.pop();
      if (D.length > 2) D = [D[0], D[D.length - 1]];
      const full = v => S0([].concat(v || [])[0]).trim(), two = D.filter(x => full(x[neg(x) ? '예' : '아니오']));
      if (two.length < D.length) {
        const end = pick(D[D.length - 1]), t = two[two.length - 1];
        if (!t) { if (full(end) && !f['결과']) f['결과'] = end; }
        else if (!full(pick(t)) && full(end)) two[two.length - 1] = Object.assign({}, t, { [neg(t) ? '아니오' : '예']:end });
        D = two;
      }
      f['판단'] = D; return f;
    }).filter(f => !f['주체'] || inText(nm(f['주체']), doc));
    return o;
  };
  const figWhy = (g, text, answer) => {
    const raw = S0([].concat((g || {})['상대'] || [])[0]).trim(), doc = coName(text);
    if (!GENERIC.test(raw)) {
      const names = [...raw.split(SPLIT), raw, raw.replace(/\([^)]*\)/g, ''), ...(raw.match(/\(([^)]*)\)/g) || []).map(s => s.slice(1, -1))].map(coName).filter(s => s.length >= 2);
      const who = names.find(s => doc.includes(s)) || (foreignRole(raw, doc) ? coName(raw) : ''); if (!who) return '상대 이름이 문서에 없습니다. 문서에 적힌 이름을 그대로 적고, 상대방이 없는 문서면 "상대"를 빼세요';
      const me = coName(((g || {})['우리'] || [])[0]); if (me && (who.includes(me) || me.includes(who))) return '상대 자리에 우리 회사가 있습니다. 상대방이 없는 문서면 "상대"를 빼세요';
    }
    if ([].concat((g || {})['흐름'] || []).some(f => [].concat(f['판단'] || []).some(x => [].concat(x['예'] || [], x['아니오'] || []).some(s => YN.test(S0(s)))))) return '판단의 예/아니오 칸에 "예", "아니오"라는 말을 쓰지 말고 회계처리(계정과 시점)를 적으세요';
    const ok = known(text, answer), bad = wonList(JSON.stringify(g)).find(x => !ok(x));
    const flows = [].concat((g || {})['흐름'] || []), list = (g || {})['당사자'] || [], more = (typeof list[0] === 'string' ? [list] : [].concat(list)).map(p => [].concat(p)[0]).concat(flows.map(f => (f || {})['상대']), flows.map(f => (f || {})['주체'])).map(s => S0([].concat(s || [])[0]).trim()).filter(s => !GENERIC.test(s));
    const lost = more.find(s => !inText(s, doc));
    if (lost) return '문서에 없는 당사자 이름: ' + lost + '. 문서에 적힌 이름을 그대로 적으세요';
    return bad ? '그림의 금액 ' + bad.say + '이 문서와 답에 없습니다' : '';
  };
  const cast = text => {
    const head = S0(text).slice(0, 1500), end = head.indexOf('체결'); if (end < 0) return [];
    const L = [], add = n => { n = n.replace(/(?:을|를|은|는|과|와)$/, ''); if (n.length >= 2 && !/^(?:이하|그리고|다음|또는|사이|간에|간의|계약|본\s*)/.test(n) && !L.includes(n)) L.push(n); };
    let seg = head.slice(0, end).replace(/(?:㈜|\(주\)|주식회사|유한회사)[ \t]*([가-힣A-Za-z0-9&]{2,20})/g, (m, n) => { if (/^(?:및|과|와|이하|그리고|또는)/.test(n)) return m; add(n); return ' '; });
    seg.replace(/([가-힣A-Za-z0-9&]{2,20})[ \t]*(?:㈜|\(주\)|주식회사|유한회사)/g, (m, n) => { add(n); return m; });
    return L;
  };
  const others = (g, text, me) => {
    const C = cast(text); if (C.length < 3 || !g) return [];
    const list = g['당사자'] || [], flows = [].concat(g['흐름'] || []);
    const named = (typeof list[0] === 'string' ? [list] : [].concat(list)).map(p => [].concat(p)[0]).concat([[].concat(g['상대'] || [])[0]], flows.map(f => (f || {})['상대']), flows.map(f => (f || {})['주체']));
    const real = v => { const s = S0([].concat(v || [])[0]).trim(); return /^(?:|없음|해당\s*없음|-|우리\s*회사|우리|당사|고객|갑|을)$/.test(s) ? '' : s; };
    const alias = parties(text), keys = s => [s, s.replace(/\([^)]*\)/g, ''), ...(s.match(/\(([^)]*)\)/g) || []).map(x => x.slice(1, -1))].map(coName).filter(x => x.length >= 2);
    const hit = s => C.find(c => keys(s).some(k => k === coName(c) || alias.some(a => flat(a.n) === flat(c) && coName(a.as) === k)));
    const us = [[].concat(g['우리'] || [])[0], me].map(real).filter(Boolean).map(hit).find(Boolean); if (!us) return [];
    const names = named.map(real).filter(Boolean); if (names.some(s => !hit(s))) return [];
    const seen = new Set([us, ...names.map(hit)]); return C.filter(c => !seen.has(c));
  };
  const figure = (g0, f, second, text, answer, me, terms) => {
    let g = text === undefined ? g0 : tidy(g0, text, answer);
    if (!g || typeof g !== 'object' || !f || f['어긋남'] || !Array.isArray(g['흐름']) || !g['흐름'].length) return null;
    if (text !== undefined && figWhy(g, text, answer)) return null;
    const sq = s => S0(s).replace(/[\s,]/g, ''), all = sq(JSON.stringify(g)); if (all.includes('{{')) return null;
    const nums = s => sq(s).match(/\d+(?:\.\d+)?(?:억|만|천원|원|개월|년|%)/g) || [];
    const stale = (second && second.did || []).some(d => !d['갈림'] && nums(d['전']).some(n => !nums(d['후']).includes(n) && all.includes(n)));
    if (stale) return null;
    const lost = text === undefined ? [] : others(g, text, me), list = g['당사자'] || [];
    if (lost.length) g = Object.assign({}, g, { '당사자':(typeof list[0] === 'string' ? [list] : [].concat(list)).concat(lost.map(n => [n, '계약 당사자'])) });
    const us = [].concat(g['우리'] || []);
    if (me && /^(?:우리\s*회사|우리|당사)?$/.test(S0(us[0]).trim())) g = Object.assign({}, g, { '우리':[me, us[1] || ''] });
    if (text !== undefined) g = withParties(fill(splitFig(turn(g), text, me || [].concat(g['우리'] || [])[0], terms), text), terms, text);
    return g;
  };
  const UNK = /찾지\s*못|확인(?:되지\s*않|하지\s*못|이\s*안\s*[됐되])|알\s*수\s*없|모르(?:겠|며|고|는\s*상태)|미정(?:이|입|임|인|(?=[\s.,)」"]|$))|정해지지\s*않|명시(?:되어\s*있지|되지)\s*않/;
  const unknown = text => (S0(text).replace(/\r/g, '').match(/[^.\n]+(?:다|요|임|음|함)?[.\n]?/g) || []).map(s => s.replace(/\s+/g, ' ').trim()).filter(s => s.length >= 12 && s.length <= 160 && UNK.test(s) && !/(?:한다|않는다|아니한다)\.?$/.test(s)).slice(0, 3);
  const unkNote = text => { const L = unknown(text); return L.length ? '- ⚠ 문서가 스스로 모른다고 적은 사실이 있다: ' + L.map(s => '「' + s + '」').join(' ') + ' 이 사실이 결론을 가르면 어느 쪽으로 보고 답했는지 최종처리의 전제에 적고, 반대이면 처리가 어떻게 달라지는지 바뀌는경우에 적는다.' : ''; };
  const act = n => /처리|측정|상각|비용|시점|금액|손익|공시/.test(n) && !/요건|기준|정의/.test(n);
  const NOTSAID = '(?:적혀|나와|쓰여|기재되어|명시되어|정해져|표시되어|포함되어|첨부되어|특정되어)\\s*있지\\s*않|(?:확인|기재|명시|특정|제시|표시|첨부|드러나|나오|보이|정해지|알려지)(?:되)?지\\s*않|불분명|불명확|불확실';
  const LACK = new RegExp('없|빈칸|공란|비어|○|\\(\\s*\\)|않(?:았|아|은)|못|미정|미기재|누락|' + NOTSAID);
  // 'A이면 …, B이면 …' 은 두 경우를 이미 나눠 쓴 결론이다. 문서의 빈자리를 짚었을 때만 표시를 남긴다
  const LACK2 = new RegExp('문서에|자료[가는이]?\\s*없|공란|빈칸|비어|○|\\(\\s*\\)|미정|미기재|누락|' + NOTSAID);
  const plainEnd = s => S0(s).replace(/(?:[^.\n]|\.(?=\d))*[가-힣]다\s*\(?\[확인 필요\]\)?/g, m => (/[가-힣]면[\s,]/.test(m) ? LACK2 : LACK).test(m.replace(/\[확인 필요\]/, '')) ? m : m.replace(/\s*\(?\[확인 필요\]\)?/, ''));
  const pnums = s => (S0(s).replace(/제?\s*\d{4}호/g, '').match(/[A-Z]*\d+(?:\.\d+)*[A-Z]?/g) || []);
  const RESULT = { 1038:'무형자산', 1116:'사용권\\s*자산|리스\\s*부채', 1037:'충당부채', 1016:'유형자산', 1040:'투자부동산', 1002:'재고자산', 1103:'영업권', 1105:'매각예정', 1020:'(?:정부)?보조금\\s*수익|이연수익', 1115:'(?<!미)수익' };
  function flow(no, data, text, has, gates) {
    const T = key(text), res = s => /미\s*충족|불\s*충족|아님|아니|(?:충족|해당|부합)(?:하지|되지|되지는|하지는)|못\s*(?:함|한|하|채)|않/.test(s) ? '미충족' : /확인/.test(s) ? '확인 필요' : /해당\s*없/.test(s) ? '해당 없음' : /충족|해당|예/.test(s) ? '충족' : '확인 필요';
    const ps = s => { const L = pnums(s); return (has ? L.filter(has) : L).slice(0, 3); }, cut = (s, n) => S0(s).replace(/게이트\s*\d*/g, '판단').replace(/\s+/g, ' ').trim().slice(0, n);
    const whole = (s, n) => { const t = cut(s, 5000); if (t.length <= n) return t; const h = t.slice(0, n), i = h.lastIndexOf('다.'); return i > n / 3 ? h.slice(0, i + 2) + ' …' : h.replace(/\s\S*$/, '') + ' …'; };
    const none = s => /^(?:없음|없다|해당\s*없음|-)?\.?$/.test(s) ? '' : s;
    const bare = s => S0(s).replace(/^\s*(?:(?:게이트|단계|정의)\s*\d+\s*(?:단계|[.)])?|\d{1,2}\s*(?:단계|[.)](?!\d))|[①-⑨])\s*[:：.]?\s*/, '').replace(/\s*검토\s*$/, ''), st0 = steps0(no, gates);
    const titleOf = x => { const t = bare(x['단계']); if (!/^[\s\d.)]*$/.test(t)) return t; const at = stepOf(pnums(x['문단']).join(', '), st0).at; return Number.isInteger(at) && gates[at] ? bare(gates[at].q) : '판단'; };
    const steps = (Array.isArray(data && data['판단과정']) ? data['판단과정'] : []).filter(x => x && S0(x['단계']).trim() && S0(x['까닭']).trim()).slice(0, 7).map(x => { const at = data['판단과정'].indexOf(x) + 1, has1 = s => { const k = key(s); return k.length >= 8 && T.includes(k); }, q0 = cut(x['근거문장'], 400), q = has1(q0) ? q0 : (q0.match(/[^.]+다\.?/g) || []).map(s => s.trim()).filter(has1).sort((a, b) => b.length - a.length)[0] || '', inDoc = !!q, r = res(S0(x['결과']));
      return { '번':at, '단계':cut(titleOf(x), 90), '문단':ps(x['문단']), '결과':r === '충족' && !inDoc && !act(S0(x['단계'])) ? '확인 필요' : r, '조항':cut(S0(x['조항']).replace(/\s*(?:당사|상대방|양쪽)(?=\s*(?:,|$))/g, '').replace(/^비고$/, ''), 30), '근거문장':inDoc ? q : '', '까닭':whole(x['까닭'], 400) }; });
    const f = data && data['최종처리'] || {}, say = whole(f['처리'], 700); if (!steps.length || !say) return null;
    const st = steps0(no, gates), no1 = steps.some(x => x['결과'] === '미충족' && (st.length ? unmet(x, stepOf(x['문단'].join(', '), st), st) : String(no) === '1038' && /식별|통제|효익/.test(x['단계']))), side = steps.some(x => x['결과'] === '충족' && stepOf(x['문단'].join(', '), st).k === 'free');
    const off = no1 && !side && !!RESULT[no] && new RegExp('(?:' + RESULT[no] + ')(?:으로|로|을|를)?\\s*(?:인식|잡|계상|취득)').test(say) && !/않|아니|없/.test(say);
    const short = (s, n) => { const t = cut(s, 5000).replace(/[.\s]+$/, ''); return t.length <= n ? t : t.slice(0, n).replace(/\s\S*$/, '') + ' …'; }, wide = s => /[가-힣]/.test(S0(s)) ? 44 : 90, v1 = none(short(f['고른견해'], wide(f['고른견해']))), v2 = none(short(f['다른견해'], wide(f['다른견해']))), vy = none(whole(f['버린까닭'], 300));
    return { '쟁점':none(short(f['쟁점'], 110)), '견해':!off && v1 && v2 && vy && key(v1) !== key(v2) ? { '고른':v1, '다른':v2, '까닭':vy } : null, '단계':steps, '처리':say, '근거문단':ps(f['근거문단']), '까닭':whole(f['까닭'], 400), '전제':none(whole(f['전제'], 400)) || (unknown(text)[0] ? '문서에 "' + unknown(text)[0].replace(/[.]$/, '') + '"라고 적혀 있어, 이 사실이 결론을 바꾸지 않는다고 보았다.' : ''), '바뀌는경우':none(whole(f['바뀌는경우'], 400)), '어긋남':off };
  }
  function flowAll(main, data, text, has, gatesOf) {
    const all = data && Array.isArray(data['판단과정']) ? data['판단과정'] : [], M = String(main);
    const of = x => (S0(x && (x['기준서'] || x['기준서번호'])).match(/\d{4}/) || [''])[0] || M;
    const run = no => { const mine = all.filter(x => x && of(x) === no), f = flow(no, Object.assign({}, data, { '판단과정':mine }), text, p => has(no, p), gatesOf(no));
      if (f) f['단계'].forEach(s => { s['번'] = all.indexOf(mine[s['번'] - 1]) + 1; if (no !== M) s['기준서'] = no; }); return f; };
    const f = run(M); if (!f) return f;
    Array.from(new Set(all.filter(Boolean).map(of))).filter(no => no !== M).forEach(no => { const g = run(no); if (g) f['단계'].push(...g['단계']); });
    f['단계'].sort((a, b) => a['번'] - b['번']); return f;
  }
  const WON = /(\d[\d,]*(?:\.\d+)?)\s*(천\s*원|백만\s*원|억\s*원|만\s*원|원(?![가재칙천인]))/g, NOTBOOK = /예산|한도|자본금|매출액|총자산|시가총액|예를 들|가정/;
  const wonList = s => Array.from(S0(s).replace(/(\d[\d,]*)\s*억\s*(\d[\d,]*)\s*(천만|백만|만)\s*원/g, (a, x, y, u) => (+x.replace(/,/g, '') * 1e8 + +y.replace(/,/g, '') * { '천만':1e7, '백만':1e6, '만':1e4 }[u]).toLocaleString('en-US') + '원').matchAll(WON), m => { const n = +m[1].replace(/,/g, ''); return { say:m[0].replace(/\s+/g, ''), n, v:Math.round(n * ({ '천':1e3, '백':1e6, '억':1e8, '만':1e4 }[m[2][0]] || 1)) }; });
  function unsaid(text, answer) {
    const body = JSON.stringify(answer || {}, (k, v) => /근거|원문|quote|excerpt/i.test(k) ? undefined : v), V = new Set(wonList(body).map(x => x.v)), B = new Set((body.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(x => +x.replace(/,/g, '')));
    const out = [], seen = new Set();
    const cover = new Set(shares(text).filter(x => x.total && x.by.some(y => V.has(y.v) || B.has(y.v))).map(x => x.total));
    S0(text).split(/\n+|(?<=다\.)\s+/).forEach(line => { if (NOTBOOK.test(line)) return; wonList(line).forEach(x => { if (x.v < 10000 || cover.has(x.v) || V.has(x.v) || B.has(x.n) || B.has(x.v) || seen.has(x.v)) return; seen.add(x.v); out.push({ '금액':x.say, '문장':line.replace(/\s+/g, ' ').trim().slice(0, 90) }); }); });
    return out.slice(0, 5);
  }
  const nameKeys = s => [S0(s).replace(/\([^)]*\)/g, ''), ...(S0(s).match(/\(([^)]*)\)/g) || []).map(v => v.slice(1, -1))].map(v => coName(v)).filter(v => v.length >= 2);
  const coName = s => S0(s).replace(/㈜|\(주\)|주식회사|유한회사/g, '').replace(/[\s.,·\-()&'"]/g, '').toLowerCase();
  const CORPWORD = /(?:㈜|\(주\)|주식회사|유한회사)\s*[가-힣A-Za-z0-9]{2}|[가-힣A-Za-z0-9]{2}\s*(?:㈜|\(주\)|주식회사|유한회사)/;
  const coFits = (doc, them, me) => { const t = coName(them); if (!t || coName(doc).includes(t)) return true; if (CORPWORD.test(S0(doc))) return false; const m = coName(me); return !m || t.includes(m) || m.includes(t); };
  const stdTag = x => x['기준서'] ? '제' + x['기준서'] + '호 ' : '';
  const flowNote = f => !f ? '' : '\n[앞 단계의 판단 과정] 기준서 문단을 순서대로 적용한 결과다. 요건을 채우는지는 여기서 이미 판단했다. 당신은 그 판단의 바탕이 된 사실이 문서와 맞는지만 본다. "요건 충족 여부가 불확실하다"는 까닭으로 확인필요를 주지 마라. 확인필요는 결론을 뒤집을 사실 하나가 문서에 없을 때만 쓰고 핵심사실에 그 사실을 이름으로 적는다. 식별가능성, 통제 같은 요건 이름은 핵심사실이 아니다.\n' + f['단계'].map((x, i) => `${i + 1}. ${x['단계']}${x['문단'].length ? '(' + stdTag(x) + '문단 ' + x['문단'].join(', ') + ')' : ''}: ${x['결과']}. ${x['까닭']}`).join('\n') + (f['어긋남'] ? '\n최종 처리: 앞 단계와 맞지 않아 믿을 수 없다. 위 단계의 결과를 따르고, 자산으로 잡는다는 답이면 확인필요로 둔다.' : '\n최종 처리: ' + f['처리']) + (f['전제'] ? '\n전제(문서에 없는 사실): ' + f['전제'] : '') + '\n';
  const REQ = /식별\s?가능|분리\s?가능|통제|미래\s?경제적?\s?효익|요건|충족|인식\s?(?:기준|조건)|자산성|자산의\s?정의|무형자산(?:의\s?정의|인지|\s?여부)|구별되는지|수행의무인지/, VAGUE = /불확실|불분명|명확하지|명확히|확정하기 어렵|단정하기 어렵|판단하기 어렵|충족하는지|해당하는지|여부/;
  const span = s => { const o = new Set(); S0(s).replace(/([A-Z]*)(\d+)((?:\.\d+)*)([A-Z]?)(?:\s*[~∼]\s*[A-Z]*(\d+))?/g, (m, p, a, d, z, b) => { o.add(p + a + d + z); if (b && !d && +b > +a && +b - +a < 40) for (let i = +a; i <= +b; i++) o.add(p + i); return m; }); return o; };
  function settle(f, j, art) {
    if (!f || f['어긋남'] || !j || !/확인필요|자료부족/.test(S0(j['판정']))) return false; const A = span(art), x = f['단계'].find(s => !s['기준서'] && s['문단'].some(p => A.has(p))); if (!x || x['결과'] === '확인 필요') return false;
    const miss = (Array.isArray(j['핵심사실']) ? j['핵심사실'] : []).filter(m => m && !/^\s*있/.test(S0(m['문서'])) && S0(m['사실']).trim() && !REQ.test(S0(m['사실'])));
    if (miss.length || !VAGUE.test(S0(j['감사의견']) + S0(j['판단불가사유']))) return false;
    Object.assign(j, { '판정':'충족', '감사의견':x['까닭'].replace(/[.\s]*$/, '.') + ' → ' + f['처리'], '판단불가사유':'', '보완사항':'', '확인할것':'', '어디서':'', '결론':'단정', '앞판단':true, '핵심사실':(j['핵심사실'] || []).filter(m => m && /^\s*있/.test(S0(m['문서']))) }); return true;
  }
  const loose = why => VAGUE.test(S0(why)) && REQ.test(S0(why));
  const FIRST = { F_concept:['자산이나 부채의 정의'], 1038:['정의 '], 1016:['자산 정의'], 1002:['재고자산인지'], 1040:['투자부동산인지'], 1116:['리스 정의', '리스인지'], 1115:['계약 식별'], 1103:['사업 정의'], 1105:['매각예정 분류'], 1110:['지배력'], 1111:['공동지배력'], 1028:['유의적인 영향력'], 1027:['별도재무제표인지'],
    1023:['적격자산'], 1020:['인식 요건'], 1036:['손상 징후'], 1037:['현재의무'], 1010:['보고기간후사건인지'], 1024:['특수관계자인지'], 1108:['영업부문인지'], 1117:['보험계약 정의', '적용 대상'], 1026:['제도 자체'], 1039:['제1039호를 쓸', '적용 요건'], 1114:['쓸 자격'],
    2102:['적용 대상'], 2110:['중간기간에'], 2117:['적용 대상'], 2119:['적용 대상'], 2122:['적용 대상'], 2032:['자체 웹'] };
  const ELSE = { F_concept:['수익과 비용'], 1038:['자산이 아닐 때'], 1037:['우발부채'], 1105:['중단영업'], 1110:['지분 변동'], 1028:['중단'], 1039:['중단'], 1020:['반납'] };
  const FREE = { 1036:['징후 없이도'], 1040:['일부만 임대'] };
  const hits = (T, no, q) => (T[no] || []).some(x => S0(q).startsWith(x));
  const pkey = (pre, n, suf) => { const p = S0(n).split('.'); return (pre ? pre.charCodeAt(0) - 64 : 0) * 1e9 + (+p[0] || 0) * 1e6 + (+p[1] || 0) * 1e4 + (+p[2] || 0) * 100 + (suf ? suf.charCodeAt(0) - 64 : 0); };
  const spans = art => { const L = []; S0(art).split(/[,，]/).forEach(r => { const m = r.trim().replace(/^문단\s*/, '').match(/^([A-Z]{0,2})(\d+(?:\.\d+)*)([A-Z]?)(?:\s*[~∼-]\s*([A-Z]{0,2})(\d+(?:\.\d+)*)([A-Z]?))?/); if (m) { const a = pkey(m[1], m[2], m[3]); L.push([a, m[5] ? Math.max(a, pkey(m[4] || m[1], m[5], m[6])) : a]); } }); return L; };
  const steps0 = (no, gates) => (gates || []).map((g, i) => ({ i, q:S0(g.q), r:spans(g.ko), k:hits(FIRST, no, g.q) ? 'first' : hits(FREE, no, g.q) ? 'free' : hits(ELSE, no, g.q) ? 'else' : 'next' }));
  const stepOf = (art, st) => {
    const A = spans(art); if (!A.length) return { at:1e6, key:0, k:'' };
    const key = Math.min(...A.map(x => x[0])), fit = x => A.reduce((n, a) => n + (x.r.some(r => a[0] >= r[0] && a[1] <= r[1]) ? 10 : x.r.some(r => a[0] <= r[1] && a[1] >= r[0]) ? 1 : 0), 0), wide = x => x.r.reduce((n, r) => n + r[1] - r[0], 0), s = st.reduce((m, x) => { const f = fit(x), g = m ? fit(m) : 0; return f > g || (f && f === g && wide(x) < wide(m)) ? x : m; }, null); if (s) return { at:s.i, key, k:s.k };
    const b = st.filter(x => x.r.some(r => r[0] <= key)).pop(); return { at:(b ? b.i : -1) + .5, key, k:!st.length ? '' : key > Math.max(0, ...st.filter(x => x.k === 'first').flatMap(x => x.r.map(r => r[1]))) ? 'next' : '' };
  };
  const byStep = st => (a, b) => { const x = stepOf(a, st), y = stepOf(b, st); return x.at - y.at || x.key - y.key; };
  const unmet = (x, p, st) => p.k === 'first' && (!act(S0(x['단계'])) || act((st.find(s => s.i === p.at) || {}).q || ''));
  const hold = (st, flow, L) => {
    const P = L.map(x => stepOf(x.art, st)), F = ((flow && !flow['어긋남'] && flow['단계']) || []).filter(x => !x['기준서']), none = L.map(() => '');
    if (!st.some(x => x.k === 'first')) return none;
    const at = x => stepOf((x['문단'] || []).join(', '), st), fail = F.some(x => x['결과'] === '미충족' && unmet(x, at(x), st)), free = P.map((p, i) => p.k === 'free' ? i : -1).filter(i => i >= 0), side = free.some(i => L[i].done) || F.some(x => x['결과'] === '충족' && at(x).k === 'free'), open = L.some((x, i) => P[i].k === 'first' && !x.done);
    return L.map((x, i) => x.bad || x.touched || !P[i].k || P[i].k === 'free' || side ? '' : fail ? (P[i].k === 'else' ? '' : P[i].k === 'next' && free.length ? 'wait' : 'skip') : open && P[i].k !== 'first' ? 'wait' : '');
  };
  const line = (st, D) => {
    if (!st.length || !D.length) return D; let last = 0;
    const R = D.map((x, i) => { const p = x['기준서'] ? {} : stepOf((x['문단'] || []).join(', '), st), a = !!x['기준서'] || act(S0(x['단계'])); if (Number.isInteger(p.at)) last = p.at; return { x, i, a, s:p.at, k:p.k, at:a ? 1e6 : Number.isInteger(p.at) ? p.at : last }; }).sort((a, b) => a.at - b.at || a.i - b.i);
    const f = R.some(r => r.x['결과'] === '미충족' && unmet(r.x, { k:r.k, at:r.s }, st)) && !R.some(r => r.k === 'free' && r.x['결과'] === '충족');
    return (f ? R.filter(r => r.a || r.k !== 'next') : R).map(r => r.x);
  };
  const paraAt = (ps, q, match) => { const t = S0(q).replace(/제\s*\d{4}\s*호|문단/g, ' ').trim(), list = ps || []; let i = list.findIndex(p => p.no === t); if (i >= 0) return i;
    const one = (t.match(/(?:한|BCE|BC|BA\.?|AG|IG|IE|DV|[A-E])?\d+(?:\.\d+)*[A-Z]{0,2}/) || [''])[0]; if (one) { i = list.findIndex(p => p.no === one); if (i >= 0) return i; }
    const lone = /\d[A-Z]{1,2}$/.test(one); return list.findIndex(p => (!lone || /[~∼～]/.test(p.no)) && match(p.no, t)); };
  const ABSENT = [['1041', '농림어업', /생물자산|수확물|수확기|입식|출하|사육|비육|모돈|한우|산란계|육계|양식장|양식어|치어|종묘|과수원|조림지|착유/g], ['1106', '광물자원의 탐사와 평가', /탐사권|탐사비|탐사\s*단계|광업권|조광권|채굴권|시추|매장량|광구/g],
    ['1029', '초인플레이션 경제에서의 재무보고', /초인플레이션|일반\s*물가지수|화폐성\s*항목의?\s*순구매력/g], ['2112', '민간투자사업', /민간투자|실시협약|관리운영권|사회기반시설|주무관청|\bBT[OL]\b/g], ['2120', '노천광산 생산단계의 박토원가', /노천광산|박토/g],
    ['2116', '해외사업장순투자의 위험회피', /해외사업장\s*순투자/g], ['2105', '사후처리, 복구 및 환경정화 기금', /복구\s*기금|해체\s*기금|환경정화\s*기금/g], ['1104', '보험계약(옛 기준)', null], ['1118', '재무제표 표시와 공시', null]];
  const absent = (text, has) => { const t = S0(text); return ABSENT.filter(([no, , re]) => { if (has(no)) return false; if (new RegExp('제\\s*' + no + '\\s*호').test(t)) return true; const m = re ? t.match(re) || [] : [], kinds = new Set(m.map(x => x.replace(/\s/g, ''))).size; return m.length >= 3 && kinds >= (no === '2120' || no === '2116' || no === '2105' ? 1 : 2); }).map(([no, name]) => ({ no, name })); };
  const inDoc = (text, name) => { const core = coName(name); if (core.length < 2 || !coName(text).includes(core)) return false; const P = parties(text).map(p => p.n).concat(cast(text)).map(coName); return P.includes(core) || !P.some(x => x.includes(core)); };
  const UNIT = { '円':'엔', '엔':'엔', '¥':'엔', 'JPY':'엔', '달러':'달러', '$':'달러', 'USD':'달러', '€':'유로', 'EUR':'유로', '유로':'유로', '위안':'위안', 'CNY':'위안' };
  const units = (o, text) => {
    const t = String(text || ''), other = new Map(), won = new Set(), kinds = new Set(), num = v => v.replace(/,/g, '');
    for (const m of t.matchAll(/([$€¥]|USD|JPY|CNY|EUR)\s*(\d[\d,]*)/g)) { other.set(num(m[2]), UNIT[m[1]]); kinds.add(UNIT[m[1]]); }
    for (const m of t.matchAll(/(\d[\d,]*)\s*(円|엔|달러|유로|위안|USD|JPY|CNY|EUR)/g)) { other.set(num(m[1]), UNIT[m[2]]); kinds.add(UNIT[m[2]]); }
    for (const m of t.matchAll(/(?:₩|KRW)\s*(\d[\d,]*)|(\d[\d,]*)\s*(?:원(?![가-힣])|KRW|ウォン|韩元|韓元)/g)) won.add(num(m[1] || m[2]));
    if (!other.size) return o;
    const only = !won.size && kinds.size === 1 ? [...kinds][0] : '';
    const fix = s => s.replace(/(\d[\d,]*)(\s*)원(?![가-힣]{2})/g, (m, n) => { const u = won.has(num(n)) ? '' : other.get(num(n)) || only; return u ? n + u : m; });
    const walk = v => { if (!v || typeof v !== 'object') return; Object.keys(v).forEach(k => { if (/^(?:doc|full|excerpts|quote|quotes|근거문장|원문|text)$/.test(k)) return; const x = v[k]; if (typeof x === 'string') { if (x.includes('원')) v[k] = fix(x); } else walk(x); }); };
    walk(o); return o;
  };
  const MONEY = /\d[\d,.]*\s*(?:원|만\s*원|억|달러|엔|유로|USD|KRW|EUR|JPY)|[$₩€¥£]\s?\d|(?:USD|KRW|EUR)\s?\d|대금|수수료|사용료|임차료|임대료|급여|임금|보증금|선급금|분담금|위약금|위약벌|대가를?\s*(?:지급|지불)|용역\s*보수|보수를\s*지급|지급하여야|지불하여야|\bfees?\b(?!\s*of\s*(?:attorney|counsel))|purchase price|royalt|liquidated damages|penalty|shall pay|salary|wages|deposit of/i;
  const noTx = (text, name, gs) => {
    const body = S0(text), head = S0(name) + '\n' + body.slice(0, 600);
    const nda = /비밀\s*유지|기밀\s*유지|non-?\s?disclosure|confidentiality\s+agreement|(?<![A-Za-z])NDA(?![A-Za-z])/i.test(head);
    const said = /회계\s*(?:와\s*)?(?:무관|관련\s*없)|not\s+(?:an?\s+)?accounting/i.test(S0((gs || {})['핵심회계논점']));
    if (!(nda || said) || MONEY.test(body)) return null;
    return { nda, why:S0((gs || {})['경제적실질']) };
  };
  return { label, noTx, units, inDoc, CLOSE, paraAt, absent, parties, plainEnd, steps:steps0, stepOf, byStep, hold, line, unkNote, act, isReq:s => REQ.test(S0(s)), FLOW_ASK, FLOW_JSON, FIG_ASK, FIG_JSON, figure, tidy, table, tableNote, PARTY_ASK, faults, altEntries, dropAlt, fixPrompt, fixApply, payRows, withParties, turn, fill, rank, moreFit, feeOnly, shares, shareRows, overShare, shareNote, flow, flowAll, cast, others, coFits, figWhy, unsaid, stdTag, flowNote, settle, loose, cite, facts, factNote, FACT_ASK, ask, told, toldNote, mine, mineNote, weak, words, SCORE };
})();

  const calc = e => { const T = e.match(/\d[\d,]*(?:\.\d+)?\s*%?|[()+\-−×xX*÷\/]/g) || []; let i = 0;
    const atom = () => { const t = T[i++]; if (t === '(') { const v = expr(); i++; return v; } if (t === '-' || t === '−') return -atom(); const v = parseFloat(String(t).replace(/[,\s%]/g, '')); return /%/.test(t) ? v / 100 : v; };
    const term = () => { let v = atom(); while (/^[×xX*÷\/]$/.test(T[i] || '')) { const o = T[i++], w = atom(); v = /[÷\/]/.test(o) ? v / w : v * w; } return v; };
    const expr = () => { let v = term(); while (/^[+\-−]$/.test(T[i] || '')) { const o = T[i++], w = term(); v = o === '+' ? v + w : v - w; } return v; };
    const v = expr(); return i >= T.length ? v : NaN; };
  const CUR = '(?:(?:USD|KRW|EUR|JPY)\\s*|[$₩€¥]\\s*)?', NUM = '\\(*\\s*' + CUR + '\\d[\\d,]*(?:\\.\\d+)?\\s*(?:원|%|엔|달러|유로|위안|USD|대|명|개월|개|년|일|주|건|월|식|시간|㎡|months?|years?|days?)?\\s*\\)*', SUM = new RegExp('(?<![\\d,.]|[×xX*÷\\/+\\-−]\\s*(?:\\(+\\s*)?' + CUR + ')(' + NUM + '(?:\\s*[×xX*÷\\/+\\-−]\\s*' + NUM + ')+)\\s*=\\s*((?:약|approximately|about)\\s*)?' + CUR + '(\\d+(?:,\\d{3})*(?:\\.\\d+)?)(?![\\d.,]*\\d)\\s*(?:(원|%)|(?![억만천백]))(?!\\s*[×xX*÷\\/+\\-−\\d])', 'g');
  const sums = t => t.replace(SUM, (all, e, ab, r, u, ...at) => { const [off, str] = at.slice(-2); if (/[×xX*÷\/+\-−]\s*[가-힣][가-힣A-Za-z ]{0,20}\(?\s*$/.test(str.slice(Math.max(0, off - 40), off))) return all; const v = calc(e), w = parseFloat(r.replace(/,/g, '')) / (u === '%' ? 100 : 1);
    if (!isFinite(v) || Math.abs(Math.abs(v) - w) <= Math.max(u === '%' ? .001 : 1.5, Math.abs(v) * (ab ? .01 : .0005))) return all;
    return all + ` (다시 계산하면 ${u === '%' ? Math.round(v * 1e4) / 100 : Math.round(v).toLocaleString('en-US')}${u || ''})`; });

/* AiFRS © 2026 김지호(Jiho Kim). All rights reserved. */
/* ── 긴 문서에서 AI에 보낼 조항 고르기 ──
   시즌1은 앞, 중간, 뒤를 글자 수로 잘라 보냈다. 공개 표준계약서로 재 보니 57,000자 계약서에서 소유권, 지식재산 조항이 16%만 남았다(2026-12-22).
   여기서는 문서를 조항으로 나눠 회계 결론을 바꾸는 조항부터 고른다. 호출 수는 그대로다.
   고르지 못한 조항은 제목만 남겨, AI가 '문서에 없다'고 단정하지 않게 한다.
   시험은 tools/acc_test.js, 실제 조항 수 재기는 tools/pick_test.js */
const PICK = (() => {
  /* [이름, 낱말, 무게, 제목에 있으면 더할 점수] 무게는 인식 여부, 시점, 금액을 얼마나 바꾸는지로 매겼다 */
  const TOPIC = [
    ['대금', /대금|대가|수수료|임대료|임차료|가맹비|가맹금|로열티|사용료|이용료|요금|보수|단가|계약금액/g, 1.2, /대금|대가|수수료|임대료|가맹금|로열티|사용료|이용료|요금|단가|금액|비용/],
    ['지급 시기', /지급(하|한|할|기일|기한|시기|일)|선급금|선금|기성|중도금|잔금|정산|청구/g, 1, /지급|선급금|기성|정산/],
    ['금액 변동', /조정|증액|감액|할인|장려금|인센티브|성과|물가|연동|판매촉진|추가\s*(비용|공사)|설계\s*변경/g, 1.1, /조정|변경|감액|장려금|판매촉진|연동/],
    ['인도와 검수', /검수|검사|인도|납품|인수|설치|시운전|준공|이전등기/g, 1, /검수|검사|인도|납품|준공|인수/],
    ['소유권과 위험', /소유권|위험\s*부담|멸실|훼손|재고|보관/g, 1.5, /소유권|위험|재고|귀속/],
    ['반품과 환불', /반품|환불|환급|청약\s*철회|교환|취소/g, 1.4, /반품|환불|환급|철회|취소/],
    ['보증과 하자', /하자|보증(금|기간|보험)?|이행보증|사후\s*관리|무상\s*(수리|보수)/g, 1.1, /하자|보증|사후/],
    ['지식재산', /지식\s*재산|지적\s*재산|저작권|특허|상표|산업재산권|라이선스|이용허락|영업\s*표지|소스\s*코드/g, 1.4, /재산권|저작권|상표|라이선스|귀속|영업표지/],
    ['해지와 배상', /해지|해제|위약금|손해배상|지체상금|지연이자|귀책/g, 0.8, /해지|해제|위약|배상|지체/],
    ['기간과 갱신', /계약\s*기간|갱신|연장|존속\s*기간|임대차\s*기간|유효\s*기간|의무\s*사용/g, 1.1, /기간|갱신|연장/],
    ['역할과 책임', /위탁|수탁|대행|대리|중개|명의|책임(과|을)?\s*(부담|진다)|재위탁|하도급/g, 0.8, /위탁|대행|역할|책임|거래\s*형태/],
    ['자금과 담보', /이자|이율|대출|차입|상환|담보|보증인|예금|채권\s*양도|상계|만기|기한의\s*이익/g, 1.1, /이자|상환|담보|상계|양도|기한/],
    ['설비와 공간', /설비|시설|인테리어|매장|점포|공구|금형|원상\s*(회복|복구)|시설물/g, 1.1, /설비|시설|매장|점포|금형|원상/],
    ['유상 재료', /원재료|자재|사급|유상\s*공급|무상\s*공급|지급\s*자재|재료/g, 1, /재료|자재|사급/],
    ['적립과 선수', /포인트|적립|마일리지|상품권|유료\s*(아이템|콘텐츠|서비스)|캐시|선불|미사용|충전/g, 1.3, /포인트|적립|유료|충전/]
  ];
  /* 회계를 거의 바꾸지 않는 조항. 뒤로 미루되, 자리가 남으면 넣는다 */
  const DULL = /정의|목적|신의|비밀|개인정보|관할|분쟁|통지|해석|안전|산업재해|윤리|부패|보복|인권|노동|환경|준거|게시|의무.{0,6}(준수|금지)|자료\s*제공\s*요구|서류|협의회|교육|벌점|탈법/;
  /* 회계의 시점, 금액, 분류를 바로 바꾸는 문장 유형. 주제 낱말보다 먼저 본다 */
  const KEY = [
    /(간주|것으로\s*(본다|봅니다|보며|본))/, /(완료|이행|완성|시공|제작|수행|납품)(된|한|하여)?\s*(부분|분)|기성\s*(부분|고)/, /(해제|해지|종료|중단)[^.]{0,60}(대금|지급|정산|반환|환급|환불|배상)/,
    /추가\s*(작업|비용|대금|공사|역무|업무)/, /(비용|경비|제작비|판촉비|투자비)[^.]{0,40}(부담|분담)/, /소유권[^.]{0,30}(이전|귀속|유보|있다)/, /위험[^.]{0,12}(부담|이전)|멸실[^.]{0,40}(부담|책임)/,
    /(수익|이익|매출)[^.]{0,20}(배분|분배)|장려금|인센티브|지원금|리베이트/, /(반품|환불|교환|청약\s*철회)[^.]{0,40}(할\s*수|하여야|한다|책임)/, /\d+\s*(일|개월|년)\s*(이내|간|동안|까지)[^.]{0,40}(지급|반환|보수|환불|납부)|(지급|납부|보수|환불)[^.]{0,20}\d+\s*(일|개월|년)/,
    /(다른|제3자)[^.]{0,30}(용도|판매|제공|사용|양도)[^.]{0,20}(없다|아니|안\s*된다|금지)/, /(비율|퍼센트|%|요율|연동|증감|조정)[^.]{0,40}(지급|금액|대금|한다)/, /(저작권|재산권|이용허락|사용권)[^.]{0,40}(귀속|양도|이전|허락|부여)/,
    /(갱신|연장|중도\s*해지)[^.]{0,30}(할\s*수|한다|청구|요구)/, /(선급금|선금|보증금|계약금|예치금|캐쉬|캐시|포인트)[^.]{0,40}(지급|반환|환급|정산|충전|구매|적립)/, /명의로|대리(하여|인)|위탁을?\s*받아|수수료를?\s*(공제|지급|수취)/
  ];
  const strong = x => KEY.reduce((a, re) => a + (re.test(x) ? 1 : 0), 0);
  const SENT = /(?<=다\.|니다\.|[.;])\s+|\s(?=[①-⑳]|\d{1,2}\.\s|[가-하]\.\s)/;
  const flat = s => String(s || '').replace(/\s+/g, ' ').trim();
  /* 조항으로 나눈다. '제12조(대금)'처럼 줄 앞에 온 것만 조항 제목이다. 조항이 적은 문서(품의서, 보고서)는 문단을 모아 600자 안팎 덩어리로 만든다 */
  function split(text) {
    const L = String(text || '').split(/\n+/), re = /^\s*제\s*\d+\s*조(의\s*\d+)?(?!\s*(?:의|를|을|에|에서|에게|및|와|과|또는|부터|까지|내지|로|으로|이|가|은|는|상|중)(?:\s|$)|\s*(?:에서|에\s*따|제\s*\d+\s*(?:항|호)|[,~∼]))(?!의?\s*\d)\s*[(（\[【<「]?/; let out = [], cur = null;
    const n = L.filter(l => re.test(l)).length;
    if (n >= 6) L.forEach(l => { if (re.test(l) || !cur) { cur = { head:flat(l).slice(0, 60), body:[] }; out.push(cur); } cur.body.push(l); });
    else L.forEach(l => { if (!cur || cur.n + l.length > 600) { cur = { head:'', body:[], n:0 }; out.push(cur); } cur.body.push(l); cur.n += l.length; });
    /* 줄바꿈이 없는 긴 글은 문장으로 다시 나눈다 */
    if (n < 6) out = out.flatMap(c => { const t = flat(c.body.join(' ')); if (t.length < 1200) return [c]; const r = []; let b = ''; t.split(/(?<=[.다])\s+/).forEach(x => { if (b && b.length + x.length > 600) { r.push({ head:'', body:[b] }); b = ''; } b += (b ? ' ' : '') + x; }); if (b) r.push({ head:'', body:[b] }); return r; });
    return out.map((c, i) => { const t = flat(c.body.join(' ')), m = t.match(/^제\s*\d+\s*조(?:의\s*\d+)?\s*[(（\[【<「]\s*([^)）\]】>」]{1,40})/); return { i, t, title:m ? m[1] : '', head:c.head }; }).filter(c => c.t);
  }
  /* 기준서나 검토 항목에서 온 낱말. 두 글자 넘는 한글 낱말만 쓰고 흔한 말은 뺀다 */
  const COMMON = /^(문서|검토|확인|여부|경우|해당|관련|기준|기준서|회계|처리|인식|측정|금액|당사|거래|계약|사실|판단|적용|조문|문단|하는|있는|한다|따라|대한|위한|대해|통해|또는|그리고|이후|이전)/;
  function words(focus) { const c = {}; flat(focus).split(/[^가-힣]+/).forEach(w => { w = w.replace(/(으로|에서|에게|까지|부터|하는지|한다|하고|하여|되는|의|을|를|은|는|이|가|와|과|로|에)$/, ''); if (w.length >= 2 && !COMMON.test(w)) c[w] = (c[w] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 40); }
  function rate(c, fw) {
    const len = Math.max(200, c.t.length), by = {}; let s = 0;
    TOPIC.forEach(([n, re, w, h]) => { const k = (c.t.match(re) || []).length, v = w * (Math.min(k, 6) / Math.sqrt(len / 300) + (c.title && h.test(c.title) ? 4 : 0)); if (v) { by[n] = v; s += v; } });
    if (fw.length) s += fw.reduce((a, w) => a + (c.t.includes(w) ? 1 : 0), 0) * 0.8 + fw.filter(w => c.title.includes(w)).length * 3;
    if (/\d[\d,]*\s*(원|만원|억원|%|퍼센트)|\d+\s*(일|개월|년)\s*(이내|간|전|동안)/.test(c.t)) s += 1.5;
    const st = c.t.split(SENT).filter(x => x && strong(x)).length; s += Math.min(5, st) * 2.6;   // 회계를 바꾸는 문장이 있으면 제목이 평범해도 올린다
    if (c.title && DULL.test(c.title)) s *= st ? .7 : .35;
    return { s, by, st };
  }
  /* 한 조항이 너무 길면 회계 낱말이 든 문장만 남긴다. 제목과 첫 문장은 늘 남긴다 */
  function trim(t, max, fw) {
    if (t.length <= max) return t;
    const S = t.split(SENT).filter(Boolean), v = S.map((x, i) => (i || x.length > max * .4 ? 0 : 6) + strong(x) * 3.2 + TOPIC.reduce((a, [, re, w]) => a + w * Math.min(3, (x.match(re) || []).length), 0) / Math.sqrt(Math.max(60, x.length) / 60) + fw.filter(w => x.includes(w)).length * .5);
    const on = new Set(); let n = 0; v.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (n + S[i].length <= max) { on.add(i); n += S[i].length + 1; } });
    if (!on.size) return t.slice(0, max); let o = '', gap = false; S.forEach((x, i) => { if (on.has(i)) { o += (gap ? ' … ' : o ? ' ' : '') + x; gap = false; } else gap = !!o; }); return o + (gap ? ' …' : '');
  }
  /* text 에서 budget 글자 안으로 고른다. focus 는 기준서 이름이나 검토 항목 글 */
  const WIDE = .35, MINI = 260;   // 핵심 문장에 쓸 몫(나머지 35%는 본문)과 한 조항의 길이. tools/pick_test.js 로 정했다
  function run(text, budget, focus) {
    const all = flat(text); if (all.length <= budget) return all;
    const C = split(text); if (C.length < 4) return '';
    const fw = words(focus), headMax = Math.min(1500, budget * .14 | 0), endMax = Math.min(600, budget * .05 | 0), listMax = Math.min(900, budget * .08 | 0);
    const cap = Math.max(360, Math.min(900, budget / 24 | 0)), R = C.map(c => Object.assign(c, rate(c, fw), { put:'' }));
    let left = budget - listMax - endMax - 40; const put = (c, m) => { if (c.put && !c.mini || left < 160) return; const had = c.put ? c.put.length + 8 : 0, x = trim(c.t, Math.min(m, left + had - 8), fw); if (had && x.length + 8 <= had) return; c.put = x; c.mini = m < cap && x.length < c.t.length; left -= x.length + 8 - had; };
    /* 1) 첫머리: 당사자와 계약 대상 2) 회계를 바꾸는 문장이 있는 조항은 그 문장만 짧게, 되도록 많은 조항에서 3) 주제마다 가장 가까운 조항 하나 4) 남은 자리는 점수 순 */
    let h = 0; for (const c of R) { if (h >= headMax || (h && c.title && DULL.test(c.title))) break; const x = c.t.slice(0, headMax - h); c.put = x; h += x.length; left -= x.length + 8; if (c.i > 3) break; }
    const keep = left; R.filter(c => !c.put && c.st).sort((a, b) => b.s - a.s).forEach(c => { if (left > keep * WIDE) put(c, MINI); });
    TOPIC.map(([n]) => R.filter(c => c.by[n] && !(c.title && DULL.test(c.title))).sort((a, b) => b.by[n] - a.by[n])[0]).filter(Boolean).forEach(c => put(c, cap));
    R.slice().sort((a, b) => b.s - a.s).forEach(c => put(c, cap));
    const last = R[R.length - 1]; if (!last.put) last.put = last.t.slice(-endMax);
    let o = '', gap = false; R.forEach(c => { if (c.put) { o += (o ? (gap ? '\n…(중략)…\n' : '\n') : '') + c.put; gap = false; } else gap = true; });
    const miss = R.filter(c => !c.put && c.head && /조/.test(c.head)).map(c => (c.t.match(/^제\s*\d+\s*조(의\s*\d+)?/) || [''])[0].replace(/\s/g, '') + (c.title ? '(' + c.title.slice(0, 16) + ')' : ''));
    if (miss.length) { let m = ''; for (const x of miss) { if (m.length + x.length > listMax - 70) { m += ' 등'; break; } m += (m ? ', ' : '') + x; } o += '\n[발췌에서 뺀 조항: ' + m + '. 문서에는 있으니 없다고 단정하지 말 것]'; }
    return o;
  }
  /* 확인표: 회계 금액이나 시기를 바꾸는 조항을 코드가 골라 이름을 부른다. 가벼운 모델은 "빠뜨리지 말라"는 말보다 조항 이름이 적힌 표를 잘 지킨다(2026-12-22 대조).
     조항으로 나뉜 계약서에만 만든다. 회계를 바꾸는 문장(KEY)이 있는 조항을 점수 순으로 max 개까지, 문서 순서대로 적는다 */
  const HEAD = /대금|대가|수수료|임대료|임차료|보증금|가맹금|로열티|이용료|선급금|기성|중도금|정산|조정|변경|검사|검수|인도|납품|수령|준공|소유권|위험|반품|환불|교환|철회|하자|보증|보수|지체|위약|배상|해지|해제|종료|갱신|기간|이자|상환|배당|담보|만기|잔여재산|발행|귀속|저작권|이용허락|사용권|라이선스|분담|부담|장려금|판매촉진|원상|퇴직|보험|연차|근로시간|근로계약기간|임금|상여|휴가|재료|자재|추가|설계|지급|금액|사업비|구매|판매|매출|비용|상계|변제|환매|해약|환수|반납|출자|투자|분배|배분|운영권|구입|제작비|판촉|철수|이행보증|수당|근로조건/;
  /* '제N조' 없이 '6. 임금'처럼 번호만 붙인 계약서. 서식이 되풀이되면(정규직용, 기간제용) 같은 제목은 한 번만 쓴다 */
  function numbered(text) {
    const out = [], seen = {}; let cur = null;
    String(text || '').split(/\n+/).forEach(l => { const m = l.match(/^\s*(\d{1,2})\s*[.)]\s*([가-힣][가-힣\s·,/]{1,22}?)\s*(?:[(（:：]|$)/); if (m) { const t = flat(m[2]), k = t.replace(/\s/g, ''); cur = seen[k] ? null : seen[k] = { i:out.length, no:m[1] + '번', title:t.replace(/^(\S)\s(\S)$/, '$1$2'), head:flat(l), t:flat(l) }; if (cur) out.push(cur); } else if (cur) cur.t += ' ' + flat(l); });
    return out;
  }
  /* 표에 적힌 금액. 조항에는 없고 표에만 있는 수수료나 보증금을 놓치지 않게 회계에 걸리는 이름이 붙은 행만 고른다 */
  function money(text) {
    const out = []; String(text || '').split(/\n+/).forEach(l => { const c = l.split(/\s*\|\s*/).map(flat).filter(Boolean); if (out.length < 12 && c.length > 1 && c.length < 12 && HEAD.test(c[0]) && c.slice(1).some(x => /^[₩￦(-]?\d{1,3}(,\d{3})+\)?\s*원?$/.test(x))) out.push(c.join(' | ').slice(0, 120)); });
    return out;
  }
  function must(text, max) {
    let C = split(text).filter(c => c.head && /^\s*제\s*\d+\s*조/.test(c.head)); if (C.length < 6) C = numbered(text); if (C.length < 6) return [];
    const n = max || Math.max(8, Math.min(24, Math.round(C.length * .5))), all = max || Math.max(12, Math.min(34, Math.round(C.length * .75)));   // 조항이 많은 계약서일수록 표도 길게. 점수가 낮은 조항은 이름만 따로 적는다(top=false)
    const val = c => { const S = c.t.split(SENT).filter(Boolean), kinds = KEY.filter(re => re.test(c.t)).length, hot = Math.max(0, ...S.map(strong)); return kinds * 1.2 + hot * 1.5 + (c.title && HEAD.test(c.title) ? 6 : 0) + (/\d[\d,]*\s*(원|만원|억원|%|퍼센트)|\(\s*\)\s*(원|%|일|퍼센트)/.test(c.t) ? 1 : 0) - (c.title && DULL.test(c.title) && !HEAD.test(c.title) ? 5 : 0); };
    return C.map(c => Object.assign(c, { s:val(c) })).filter(c => c.s >= 0).sort((a, b) => b.s - a.s).map((c, i) => Object.assign(c, { top:c.s >= 5 && i < n })).slice(0, all).sort((a, b) => a.i - b.i)
      .map(c => { const no = c.no || c.t.match(/^제\s*\d+\s*조(의\s*\d+)?/)[0].replace(/\s/g, ''), k = c.t.split(SENT).filter(x => x && strong(x)).map(x => [strong(x) + TOPIC.reduce((a, [, re, w]) => a + (x.match(re) ? w * .3 : 0), 0), x]).sort((a, b) => b[0] - a[0])[0];
        return { no, title:c.title, top:c.top, key:k ? k[1].replace(/^제\s*\d+\s*조(의\s*\d+)?\s*[(（\[【<「][^)）\]】>」]*[)）\]】>」]\s*/, '').slice(0, 100) : c.t.replace(/^제\s*\d+\s*조(의\s*\d+)?\s*([(（\[【<「][^)）\]】>」]*[)）\]】>」])?\s*/, '').slice(0, 80) }; });
  }
  return { run, split, words, must, money, TOPIC };
})();

const GATES = {"1001": [{"q": "계속기업 가정 충족", "ko": "25~26", "pass": "차기 12개월 영업 지속 능력 뒷받침 증거 존재"}, {"q": "공정표시 원칙 준수", "ko": "15~24", "pass": "중요한 공정표시 일탈 적용 사유 없음"}, {"q": "비교정보 표시", "ko": "38~44", "pass": "당기·전기 비교 표시 구조 적절"}, {"q": "유동과 비유동(차입금이나 채권의 분류가 걸릴 때만)", "ko": "66, 69, 72A", "pass": "12개월 안에 결제하는지, 보고기간 말에 결제를 12개월 이상 미룰 권리가 있는지"}, {"q": "상계(자산과 부채, 수익과 비용을 줄여 적으려 할 때만)", "ko": "32", "pass": "기준서가 요구하거나 허용할 때만"}], "1002": [{"q": "재고자산인지와 넘겨받는 시점", "ko": "6", "pass": "다시 팔거나 만들어 팔려고 산 것인지, 인도나 검수 조항으로 통제가 언제 당사에 넘어오는지 확인. 당사가 맡아 파는 물건은 당사 재고가 아니고, 당사가 맡긴 물건은 팔릴 때까지 당사 재고다"}, {"q": "매입원가", "ko": "10~18", "pass": "매입가격에 운임 등을 더하고 매입할인, 리베이트, 장려금을 뺀다. 보관비와 판매비는 비용(16)"}, {"q": "반품과 저가 평가", "ko": "9, 28~33", "pass": "반품할 수 없는 재고, 유통기한, 가격 하락이 있으면 순실현가능가치(예상 판매가에서 판매비용을 뺀 금액)로 낮춘다. 이미 팔기로 계약한 물량은 계약가격으로 보고(31), 원재료는 그것으로 만든 제품이 원가 이상으로 팔리면 낮추지 않는다(32)"}, {"q": "비용 인식", "ko": "34", "pass": "판매한 기간에 매출원가, 감모와 평가손실은 생긴 기간의 비용"}], "1007": [{"q": "현금성자산인지", "ko": "6", "pass": "확정된 금액으로 바꾸기 쉽고 가치 변동 위험이 작은 단기 투자자산인지"}, {"q": "활동 구분", "ko": "14, 16~17", "pass": "영업, 투자, 재무 가운데 어디인지. 자산으로 잡힌 지출만 투자활동이다"}, {"q": "이자와 배당금", "ko": "31", "pass": "따로 보이고 해마다 같은 활동으로 나눈다"}, {"q": "비현금거래", "ko": "43", "pass": "현금이 오가지 않은 투자와 재무 거래는 빼고 주석에 적는다"}], "1008": [{"q": "무엇이 바뀌었는지", "ko": "5, 32, 34", "pass": "정책 변경, 추정치 변경, 전기오류 가운데 무엇인지. 새 정보나 상황 변화 때문이면 추정치 변경, 그때 알 수 있던 사실을 잘못 썼으면 오류다"}, {"q": "정책 변경", "ko": "14, 19, 22", "pass": "바꿀 수 있는 경우인지 보고 소급 적용한다"}, {"q": "추정치 변경", "ko": "36", "pass": "바뀐 기간과 앞으로의 기간 손익에 반영하고 과거는 고치지 않는다"}, {"q": "전기오류", "ko": "42~43", "pass": "중요하면 과거 재무제표를 소급해 고친다"}], "1010": [{"q": "보고기간후사건인지", "ko": "3", "pass": "보고기간 말과 발행승인일 사이에 생긴 사건인지"}, {"q": "수정할 사건", "ko": "8~9", "pass": "보고기간 말에 이미 있던 상황을 알려 주는 증거면 금액을 고친다"}, {"q": "수정하지 않을 사건", "ko": "10, 12", "pass": "보고기간 뒤에 새로 생긴 상황이면 고치지 않는다. 그 뒤 선언한 배당은 부채가 아니다"}, {"q": "공시", "ko": "21~22", "pass": "고치지 않아도 중요하면 성격과 재무 영향을 공시한다"}], "1012": [{"q": "일시적 차이 식별", "ko": "15~17", "pass": "세무상 vs 회계상 금액 차이 항목 확인"}, {"q": "이연법인세 자산 인식요건", "ko": "24~31", "pass": "향후 과세소득 발생가능성(미래 회수가능성) 판단"}, {"q": "적용 세율 확정", "ko": "46~51E", "pass": "확정 세율 사용 및 세율변경 효과 인식"}, {"q": "당기법인세", "ko": "12", "pass": "아직 내지 않은 금액은 부채, 더 낸 금액은 자산"}, {"q": "결손금과 세액공제(있을 때만)", "ko": "34", "pass": "쓸 수 있는 미래 과세소득이 생길 가능성이 높은 만큼만"}, {"q": "인식할 곳과 상계", "ko": "58, 61A, 74", "pass": "손익, 기타포괄손익, 자본 가운데 원래 거래를 적은 곳. 상계 요건"}], "1016": [{"q": "자산 정의 — 사용 목적", "ko": "6", "pass": "영업활동(생산·제공·임대·관리)에 사용할 목적 보유. 건물의 일부를 임대하고 일부를 직접 쓰면 제1040호 문단 10을 먼저 본다. 부분별로 따로 팔 수 있으면 나누고, 나눌 수 없으면(구분 등기가 안 된 한 동 등) 직접 쓰는 부분이 경미할 때만 전체가 투자부동산이고 그렇지 않으면 전체가 유형자산이다"}, {"q": "자산 정의 — 내용연수", "ko": "6", "pass": "한 기간(1년) 초과 사용 예상 여부"}, {"q": "인식요건 충족", "ko": "7", "pass": "미래경제효익 유입 가능성 + 원가 신뢰측정"}, {"q": "원가 구성 적절", "ko": "15~28", "pass": "취득원가 포함·제외 항목 올바르게 분류"}, {"q": "교환 취득(자산을 주고 받을 때만)", "ko": "24", "pass": "상업적 실질이 있고 공정가치를 잴 수 있으면 공정가치, 아니면 준 자산의 장부금액"}, {"q": "이후 측정", "ko": "29~31", "pass": "원가모형인지 재평가모형인지"}, {"q": "감가상각", "ko": "43, 50~62", "pass": "사용 가능한 때부터, 잔존가치와 내용연수와 방법. 원가가 큰 부분은 따로"}, {"q": "제거(처분이나 폐기가 있을 때만)", "ko": "67~71", "pass": "순매각금액과 장부금액의 차이는 당기손익"}], "1019": [{"q": "급여 유형 분류", "ko": "5", "pass": "단기/장기/퇴직/해고급여 중 해당 유형 올바르게 분류"}, {"q": "단기급여와 유급휴가", "ko": "9~16", "pass": "임금, 상여, 연차휴가를 근무한 기간의 비용과 미지급비용으로 인식"}, {"q": "퇴직급여 제도 유형", "ko": "26~45", "pass": "확정기여형(DC) vs 확정급여형(DB) 구분. 문서에 제도 유형이 없으면 [확인 필요]"}, {"q": "DB 적용 시 보험수리가정", "ko": "55~132", "pass": "DB라면 보험수리적 가정·현재가치 적용 여부"}, {"q": "해고급여(해고나 합의 퇴직이 있을 때만)", "ko": "159~170", "pass": "퇴직일까지 일해야만 주는 돈이면 해고급여가 아니라 근무기간에 나눠 잡는 급여다(162). 해고 대가면 제안을 거둘 수 없는 때와 구조조정원가를 인식하는 때 가운데 이른 날에 잡는다(165)"}], "1020": [{"q": "인식 요건", "ko": "7~8", "pass": "조건을 지키고 받을 것이라는 합리적인 확신"}, {"q": "손익 인식 기간", "ko": "12, 17~20", "pass": "보전하려는 원가를 비용으로 인식하는 기간에 나눠 인식. 자산 관련이면 내용연수에 걸쳐 인식. 금액은 입금액이 아니라 쓴 원가에 지원 비율을 곱해 정하고, 확신이 있는데 아직 못 받은 몫은 미수금으로 잡는다"}, {"q": "표시", "ko": "24~31", "pass": "자산 관련은 이연수익이나 자산 차감, 수익 관련은 기타수익이나 비용 차감"}, {"q": "반납과 상환", "ko": "32~33", "pass": "처음부터 돌려줄 잔액은 부채, 나중에 상환 의무가 생기면 추정 변경"}], "1021": [{"q": "기능통화 결정", "ko": "8~14", "pass": "거래 주요 경제환경 통화를 기능통화로 올바르게 결정"}, {"q": "화폐성·비화폐성 구분", "ko": "16", "pass": "화폐성(마감환율) vs 비화폐성(역사적환율) 항목 구분"}, {"q": "기말 환산 적용", "ko": "21~26", "pass": "화폐성 마감환율·비화폐성 역사적환율 사용 여부"}, {"q": "외환차이", "ko": "28, 30, 32", "pass": "화폐성항목은 당기손익. 비화폐성항목은 손익을 적는 곳을 따른다"}, {"q": "해외사업장 환산(있을 때만)", "ko": "39", "pass": "자산과 부채는 마감환율, 손익은 거래일 환율, 차이는 기타포괄손익"}], "1023": [{"q": "적격자산 해당 여부", "ko": "5", "pass": "의도된 용도·준비에 상당 기간이 필요한 자산인지"}, {"q": "자본화 이자율 산출", "ko": "10~14", "pass": "특정·일반 차입금 자본화율 산출 방식 확인"}, {"q": "자본화 기간 판단", "ko": "17~25", "pass": "개시·중단·종료 기준 충족 여부"}], "1024": [{"q": "특수관계자인지", "ko": "9", "pass": "지배, 공동지배, 유의적인 영향력, 주요 경영진과 그 가족 가운데 어디에 해당하는지. 거래의 이름보다 실질을 본다"}, {"q": "거래 공시", "ko": "18~19", "pass": "거래 금액, 채권과 채무 잔액, 조건, 충당금을 범주별로 공시한다"}, {"q": "거래 조건 표현", "ko": "23", "pass": "제삼자와 같은 조건이라는 말은 입증할 수 있을 때만 쓴다"}, {"q": "지배관계 공시", "ko": "13", "pass": "거래가 없어도 지배기업과 종속기업 관계는 공시한다"}], "1026": [{"q": "제도 자체의 재무제표인지", "ko": "1~4", "pass": "퇴직급여제도가 내는 재무제표에만 쓴다. 회사 장부의 퇴직급여는 제1019호"}, {"q": "제도 유형", "ko": "5, 13, 17", "pass": "확정기여면 순자산 보고, 확정급여면 약정퇴직급여의 현재가치까지"}, {"q": "투자자산", "ko": "32~33", "pass": "공정가치로 적는다"}, {"q": "담을 내용", "ko": "34~36", "pass": "순자산 변동, 유의적인 회계정책, 제도 설명"}], "1027": [{"q": "별도재무제표인지", "ko": "4", "pass": "종속기업, 공동기업, 관계기업 투자를 별도재무제표에서 재는 문제인지"}, {"q": "측정 방법", "ko": "10", "pass": "원가법, 제1109호, 지분법 가운데 고르고 같은 범주에는 같은 방법을 쓴다"}, {"q": "배당 수익", "ko": "12", "pass": "받을 권리가 확정된 때 잡는다. 지분법을 쓰면 장부금액에서 뺀다"}], "1028": [{"q": "유의적인 영향력", "ko": "5~6", "pass": "의결권 20% 이상이면 있는 것으로 보고, 미만이면 이사회 참여, 정책 결정 참여, 중요한 거래로 입증되는지 본다"}, {"q": "지분법 적용", "ko": "10, 16", "pass": "원가로 시작해 취득한 뒤 피투자자 순이익의 몫을 더하고 받은 배당을 뺀다"}, {"q": "취득 차액", "ko": "32", "pass": "원가와 순공정가치 몫의 차이가 영업권인지 염가매수차익인지"}, {"q": "손실과 손상", "ko": "38, 40", "pass": "투자 잔액이 0이 되면 손실 인식을 멈춘다. 손상의 객관적 증거가 있는지 본다"}, {"q": "중단", "ko": "22", "pass": "영향력을 잃은 날부터 지분법을 멈춘다"}], "1032": [{"q": "금융자산·부채·자본 분류", "ko": "15~27", "pass": "발행자 관점의 분류(지급 의무 여부) 결정"}, {"q": "복합금융상품 분리", "ko": "28~32", "pass": "자본·부채 요소 분리 인식 여부. 전환권이 자본 요건을 못 채우면 나눌 자본요소가 없으므로 파생상품부채로 따로 보고(공정가치를 먼저 정하고 나머지가 사채), 어느 쪽인지 확인이 필요하면 두 갈래로 적는다. 투자자 조기상환권은 갚을 금액과 사채 상각후원가를 견줘 차이가 크면 떼어 낸다. 회사가 정하는 제삼자에게 넘길 수 있는 매도청구권은 사채에 넣지 않고 별도 파생상품자산으로 본다(금융감독원 2022.5.3 전환사채 콜옵션 감독지침). 이때 받은 돈에 그 자산의 공정가치를 더한 금액을 사채와 전환권에 나눈다. 전환권이 파생상품인데 그 공정가치가 문서에 없고 시장이자율만 있으면, 사채 몫을 먼저 계산해 나머지를 전환권으로 두고 평가가 따로 필요하다고 적는다. 문단 31처럼 부채요소에 넣는 것은 따로 떼어 넘길 수 없는 콜옵션이다. 문서에 시장이자율이 있으면 만기상환액을 그 이율로 할인해 사채 금액을 계산하고, 발행비용이 있으면 그 몫을 뺀 금액으로 유효이자율을 다시 구해 이자비용을 적는다(시장이자율을 그대로 곱하지 않는다)"}, {"q": "상계요건 동시충족", "ko": "42~50", "pass": "법적 상계권 + 순액결제 의도 모두 충족"}], "1033": [{"q": "기본주당이익의 분자", "ko": "12", "pass": "보통주에 돌아가는 이익만 남긴다. 우선주 배당을 뺀다"}, {"q": "가중평균주식수", "ko": "19, 26", "pass": "유통된 기간으로 가중한다. 무상증자와 분할은 비교기간까지 소급한다"}, {"q": "희석효과", "ko": "31, 33, 36", "pass": "전환사채, 주식선택권이 주당이익을 낮출 때만 넣는다"}], "1034": [{"q": "중간기간의 원칙", "ko": "28", "pass": "연차와 같은 회계정책을 쓰고 연초부터의 누적 기준으로 잰다"}, {"q": "손상과 감액", "ko": "30", "pass": "중간기간에도 연차와 같은 기준으로 인식한다"}, {"q": "계절적 수익", "ko": "37", "pass": "연말에 미리 잡거나 미룰 수 없으면 중간기간에도 그렇게 하지 않는다"}, {"q": "공시할 사건", "ko": "15", "pass": "직전 연차 뒤의 중요한 사건과 거래를 적는다"}], "1036": [{"q": "손상 징후 존재", "ko": "8~17", "pass": "외부·내부 손상 징후 하나 이상 확인"}, {"q": "징후 없이도 매년 볼 자산", "ko": "10", "pass": "이런 자산이 있으면 징후가 없어도 회수가능액을 구한다. 영업권, 비한정 내용연수이거나 아직 쓸 수 없는 무형자산"}, {"q": "회수가능액 결정", "ko": "18~57", "pass": "순공정가치 vs 사용가치 중 높은 금액 산출"}, {"q": "손상차손 인식·배분", "ko": "59~108", "pass": "장부가 > 회수가능액이면 차손 인식·CGU 배분"}, {"q": "영업권 배분(영업권이 있을 때만)", "ko": "80, 104", "pass": "현금창출단위에 나누고 손상은 영업권부터 줄인다"}, {"q": "환입", "ko": "110, 117, 124", "pass": "영업권 손상은 되돌리지 않는다. 다른 자산은 손상이 없었을 때의 장부금액까지만"}], "1037": [{"q": "현재의무와 유출 가능성", "ko": "14~16, 23", "pass": "과거사건으로 의무가 생겼고 돈이 나갈 가능성이 그렇지 않을 가능성보다 높은지. 1심 결과와 법률 의견, 보고기간 뒤에 나온 증거까지 본다. 1심에서 졌어도 최종적으로 질 가능성이 절반을 넘지 않으면 충당부채로 잡지 않고 뒤의 공시 판단으로 넘어간다"}, {"q": "금액", "ko": "36~40, 45~47", "pass": "의무가 하나면 가능성이 가장 높은 금액, 항목이 많으면 기댓값. 다른 결과가 한쪽으로 치우치면 조정한다. 판결로 정해진 지연이자와 결산일까지 더 붙은 이자도 넣고, 결산일 뒤 용역의 대가는 넣지 않는다"}, {"q": "제삼자 변제", "ko": "53~58", "pass": "보험금 등은 의무를 이행하면 받을 것이 거의 확실할 때만 별도 자산으로 잡고 충당부채 금액을 넘지 않는다. 충당부채에서 빼지 않는다"}, {"q": "우발부채와 공시", "ko": "27~30, 85~86, 91~92", "pass": "가능성이 높지 않거나 금액을 못 재면 부채로 잡지 않고, 유출 가능성이 희박하지 않으면 공시한다"}], "1038": [{"q": "정의 1 식별가능성", "ko": "11~12", "pass": "따로 떼어 팔거나 빌려줄 수 있거나, 계약상 권리나 법적 권리에서 생긴 것이면 충족. 용역을 제공받을 뿐이고 용역이 끝난 뒤에도 남는 권리(이용권, 독점권, 소유권, 저작권)를 넘겨받는 조항이 없으면 미충족"}, {"q": "정의 2 통제", "ko": "13~16", "pass": "그 효익을 당사가 확보하고 남이 쓰지 못하게 막을 수 있는지. 권리 귀속, 독점, 배타적 이용, 비밀유지 조항으로 본다. 수익이 날지 불확실하다는 까닭으로 미충족이라고 하지 않는다. 그 불확실성은 값에 이미 들어 있다(25)"}, {"q": "정의 3 미래경제적효익", "ko": "17", "pass": "매출, 원가 절감처럼 앞으로 들어올 효익이 있는지"}, {"q": "인식 요건", "ko": "21~23, 25", "pass": "효익 유입 가능성이 높고 원가를 믿을 만하게 잴 수 있는지. 따로 사 온 자산은 유입 가능성 요건을 늘 채운 것으로 본다(25)"}, {"q": "자산이 아닐 때의 처리", "ko": "10, 68~70", "pass": "앞의 정의나 인식 요건이 하나라도 미충족인 지출에만. 지출이 여럿이면 하나씩 따로 본다. 용역은 제공받는 때, 재화는 이용할 권리를 갖는 때 비용으로 잡는다(69). 제공받기 전에 먼저 낸 돈은 선급금으로 두었다가 제공받은 만큼 비용으로 옮긴다(70). 문단 69와 70을 나눠 적는다"}, {"q": "연구 vs 개발 구분", "ko": "54~67", "pass": "내부에서 개발한 자산만 연구단계(비용)·개발단계(6요건 자산화)를 구분한다. 외부에서 사거나 이용허락을 받은 자산이면 건너뛴다"}, {"q": "취득원가와 상각", "ko": "25~28, 88~99", "pass": "구입가격과 직접 관련 원가로 측정하고, 계약상 권리의 기간을 넘지 않는 내용연수로 상각한다. 매출에 비례한 이용료는 따로 본다"}], "1039": [{"q": "제1039호를 쓸 수 있는지", "ko": "2, 71", "pass": "제1109호를 적용하면서 위험회피회계만 이 기준서를 계속 쓰기로 정했는지. 아니면 제1109호 6장"}, {"q": "적용 요건", "ko": "88", "pass": "지정과 문서화, 높은 위험회피효과를 모두 채우는지. 하나라도 빠지면 파생상품 평가손익은 바로 당기손익"}, {"q": "위험회피 유형", "ko": "86~87", "pass": "공정가치, 현금흐름, 해외사업장순투자 가운데 무엇인지"}, {"q": "처리", "ko": "89~90, 95~98, 102", "pass": "공정가치위험회피는 양쪽 다 당기손익, 현금흐름위험회피는 효과적인 부분만 기타포괄손익"}, {"q": "중단", "ko": "91, 101", "pass": "만기, 매각, 요건 미달, 지정 철회가 있으면 앞으로 중단"}], "1040": [{"q": "투자부동산인지", "ko": "5, 7, 14", "pass": "임대수익이나 시세차익을 얻으려고 가진 부동산인지. 생산, 용역 제공, 관리에 쓰거나 팔려고 가진 것이면 아니다"}, {"q": "일부만 임대할 때", "ko": "10", "pass": "부분별로 따로 팔 수 있으면 나눠 처리하고, 나눌 수 없으면 직접 쓰는 부분이 경미할 때만 전체를 투자부동산으로 본다"}, {"q": "인식과 최초 측정", "ko": "16, 20", "pass": "효익 유입 가능성과 원가 측정이 되면 거래원가를 더한 원가로 잡는다"}, {"q": "이후 측정", "ko": "30, 56", "pass": "공정가치모형과 원가모형 가운데 고른 것을 모든 투자부동산에 쓴다"}, {"q": "용도 변경", "ko": "57", "pass": "용도가 실제로 바뀐 증거가 있을 때만 대체한다. 경영진의 의도만으로는 안 된다"}], "1101": [{"q": "전환일 재무상태표", "ko": "6, 10", "pass": "인식할 것과 지울 것, 다시 분류할 것을 나눠 전환일에 맞춘다"}, {"q": "조정금액", "ko": "11", "pass": "차이는 이익잉여금이나 알맞은 자본 항목에 바로 잡는다"}, {"q": "추정치", "ko": "14", "pass": "오류의 증거가 없으면 그때 쓴 추정과 같게 둔다"}], "1102": [{"q": "결제 방식 분류", "ko": "10, 30, 41~43", "pass": "주식으로 주면 주식결제형. 회사가 현금을 고를 수 있으면 현금을 줄 현재의무(과거 관행, 공표한 방침 등)가 있는지로 가른다"}, {"q": "부여일 공정가치", "ko": "10~12, 16~17", "pass": "주식결제형은 부여일 공정가치로 재고 이후 주가가 변해도 다시 재지 않는다. 현금결제형은 매 보고기간 말에 다시 잰다"}, {"q": "가득조건과 수량", "ko": "15, 19~21A", "pass": "이미 그만둔 사람과 앞으로 그만둘 사람을 뺀다. 근무와 이익 목표는 공정가치가 아니라 가득될 수량에 반영해 매 결산에 고친다. 목표 주가 같은 시장조건은 공정가치에 반영한다"}, {"q": "가득기간 배분", "ko": "7~8, 15", "pass": "인원 × 수량 × 공정가치 × 지난 기간 ÷ 가득기간으로 누적 비용을 구하고 이미 잡은 금액을 뺀다. 주식결제형이면 부여일 공정가치를 쓰고 맞은편은 자본, 현금결제형이면 보고기간 말 공정가치를 쓰고 맞은편은 부채"}, {"q": "취소와 조건변경", "ko": "23, 26~29", "pass": "문서에 변경, 취소, 중도청산이 있을 때만. 근무나 성과 조건을 못 채워 없어지는 몫은 여기가 아니라 수량 추정(19~20)에서 뺀다"}], "1103": [{"q": "사업 정의 충족", "ko": "B7~B12", "pass": "투입요소+과정+산출요소 또는 집중성 테스트 통과"}, {"q": "취득자 식별", "ko": "B13~B18", "pass": "지배기업(취득자) 명확히 식별됨"}, {"q": "이전 대가 측정", "ko": "37~40", "pass": "취득원가 구성 및 측정 기준 올바름"}, {"q": "식별할 수 있는 자산과 부채", "ko": "10, 18", "pass": "영업권과 떼어 취득일 공정가치로. 피취득자 장부에 없던 무형자산도 본다"}, {"q": "영업권과 염가매수", "ko": "32, 34", "pass": "이전대가가 순자산보다 크면 영업권, 작으면 다시 검토한 뒤 당기손익"}, {"q": "조건부 대가와 취득 관련 원가", "ko": "39, 53, 58", "pass": "조건부 대가는 취득일 공정가치. 자문료 같은 취득 관련 원가는 비용"}, {"q": "측정기간(처리가 끝나지 않았을 때만)", "ko": "45", "pass": "취득일부터 1년 안에 잠정금액을 소급해 고친다"}], "1105": [{"q": "매각예정 분류", "ko": "6~8", "pass": "지금 상태로 바로 팔 수 있고, 경영진이 확약했고, 매수자를 찾는 일을 시작했고, 1년 안에 끝날 것으로 보이는지. 하나라도 빠지면 계속 쓰는 자산으로 둔다"}, {"q": "측정", "ko": "15", "pass": "공정가치에서 처분부대원가를 뺀 금액과 장부금액 가운데 작은 금액"}, {"q": "상각 중단", "ko": "25", "pass": "분류한 날부터 감가상각을 멈춘다"}, {"q": "중단영업", "ko": "13, 32", "pass": "별도의 주요 사업계열이나 영업지역이면 중단영업으로 따로 표시한다. 팔지 않고 폐기하는 것은 매각예정이 아니어도 사용을 멈춘 날에 중단영업이 될 수 있다(13)"}], "1107": [{"q": "금융위험 분류 완결", "ko": "31~42", "pass": "신용·유동성·시장위험(환율·이자율·가격) 모두 식별"}, {"q": "익스포저 공시 충분", "ko": "35~36", "pass": "각 위험 노출액·최대손실 공시 여부"}, {"q": "민감도 분석 수행", "ko": "40~41", "pass": "시장위험별 민감도 분석 포함"}], "1108": [{"q": "영업부문인지", "ko": "5", "pass": "수익과 비용이 생기고, 최고영업의사결정자가 성과를 보고, 따로 재무정보가 있는지"}, {"q": "통합할 수 있는지", "ko": "12", "pass": "경제적 특성과 제품, 고객, 유통이 비슷한지"}, {"q": "양적기준", "ko": "13", "pass": "수익, 손익, 자산 가운데 하나라도 10% 이상인지"}], "1109": [{"q": "금융자산 분류(SPPI+사업모형)", "ko": "4.1.1~4.1.5", "pass": "AC/FVOCI/FVTPL 올바르게 결정됨"}, {"q": "최초 측정과 이자", "ko": "5.1.1, 5.4.1", "pass": "처음에는 공정가치로 재고, 상각후원가면 유효이자율로 이자수익을 인식한다. 만기 전 해지로 이자율이 바뀌는 조항도 본다"}, {"q": "손상(ECL) 인식", "ko": "5.5.1~5.5.20", "pass": "상각후원가나 기타포괄손익-공정가치 채무상품일 때만 본다. 신용위험 증가 단계별 12개월/전체기간 ECL 인식. 앞에서 당기손익-공정가치로 분류했으면 항목으로 만들지 않는다"}, {"q": "제거", "ko": "3.2.3~3.2.6", "pass": "만기 상환, 해지, 양도로 받을 권리가 없어지거나 넘어가는 때"}, {"q": "헤지회계(문서에 위험회피 지정이 있을 때만)", "ko": "6.4.1", "pass": "헤지수단·대상 지정 및 요건 충족"}], "1110": [{"q": "지배력 ①: 힘", "ko": "10~14", "pass": "관련 활동을 지시할 능력(의결권·실질 지배권) 존재"}, {"q": "지배력 ②: 변동이익 노출", "ko": "15~16", "pass": "피투자자 변동이익에 노출 또는 권리 보유"}, {"q": "지배력 ③: 힘-이익 연결", "ko": "17", "pass": "힘을 이용해 이익에 영향을 미치는 능력 존재"}, {"q": "연결 범위 확정", "ko": "19~26", "pass": "피지배기업 포함 완결, 면제 여부 검토"}, {"q": "지분 변동과 지배력 상실(있을 때만)", "ko": "23, 25", "pass": "지배력을 유지하면 자본거래, 잃으면 자산과 부채를 제거하고 남은 지분을 공정가치로"}], "1111": [{"q": "공동지배력", "ko": "7", "pass": "관련 활동의 결정에 지배력을 나눠 가진 당사자 전체의 동의가 필요한지"}, {"q": "공동영업과 공동기업", "ko": "14~17", "pass": "자산의 권리와 부채의 의무를 직접 가지면 공동영업, 순자산의 권리만 가지면 공동기업. 별도 회사가 없으면 공동영업이다"}, {"q": "공동영업 처리", "ko": "20", "pass": "내 몫의 자산, 부채, 수익, 비용을 잡는다"}, {"q": "공동기업 처리", "ko": "24", "pass": "투자자산으로 잡고 제1028호 지분법을 쓴다"}], "1112": [{"q": "어떤 지분인지", "ko": "5~6", "pass": "종속기업, 공동약정, 관계기업, 비연결구조화기업 가운데 무엇인지. 적용하지 않는 지분인지"}, {"q": "판단의 공시", "ko": "7", "pass": "지배력, 공동지배력, 유의적인 영향력을 그렇게 본 판단과 가정"}, {"q": "종속기업", "ko": "10, 12", "pass": "비지배지분의 몫과 자산 사용 제약"}, {"q": "공동약정과 관계기업", "ko": "20~21", "pass": "성격, 범위, 재무영향"}, {"q": "비연결구조화기업", "ko": "24, 29", "pass": "지분의 장부금액과 최대 손실 노출"}], "1113": [{"q": "주요 시장 결정", "ko": "16~21", "pass": "거래량 가장 많은(또는 가장 유리한) 시장 식별"}, {"q": "비금융자산의 최고 최선의 사용(부동산, 설비일 때만)", "ko": "27", "pass": "시장참여자가 가장 잘 쓸 때의 가치"}, {"q": "측정기법 선택", "ko": "61~66", "pass": "시장·이익·원가접근법 중 상황에 맞는 기법 선택"}, {"q": "공정가치 서열체계", "ko": "72~90", "pass": "Level 1/2/3 분류 올바름"}], "1114": [{"q": "쓸 자격이 있는지", "ko": "5~6", "pass": "한국채택국제회계기준을 처음 적용하면서 요율규제활동을 하고, 과거 기준에서 규제이연계정을 인식했던 기업만"}, {"q": "인식", "ko": "11, 13", "pass": "과거 회계정책을 이어 쓴다. 새로 인식하려고 정책을 바꿀 수 없다"}, {"q": "표시", "ko": "20~23", "pass": "재무상태표와 손익에서 다른 항목과 따로"}, {"q": "공시", "ko": "27, 30", "pass": "요율규제의 성격과 위험, 재무영향"}], "1115": [{"q": "계약 식별(단계1)", "ko": "9~16", "pass": "당사자 승인·권리·지급조건·상업적 실질 충족"}, {"q": "수행의무 식별(단계2)", "ko": "22~30", "pass": "별도 구별되는 재화·용역 단위로 분리"}, {"q": "거래가격 결정(단계3)", "ko": "47~72", "pass": "변동대가·비현금·반품·금융요소 포함 총 가격 산정"}, {"q": "배분(단계4) + 인식(단계5)", "ko": "73~86, 31~38", "pass": "한 시점 vs 기간 인식 판단. 수행의무가 둘 이상일 때만 개별 판매가격으로 배분하고, 하나면 배분은 건너뛴다(문단 75)"}, {"q": "본인과 대리인(다른 회사가 공급에 끼어 있을 때만)", "ko": "B34~B38", "pass": "고객에게 넘기기 전에 우리가 통제하면 본인으로 총액, 아니면 대리인으로 수수료 순액"}, {"q": "라이선스(지적재산을 쓰게 할 때만)", "ko": "B52~B63", "pass": "접근권이면 기간에 걸쳐, 사용권이면 한 시점. 판매나 사용량에 따른 로열티는 그 판매나 사용이 일어날 때"}, {"q": "반품과 재매입(조건이 있을 때만)", "ko": "B20~B27, B64~B76", "pass": "돌려받을 것으로 보는 몫은 수익이 아니라 환불부채. 우리가 다시 사야 하거나 다시 살 수 있으면(선도, 콜옵션) 고객이 통제하지 못하므로 판매가 아니다. 시간가치를 고려한 재매입가가 판매가보다 낮으면 리스, 같거나 높으면 금융약정(B66~B68). 판매후리스의 일부면 받은 돈은 금융부채. 선수금으로 두었다가 소멸할 때 매출로 바꾸는 것은 금융약정일 때만이다(B69). 고객의 풋옵션만 있으면 행사 유인에 따라 리스, 금융약정, 반품권 있는 판매로 나눈다(B70~B74)"}, {"q": "계약변경(조건을 바꿨을 때만)", "ko": "18~21", "pass": "별도 계약, 앞으로만 조정, 누적 조정 가운데 무엇인지"}, {"q": "계약원가(모집수수료나 이행 준비 원가가 있을 때만)", "ko": "91~99", "pass": "회수될 증분원가는 자산, 1년 이하면 비용으로 할 수 있다"}, {"q": "표시", "ko": "105~108", "pass": "먼저 받은 돈은 계약부채, 조건이 남은 권리는 계약자산"}], "1116": [{"q": "리스 정의 충족", "ko": "9, B9~B31", "pass": "식별되는 자산(B13~B20)이고, 경제적 효익의 대부분을 얻을 권리(B21~B23)와 사용을 지시할 권리(B24~B30)를 모두 가짐"}, {"q": "리스기간", "ko": "18~19", "pass": "해지할 수 없는 기간에, 행사할 것이 상당히 확실한 연장 기간과 행사하지 않을 것이 상당히 확실한 종료 기간을 더한다"}, {"q": "면제 적용 여부", "ko": "5~8", "pass": "단기리스(리스기간 12개월 이하이고 매수선택권 없음, 부록 A 정의) 또는 소액자산 면제 결정. 기간이 빈칸이면 12개월 이하일 때와 넘을 때를 나눠 적는다"}, {"q": "사용권자산·부채 인식", "ko": "22~30", "pass": "리스개시일 현재가치 기준 자산·부채 계상"}, {"q": "이후 측정", "ko": "29~32, 36", "pass": "사용권자산은 감가상각, 리스부채는 이자를 더하고 지급액을 뺀다"}, {"q": "판매 뒤 다시 빌린 거래(있을 때만)", "ko": "98~100", "pass": "넘긴 것이 제1115호의 판매인지. 판매면 남긴 권리 몫만 사용권자산, 아니면 받은 돈은 금융부채"}], "1117": [{"q": "적용 대상과 묶음", "ko": "3, 7, 14, 16", "pass": "제조사 보증처럼 빠지는 계약인지. 포트폴리오와 집합으로 묶는다"}, {"q": "보험계약 정의 충족", "ko": "B2~B30", "pass": "보험위험이 유의적으로 이전되는 계약 여부"}, {"q": "PAA 적용 가능성", "ko": "53~59", "pass": "보장기간 12개월 이하 또는 PAA 중요차이 없음"}, {"q": "계약상 서비스마진(CSM)", "ko": "38~46", "pass": "미래 서비스 이익 CSM 계산·인식 기간 배분"}, {"q": "이후 측정과 손실", "ko": "40, 44, 47", "pass": "잔여보장과 발생사고로 나누고, 손실이 예상되는 집합은 바로 비용"}], "2032": [{"q": "자체 웹 사이트인지", "ko": "1~3", "pass": "스스로 쓰려고 만든 웹 사이트의 내부 지출인지. 하드웨어 구입은 제1016호"}, {"q": "무형자산 인식", "ko": "7~8", "pass": "제1038호 문단 21과 57을 채우는지. 제품 홍보나 광고만 하는 사이트면 효익을 보일 수 없어 비용"}, {"q": "단계별 처리", "ko": "9", "pass": "계획 단계는 비용, 개발 단계는 요건을 채운 지출만 자산, 운영 단계는 비용"}], "2101": [{"q": "무엇이 바뀌었는지", "ko": "3~4", "pass": "지출 추정이나 할인율이 바뀐 것인지, 시간이 지나 늘어난 것인지"}, {"q": "원가모형", "ko": "5", "pass": "부채의 변경을 자산에 더하거나 빼고, 자산보다 많이 줄면 넘는 금액은 당기손익"}, {"q": "할인액 상각", "ko": "8", "pass": "시간이 지나 늘어난 금액은 금융원가"}], "2102": [{"q": "적용 대상", "ko": "3, 5", "pass": "조합원 지분 같은 금융상품인지. 상환을 요구할 권리가 있다는 것만으로 부채가 되지는 않는다"}, {"q": "거절할 권리", "ko": "7", "pass": "조합이 상환을 무조건 거절할 수 있으면 자본"}, {"q": "상환 금지", "ko": "8~9", "pass": "법률이나 정관이 무조건 금지하면 자본. 일정 수준까지만 금지하면 넘는 부분은 부채"}, {"q": "부채의 측정", "ko": "10", "pass": "상환조항의 최대 지급액을 가장 이른 요구일부터 할인한 금액 이상"}, {"q": "배당", "ko": "11", "pass": "자본이면 자본에서 직접, 부채면 비용"}], "2110": [{"q": "중간기간에 영업권 손상을 인식했는지", "ko": "1, 7", "pass": "앞 중간기간에 영업권 손상차손을 잡은 경우만"}, {"q": "환입", "ko": "8", "pass": "되돌리지 않는다"}, {"q": "다른 항목", "ko": "9", "pass": "이 결론을 다른 기준서의 비슷한 상황에 넓혀 쓰지 않는다"}], "2114": [{"q": "경제적효익을 쓸 수 있는지", "ko": "7~12", "pass": "환급이나 미래기여금 절감을 제도규약과 법에 따라 받을 수 있는지. 환급은 무조건적인 권리여야 한다"}, {"q": "환급으로 쓸 수 있는 금액", "ko": "13~15", "pass": "보고기간 말에 돌려받을 권리가 있는 초과적립액에서 관련 원가를 뺀 금액"}, {"q": "기여금 절감으로 쓸 수 있는 금액", "ko": "16~22", "pass": "미래 근무용역에 최소적립요구가 있는지에 따라 나눈다"}, {"q": "최소적립요구로 생기는 부채", "ko": "23~24", "pass": "낸 뒤에 쓸 수 없게 되는 기여금은 의무가 생길 때 부채"}], "2117": [{"q": "적용 대상", "ko": "3~7", "pass": "소유주에게 비현금자산을 무상으로 나누어 주고 같은 종류의 주주를 똑같이 대하는지. 나누기 전후로 같은 당사자가 지배하면 빠진다"}, {"q": "부채 인식", "ko": "10", "pass": "배당이 승인되어 회사에 재량이 없어진 때"}, {"q": "측정", "ko": "11~13", "pass": "나누어 줄 자산의 공정가치. 보고기간 말과 결제일에 다시 재고 변동은 자본"}, {"q": "결제할 때", "ko": "14~15", "pass": "자산 장부금액과의 차이는 당기손익, 따로 표시"}], "2119": [{"q": "적용 대상", "ko": "2~3", "pass": "빚을 없애려고 채권자에게 주식을 준 거래인지. 채권자가 주주로서 행동했거나 처음 조건에 있던 전환이면 빠진다"}, {"q": "주식의 측정", "ko": "6~7", "pass": "발행한 주식의 공정가치. 믿을 만하게 잴 수 없으면 없어진 부채의 공정가치"}, {"q": "차이", "ko": "9", "pass": "부채 장부금액과의 차이는 당기손익"}, {"q": "일부만 없앤 경우", "ko": "8, 10", "pass": "대가를 나누고 남은 부채가 실질적으로 바뀌었는지 본다"}], "2121": [{"q": "의무가 생기는 때", "ko": "8~10", "pass": "법이 정한 납부를 일으키는 활동을 한 때. 계속 영업할 것이라는 이유로 미리 잡지 않는다"}, {"q": "기간에 걸친 의무", "ko": "11~12", "pass": "활동이 기간에 걸치면 나눠 잡고, 기준 금액을 넘어야 생기면 넘은 때 잡는다"}, {"q": "먼저 낸 부담금", "ko": "14", "pass": "아직 의무가 없으면 자산이다"}], "2122": [{"q": "적용 대상", "ko": "4~6", "pass": "외화로 먼저 주거나 받아 비화폐성 선급금이나 계약부채를 잡은 거래인지"}, {"q": "적용할 환율", "ko": "8", "pass": "선급금이나 계약부채를 처음 잡은 날의 환율로 나중의 자산, 비용, 수익을 잡는다"}, {"q": "여러 번 나눠 낸 경우", "ko": "9", "pass": "낸 날마다 따로 정한다"}], "F_concept": [{"q": "자산이나 부채의 정의", "ko": "4.3~4.47", "pass": "과거사건으로 통제하게 된 현재의 경제적자원(자산)이나, 경제적자원을 넘겨야 하는 현재의무(부채)가 있는지. 둘 다 없으면 인식과 측정은 보지 않는다"}, {"q": "수익과 비용", "ko": "4.68~4.72", "pass": "이미 오간 돈이 있는데 자산이나 부채의 정의에 맞지 않으면 수익이나 비용인지"}, {"q": "인식", "ko": "5.6~5.23", "pass": "정의를 채우고, 목적적합한 정보와 충실한 표현을 주는지"}, {"q": "측정", "ko": "6.4~6.76", "pass": "역사적 원가와 현행가치 가운데 어느 것이 맞는지"}, {"q": "제거", "ko": "5.26~5.33", "pass": "자산의 통제를 잃었거나 의무가 없어졌을 때만"}]};
const SPECIAL = {"1038": [{"q": "넘기는 것이 권리 전부인지", "ko": "112", "pass": "기간이 정해졌거나 일부 권리(2차적저작물작성권 등)를 남기면 처분이 아니라 이용허락일 수 있다. 두 갈래로 적는다. 영업으로 만들어 파는 저작물이면 제1115호 수익이 먼저다"}, {"q": "처분일", "ko": "114", "pass": "수령자가 통제하게 되는 날. 계약 효력일이나 대금 지급일과 다를 수 있다"}, {"q": "처분손익과 받을 대가", "ko": "113, 116", "pass": "순매각금액에서 장부금액을 빼 당기손익으로 적고 매출로 적지 않는다. 매출에 비례한 대가는 변동대가로 추정한다. 내부에서 만들어 비용으로 처리했으면 장부금액은 없다"}], "1109": [{"q": "금융부채의 분류와 최초 측정", "ko": "4.2.1, 5.1.1", "pass": "상각후원가로 측정하는 금융부채로 분류하고, 공정가치에서 직접 관련된 거래원가(취급수수료, 담보 설정비와 감정비 등)를 뺀 금액으로 시작한다"}, {"q": "이자비용의 인식", "ko": "5.3.1", "pass": "상각후원가로 후속 측정하고 이자는 유효이자율법(부록 A 정의)으로 인식한다. 연체이자, 이율 변경, 중도상환수수료 조항을 함께 본다. 공장처럼 오래 걸려 짓는 자산에 쓰려고 빌린 돈이면 착공일부터의 이자에서 남는 돈을 맡겨 번 이자를 빼 자산에 얹을 금액까지 계산하고, 이때 이자는 앞에서 구한 유효이자 가운데 공사 기간에 해당하는 금액을 쓰고, 빌린 돈의 일부만 공사에 쓰면 그 몫의 비율을 곱한다. 얹을 금액과 비용으로 남는 금액을 숫자로 적는다. 공사를 멈춘 기간은 비용으로 본다. 꼭 필요한 일시 지연이면 계속 얹는다(제1023호 문단 12, 17, 20~21)"}, {"q": "제거와 조건 변경", "ko": "3.3.1~3.3.3", "pass": "이행, 취소, 만료로 소멸할 때만 제거하고 지급한 대가와의 차액은 당기손익으로 처리한다. 만기 연장과 조건 변경은 실질적인 변경인지 본다. 상계와 기한이익 상실은 없애는 사유가 아니라 표시(제1032호)와 유동 분류(제1001호)의 문제다. 결산일까지 재무비율 같은 약정을 어겨 은행이 바로 갚으라고 할 수 있으면, 결산일까지 12개월 이상 유예를 받지 못한 한 만기와 상관없이 유동부채로 결론을 낸다. 결산일 뒤에 받은 면제로는 바뀌지 않는다(제1001호 문단 72A~75)"}], "1116": [{"q": "리스인지와 요소 분리", "ko": "9, 17", "pass": "식별되는 자산의 사용 통제권을 넘기는지 보고, 관리비나 용역처럼 리스가 아닌 요소가 있으면 제1115호 배분 방법으로 대가를 나눈다"}, {"q": "금융리스와 운용리스 분류", "ko": "61~66", "pass": "소유에 따른 위험과 보상의 대부분을 넘기면 금융리스, 아니면 운용리스"}, {"q": "임대료 수익", "ko": "81~88", "pass": "운용리스면 정액이나 체계적인 기준으로 리스료를 수익으로 인식하고 기초자산은 계속 상각한다. 돌려줄 보증금은 금융부채(제1109호)"}]};

/* ── 여기부터 스킬에서만 쓰는 부분 ── */
const fs = require('fs'), path = require('path');
const S0 = v => v == null ? '' : String(v), key = s => S0(s).replace(/[\s.,!?;:()'"“”‘’…·\-–—~「」『』\[\]|]/g, '');

/* 문단 목록(references/09-paragraph-index.md)을 읽는다. 원문은 들어 있지 않고 번호와 제목뿐이다 */
function loadIndex(file) {
  const ix = {}; let cur = null;
  fs.readFileSync(file || path.join(__dirname, '..', 'references', '09-paragraph-index.md'), 'utf8').split(/\r?\n/).forEach(l => {
    const h = l.match(/^## (\S+) (.+)$/); if (h) { cur = ix[h[1]] = { no:h[1], name:h[2], paras:[], gone:new Set() }; return; }
    const m = cur && l.match(/^- (.*): ([^:]+)$/); if (!m) return;
    m[2].split(' | ').forEach(n => { n = n.trim(); if (m[1] === '삭제된 문단') cur.gone.add(n); else cur.paras.push([n, m[1] === '제목 없음' ? '' : m[1]]); });
  });
  return ix;
}
/* 문단 번호의 차례. 앞 글자(한, B, AG …)가 같을 때만 견준다 */
const rank = n => { const m = S0(n).trim().match(/^(한|[A-Z]*?)\.?(\d+)((?:\.\d+)*)([A-Z]{0,2}\d*)$/); if (!m) return null; const d = m[3].split('.').filter(Boolean).map(Number), z = m[4].split('').reduce((a, c) => a * 40 + (/\d/.test(c) ? +c : c.charCodeAt(0) - 54), 0); return { p:m[1], v:+m[2] * 1e12 + (d[0] || 0) * 1e10 + (d[1] || 0) * 1e8 + z }; };
/* 번호 하나를 찾는다. 돌려주는 값: { ok, gone, title } */
function find(std, ref) {
  const n = S0(ref).replace(/제?\s*\d{4}\s*호|문단|부록/g, '').replace(/[⑴-⒇①-⑳].*$|\(\d+\).*$|\(.\)$/, '').trim(); if (!std || !n) return { ok:false };
  if (std.gone.has(n)) return { ok:false, gone:true, no:n };
  const r = rank(n), hit = std.paras.find(p => p[0] === n) || std.paras.find(p => /[~,/]/.test(p[0]) && p[0].split(/\s*[,/]\s*/).some(x => { const [a, b] = x.split('~').map(rank); return a && r && a.p === r.p && (b ? r.v >= a.v && r.v <= b.v : r.v === a.v); }));
  return hit ? { ok:true, no:n, title:hit[1] } : { ok:false, no:n };
}
/* '68~71, B34' 을 번호로 나눈다. 범위는 양 끝을 본다 */
const ends = s => S0(s).replace(/제?\s*\d{4}\s*호/g, ' ').replace(/\s*[~∼～]\s*/g, '~').split(/[,，·\s]+|와|과|및/).map(x => x.trim()).filter(x => /\d/.test(x)).flatMap(x => { const [a, b] = x.split('~'), pre = (a.match(/^(한|[A-Z]+)/) || [''])[0]; return b && /^\d/.test(b) && pre ? [a, pre + b] : b ? [a, b] : [a]; });
const near = (std, ref) => { const r = rank(ref); return !std || !r ? [] : std.paras.map(p => ({ n:p[0], t:p[1], r:rank(p[0]) })).filter(x => x.r && x.r.p === r.p).sort((a, b) => Math.abs(a.r.v - r.v) - Math.abs(b.r.v - r.v)).slice(0, 3).map(x => x.n + (x.t ? '(' + x.t + ')' : '')); };

/* 글 파일을 읽는다. UTF-8 이 아니면 한글 윈도 글자로 읽는다. PDF 에서 뽑은 영문의 합쳐진 글자(ﬀ, ﬁ, ﬂ …)는 낱글자로 푼다. 그대로 두면 맞게 옮긴 문장이 문서에 없다고 나온다 */
const split = s => s.replace(/[\uFB00-\uFB06]/g, c => c.normalize('NFKC'));
function readText(f) {
  const b = fs.readFileSync(f); if (b.slice(0, 16).toString('latin1').startsWith('<DOCUMENTSAFER')) throw new Error('문서 보안으로 잠긴 파일입니다. 잠금을 풀거나 글을 복사해 txt 로 저장한 뒤 다시 돌려 주세요: ' + f);
  try { return split(new TextDecoder('utf-8', { fatal:true }).decode(b).replace(/^\uFEFF/, '')); } catch (e) { return new TextDecoder('euc-kr').decode(b); }
}
const readJson = f => { const t = readText(f).trim().replace(/^```(?:json)?\s*|\s*```$/g, ''); try { return JSON.parse(t); } catch (e) { throw new Error('답 파일이 JSON 모양이 아닙니다: ' + e.message); } };
const list = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
module.exports = { CALC, GUARD, PICK, sums, GATES, SPECIAL, S0, key, loadIndex, find, ends, near, readText, readJson, list };
