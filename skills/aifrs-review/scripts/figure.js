/* AiFRS © 2026 김지호(Jiho Kim) · CC BY-NC 4.0 */
/* "거래 구조" 그림. 두 회사를 기둥으로 세우고 오가는 것 1~4줄이 판단과 장부로 이어진다.
   작은 자료를 받아 자리를 한 번 계산하고, 그 자리로 SVG 와 draw.io 파일을 만든다. 배치 규칙과 출처는 references/10-figure.md
   Node 에서는 require, 화면에서는 <script> 로 그대로 쓴다(AiFig). 부품: build(자료), svg(배치), drawio(배치), css, darkVars */
var AiFig = (function () {
  var IC = {
    doc:'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5', box:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9', code:'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14',
    check:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.2l2.8 2.8L16 9.6', loop:'M20 11a8 8 0 0 0-14-4.5L4 8.5M4 4.5v4h4M4 13a8 8 0 0 0 14 4.5l2-2M20 19.5v-4h-4',
    won:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM7.5 9l2 6.5L12 10l2.5 5.5 2-6.5M7 12.2h10', send:'M4 11.5L20 4l-5.5 16-3.2-6.8z', org:'M5 21V5l7-2v18M12 9h7v12M3 21h18M8 8h1M8 12h1M8 16h1M15 13h1M15 17h1'
  };
  var KIND = { '돈':'won', '물건':'box', '용역':'code', '반복':'loop', '문서':'doc', '검수':'check', '통지':'send' };
  var DIR = { '보냄':'out', '받음':'in', '서로':'two', '주고받음':'two' };
  var S = function (v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); };
  var no = function (m) { throw new Error(m); };

  /* ── 글자 폭과 줄바꿈 ── Pretendard 와 맑은 고딕에서 넘치지 않게 조금 넉넉히 잰다(숫자는 Pretendard 굵은 글씨가 넓어 .6) */
  function wid(s, fs, bold) {
    var w = 0, i, c;
    for (i = 0; i < s.length; i++) {
      c = s[i];
      w += /[0-9]/.test(c) ? .6 : /[mwMW]/.test(c) ? .92 : /[A-Z]/.test(c) ? .7 : /[il.,:;'!|]/.test(c) ? .3 : /[a-z]/.test(c) ? .57 : c === ' ' ? .26 : /[()\[\]{}\/\\\-]/.test(c) ? .4 : c === '%' ? .92 : /[+~×=·<>]/.test(c) ? .6 : .96;
    }
    return w * fs * (bold ? 1.04 : 1);
  }
  /* 띄어쓰기로 나눈 덩어리. "20억 원", "12억 원 +" 는 한 덩어리로 묶는다 */
  function units(s) {
    var out = [];
    s.split(' ').forEach(function (t) {
      var p = out[out.length - 1];
      if (p && (/^(\+|·|~|×|=|\/|−|-)$/.test(t) || (/^원([,.)]|은|을|의|씩|만)?$/.test(t) && /[\d억만천]$/.test(p)) || /^(수|것|바)([가-힣]{0,2})$/.test(t) || (/^번([가-힣]{0,2})$/.test(t) && /(^| )한$/.test(p)))) out[out.length - 1] = p + ' ' + t; else out.push(t);
    });
    return out.filter(Boolean);
  }
  /* u 를 n 줄로 나눠 가장 긴 줄이 가장 짧게. 마지막 줄에 한 낱말만 남으면 벌점 */
  function split(u, n, fs, bold, sep, words) {
    var best = null;
    (function go(from, left, lines) {
      if (left === 1) {
        var L = lines.concat([u.slice(from).join(sep)]), w = Math.max.apply(null, L.map(function (l) { return wid(l, fs, bold); })), last = L[L.length - 1];
        /* 한 낱말만 남은 줄이라도 가장 긴 줄의 60%가 넘으면 고른 줄로 본다. 첫 줄도 같이 본다('짓는 / 대로 넘어가나'가 아니라 '짓는 대로 / 넘어가나', 2026-12-29) */
        var lone = function (l) { return l.split(' ').length < 2 && wid(l, fs, bold) < w * .6; };
        var bad = L.length > 1 && ((words >= 3 && (lone(last) || lone(L[0]))) || last.length < 2);
        var score = w + (bad ? 10000 : 0);
        if (!best || score < best.score) best = { lines:L, w:w, bad:bad, score:score };
        return;
      }
      for (var i = from + 1; i <= u.length - left + 1; i++) go(i, left - 1, lines.concat([u.slice(from, i).join(sep)]));
    })(0, n, []);
    return best;
  }
  /* 글자 크기 sizes 를 큰 것부터, 줄 수를 적은 것부터. max(줄 수, 글자 크기) 는 쓸 수 있는 폭. 못 넣으면 null */
  function wrap(s, max, sizes, lines, bold, from) {
    s = S(s); if (!s) return { lines:[], fs:sizes[0] };
    var u = units(s), words = s.split(' ').length, spare = null, i, n, r, fs, W, pass;
    for (pass = 0; pass < 2; pass++) {
      for (i = 0; i < sizes.length; i++) {
        fs = sizes[pass ? sizes.length - 1 - i : i]; var v = u, sep = ' ';   /* 글자에서 끊을 때는 작은 글자부터 */
        if (pass) { /* 띄어쓰기 없는 긴 이름은 글자에서 끊는다 */
          W = max(lines, fs); if (W < fs * 3) continue;
          v = []; units(s).join(' ').split(' ').forEach(function (t) {   /* 괄호 표기와 법인 형태 앞에서 먼저 끊고, 그래도 긴 토막만 글자에서 끊는다 */
            var head = true;
            t.split(/(?=\()|(?=주식회사|유한책임회사|유한회사|홀딩스|테크놀로지|솔루션|시스템즈|코리아)/).forEach(function (g) { var k = Math.ceil(wid(g, fs, bold) / (W * .96)), step = Math.ceil(g.length / k), j; for (j = 0; j < g.length; j += step) { v.push((head ? '' : '\u0001') + g.slice(j, j + step)); head = false; } });
          });
          sep = '\u0002';
        }
        if (v.length > 24) continue;
        for (n = Math.min(from || 1, v.length, lines); n <= Math.min(lines, v.length); n++) {
          r = split(v, n, fs, bold, sep, words);
          if (pass) { r.lines = r.lines.map(function (l) { return l.replace(/\u0002\u0001/g, '').replace(/\u0002/g, ' ').replace(/\u0001/g, ''); }); r.w = Math.max.apply(null, r.lines.map(function (l) { return wid(l, fs, bold); })); }
          if (r.w > max(n, fs)) continue;
          if (!r.bad) return { lines:r.lines, fs:fs };
          if (!spare) spare = { lines:r.lines, fs:fs };
        }
      }
      if (spare) return spare;
    }
    return null;
  }
  var flat = function (w) { return function () { return w; }; };
  /* 로마자 글은 같은 뜻이 길어 한 줄을 더 준다 */
  var more = function (s) { return /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]/.test(S(s)) ? 3 : 4; };
  var pair = function (v) { return Array.isArray(v) ? [S(v[0]), S(v[1])] : [S(v), '']; };
  /* 상자 글. 폭 후보를 좁은 것부터 */
  function box(v, widths, base, pad, size, name) {
    var p = pair(v), i, t, s, w;
    if (!p[0]) no(name + '의 글이 비어 있습니다');
    for (i = 0; i < widths.length; i++) {
      w = widths[i]; t = wrap(p[0], flat(w - pad), size, more(p[0]), true); s = wrap(p[1], flat(w - pad), [12.5, 11.5], more(p[1]));
      if (t && s) return { w:w, h:Math.max(base, 14 + t.lines.length * 18 + s.lines.length * 17), title:t.lines, sub:s.lines, tfs:t.fs, sfs:s.fs, max:w - pad };
    }
    no(name + '의 글이 너무 깁니다: ' + p[0]);
  }
  function diamond(q, single) {
    var sizes = [[160, 96], [176, 110]].concat(single ? [[184, 124]] : []), i, d, k, w, h, r, fsz = [[14.5, 13.5], [14.5, 13.5, 12.5], [13.5, 12.5, 11.5]];
    q = S(q); if (!q) no('판단의 물음이 비어 있습니다');
    /* 로마자 글은 같은 뜻이 글자 수로 두 배쯤 길다. 네 줄과 작은 글씨까지 내려가 담는다 */
    var latin = !/[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]/.test(q), rows_ = latin ? 5 : 3;
    if (latin) { sizes = [[160, 96], [176, 110], [184, 124], [192, 136], [208, 150]]; fsz = [[14.5, 13.5], [13.5, 12.5], [12.5, 11.5], [11.5, 10.5], [11, 10]]; }
    for (i = 0; i < sizes.length; i++) {
      w = sizes[i][0]; h = sizes[i][1];
      var max = function (n, fs) { return w * (1 - ((n - 1) * 9 + fs * .45) / (h / 2)) - 6; };
      r = wrap(q, max, fsz[i], rows_, true, q.length > 7 ? 2 : 1);
      if (r) return { w:w, h:h, lines:r.lines, fs:r.fs, max:r.lines.map(function (l, j) { return w * (1 - (Math.abs(j - (r.lines.length - 1) / 2) * 18 + r.fs * .45) / (h / 2)); }) };
    }
    no('물음이 너무 깁니다(16자 안팎으로): ' + q);
  }

  /* ── 자리 잡기 ── */
  /* 자리. 상대방이 있으면 두 회사 기둥 사이에, 상대방 없는 내부 문서는 지출 상자에서 바로 판단으로 잇는다(2026-12-23 시안 A) */
  var PARTY = { ax:[594, 802], bend:796, end:938, card:940, tag:866, no:[722, 724, 658] }, SOLO = { ax:[368, 576], bend:570, end:744, card:746, tag:640, no:[496, 498, 432] };
  function build(fig, opt) {
    opt = opt || {};
    if (!fig || typeof fig !== 'object') no('그림 자료가 없습니다');
    var F = Array.isArray(fig['흐름']) ? fig['흐름'] : no('흐름이 없습니다');
    if (!F.length) no('흐름이 없습니다');
    var none = function (v) { var n = pair(v)[0]; return !n || /^(없음|해당\s*없음|-)$/.test(n); }, solo = none(fig['상대']) && none(opt.them), G = solo ? SOLO : PARTY;
    /* 판단이 2개 이어지면 화살표가 30~50px 라 예·아니오 표시를 선 위에 올릴 자리가 없다. 표시 폭만큼 그림을 넓힌다 */
    var twoF = F.filter(function (f) { return f && Array.isArray(f['판단']) && f['판단'].length === 2; }), ex1 = 0, ex2 = 0;
    if (twoF.length) {
      ex1 = 40; ex2 = (opt.unsure || []).length || twoF.some(function (f) { return f['판단'].some(function (x) { return x && x['확인']; }); }) ? 46 : 12;
      G = { ax:[G.ax[0], G.ax[1] + ex1], bend:G.bend, end:G.end + ex1 + ex2, card:G.card + ex1 + ex2, no:G.no };
    }
    var P = [], steps = [], y = 8, rows = [], pil = [], add = function (o) { P.push(o); return o; };
    var arrow = function (pts, k, from, to, g, dot) { add({ t:'arrow', pts:pts, k:k, from:from, to:to, g:g, dot:dot }); };
    var tag = function (x, ty, s, k, g) { add({ t:'tag', x:x, y:ty, s:s, k:k, g:g }); };
    var card = function (id, x, cy, b, k, g, icon) { add({ t:'card', id:id, x:x, y:cy - b.h / 2, w:b.w, h:b.h, k:k, g:g, b:b, icon:icon }); };

    /* 당사자는 수에 제한이 없다. 왼쪽 기둥은 거래 상대, 가운데 기둥은 돈을 내거나 받는 주체(보통 우리 회사)다.
       흐름에 "상대"를 적으면 그 회사와의 거래, "주체"를 적으면 우리가 아닌 그 회사의 거래라 우리 판단 없이 그린다 */
    var them = pair(!none(fig['상대']) ? fig['상대'] : [opt.them || '상대방', '']), us = pair(!none(fig['우리']) ? fig['우리'] : ['우리 회사', opt.role || '']);
    var me = { name:us[0], role:us[1] }, first = { name:them[0], role:them[1] }, all = [first];
    var keys = function (v) { return [v, String(v).replace(/\([^)]*\)/g, '')].map(function (x) { return x.replace(/㈜|\(주\)|주식회사|유한회사|[\s()]/g, '').toLowerCase(); }).filter(Boolean); };
    var same = function (a, b) { var B = keys(b); return keys(a).some(function (k) { return B.indexOf(k) >= 0; }); };
    var find = function (v) {
      var p = pair(v); if (none(v)) return null; if (/^(우리\s*회사|우리|당사)$/.test(p[0]) || same(p[0], me.name)) return me;
      var hit = all.filter(function (x) { return same(p[0], x.name); })[0];
      if (!hit) all.push(hit = { name:p[0], role:p[1] }); else if (!hit.role && p[1]) hit.role = p[1];
      return hit;
    };
    var listed = fig['당사자'] || []; if (typeof listed[0] === 'string') listed = [listed];
    listed = [].concat(listed).map(find).filter(Boolean);
    var W = [me], B = [], at = function (list, x) { if (list.indexOf(x) < 0) list.push(x); return list.indexOf(x); };
    var order = F.map(function (f, i) {
      if (!f) no('흐름 ' + (i + 1) + '이 비어 있습니다');
      var who = solo ? me : find(f['주체']) || me, peer = solo ? null : find(f['상대']) || first;
      return { f:f, i:i, who:who, peer:peer, a:at(W, who), b:peer ? at(B, peer) : 0 };
    }).sort(function (x, y) { return x.a - y.a || x.b - y.b || x.i - y.i; });
    /* 거래가 적히지 않은 당사자도 빠뜨리지 않는다 */
    if (!solo) listed.forEach(function (p, k) { if (p !== me && !order.some(function (r) { return r.who === p || r.peer === p; })) order.push({ f:{}, i:F.length + k, who:p, peer:null, idle:true }); });
    /* 우리가 끼지 않은 다른 회사끼리의 거래는 상자로 그리지 않고 그림 아래 목록으로 낸다. 같은 회사 상자가 되풀이되지 않는다(검토 31 B안) */
    var others = [];
    if (!solo && order.some(function (r) { return r.who === me; })) {
      others = order.filter(function (r) { return r.who !== me && !r.idle; });
      order = order.filter(function (r) { return r.who === me || r.idle; });
    }
    var blockOf = function (p) {
      if (p.block) return p.block;
      var t = wrap(p.name, flat(100), [16, 14, 13], 7, true), r = wrap(p.role, flat(100), [12.5, 11.5], 5);
      if (!t || !r) no('회사 이름이 너무 깁니다: ' + p.name);
      p.t = t; p.r = r; return (p.block = 76 + (t.lines.length - 1) * 19 + (r.lines.length ? 21 + (r.lines.length - 1) * 17 : 0) + 6);
    };
    var total = order.reduce(function (n, r) { return n + (r.who === me ? [].concat(r.f['판단'] || []).length : 0); }, 0);
    var ids = { them:0, us:0 }, left = null, mid = null, startL = 8, startM = 8;
    var pillar = function (id, x, top, bottom, p, k) { pil.push({ t:'pillar', id:id, x:x, y:top, w:112, h:bottom - top, k:k, title:p.t.lines, tfs:p.t.fs, sub:p.r.lines, sfs:p.r.fs, block:p.block, max:100 }); };
    /* 한 줄을 놓고, 기둥이 끝나는 줄이면 이름이 들어갈 높이를 채운 뒤 기둥을 세운다 */
    var close = function (k, bottom) {
      var r = order[k], next = order[k + 1], endL = r.peer && (!next || next.peer !== r.peer), endM = !next || next.who !== r.who;
      if (!solo && endL) bottom = Math.max(bottom, startL + blockOf(r.peer) + 24);
      if (!solo && endM) bottom = Math.max(bottom, startM + blockOf(r.who) + 24);
      rows.push({ top:y, bottom:bottom }); y = bottom + 14;
      if (!solo && endL) pillar(left, 4, startL, bottom, r.peer, 'cd');
      if (!solo && endM) pillar(mid, 372, startM, bottom, r.who, r.who === me ? 'nv' : 'cd');
    };

    order.forEach(function (row, k) {
      var f = row.f, i = row.i, prev = order[k - 1];
      if (row.peer && (!prev || prev.peer !== row.peer)) { left = ids.them ? 'them' + ids.them : 'them'; ids.them++; startL = y; }
      if (!prev || prev.who !== row.who) { mid = row.who === me ? 'us' : 'who' + (++ids.us); startM = y; }
      var own = row.who === me && !row.idle && [].concat(f['판단'] || []).length > 0;   // 판단이 없는 당사 줄은 흐름만 보인다
      if (!own) {
        /* 우리가 아닌 당사자의 거래. 우리 장부의 판단이 아니므로 회색 상자로 결과만 둔다 */
        var tail = box(!none(f['결과']) ? f['결과'] : row.idle ? ['흐름 확인 필요', '계약 당사자'] : row.who === me ? ['따로 판단 없음', '흐름만 표시'] : ['당사 처리 아님', '그 회사 장부'], [196, 260, 320], 52, 20, [14.5, 13.5, 12.5], '함께 당사자의 결과'), head = null;
        if (!row.idle) {
          var t2 = wrap(f['무엇'], flat(132), [14.5, 13.5, 12.5], more(f['무엇']), true), u2 = wrap(f['덧'], flat(132), [12.5, 11.5], more(f['덧']));
          if (!t2 || !t2.lines.length || !u2) no('흐름 ' + (i + 1) + '의 무엇, 덧이 비었거나 너무 깁니다');
          head = { w:194, h:Math.max(68, 20 + t2.lines.length * 18 + u2.lines.length * 17), title:t2.lines, sub:u2.lines, tfs:t2.fs, sfs:u2.fs, max:132 };
        }
        var h2 = Math.max(100, (head ? head.h : 0) + 32, tail.h + 32), c2 = y + h2 / 2;
        if (head) {
          var d2 = DIR[S(f['방향'])] || 'out', off2 = d2 === 'two' ? 14 : 0;
          if (d2 !== 'in') arrow([[372, c2 - off2], [119, c2 - off2]], 'line', mid, left, 'co');
          if (d2 !== 'out') arrow([[116, c2 + off2], [370, c2 + off2]], 'line', left, mid, 'co');
          card('f' + i, 147, c2, head, 'cd', 'co', KIND[S(f['종류'])] || 'won');
        }
        arrow([[485, c2], [521, c2]], 'line', mid, 'z' + i, 'co', 0);
        card('z' + i, 524, c2, tail, 'gh', 'co');
        close(k, y + h2); return;
      }
      var D = f && Array.isArray(f['판단']) ? f['판단'] : no('흐름 ' + (i + 1) + '에 판단이 없습니다');
      if (D.length < 1 || D.length > 2) no('판단은 줄마다 1~2개입니다');
      var two = D.length === 2, dir = DIR[S(f['방향'])] || (solo ? 'out' : no('방향은 보냄, 받음, 서로 가운데 하나입니다')), ic = KIND[S(f['종류'])] || 'box';
      var T = wrap(f['무엇'], flat(solo ? 162 : 132), [14.5, 13.5, 12.5], more(f['무엇']), true), U = wrap(f['덧'], flat(solo ? 162 : 132), [12.5, 11.5], more(f['덧']));
      if (!T || !T.lines.length || !U) no('흐름 ' + (i + 1) + '의 무엇, 덧이 비었거나 너무 깁니다');
      var fc = { w:solo ? 224 : 194, h:Math.max(68, 20 + T.lines.length * 18 + U.lines.length * 17), title:T.lines, sub:U.lines, tfs:T.fs, sfs:U.fs, max:solo ? 162 : 132 };
      var base = steps.length;
      var open = false;
      var d = D.map(function (x, j) {
        /* 답이 "아니오"인 판단은 꼬리표와 칸을 바꿔 그린다. 진한 길이 늘 결론이 되게 한다 */
        var neg = /^\s*아니/.test(S(x['답'])) && !x['둘다'], yes = x['예'] && pair(x['예'])[0] ? x['예'] : null, nope = x['아니오'] && pair(x['아니오'])[0] ? x['아니오'] : null;
        var a = neg ? yes : nope;
        var o = { n:base + j + 1, q:diamond(x['물음'], !two), real:!!(a && x['둘다']), x:x, a:a, pick:neg ? nope : yes, lab:neg ? '아니오' : '예', alt:neg ? '예' : '아니오', ak:neg ? 'y' : 'n' };
        var refs = [].concat(x['근거'] || []).map(Number).filter(function (v) { return v > 0; }), bad = !!x['확인'] || (refs.length ? refs.slice(0, 1) /* 여러 단계를 묶은 물음은 첫 단계의 결과를 따른다. 뒤 단계의 확인 필요가 물음의 답을 덮지 않게(2026-12-29) */ : total === opt.total ? [o.n] : []).some(function (v) { return (opt.unsure || []).indexOf(v) >= 0; });
        if (bad) open = true;
        steps.push({ n:o.n, ask:S(x['물음']), title:bad ? '' : S(x['제목']), refs:refs, flow:S(f['무엇']) });
        return o;
      });
      var last = d[d.length - 1], isSplit = !two && last.real;
      if (!last.pick) no('마지막 판단에는 ' + last.lab + ' 결과가 있어야 합니다');
      var res = box(last.pick, [168], isSplit ? 52 : 80, 20, [14.5, 13.5, 12.5], last.lab + ' 결과');
      var res2 = isSplit ? box(last.a, [168], 52, 20, [14.5, 13.5, 12.5], '아니오 결과') : null;
      d.forEach(function (o) {
        if (!o.a || isSplit) return;
        o.no = box(o.a, two ? [156, 184] : [156, 196], two ? 48 : 42, 18, o.real ? [14.5, 13.5, 12.5] : [13.5, 12.5, 11.5], o.alt + ' 결과');
      });
      var dh = Math.max.apply(null, d.map(function (o) { return o.q.h; })), off, cy, bottom;
      if (two) {
        off = Math.max(90, fc.h / 2 + 16, res.h / 2 + 16, dh / 2 + 24); cy = y + off;
        bottom = cy + Math.max.apply(null, [dh / 2 + 20, fc.h / 2 + 20, res.h / 2 + 20].concat(d.map(function (o) { return o.no ? o.q.h / 2 + 44 + o.no.h + 10 : 0; })));
      } else if (isSplit) {
        off = Math.max(72, (res.h + 11 + res2.h) / 2 + 15, dh / 2 + 24, fc.h / 2 + 16); cy = y + off; bottom = cy + off;
      } else {
        off = Math.max(68, dh / 2 + 20, res.h / 2 + 16, fc.h / 2 + 16); cy = y + off;
        bottom = cy + Math.max(dh / 2 + 22, res.h / 2 + 20, fc.h / 2 + 20, last.no ? dh / 2 + 7 + last.no.h + 15 : 0);
      }
      /* 요건을 여럿 따지는 판단은 그 줄 아래에 요건별 충족 여부를 한 줄 깐다. [이름, 1 또는 0] */
      D.forEach(function (x, j) {
        if (!x['요건']) return; var L = [].concat(x['요건']).map(function (r) { return [S(r && r[0]), r && r[1]]; });
        if (L.length > 6 || L.some(function (r) { return !r[0] || r[0].length > (/[\uac00-\ud7a3]/.test(r[0]) ? 8 : 22); })) no('요건은 6개까지, 이름은 8자 안팎입니다');
        add({ t:'reqs', list:L, x:G.ax[0] - 106, y:bottom + 2, g:base + j }); bottom += 38;
      });
      var rowBottom = bottom;

      /* 오가는 것 */
      var g = base, main = ic === 'won' && dir !== 'two' ? 'main' : 'line', up = dir === 'two' ? 14 : 0;
      if (solo) { card('f' + i, 18, cy, fc, 'cd', g, ic); arrow([[244, cy], [G.ax[0] - d[0].q.w / 2 - 3, cy]], 'main', 'f' + i, 'q' + d[0].n, g, 0); } else {
      if (dir !== 'in') arrow([[372, cy - up], [119, cy - up]], dir === 'two' ? 'line' : main, mid, left, g);
      if (dir !== 'out') arrow([[116, cy + up], [370, cy + up]], dir === 'two' ? 'line' : main, left, mid, g);
      card('f' + i, 147, cy, fc, 'cd', g, ic);
      arrow([[485, cy], [G.ax[0] - d[0].q.w / 2 - 3, cy]], 'main', mid, 'q' + d[0].n, g, 0); }
      d.forEach(function (o, j) {
        add({ t:'ask', id:'q' + o.n, cx:G.ax[j], cy:cy, w:o.q.w, h:o.q.h, b:o.q, n:o.n, g:o.n - 1 });
      });
      var r = G.ax[d.length - 1] + last.q.w / 2 + 2, ys = open ? '확인 필요' : last.lab, yk = open ? 'w' : last.lab === '예' ? 'y' : 'n';
      if (two) {
        var a0 = G.ax[0] + d[0].q.w / 2 + 2, b0 = G.ax[1] - d[1].q.w / 2 - 4;
        arrow([[a0, cy], [b0, cy]], 'main', 'q' + d[0].n, 'q' + d[1].n, d[1].n - 1);
        tag((a0 + b0) / 2, cy, d[0].lab, d[0].lab === '예' ? 'y' : 'n', d[1].n - 1);
      }
      if (isSplit) {
        var top = cy - (res.h + 11 + res2.h) / 2, y1 = top + res.h / 2, y2 = top + res.h + 11 + res2.h / 2;
        arrow([[r, cy], [G.bend, cy], [G.bend, y1], [G.end, y1]], 'main', 'q' + last.n, 'r' + i, g);
        arrow([[r, cy], [G.bend, cy], [G.bend, y2], [G.end, y2]], 'main', 'q' + last.n, 'x' + i, g, 0);
        tag((G.bend + G.end) / 2, y1, ys, yk, g); tag((G.bend + G.end) / 2, y2, '아니오', 'n', g);
        card('r' + i, G.card, y1, res, 'nv', g); card('x' + i, G.card, y2, res2, 'nv', g);
      } else {
        g = last.n - 1;
        arrow([[r, cy], [G.end, cy]], 'main', 'q' + last.n, 'r' + i, g);
        tag(Math.min((r + G.end) / 2, G.end - 2 - (ys.length * 12 + 16) / 2), cy, ys, yk, g);   // 화살표 한가운데. 긴 꼬리표는 결과 상자를 덮지 않게
        card('r' + i, G.card, cy, res, 'nv', g);
      }
      d.forEach(function (o, j) {
        if (!o.no) return;
        var x = G.ax[j], low = cy + o.q.h / 2, k = o.real ? 'main' : 'no', ck = o.real ? 'nv' : 'gh', s = o.n - 1, id = 'x' + o.n;
        if (two) {
          arrow([[x, low], [x, low + 44]], k, 'q' + o.n, id, s);
          card(id, x - o.no.w / 2, low + 44 + o.no.h / 2, o.no, ck, s);
          tag(x, low + 19, o.alt, o.ak, s);
        } else {
          var gc = low + 7 + o.no.h / 2;
          arrow([[x, low], [x, gc], [G.no[0], gc]], k, 'q' + o.n, id, s);
          card(id, G.no[1], gc, o.no, ck, s);
          tag(G.no[2], gc, o.alt, o.ak, s);
        }
      });
      close(k, rowBottom);
    });
    if (steps.length > 8) no('판단은 모두 8개까지입니다');

    var end = rows[rows.length - 1].bottom;
    var wide = (solo ? 932 : 1120) + ex1 + ex2, list = [], ly = end + 44;
    others.forEach(function (r) {
      var f = r.f, label = wrap([f['무엇'], f['덧'], none(f['결과']) ? '' : [].concat(f['결과']).map(S).filter(function (v) { return !/^(당사 처리 아님|그 회사 장부|Not our accounting|That company's books)$/.test(v); }).join(' ')].map(S).filter(Boolean).join(' · '), flat(wide - 520), [13, 12, 11], 2);
      var name = function (p) { var t = wrap(p.name, flat(186), [14, 13, 12], 2, true); if (!t) no('회사 이름이 너무 깁니다: ' + p.name); return t; };
      if (!S(f['무엇']) || !label) no('흐름 ' + (r.i + 1) + '의 무엇, 덧이 비었거나 너무 깁니다');
      var a = name(r.who), b = name(r.peer), h = Math.max(42, 27 + label.lines.length * 15, 16 + Math.max(a.lines.length, b.lines.length) * 17);
      list.push({ y:ly, h:h, a:a, b:b, label:label, dir:DIR[S(f['방향'])] || 'out' }); ly += h + 6;
    });
    var trays = rows.map(function (r) { return { t:'tray', x:solo ? 6 : 470, y:r.top, w:(solo ? 920 : 650) + ex1 + ex2, h:r.bottom - r.top }; });
    return { solo:solo, w:wide, h:Math.ceil(list.length ? ly + 4 : end + 16), trays:trays, pillars:pil, prims:P, steps:steps, others:list, top:end + 14 };
  }

  /* ── SVG ── */
  var e = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
  var R = function (v) { return Math.round(v * 10) / 10; };
  /* 모서리를 굴린 꺾은선. close 면 닫힌 도형(마름모) */
  function round(p, r, close) {
    var n = p.length, d = '', i, a, b, c, l1, l2, k, s, t;
    for (i = 0; i < n; i++) {
      b = p[i]; a = p[i - 1] || (close && p[n - 1]); c = p[i + 1] || (close && p[0]);
      if (!a || !c) { d += (i ? 'L' : 'M') + R(b[0]) + ' ' + R(b[1]); continue; }
      l1 = Math.hypot(a[0] - b[0], a[1] - b[1]); l2 = Math.hypot(c[0] - b[0], c[1] - b[1]); k = Math.min(r, l1 / 2, l2 / 2);
      if (!k) { d += (d ? 'L' : 'M') + R(b[0]) + ' ' + R(b[1]); continue; }
      s = [b[0] + (a[0] - b[0]) * k / l1, b[1] + (a[1] - b[1]) * k / l1]; t = [b[0] + (c[0] - b[0]) * k / l2, b[1] + (c[1] - b[1]) * k / l2];
      d += (d ? 'L' : 'M') + R(s[0]) + ' ' + R(s[1]) + 'Q' + R(b[0]) + ' ' + R(b[1]) + ' ' + R(t[0]) + ' ' + R(t[1]);
    }
    return d + (close ? 'Z' : '');
  }
  function T(x, y, s, c, a, fs, max) { return '<text x="' + R(x) + '" y="' + R(y) + '" class="' + c + '"' + (a ? ' text-anchor="' + a + '"' : '') + (fs ? ' style="font-size:' + fs + 'px"' : '') + (max ? ' data-max="' + Math.floor(max) + '"' : '') + '>' + e(s) + '</text>'; }
  var icon = function (n, x, y, s, c) { return '<path class="fi ' + c + '" transform="translate(' + R(x) + ' ' + R(y) + ') scale(' + s / 24 + ')" d="' + IC[n] + '"/>'; };
  var rect = function (x, y, w, h, r, c, f) { return '<rect x="' + R(x) + '" y="' + R(y) + '" width="' + R(w) + '" height="' + R(h) + '" rx="' + r + '" class="' + c + '"' + (f ? ' filter="url(#' + f + ')"' : '') + '/>'; };
  /* 올라온 카드: 그림자 두 겹과 윗면 빛 한 줄 */
  function plate(x, y, w, h, r, k) { return rect(x, y, w, h, r, 'p-' + k, k === 'gh' ? '' : k === 'nv' ? 'fxN' : 'fxC') + (k === 'gh' ? '' : '<path class="hl-' + k + '" d="M' + R(x + r) + ' ' + R(y + .75) + 'H' + R(x + w - r) + '"/>'); }
  function card(o) {
    var x = o.x, y = o.y, w = o.w, h = o.h, b = o.b, k = o.k, m = y + h / 2, out = plate(x, y, w, h, 12, k);
    var first = m - (b.title.length * 18 + b.sub.length * 17) / 2 + 14, tx = o.icon ? x + 52 : x + w / 2, a = o.icon ? '' : 'middle';
    if (o.icon) out += rect(x + 12, m - 15, 30, 30, 8, 'w-' + k) + icon(o.icon, x + 18, m - 9, 18, 'i-' + k);
    b.title.forEach(function (l, i) { out += T(tx, first + i * 18, l, 't1 k-' + k, a, b.tfs === 14.5 && k !== 'gh' ? 0 : b.tfs, b.max); });
    b.sub.forEach(function (l, i) { out += T(tx, first + b.title.length * 18 + i * 17 + (o.icon ? 0 : 1), l, 't2 s-' + k, a, b.sfs === 12.5 ? 0 : b.sfs, b.max); });
    return out;
  }
  function num(x, y, n) { return '<circle class="p-nv" filter="url(#fxS)" cx="' + R(x) + '" cy="' + R(y) + '" r="11"/>' + T(x, y + 4.4, n, 'tn', 'middle'); }
  /* 질문 마름모: 꼭짓점을 굴리고 안쪽에 얇은 테를 한 번 더 */
  function ask(o) {
    var cx = o.cx, cy = o.cy, w = o.w, h = o.h, b = o.b, L = b.lines, P = function (d) { return [[cx, cy - h / 2 + d * h / w], [cx + w / 2 - d, cy], [cx, cy + h / 2 - d * h / w], [cx - w / 2 + d, cy]]; };
    return '<path class="p-qa" filter="url(#fxC)" d="' + round(P(0), 12, 1) + '"/><path class="q-in" d="' + round(P(9), 9, 1) + '"/>' +
      L.map(function (l, i) { return T(cx, cy + (i - (L.length - 1) / 2) * 18 + 6 - (L.length === 1 ? 1 : 0), l, 't1 k-cd', 'middle', b.fs === 14.5 ? 0 : b.fs, b.max[i]); }).join('') + num(cx - w / 4 - 11, cy - h / 4 - 11, o.n);
  }
  /* 화살표: 아래 그림자, 선, 둥근 촉, 출발 고리 */
  function arrow(o) {
    var p = o.pts, k = o.k, n = p.length, z = p[n - 1], a = p[n - 2], l = Math.hypot(z[0] - a[0], z[1] - a[1]), ux = (z[0] - a[0]) / l, uy = (z[1] - a[1]) / l, H = k === 'main' ? 11 : 9, W = k === 'main' ? 6 : 4.6;
    var d = round(p.slice(0, n - 1).concat([[z[0] - ux * (H - 1), z[1] - uy * (H - 1)]]), 12);
    var head = 'M' + R(z[0] - 1.5 * ux) + ' ' + R(z[1] - 1.5 * uy) + 'L' + R(z[0] - ux * H - uy * W) + ' ' + R(z[1] - uy * H + ux * W) + 'L' + R(z[0] - ux * (H - 2.6)) + ' ' + R(z[1] - uy * (H - 2.6)) + 'L' + R(z[0] - ux * H + uy * W) + ' ' + R(z[1] - uy * H - ux * W) + 'Z';
    return (k === 'no' ? '' : '<path class="a-sh" d="' + d + '"/>') + '<path class="a-' + k + '" d="' + d + '"/><path class="h-' + k + '" d="' + head + '"/>' + (o.dot === 0 ? '' : '<circle class="d-' + k + '" cx="' + R(p[0][0]) + '" cy="' + R(p[0][1]) + '" r="3.4"/>');
  }
  function tag(o) { var w = o.s.length * 12 + 16; return rect(o.x - w / 2, o.y - 11, w, 22, 11, 'tg-' + o.k) + T(o.x, o.y + 4.2, o.s, 'tt u-' + o.k, 'middle'); }
  function reqs(o) { return o.list.map(function (r, i) { var x = o.x + i * 100, bad = !r[1]; return rect(x, o.y, 94, 26, 13, bad ? 'rq-w' : 'rq-ok') + T(x + 47, o.y + 17.4, (bad ? '? ' : '✓ ') + r[0], bad ? 'rq-wt' : 'rq-okt', 'middle', 0, 88); }).join(''); }
  function pillar(p) {
    var mid = p.y + p.h / 2, top = mid - p.block / 2 - 8, x = p.x + 56, k = p.k, out = plate(p.x, p.y, p.w, p.h, 18, k) + rect(p.x + 34, top, 44, 44, 12, 'w-' + k) + icon('org', p.x + 43, top + 9, 26, 'i-' + k);
    p.title.forEach(function (l, i) { out += T(x, top + 76 + i * 19, l, 'tb k-' + k, 'middle', p.tfs === 16 ? 0 : p.tfs, p.max); });
    p.sub.forEach(function (l, i) { out += T(x, top + 76 + (p.title.length - 1) * 19 + 21 + i * 17, l, 't2 s-' + k, 'middle', p.sfs === 12.5 ? 0 : p.sfs, p.max); });
    return out;
  }
  var defs = '<defs><linearGradient id="gC" x2="0" y2="1"><stop class="gc1"/><stop offset="1" class="gc2"/></linearGradient><linearGradient id="gN" x2="0" y2="1"><stop class="gn1"/><stop offset="1" class="gn2"/></linearGradient>' +
    '<filter id="fxC" x="-20%" y="-30%" width="140%" height="190%"><feDropShadow class="fs1" dx="0" dy="1" stdDeviation="1"/><feDropShadow class="fs2" dx="0" dy="7" stdDeviation="8"/></filter>' +
    '<filter id="fxS" x="-150%" y="-150%" width="400%" height="450%"><feDropShadow class="fs1" dx="0" dy="1" stdDeviation="1"/><feDropShadow class="fs2" dx="0" dy="3" stdDeviation="3"/></filter><filter id="fxN" x="-20%" y="-30%" width="140%" height="200%"><feDropShadow class="fs1" dx="0" dy="1" stdDeviation="1"/><feDropShadow class="fs3" dx="0" dy="9" stdDeviation="9"/></filter></defs>';
  var seq = 0;
  /* 그림마다 이름을 달리해 한 화면에 여러 장이 있어도 색과 그림자가 섞이지 않게 한다 */
  /* 다른 회사끼리의 거래 목록: 왼쪽 회사, 가운데 무엇과 화살표, 오른쪽 회사 */
  var OTHERS = ['다른 당사자끼리의 거래', '우리 회사가 당사자가 아닌 거래입니다'];
  function others(L) {
    if (!L.others || !L.others.length) return '';
    var names = function (t, x, cy, a) { return t.lines.map(function (l, j) { return T(x, cy + 5 + (j - (t.lines.length - 1) / 2) * 17, l, 'tb k-cd', a, t.fs, 186); }).join(''); };
    return '<g class="co">' + T(8, L.top + 20, OTHERS[0], 'tb k-cd') + T(L.w - 8, L.top + 20, OTHERS[1], 't2 s-cd', 'end') + L.others.map(function (o) {
      var cy = o.y + o.h / 2, ay = o.y + o.h - 12, x1 = 224, x2 = L.w - 224, way = function (p) { return arrow({ pts:p, k:'line', dot:0 }); };
      return rect(6, o.y, L.w - 12, o.h, 10, 'tray') + names(o.a, 24, cy) + names(o.b, L.w - 24, cy, 'end') +
        o.label.lines.map(function (l, j) { return T(L.w / 2, ay - 7 - (o.label.lines.length - 1 - j) * 15, l, 't2 s-cd', 'middle', o.label.fs, L.w - 480); }).join('') +
        (o.dir === 'in' ? '' : way([[x1, ay], [x2, ay]])) + (o.dir === 'out' ? '' : way([[x2, ay], [x1, ay]]));
    }).join('') + '</g>';
  }
  function svg(L) {
    var u = 'x' + (++seq), body = L.trays.map(function (t) { return rect(t.x, t.y, t.w, t.h, 16, 'tray'); }).join('') + L.pillars.map(pillar).join('');
    L.steps.forEach(function (s, i) {
      var mine = L.prims.filter(function (p) { return p.g === i; }), of = function (t, f) { return mine.filter(function (p) { return p.t === t; }).map(f).join(''); };
      body += '<g class="st" data-i="' + i + '">' + of('arrow', arrow) + of('card', card) + of('ask', ask) + of('tag', tag) + of('reqs', reqs) + '</g>';
    });
    var rest = L.prims.filter(function (p) { return p.g === 'co'; });
    if (rest.length) body += '<g class="co">' + rest.filter(function (p) { return p.t === 'arrow'; }).map(arrow).join('') + rest.filter(function (p) { return p.t === 'card'; }).map(card).join('') + '</g>';
    body += others(L);
    var say = (L.solo ? '지출' : '거래 흐름') + '과 회계 판단 그림. 판단 ' + L.steps.length + '가지: ' + L.steps.map(function (s) { return s.n + '. ' + s.ask; }).join(', ');
    return ('<svg class="fx" style="--gc:url(#gC);--gn:url(#gN)" viewBox="0 0 ' + L.w + ' ' + L.h + '" role="img" aria-label="' + e(say) + '">' + defs + body + '</svg>')
      .replace(/#(gC|gN|fxC|fxN|fxS)\b/g, '#$1' + u).replace(/id="(gC|gN|fxC|fxN|fxS)"/g, 'id="$1' + u + '"');
  }

  /* ── draw.io ── 같은 자리를 그대로 옮긴다. 선은 상자에 붙어 있어 상자를 옮기면 따라온다. 그림자와 입체감은 빠진다 */
  function drawio(L) {
    var cells = '', boxes = {}, n = 0, x = function (s) { return e(s).replace(/>/g, '&gt;'); };
    var FONT = 'html=1;whiteSpace=wrap;fontFamily=Pretendard;';
    var V = function (id, val, style, bx, by, bw, bh) { boxes[id] = { x:bx, y:by, w:bw, h:bh }; cells += '<mxCell id="' + id + '" value="' + x(val) + '" style="' + FONT + style + '" vertex="1" parent="1"><mxGeometry x="' + R(bx) + '" y="' + R(by) + '" width="' + R(bw) + '" height="' + R(bh) + '" as="geometry"/></mxCell>'; };
    var label = function (title, sub, color) { return '<b>' + title.map(e).join('<br>') + '</b>' + (sub.length ? '<br><font style="font-size:12px" color="' + color + '">' + sub.map(e).join('<br>') + '</font>' : ''); };
    var LOOK = { cd:['fillColor=#FFFFFF;strokeColor=#D5DAE6;fontColor=#131926;', '#59647C'], nv:['fillColor=#3E66B2;gradientColor=#1C3568;strokeColor=none;fontColor=#FFFFFF;', '#D5E0F8'], gh:['fillColor=#F4F6FA;strokeColor=#A7B0C3;dashed=1;fontColor=#5E6880;', '#5E6880'] };
    L.trays.forEach(function (t, i) { V('t' + i, '', 'rounded=1;arcSize=8;fillColor=#EDF0F6;strokeColor=#E3E7EF;', t.x, t.y, t.w, t.h); });
    L.pillars.forEach(function (p) { V(p.id, label(p.title, p.sub, LOOK[p.k][1]), 'rounded=1;arcSize=14;fontSize=15;' + LOOK[p.k][0], p.x, p.y, p.w, p.h); });
    L.prims.forEach(function (p) {
      if (p.t === 'reqs') p.list.forEach(function (r, i) { V('r' + p.g + 'q' + i, e((r[1] ? '✓ ' : '? ') + r[0]), 'rounded=1;arcSize=50;fontSize=11;strokeColor=none;' + (r[1] ? 'fillColor=#E2F1E7;fontColor=#1D6B43;' : 'fillColor=#FFD84D;fontColor=#101A33;'), p.x + i * 100, p.y, 94, 26); });
      if (p.t === 'card') V(p.id, label(p.b.title, p.b.sub, LOOK[p.k][1]), 'rounded=1;absoluteArcSize=1;arcSize=24;fontSize=' + Math.round(p.b.tfs) + ';' + LOOK[p.k][0], p.x, p.y, p.w, p.h);
      if (p.t === 'ask') { V(p.id, '<b>' + p.b.lines.map(e).join('<br>') + '</b>', 'rhombus;rounded=1;spacing=0;fillColor=#FFFFFF;strokeColor=#23407A;strokeWidth=1.5;fontColor=#131926;fontSize=' + Math.round(p.b.fs) + ';', p.cx - p.w / 2, p.cy - p.h / 2, p.w, p.h); }
    });
    var STROKE = { main:'strokeColor=#23407A;strokeWidth=3;', line:'strokeColor=#7784A0;strokeWidth=2;', no:'strokeColor=#A7B0C3;strokeWidth=2;dashed=1;dashPattern=1 4;' };
    var port = function (id, pt, pre) { var b = boxes[id], c = function (v) { return Math.round(Math.max(0, Math.min(1, v)) * 1000) / 1000; }; return pre + 'X=' + c((pt[0] - b.x) / b.w) + ';' + pre + 'Y=' + c((pt[1] - b.y) / b.h) + ';' + pre + 'Perimeter=0;'; };
    L.prims.forEach(function (p) {
      if (p.t !== 'arrow') return;
      var a = p.pts[0], z = p.pts[p.pts.length - 1];
      cells += '<mxCell id="e' + (++n) + '" style="' + FONT + 'rounded=1;endArrow=block;endFill=1;' + STROKE[p.k] + port(p.from, a, 'exit') + port(p.to, z, 'entry') + '" edge="1" parent="1" source="' + p.from + '" target="' + p.to + '"><mxGeometry relative="1" as="geometry">' +
        (p.pts.length > 2 ? '<Array as="points">' + p.pts.slice(1, -1).map(function (q) { return '<mxPoint x="' + R(q[0]) + '" y="' + R(q[1]) + '"/>'; }).join('') + '</Array>' : '') + '</mxGeometry></mxCell>';
    });
    L.prims.forEach(function (p) {
      if (p.t === 'ask') V('n' + p.n, String(p.n), 'ellipse;fillColor=#23407A;strokeColor=none;fontColor=#FFFFFF;fontStyle=1;fontSize=12;', p.cx - p.w / 4 - 22, p.cy - p.h / 4 - 22, 22, 22);
      if (p.t === 'tag') { var w = p.s.length * 12 + 16; V('g' + (++n), p.s, 'rounded=1;arcSize=50;fontSize=12;' + (p.k === 'w' ? 'fillColor=#FFD84D;strokeColor=none;fontColor=#101A33;' : p.k === 'y' ? 'fillColor=#23407A;strokeColor=none;fontColor=#FFFFFF;' : 'fillColor=#FFFFFF;strokeColor=#D5DAE6;fontColor=#5E6880;'), p.x - w / 2, p.y - 11, w, 22); }
    });
    if (L.others && L.others.length) {
      V('oh', '<b>' + e(OTHERS[0]) + '</b>　' + e(OTHERS[1]), 'text;align=left;verticalAlign=middle;fontSize=13;fontColor=#131926;', 6, L.top + 6, L.w - 12, 22);
      L.others.forEach(function (o, i) {
        var mark = o.dir === 'in' ? ' ← ' : o.dir === 'two' ? ' ↔ ' : ' → ';
        V('o' + i, '<b>' + e(o.a.lines.join(' ')) + '</b>' + mark + '<b>' + e(o.b.lines.join(' ')) + '</b>　' + e(o.label.lines.join(' ')), 'rounded=1;arcSize=20;align=left;spacingLeft=14;fontSize=13;fillColor=#EDF0F6;strokeColor=#E3E7EF;fontColor=#131926;', 6, o.y, L.w - 12, o.h);
      });
    }
    return '<!-- AiFRS, 김지호(Jiho Kim), © 2026 --><mxfile host="AiFRS" agent="AiFRS © 2026 김지호(Jiho Kim)"><diagram name="거래 흐름" id="aifrs"><mxGraphModel grid="1" gridSize="10" page="0"><root><mxCell id="0"/><mxCell id="1" parent="0"/>' + cells + '</root></mxGraphModel></diagram></mxfile>\n';
  }

  /* 밝은 화면 색, 어두운 화면 색. 앱처럼 data-theme 로 바꾸는 곳은 darkVars 를 따로 건다 */
  var lightVars = '--k1:#fff;--k2:#F5F7FB;--ke:rgba(20,32,60,.13);--kh:#fff;--ki:#131926;--ks:#59647C;--kw:#E9EEF8;--kc:#2B4C8C;--n1:#3E66B2;--n2:#1C3568;--nh:rgba(255,255,255,.42);--ns:#D5E0F8;--tr:#EDF0F6;--te:rgba(20,32,60,.06);--ln:#7784A0;--mn:#23407A;--gh:#F4F6FA;--ge:#A7B0C3;--gt:#5E6880;--fs:#1B2C54;--o1:.10;--o2:.13;--o3:.34;--ok:#1D6B43;--okb:#E2F1E7';
  var darkVars = '--k1:#2A3347;--k2:#1F2738;--ke:rgba(232,235,243,.15);--kh:rgba(255,255,255,.18);--ki:#E8EBF3;--ks:#A6AFC4;--kw:rgba(157,184,242,.15);--kc:#A9C1F5;--n1:#466CBC;--n2:#294A8C;--nh:rgba(255,255,255,.46);--ns:#DDE7FF;--tr:rgba(255,255,255,.035);--te:rgba(255,255,255,.06);--ln:#7C879F;--mn:#9DB8F2;--gh:rgba(255,255,255,.025);--ge:#59637A;--gt:#A0A9BD;--fs:#000;--o1:.28;--o2:.32;--ok:#85D2A7;--okb:rgba(124,203,156,.15);--o3:.45';
  var css = '.fx{' + lightVars + ';display:block;width:100%;height:auto;overflow:visible;font-family:"Pretendard","Noto Sans KR","Malgun Gothic",sans-serif}@media screen and (prefers-color-scheme:dark){.fx{' + darkVars + '}.fx .u-y{fill:#101A33}}' +
    '.fx text{letter-spacing:-.01em}.fx .t1{font-size:14.5px;font-weight:600}.fx .t2{font-size:12.5px;font-weight:400}.fx .tb{font-size:16px;font-weight:700}.fx .tt{font-size:12px;font-weight:600}.fx .tn{font-size:12.5px;font-weight:700;fill:#fff}' +
    '.fx .k-cd{fill:var(--ki)}.fx .s-cd{fill:var(--ks)}.fx .k-nv{fill:#fff}.fx .s-nv{fill:var(--ns)}.fx .k-gh,.fx .s-gh{fill:var(--gt)}.fx .k-gh{font-weight:500;font-size:13.5px}' +
    '.fx .p-cd,.fx .p-qa{fill:var(--gc);stroke:var(--ke);stroke-width:1}.fx .p-nv{fill:var(--gn);stroke:none}.fx .p-gh{fill:var(--gh);stroke:var(--ge);stroke-width:1.1;stroke-dasharray:4 3.5}' +
    '.fx .p-qa{stroke:var(--mn);stroke-width:1.5}.fx .q-in{fill:none;stroke:var(--mn);stroke-opacity:.2;stroke-width:1}.fx .hl-cd{stroke:var(--kh);stroke-width:1.2;fill:none}.fx .hl-nv{stroke:var(--nh);stroke-width:1.2;fill:none}' +
    '.fx .w-cd{fill:var(--kw)}.fx .w-nv{fill:rgba(255,255,255,.17)}.fx .fi{fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}.fx .i-cd{stroke:var(--kc)}.fx .i-nv{stroke:#fff}' +
    '.fx .gc1{stop-color:var(--k1)}.fx .gc2{stop-color:var(--k2)}.fx .gn1{stop-color:var(--n1)}.fx .gn2{stop-color:var(--n2)}.fx .fs1{flood-color:var(--fs);flood-opacity:var(--o1)}.fx .fs2{flood-color:var(--fs);flood-opacity:var(--o2)}.fx .fs3{flood-color:var(--fs);flood-opacity:var(--o3)}' +
    '.fx .tray{fill:var(--tr);stroke:var(--te)}.fx [class^=a-]{fill:none;stroke-linecap:round;stroke-linejoin:round}.fx .a-sh{stroke:var(--fs);stroke-width:4;stroke-opacity:.07;transform:translateY(2.5px)}.fx .a-line{stroke:var(--ln);stroke-width:1.9}.fx .a-main{stroke:var(--mn);stroke-width:3}.fx .a-no{stroke:var(--ge);stroke-width:1.7;stroke-dasharray:1 5}' +
    '.fx [class^=h-]{stroke-linejoin:round;stroke-width:2}.fx .h-line{fill:var(--ln);stroke:var(--ln)}.fx .h-main{fill:var(--mn);stroke:var(--mn)}.fx .h-no{fill:var(--ge);stroke:var(--ge)}.fx [class^=d-]{fill:var(--k1);stroke-width:1.8}.fx .d-line{stroke:var(--ln)}.fx .d-main{stroke:var(--mn)}.fx .d-no{stroke:var(--ge)}' +
    '.fx .tg-n{fill:var(--k1);stroke:var(--ke)}.fx .u-n{fill:var(--gt)}.fx .tg-y{fill:var(--mn)}.fx .u-y{fill:#fff}.fx .tg-w{fill:#FFD84D}.fx .u-w{fill:#101A33}.fx .rq-ok{fill:var(--okb)}.fx .rq-okt{font-size:11.5px;font-weight:600;fill:var(--ok)}.fx .rq-w{fill:#FFD84D}.fx .rq-wt{font-size:11.5px;font-weight:700;fill:#101A33}';

  return { build:build, svg:svg, drawio:drawio, css:css, darkVars:darkVars };
})();
if (typeof module !== 'undefined') module.exports = AiFig;
