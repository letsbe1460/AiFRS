/* AiFRS © 2026 김지호(Jiho Kim) · CC BY-NC 4.0 */
/* 영어로 물은 검토의 조서: 화면에 보이는 라벨과 기준서 이름만 영어로 바꾼다. answer.json 의 판정값(충족, 확인 필요 등)은 검사 코드가 읽으므로 그대로 둔다 */
'use strict';
const std = n => { n = +n; return n > 1000 && n < 1100 ? 'IAS ' + (n - 1000) : n > 1100 && n < 1200 ? 'IFRS ' + (n - 1100) : n > 2000 && n < 2100 ? 'SIC-' + (n - 2000) : n > 2100 && n < 2200 ? 'IFRIC ' + (n - 2100) : 'K-IFRS ' + n; };
/* 긴 문구는 어디에 있든 바꾼다 */
const LONG = [
  ['번역의 숫자가 원문과 다를 수 있습니다. 원문을 확인해 주세요.', 'Figures in the translation may differ from the source. Check the original.'],
  ['그림은 옆으로 밀어 볼 수 있습니다', 'Scroll sideways to see the whole figure'], ['그림. 좁은 화면에서는 옆으로 밀어 볼 수 있습니다', 'Figure. Scroll sideways on a narrow screen'],
  ['그림의 ₩는 돈, 상자는 물건이나 권리, &lt;/&gt;는 용역이며 화살표는 받는 쪽을 가리킵니다.', 'In the figure the ₩ mark is money in any currency, a box is goods or a right, &lt;/&gt; is a service, and arrows point to the recipient.'],
  ['충족은 요건을 채움, 미충족은 채우지 않아 다른 처리로 감, 확인 필요는 자료에 없는 사실이 있음을 뜻합니다.', 'Met: the criterion is satisfied. Not met: another treatment applies. To confirm: a fact is missing from the document.'],
  ['답에서 다루지 않은 금액', 'Amounts in the document not covered by the answer'], ['이 문서로 정할 것', 'Question to decide'], ['거래를 이렇게 읽었습니다', 'How the transaction was read'],
  ['그 밖에 따진 것', 'Other points considered'], ['다른 기준서에서 챙길 것', 'Related requirements in other standards'], ['함께 챙길 것</', 'Related requirements</'], ['일이 생기면 달라지는 것', 'What would change if events occur'],
  ['답이 서려면 맞아야 하는 것', 'Facts this answer depends on'], ['판단 순서', 'Steps of judgement'], ['항목별 처리', 'Treatment by item'], ['계산한 값', 'Calculated amounts'], ['대조 결과', 'Verification'],
  ['고칠 것은 없습니다.', 'No issues found.'], ['고칠 것이 ', 'Issues to fix: '], ['건 있습니다.', ''], ['재무보고를 위한 개념체계', 'Conceptual Framework'], ['중요성에 대한 판단', 'Making Materiality Judgements'],
  ['계산표의 금액 ', 'Sets of amounts in the calculation table computed by program: '], ['묶음은 프로그램이 계산했습니다. ', '. '], ['문단 번호 ', 'Checked paragraph numbers: '], ['개, 옮긴 문장 ', ', quoted sentences: '], ['개, 산식 ', ', formulas: '], ['개를 기준서 문단 목록과 문서에 맞춰 보았습니다. ', ', against the paragraph index and the document. '],
  ['AiFRS 스킬로 만든 검토 초안입니다. 번호와 문장, 산식이 맞는지만 기계로 대조했고 회계 결론은 담당자가 확인해야 합니다. 기준서는 시행일과 개정 여부를 원문에서 함께 확인하세요.', 'Draft review produced with the AiFRS skill. Only paragraph numbers, quotes and formulas were checked by program; the accounting conclusion needs your own review. Confirm effective dates and amendments in the standards.'],
  ['AiFRS 검토 조서', 'AiFRS review workpaper'], ['김지호(Jiho Kim)', 'Jiho Kim'],
  ['고객과의 계약에서 생기는 수익', 'Revenue from Contracts with Customers'], ['」 기준 검토', '」 review'], ['근거는 위 ', 'See the basis in item '], ['번에 함께 적었습니다.', ' above.'],
  ['고르지 않은 처리', 'Alternative not chosen'], ['고르지 않은 견해', 'View not chosen'], ['고른 처리', 'Treatment chosen'], ['까닭과 근거', 'Reason and basis'], ['돈의 방향', 'Direction of payment'], ['계약·거래 상태', 'Status'], ['따진 것', 'Point considered'],
  ['따로 판단 없음', 'No separate judgement'], ['흐름만 표시', 'Flows only'], ['당사 처리 아님', 'Not our accounting'], ['함께 당사자의 결과', 'Outcome for both parties'], ['그 회사 장부', "That company's books"],
  ['계약 당사자', 'Contracting parties'], ['거래 구조', 'Transaction structure'], ['거래 흐름과 회계 판단 그림. 판단 ', 'Transaction flow and accounting judgments. Judgments: '], ['지출과 회계 판단 그림. 판단 ', 'Outlays and accounting judgments. Judgments: '], ['거래 흐름', 'Transaction flow'], ['다른 당사자끼리의 거래', 'Dealings between other parties'], ['우리 회사가 당사자가 아닌 거래입니다', 'Our company is not a party to these'], ['[확인 필요]', '[To confirm]']];
