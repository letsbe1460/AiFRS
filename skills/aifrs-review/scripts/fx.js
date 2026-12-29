/* AiFRS © 2026 김지호(Jiho Kim) · CC BY-NC 4.0 */
/* 외화 금액 옆에 원화 약산을 붙인다. 앱과 스킬이 같은 파일을 쓴다(AiFx).
   계약서의 외화 표기는 그대로 두고 뒤에 (KRW 약 ○원) 만 덧붙인다. 원문 인용, 번역, 문서는 건드리지 않는다.
   환율: fawazahmed0 currency-api(CC0, 키 없음), 실패하면 open.er-api. 시장 환율이라 매매기준율과 조금 다르다.
   스킬에서: node scripts/fx.js answer.json  ->  answer 옆에 fx.json 을 만들고 붙일 원화를 적어 준다 */
var AiFx = (function () {
  const UNIT = { JPY:100, VND:100 };   // 고시 단위
  const CUR = [   // [코드, 금액 앞에 오는 표기, 금액 뒤에 오는 표기]. 긴 것(홍콩 달러)이 짧은 것(달러)보다 먼저
    ['HKD', 'HKD|HK\\$', 'HKD|홍콩\\s?달러'],
    ['TWD', 'TWD|NTD|NT\\$', 'TWD|NTD|(?:신\\s?)?(?:대만|타이완)\\s?달러'],
    ['SGD', 'SGD|S\\$', 'SGD|싱가포르\\s?달러'],
    ['AUD', 'AUD|A\\$', 'AUD|호주\\s?달러'],
    ['CAD', 'CAD|C\\$', 'CAD|캐나다\\s?달러'],
    ['USD', 'USD|US\\$|U\\.S\\.\\$|\\$|미화|US\\s?Dollars?', 'USD|US\\s?Dollars?|(?:미국\\s?)?달러|불(?![가-힣])'],
    ['JPY', 'JPY|¥|￥', 'JPY|Yen|円|일본\\s?엔|엔(?![지터진트드])'],
    ['CNY', 'CNY|CNH|RMB|人民币', 'CNY|CNH|RMB|위안(?:화)?|元'],
    ['EUR', 'EUR|€', 'EUR|Euros?|유로(?:화)?'],
    ['GBP', 'GBP|£', 'GBP|(?:영국\\s?)?파운드'],
    ['VND', 'VND|₫', 'VND|₫|베트남\\s?동|동(?![안일시료아산결반])'],
    ['INR', 'INR|₹', 'INR|루피'],
    ['MXN', 'MXN', 'MXN|페소'],
  ];
  const SMALL = { '천':1e3, '백':100, '십':10 };   // 만, 억 앞에 붙는 자리 (3천5백만)
  const MULT = { '조':1e12, '억':1e8, '만':1e4, thousand:1e3, million:1e6, billion:1e9, k:1e3, m:1e6, mn:1e6, bn:1e9, b:1e9, '万':1e4, '亿':1e8, '億':1e8 };
  const NUM = '\\d{1,3}(?:[.,]\\d{3})+(?:[.,]\\d+)?|\\d+(?:[.,]\\d+)?';
  const SCALE = '조|억|만|천|백|십|万|亿|億|thousand|million|billion|mn(?![A-Za-z])|bn(?![A-Za-z])|[kKmMbB](?![A-Za-z])';
  const ONE = `(?:${NUM})(?:\\s?(?:${SCALE})){0,2}`;
  const AMT = `(?:${ONE})(?:\\s?(?:${ONE}))*`;   // 1억 5,000만, 1억 5천만
  const AFTER = '(?!\\s*[\\(（]\\s*(?:KRW|약))(?!\\s*(?:=|당))';
  const TAIL = '(?![A-Za-z])';
  const RE = new RegExp(CUR.map(([c, pre, suf], i) =>
    `(?<p${i}>(?<![A-Za-z])(?:${pre})\\s?(?<pa${i}>${AMT}))|(?<s${i}>(?<![\\d.,])(?<sa${i}>${AMT})\\s?(?:${suf})${TAIL})`).join('|') , 'g');

  function num(tok, cur) {
    // 점 천단위(베트남, 유럽식 1.234.567,89)와 쉼표 천단위를 가른다
    if (/^\d{1,3}(\.\d{3}){2,}(,\d+)?$/.test(tok) || (cur === 'VND' && /^\d{1,3}(\.\d{3})+$/.test(tok)) || /^\d{1,3}(\.\d{3})+,\d+$/.test(tok)) return Number(tok.replace(/\./g, '').replace(',', '.'));
    return Number(tok.replace(/,(?=\d{3}(\D|$))/g, '').replace(',', '.'));
  }
  function value(amt, cur) {
    const re = new RegExp(`(${NUM})((?:\\s?(?:${SCALE})){0,2})`, 'g'), unit = new RegExp(SCALE, 'g'); let m, total = 0, small = 0;
    while ((m = re.exec(amt))) {
      let x = num(m[1], cur), big = 0;
      for (const u of m[2].match(unit) || []) { if (SMALL[u]) x *= SMALL[u]; else big = MULT[u] || MULT[u.toLowerCase()] || 1; }
      if (big) { total += (small + x) * big; small = 0; } else small += x;
    }
    return total + small;
  }
  const comma = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  function won(v) {   // 유효숫자 4자리
    if (v < 10) return comma(Math.round(v * 10) / 10);
    const k = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 3));
    return comma(Math.round(v / k) * k);
  }
  /* 글 안의 외화 금액을 찾는다: [{ at, end, text, cur, amount }] */
  function find(s) {
    const out = []; let m; RE.lastIndex = 0;
    const str = String(s);
    while ((m = RE.exec(str))) {
      const g = m.groups;
      for (let i = 0; i < CUR.length; i++) {
        const whole = g['p' + i] || g['s' + i]; if (!whole) continue;
        const cur = CUR[i][0], amt = g['p' + i] ? g['pa' + i] : g['sa' + i], end = m.index + whole.length;
        // '3동'(건물), '2불' 같은 작은 수는 통화로 보지 않는다
        const v = value(amt, cur);
        if (/(?:동|불)$/.test(whole) && g['s' + i] && v < 1000) break;
        if (!(v > 0) || !new RegExp('^' + AFTER).test(str.slice(end))) break;
        out.push({ at:m.index, end, text:whole, cur, amount:v }); break;
      }
    }
    return out;
  }
  /* rates: { 날짜, 출처, 원:{ USD:1334.1, JPY:8.24(1엔당), ... } } */
  let english = null;   // 스킬은 I18N 이 없어 답의 언어를 직접 알려 준다
  const isEn = () => english !== null ? english : typeof I18N !== 'undefined' && !!I18N.lang && I18N.lang() === 'en';
  const lang = v => { english = v; };
  function note(s, rates, used) {
    if (typeof s !== 'string' || !rates || !rates['원']) return s;
    const hits = find(s); if (!hits.length) return s;
    let out = '', i = 0;
    for (const h of hits) {
      const r = rates['원'][h.cur]; if (!r) continue;
      if (used) { const seen = used.seen || (used.seen = new Set()), k = h.cur + h.amount; if (seen.has(k)) continue; seen.add(k); }
      /* 앱을 영어로 쓰면 병기도 영어로 (그림 안에서 줄이 갈려도 한글이 남지 않게) */
      out += s.slice(i, h.end) + (isEn() ? ` (approx. KRW ${won(h.amount * r)})` : ` (KRW 약 ${won(h.amount * r)}원)`); i = h.end; if (used) used.add(h.cur);
    }
    return out + s.slice(i);
  }
  const SKIP = ['doc', 'file', 'full', 'excerpts', '문서', '근거문장', '번역', '조항', '원문', 'para', 'quotes', 'quote', '환율기준일'];
  function apply(o, rates, used, skip) {
    skip = skip || SKIP;
    if (typeof o === 'string') return note(o, rates, used);
    if (Array.isArray(o)) return o.map(x => apply(x, rates, used, skip));
    if (o && typeof o === 'object' && Object.getPrototypeOf(o) === Object.prototype) { const r = {}; for (const k in o) r[k] = skip.includes(k) ? o[k] : apply(o[k], rates, used, skip); return r; }
    return o;
  }
  function line(rates, used) {
    const list = [...(used || [])].filter(c => rates['원'][c]).map(c => `${c} ${UNIT[c] ? UNIT[c] + '단위 ' : ''}${comma(Math.round(rates['원'][c] * (UNIT[c] || 1) * 100) / 100)}원`);
    if (isEn()) { const L = [...(used || [])].filter(c => rates['원'][c]).map(c => `${c} ${UNIT[c] ? 'per ' + UNIT[c] + ' ' : ''}KRW ${comma(Math.round(rates['원'][c] * (UNIT[c] || 1) * 100) / 100)}`);
      return L.length ? `Exchange rate ${L.join(', ')} (as of ${rates['날짜']}, for reference only). It may differ from the official rate; book amounts use the rate on the transaction date.` : ''; }
    return list.length ? `환율 ${list.join(', ')} (${rates['날짜']} 기준, 참고 환산). 매매기준율과 다를 수 있고, 장부 금액은 거래일 환율로 계산합니다.` : '';
  }
  /* 환율 받기. date 가 지난 날이면 그날, 아니면 최신 */
  async function load(date, get) {
    get = get || (u => fetch(u, { cache:'no-store' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }));
    const past = /^\d{4}-\d{2}-\d{2}$/.test(date || '') && date < new Date().toISOString().slice(0, 10);
    const pack = (usd, day, src) => {
      const krw = usd.krw || usd.KRW, won1 = {};
      for (const [c] of CUR) { const x = c === 'USD' ? 1 : usd[c.toLowerCase()] || usd[c]; if (x && krw) won1[c] = krw / x; }
      if (!won1.USD) throw new Error('원화 환율 없음');
      return { '날짜':day, '출처':src, '원':won1 };
    };
    const tries = [];
    if (past) tries.push([`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${date}/v1/currencies/usd.json`, j => pack(j.usd, j.date, 'currency-api')]);
    tries.push(['https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json', j => pack(j.usd, j.date, 'currency-api')]);
    tries.push(['https://open.er-api.com/v6/latest/USD', j => pack(j.rates, new Date(j.time_last_update_unix * 1000).toISOString().slice(0, 10), 'Rates By Exchange Rate API (open.er-api.com)')]);
    for (let i = 0; i < tries.length; i++) {
      try { const r = tries[i][1](await get(tries[i][0])); if (past && i > 0) r['대신'] = isEn() ? `No rate was received for the transaction date (${date}), so the ${r['날짜']} rate was used` : `거래일(${date}) 환율을 받지 못해 ${r['날짜']} 환율을 썼습니다`; return r; } catch (e) { /* 다음 출처 */ }
    }
    return null;
  }
  return { find, note, apply, line, load, value, won, UNIT, SKIP, lang };
})();
if (typeof module !== 'undefined') module.exports = AiFx;