/* 짧은 라벨은 글 한 덩어리가 통째로 그 말일 때만 바꾼다(문서에서 옮긴 한국어를 건드리지 않게) */
const SHORT = { '기타':'Other', '투자자':'Investor', '발행자':'Issuer', '채무자':'Debtor', '작성':'Prepared by', '검토':'Reviewed by', '검토조서':'Review workpaper', '기준서':'Standard', '문서':'Document', '판단':'Judgement', '결과':'Outcome', '쟁점':'Issue', '까닭':'Reason', '조항':'Clause', '근거':'Basis', '근거문장':'Source sentence',
  '단계':'Step', '금액':'Amount', '문장':'Sentence', '번역':'Translation', '표시방법':'Presentation', '전제':'Assumption', '바뀌는 경우':'What would change it', '바뀌는경우':'What would change it',
  '확인 필요':'To confirm', '충족':'Met', '미충족':'Not met', '적용':'Applied', '처리':'Treatment', '최종처리':'Conclusion', '빠진금액':'Uncovered amounts', '거래구조':'Transaction structure',
  '본것':'Checked', '인용':'Quotes', '산식':'Formulas', '고칠것':'Issues', '예':'Yes', '아니오':'No', '답':'Answer', '둘다':'Both', '물음':'Question', '제목':'Title', '요건':'Criteria', '지출':'Outlay',
  '돈':'Money', '물건':'Goods', '용역':'Service', '반복':'Recurring', '검수':'Inspection', '통지':'Notice', '보냄':'Sends', '받음':'Receives', '서로':'Mutual', '주고받음':'Exchange',
  '상대':'Counterparty', '상대방':'Counterparty', '우리':'Our company', '우리 회사':'Our company', '당사자':'Parties', '흐름':'Flow', '확인':'Check', '주체':'Actor' };
/* answer.json 의 고정 값(검사 코드가 읽는다). 칸 전체이거나 ', 역할'로 붙은 끝부분만 바꾼다 */
const CODE = { '보조금 수령자':'Grant recipient', '투자자':'Investor', '채무자':'Debtor', '채권자':'Creditor', '발행자':'Issuer', '매도자':'Seller', '매수자':'Buyer', '판매자':'Seller', '임차인':'Lessee', '임대인':'Lessor', '차입자':'Borrower', '대여자':'Lender', '보험자':'Insurer', '보험계약자':'Policyholder', '수탁자':'Trustee', '위탁자':'Consignor', '라이선서':'Licensor', '라이선시':'Licensee', '중개인':'Intermediary', '인수자':'Acquirer', '양도인':'Transferor', '양수인':'Transferee', '고용주':'Employer', '기타':'Other', '해당없음':'Not applicable', '공급자':'Supplier', '고객':'Customer', '구매자':'Buyer', '이용자':'User', '대리인':'Agent', '본인':'Principal', '리스이용자':'Lessee', '리스제공자':'Lessor',
  '당사 수취':'We receive payment', '당사 지급':'We pay', '해당 없음':'Not applicable', '없음':'None', '체결':'Signed', '미체결':'Not yet signed', '거래 완료':'Transactions completed', '검토 중':'Under review', '검토중':'Under review', '초안':'Draft',
  '핵심':'Key point', '거래형':'Transaction', '투자':'Investment' };