/* 스킬에서 바로 돌릴 때 */
if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) (async () => {
  const fs = require('fs'), path = require('path'), file = process.argv[2];
  if (!file) { console.error('쓰는 법: node scripts/fx.js answer.json'); process.exit(2); }
  const data = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));
  const hits = []; AiFx.apply(data, { '원':{} }); (function walk(o, k) { if (AiFx.SKIP.includes(k)) return; if (typeof o === 'string') hits.push(...AiFx.find(o)); else if (o && typeof o === 'object') for (const x in o) walk(o[x], x); })(data, '');
  require('./en.js').speak(data); AiFx.lang(data.lang === 'en');
  if (!hits.length) return console.log('외화 금액이 없어 환율을 받지 않았습니다.');
  const rates = await AiFx.load(data['환율기준일']);
  if (!rates) return console.log('환율 확인 필요: 환율을 받지 못했습니다. 원화 금액을 만들지 말고 "환율 확인 필요"라고 적으세요.');
  fs.writeFileSync(path.join(path.dirname(path.resolve(file)), 'fx.json'), JSON.stringify(rates, null, 1));
  const used = new Set(), seen = new Set();
  for (const h of hits) { if (seen.has(h.text)) continue; seen.add(h.text); console.log(AiFx.note(h.text, rates, used)); }
  console.log(AiFx.line(rates, used)); if (rates['대신']) console.log(rates['대신']);
})();