const WORD = /(\s*)([가-힣][가-힣 ]*[가-힣]|[가-힣])(\s*)/;
/* 기준서 이름은 두 색인의 머리말로 맞춘다. 「무형자산」 → Intangible Assets */
let NAMES = null;
function names() {
  if (!NAMES) {
    const pick = f => { const o = {}; for (const m of require('fs').readFileSync(require('path').join(__dirname, '..', f), 'utf8').matchAll(/^## (\d{4}) (.+?)\s*$/gm)) o[m[1]] = m[2]; return o; };
    const k = pick('references/09-paragraph-index.md'), e = pick('en/references/09-paragraph-index.md'); NAMES = {};
    for (const n in k) if (e[n]) NAMES[k[n]] = e[n].replace(/^(?:IAS|IFRS|SIC-|IFRIC) ?\d+\s*/, '');
  }
  return NAMES;
}
/* 금액 뒤의 '원'은 KRW 로. 다른 한글이 섞인 글(문서에서 옮긴 한국어 문장)은 그대로 둔다 */
const money = s => s.replace(/((?:KRW|₩)\s*)?(-?\d[\d,]*)\s*원(?![가-힣])/g, 'KRW $2');   // 앞에 이미 KRW 를 적었으면 겹치지 않게
/* 계산표의 정해진 칸 이름 */
const CALC_EN = { '기말장부금액':'closing carrying amount', '당기이자':'interest this period', '당기지급액':'paid this period', '당기표면이자':'coupon interest this period', '미지급이자':'accrued interest', '유동금액':'current portion', '비유동금액':'non-current portion', '상각액':'amortisation', '시작일지급':'paid at start', '당기금액':'up to the reporting date', '남은금액':'after the reporting date', '당기개월':'months to the reporting date', '전체개월':'total months', '당기일수':'days to the reporting date', '전체일수':'total days', '현재가치':'present value', '차액':'difference', '이자':'interest', '기간이자':'interest for the period', '최초금액':'opening amount', '상환':'repayment', '지급합계':'total payments', '장부금액':'carrying amount', '지급':'payment', '일수':'days', '연이율':'annual rate', '기간이율':'period rate', '유효이자율':'effective interest rate' };
function en(html) {
  let s = String(html);
  LONG.forEach(([a, b]) => { s = s.split(a).join(b); });
  s = s.replace(/「([^」<]+)」/g, (m, t) => names()[t.trim()] || (/[가-힣]/.test(t) ? m : t));
  s = s.replace(/제\s?(\d{4})호/g, (m, n) => std(n)).replace(/((?:IAS|IFRS|SIC-|IFRIC) ?\d+)\s*문단\s*/g, '$1 para ').replace(/(>)문단\s+/g, '$1para ');
  s = s.replace(/>([^<>]+)</g, (m, t) => { const x = WORD.exec(t); return x && x[0] === t && SHORT[x[2]] !== undefined ? '>' + x[1] + SHORT[x[2]] + x[3] + '<' : m; });
  s = s.replace(/>([^<>]+)</g, (m, t) => {
    if (CODE[t.trim()]) return '>' + CODE[t.trim()] + '<';
    const c = /^(.*), ([가-힣 ]+)$/.exec(t); return c && CODE[c[2]] && !/[가-힣]/.test(c[1]) ? '>' + c[1] + ', ' + CODE[c[2]] + '<' : m;
  });
  s = s.replace(/>([^<>]+)</g, (m, t) => /[\dA-Z]~[A-Z]*\d/.test(t) && !/[가-힣]/.test(t) ? '>' + t.replace(/([\dA-Z])~(?=[A-Z]*\d)/g, '$1 to ') + '<' : m);   // 문단 범위의 물결표
  s = s.replace(/\(차\)/g, 'Dr').replace(/\(대\)/g, 'Cr').replace(/((?:>|&gt;)\s*)공제(?=\s*(?:-|:|<|&lt;|\d|[A-Z$€¥£]))/g, '$1Deducted').replace(/KRW 약 ([\d,]+)원/g, 'approx. KRW $1');   // 분개와 그림의 정해진 말
  s = s.replace(/>([^<>]+)</g, (m, t) => /원/.test(t) && !/[가-힣]/.test(money(t)) ? '>' + money(t) + '<' : m);
  /* 그림의 정해진 말과 영어 문장에 붙은 한글 병기 */
  s = s.replace(/(>|&gt;)우리 회사(<|&lt;)/g, '$1Our company$2').replace(/\(확인 전\)/g, '(to confirm)').replace(/흐름 확인 필요/g, 'Flow to confirm');
  s = s.replace(/>([^<>]+)</g, (m, t) => { const u = t.replace(/\(\s*[가-힣][가-힣 ]*,\s*/g, '(').replace(/\s*\(\s*[가-힣][가-힣 ]*\)/g, ''); return u !== t && !/[가-힣]/.test(u) ? '>' + u + '<' : m; });
  s = s.replace(/&gt;([^&<>]+)&lt;/g, (m, t) => SHORT[t.trim()] !== undefined ? '&gt;' + SHORT[t.trim()] + '&lt;' : m);   // draw.io 안의 글
  s = s.replace(/value="([^"]+)"/g, (m, t) => SHORT[t] !== undefined ? 'value="' + SHORT[t] + '"' : m).replace(/(Judgments: \d+)가지: /g, '$1. ');
  return s.replace('<html lang="ko">', '<html lang="en">');
}
/* 점검·계산 코드가 찍는 문장. 영어로 물은 검토(answer.json lang=en)에서는 화면 출력도 영어다. {} 는 그대로 옮기는 값 */
const SAY = [
  ['{}: 제{}호는 이 스킬의 목록에 없는 기준서입니다. 원문으로 직접 확인하세요.', '$1: $2 is not in this skill\'s list. Check the official text.', 2],
  ['{}: 제{}호 문단 {}은 삭제된 문단입니다.', '$1: paragraph $3 of $2 has been deleted.', 2],
  ['{}: 제{}호에 문단 {}이 없습니다. 가까운 번호는 {}입니다.', '$1: $2 has no paragraph $3. Nearby numbers: $4.', 2],
  ['{}: 제{}호에 문단 {}이 없습니다.', '$1: $2 has no paragraph $3.', 2],
  ['{}: 제{}호 문단 {}의 제목은 "{}"입니다. "{}"이라고 적었으니 번호와 내용을 다시 맞춰 보세요.', '$1: the heading of $2 paragraph $3 is "$4" but you wrote "$5". Recheck the number and content.', 2],
  ['{}: 옮긴 문장이 너무 짧아 맞춰 볼 수 없습니다. "{}"', '$1: the quoted sentence is too short to verify. "$2"'],
  ['{}: 문서에 없는 문장을 옮겼습니다. "{}"', '$1: this quoted sentence is not in the document. "$2"'],
  ['{}: 산식이 맞지 않습니다. "{}"은 다시 계산하면 {}입니다.', '$1: the formula is wrong. "$2" recalculates to $3.'],
  ['{}: 계산하지 않은 자리가 남았습니다. calc.js 를 먼저 돌리세요.', '$1: an amount is still not calculated. Run calc.js first.'],
  ['{}: 분개의 차변 {}과 대변 {}이 다릅니다.', '$1: debit $2 and credit $3 of the journal entry differ.'],
  ['판단 순서나 최종 처리가 비어 있습니다.', 'The judgement steps or the conclusion are empty.'],
  ['금액 단위: 문서에서 원이 아닌 통화로 적은 금액({})을 \'원\'으로 적었습니다. 문서의 단위를 그대로 적으세요.', 'Currency: amounts the document states in another currency ($1) are written in won. Keep the document\'s unit.'],
  ['앞의 판단에서 요건이 미충족인데, 최종 처리는 그 기준서의 자산이나 부채, 수익으로 잡는다고 적었습니다.', 'A criterion is Not met above, yet the conclusion recognises an asset, liability or revenue under that standard.'],
  ['판단 순서 {}: 충족이라고 했지만 문서에서 옮긴 문장이 확인되지 않아 보고서에는 확인 필요로 나옵니다. 근거 문장을 바로잡거나 결과를 고치세요.', 'Step $1: marked Met, but the quoted sentence is not in the document, so the report shows To confirm. Fix the quote or the outcome.'],
  ['두 견해가 같거나 버린 까닭이 없어 보고서에 싣지 않습니다.', 'The two views are the same or no reason for rejection is given, so they are left out of the report.'],
  ['{}: [확인 필요]를 붙였지만 문서에 무엇이 없는지 적지 않았습니다. 없는 사실의 이름을 적거나 결론을 내세요.', '$1: marked to be confirmed without naming the missing fact. Name it or state a conclusion.'],
  ['글의 {}원이 계산값 {}원과 조금 다릅니다. 계산값을 쓰려면 {} 자리로 적으세요.', 'KRW $1 in the text differs slightly from the calculated KRW $2. Use the $3 placeholder to show the calculated value.'],
  ['이 문서에는 제{}호 「{}」가 걸릴 수 있습니다. 이 스킬의 목록에 없는 기준서라 원문을 따로 확인해야 합니다.', 'This document may involve $1 ($2), which is not in this skill\'s list. Check the official text.', 1],
  ['계약 머리말의 당사자 「{}」가 그림에 없습니다. 그림의 당사자에 넣고, 내거나 받는 것이 있으면 흐름에 "주체"로 적으세요.', 'Party "$1" in the preamble is missing from the figure. Add it, and if it pays or receives, set it as "주체" on the flow.'],
  ['판단과정 {}: 외국어 근거문장 아래에 보일 한국어 번역이 없습니다. "번역"에 숫자와 날짜를 그대로 살려 옮겨 적으세요.', 'Step $1: add an English translation of the foreign-language quote in "번역", keeping numbers and dates.'],
  ['그림에 우리가 받는 돈 흐름이 없습니다. 거래를 "당사 수취"로 읽었으면 대가를 "방향": "받음", "종류": "돈"으로 넣으세요.', 'The figure has no money flowing to us. If we receive payment, add it with "방향": "받음", "종류": "돈".'],
  ['그림에 우리가 내는 돈 흐름이 없습니다. 거래를 "당사 지급"으로 읽었으면 대가를 "방향": "보냄", "종류": "돈"으로 넣으세요.', 'The figure has no money we pay. If we pay, add it with "방향": "보냄", "종류": "돈".'],
  ['그림 흐름 {}: 판단 「{}」에 "답"이 없습니다. 이 문서에서 답이 예인지 아니오인지 적고, 그 칸이 처리와 맞는지 보세요. 비우면 "예"로 칠해집니다.', 'Figure flow $1: the question "$2" has no "답". State 예 (yes) or 아니오 (no) and check it matches the treatment. Empty counts as yes.'],
  ['그림 흐름 {}: 판단 「{}」에 "{}" 쪽 처리가 없습니다. 판단은 두 갈래를 다 그립니다. 고르지 않은 쪽의 처리를 계정과 시점으로 적고, 반대쪽 처리가 없는 물음이면 판단을 빼고 "결과"로만 적으세요.', 'Figure flow $1: the question "$2" has no "$3" side. Every judgment shows both branches: write the treatment on the side not chosen (account and timing), or drop the judgment and write only "결과" if there is no alternative.'],
  ['그림 흐름 {}: 당사자가 셋 이상인 거래입니다. 「{}」을 누구와 주고받는지 "상대"에 적으세요. 비우면 첫 상대방의 흐름으로 그려집니다.', 'Figure flow $1: there are three or more parties. Say in "상대" who "$2" is exchanged with; empty means the first counterparty.'],
  ['그림 흐름 {}: 「{}」은 우리가 비용을 내고 사는 것으로 읽힙니다. 방향은 용역이 움직이는 쪽이라, 사는 용역이면 "받음"이고 돈이면 종류를 "돈"으로 적습니다.', 'Figure flow $1: "$2" reads as something we buy. Direction follows the service, so a purchased service is "받음"; for money set 종류 to "돈".'],
  ['문서에 있는데 답에 없는 금액 {}: "{}". 장부에 올릴 것이면 답에 넣고, 아니면 까닭을 적으세요.', 'Amount $1 is in the document but not in the answer: "$2". Include it if it is booked, otherwise say why not.'],
  ['답에 한 번도 나오지 않은 조항: {}. 돈, 위험, 권리에 영향이 있으면 items 에 처리를 한 줄씩 더하고, 없으면 그대로 둡니다.', 'Clauses never mentioned in the answer: $1. If they affect money, risk or rights, add a line to items; otherwise leave them.'],
  ['계산하지 않은 자리 {}가 남았습니다. calc.js 를 먼저 돌리세요.', 'Placeholder $1 is not calculated. Run calc.js first.'],
  ['문단 번호 {}개, 옮긴 문장 {}개, 산식 {}개를 보았습니다.', 'Checked $1 paragraph numbers, $2 quoted sentences and $3 formulas.'],
  ['고칠 것은 없습니다.', 'No issues to fix.'], ['고칠 것 {}건', '$1 issue(s) to fix'], ['한 번 더 볼 것 {}건', '$1 item(s) to look at again'],
  ['답에 적은 문단의 제목입니다. 글의 내용과 제목이 맞는지 읽어 보세요.', 'Headings of the cited paragraphs. Check that your text matches them.'],
  ['값이 모자라 계산하지 못했습니다. references/06-calc.md 의 칸 이름을 확인하세요.', 'Not enough values to calculate. Check the field names in en/references/06-calc.md.'],
  ['채우지 못한 자리 {}곳: {}. 답 파일은 고치지 않았습니다. 재료의 이름과 값 이름을 확인해 고친 뒤 다시 돌리세요.', '$1 value(s) could not be calculated: $2. The answer file was left unchanged. Check the input names and value names, fix them and run again.'], ['값이 모자란 재료: {}. 날짜와 금액 칸을 확인하세요. 유효이자와 현재가치에는 원금(액면)도 적습니다. 기간이 주기의 배수가 아니면 정기지급에 지급 한 건으로 적습니다.', 'Inputs that could not be calculated: $1. Check the date and amount fields. Effective-interest and present-value inputs also need 원금 (the face amount). When the period is not a whole number of intervals, use 정기지급 with one dated payment.'], ['계산해 채운 자리 {}곳, 채우지 못한 자리 {}곳', 'Filled $1 calculated value(s); $2 not filled'], ['계산해 채운 자리 {}곳', 'Filled $1 calculated value(s)'], ['. 값이 모자란 재료: {}', '. Missing inputs: $1'],
  ['외화 금액이 없어 환율을 받지 않았습니다.', 'No foreign currency amounts, so no rate was fetched.'],
  ['환율 확인 필요: 환율을 받지 못했습니다. 원화 금액을 만들지 말고 "환율 확인 필요"라고 적으세요.', 'Exchange rate to be confirmed: no rate was received. Do not estimate KRW; write "exchange rate to be confirmed".'],
  ['KRW 약 {}원', 'approx. KRW $1'], ['환율 {} ({} 기준, 참고 환산). 매매기준율과 다를 수 있고, 장부 금액은 거래일 환율로 계산합니다.', 'Exchange rates $1 (as of $2, for reference). They may differ from the official rate; book amounts use the transaction-date rate.'],
  ['거래일({}) 환율을 받지 못해 {} 환율을 썼습니다', 'No rate for the transaction date ($1); used the rate of $2'], ['원화 환율 없음', 'No KRW rate'],
  ['문서에 없는 당사자 이름: {}. 문서에 적힌 이름을 그대로 적으세요', 'a party name is not in the document: $1. Use the name exactly as the document writes it'], ['상대 이름이 문서에 없습니다. 문서에 적힌 이름을 그대로 적고, 상대방이 없는 문서면 "상대"를 빼세요', 'the counterparty name is not in the document. Use the name as the document writes it, or remove the counterparty if the document has none'],
  ['그림의 금액 {}이 문서와 답에 없습니다', 'the amount $1 in the figure is in neither the document nor the answer'],
  ['만든 파일: ', 'Created: '], ['그림은 뺐습니다. 까닭: {}. answer.json 의 그림을 고쳐 다시 만드세요.', 'The figure was left out. Reason: $1. Fix "그림" in answer.json and run again.'],
  ['판단의 물음이 비어 있습니다', 'A judgement question is empty'], ['물음이 너무 깁니다(16자 안팎으로): ', 'The question is too long (keep it short): '], ['그림 자료가 없습니다', 'There is no figure data'], ['흐름이 없습니다', 'There are no flows'],
  ['회사 이름이 너무 깁니다: ', 'The company name is too long: '], ['판단은 줄마다 1~2개입니다', 'Use one or two judgements per flow'], ['방향은 보냄, 받음, 서로 가운데 하나입니다', '"방향" must be 보냄, 받음 or 서로'],
  ['요건은 6개까지, 이름은 8자 안팎입니다', 'At most six criteria, with short names'], ['판단은 모두 8개까지입니다', 'At most eight judgements in total'],
  ['의 무엇, 덧이 비었거나 너무 깁니다', ': "무엇" or "덧" is empty or too long'], ['흐름 {}', 'Flow $1'], ['마지막 판단에는 ', 'The last judgement needs '],
  ['문서 보안으로 잠긴 파일입니다. 잠금을 풀거나 글을 복사해 txt 로 저장한 뒤 다시 돌려 주세요: ', 'The file is locked by document security. Unlock it or save the text as .txt and run again: '], ['답 파일이 JSON 모양이 아닙니다: ', 'The answer file is not valid JSON: ']
];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function say(text) {
  let s = String(text);
  for (const [ko, out, stdAt] of SAY) {
    const tail = ko.endsWith('{}');
    const re = new RegExp(ko.split('{}').map(esc).join('([^\\n]*?)') + (tail ? '(?=\\n|$)' : ''), 'g');
    s = s.replace(re, (m, ...g) => out.replace(/\$(\d)/g, (x, i) => stdAt === +i ? std(g[i - 1]) : g[i - 1]));
  }
  return s.replace(/판단 순서 (\d+)/g, 'Step $1').replace(/최종 처리/g, 'Conclusion').replace(/검토 항목 (\d+)/g, 'Item $1').replace(/함께 챙길 것 (\d+)/g, 'Related requirement $1').replace(/일이 생기면 (\d+)/g, 'If events occur $1').replace(/빠진 ?논점 (\d+)/g, 'Uncovered issue $1').replace(/의 글:/g, ' (text):').replace(/제\s?(\d{4})호/g, (m, n) => std(n));
}
/* 답이 영어면 이 실행의 화면 출력을 영어로 바꾼다. 읽은 답을 그대로 돌려준다 */
function speak(d) {
  if (d && d.lang === 'en') for (const k of ['log', 'error']) { const f = console[k].bind(console); console[k] = (...a) => f(...a.map(x => typeof x === 'string' ? say(x) : x)); }
  return d;
}
/* 문단 제목 줄('제1115호 B35 …' 또는 'IFRS 15 B35 …')의 제목을 영어 색인의 제목으로 바꾼다. 색인에 없으면 번호만 남긴다 */
let INDEX = null; const RANGE = [];
function heading(line) {
  if (!INDEX) {
    INDEX = {}; let no = '';
    for (const l of require('fs').readFileSync(require('path').join(__dirname, '..', 'en', 'references', '09-paragraph-index.md'), 'utf8').split(/\r?\n/)) {
      const h = /^## (\S+)/.exec(l); if (h) { no = /^\d{4}$/.test(h[1]) ? h[1] : ''; continue; }
      const t = /^- (.+): (.+)$/.exec(l); if (t && no) for (const p of t[2].split('|')) { const q = p.trim(), r = /^(.*?)(\d+)\s*[~∼～]\s*(.*?)(\d+)$/.exec(q); if (r && r[1] === r[3]) RANGE.push([std(no) + ' ' + r[1], +r[2], +r[4], t[1]]); else if (!(std(no) + ' ' + q in INDEX)) INDEX[std(no) + ' ' + q] = t[1]; }
    }
  }
  const m = /^(?:제(\d{4})호|((?:IAS|IFRS|SIC-|IFRIC) ?\d+))\s*(?:문단\s*)?([A-Z]{0,3}\d+[A-Z]{0,3}(?:\.\d+)*)/.exec(line);
  if (!m) return line;
  const key = (m[1] ? std(m[1]) : m[2]) + ' ' + m[3];
  const cut = /^(.*?)(\d+)$/.exec(key), hit = INDEX[key] || (cut && (RANGE.find(r => r[0] === cut[1] && +cut[2] >= r[1] && +cut[2] <= r[2]) || [])[3]);
  return key + (hit ? ' ' + hit : '');
}
module.exports = { en, std, say, speak, heading, money, CALC_EN };
