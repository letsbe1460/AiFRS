# Structure of the Answer (답의 짜임)

Created by: AiFRS, Jiho Kim, © 2026

State in one sentence what this document must decide, work through the order of judgment, and pick one treatment. If another treatment is one a practitioner might reasonably hesitate over, list it as well and say why you did not choose it.

## answer.json

```json
{
 "문서": { "이름": "" },
 "검토일": "2026-01-01",
 "기준서번호": "1115",
 "거래구조": { "자료성격": "거래형", "상대방": "", "당사위치": "", "당사역할": "공급자", "대금방향": "당사 수취", "계약상태": "체결", "핵심회계논점": "", "경제적실질": "", "근거인용": ["The document's sentence, verbatim"] },
 "계산재료": [],
 "판단과정": [ { "단계": "", "문단": "", "결과": "충족", "조항": "Article 3", "근거문장": "", "까닭": "" } ],
 "최종처리": { "처리": "", "근거문단": "", "까닭": "", "전제": "", "바뀌는경우": "", "쟁점": "", "고른견해": "", "다른견해": "", "버린까닭": "" },
 "items": [ { "기준서번호": "1115", "조문번호": "", "체크항목": "", "검토포인트": "", "분개예시": "", "표시방법": "" } ],
 "빠진논점": [ { "기준서": "1109", "문단": "", "문단제목": "", "논점": "", "조항": "", "근거문장": "", "처리": "" } ],
 "생기면": [ { "일": "", "조항": "", "근거문장": "", "기준서": "", "처리": "" } ],
 "확인할사실": [],
 "그림": {}
}
```

If a value contains a double quotation mark, write it as `\"`. If the fiscal year-end is not December, add the month, as in `"결산월": 3` (fiscal year-end month).

Key meanings (the keys and fixed values stay in Korean):

| Key / value | Meaning |
|---|---|
| 문서 / 이름 | document / name |
| 검토일 | review date |
| 기준서번호 | standard number (1115 = IFRS 15) |
| 거래구조 | transaction structure |
| 자료성격 / 거래형 | nature of the material / transaction-type |
| 상대방, 당사위치, 당사역할 | counterparty, our position, our role |
| 공급자 | supplier |
| 대금방향 / 당사 수취 | payment direction / we receive payment |
| 계약상태 / 체결 | contract status / signed |
| 핵심회계논점, 경제적실질, 근거인용 | key accounting issue, economic substance, supporting quotations |
| 계산재료 | calculation inputs |
| 판단과정 | judgment process |
| 단계, 문단, 결과, 조항, 근거문장, 까닭 | step, paragraph, result, clause, supporting sentence, reason |
| 최종처리 | final treatment |
| 처리, 근거문단, 까닭, 전제, 바뀌는경우, 쟁점 | treatment, supporting paragraph, reason, premise, what changes the answer, issue |
| 고른견해, 다른견해, 버린까닭 | chosen view, alternative view, reason for rejecting it |
| items | items |
| 조문번호, 체크항목, 검토포인트, 분개예시, 표시방법 | clause number, check item, review point, journal entry example, presentation |
| 빠진논점 | issues not yet covered |
| 문단제목, 논점, 처리 | paragraph title, issue, treatment |
| 생기면 / 일 | if it occurs / event |
| 확인할사실 | facts to confirm |
| 그림 | diagram |

## Diagram (그림)

At the top of the working paper, draw the transactions of all parties to the deal and our judgment on a single page. Beneath it, attach the supporting basis for each judgment number. If there is nothing to draw, omit `"그림"`.

```json
"그림": { "상대": ["Customer", "Paying party"], "우리": ["Our company", "Supplier"], "흐름": [
 { "방향": "보냄", "종류": "물건", "무엇": "License and build-out", "덧": "KRW 1.2 billion + KRW 0.8 billion", "판단": [
   { "물음": "Is the license distinct?", "답": "예", "아니오": ["Bundled with build-out", "Recognized together by progress"], "근거": [1] },
   { "물음": "Does it transfer as it is built?", "답": "예", "예": ["Revenue by progress", "Over 6 months"], "아니오": ["All at once at acceptance"], "제목": "Revenue is recognized as the work progresses", "근거": [2] } ] } ] }
```

- Write every free-text value in English, including `당사역할`, party roles and calculation names. Only the fixed values shown in the shape (for example "예", "충족", "받음") stay as written.
- The diagram contains only what is in the document. Use counterparty names or titles exactly as written in the document. If the document is an internal review with no counterparty, omit `"상대"` and `"우리"`, and write the flows as one line per expenditure or amount. Do not invent parties or amounts that are not in the document.
- Example of a diagram without a counterparty: `{ "흐름": [ { "종류": "용역", "무엇": "Development-phase expenditure", "덧": "KRW 1.2 billion, June–October", "판단": [ { "물음": "Are all 6 criteria met?", "답": "예", "예": ["Development costs (asset)"], "아니오": ["Expense"], "근거": [2], "요건": [["Technical feasibility", 1], ["Cost measurement", 1]] } ] } ] }`. Up to 6 criteria; write 1 if the document satisfies the criterion, otherwise 0.
- Always include the diagram for a contract with a counterparty. Do not include it for material unrelated to accounting (HR regulations, simple notices) or for documents with no transaction to account for (such as a confidentiality agreement).
- Include the diagram for a blank standard form too when its clauses say something passes between the parties (money, goods, services, rights). Do not leave `"흐름"` empty. Name the parties as the clauses call them, invent no amounts, and leave `"덧"` empty or give only the payment terms.
- If there are three or more parties, draw all of them. There is no limit on the number. Write the parties other than 상대 and 우리 in `"당사자": [["name","role"]]`. In each flow, write in `"상대"` the name of the company the transaction is with. For a flow that a party other than us pays or receives, write that company in `"주체"` (acting party), and write only `"결과": ["large text","small text"]` without a judgment.
  Example: `{ "주체": "Joint client", "상대": "Service provider", "방향": "보냄", "종류": "돈", "무엇": "Down payment", "덧": "KRW 25 million", "결과": ["That company's expense", "Not our accounting"] }`
- If `"당사자"` contains other companies (three or more parties in total), write `"상대"` on every flow of ours. If it is left empty, the flow is drawn as the first counterparty's flow.
- Also draw, as one `"주체"` line each, the flows between other companies that the document describes, whether money, goods, services, or rights. Examples are the payment from the orderer to the lead company, the settlement the agent passes to the supplier, cost sharing among members, and transport and insurance by third parties. After drawing them all, count whether each party has lines for giving and receiving.
- Flows: one line for each thing exchanged. If we receive in the deal, do not miss the money we receive; if we pay, do not miss the money we pay. Money that the document states separately, such as refunds, withholding tax, fees and cost shares, discount or coupon contributions, and balances not yet paid or received, also gets its own flow. Direction is from our perspective: 보냄 (send), 받음 (receive), 서로 (mutual). Types: 돈 (money), 물건 (goods), 용역 (service), 반복 (recurring), 문서 (document), 검수 (acceptance/inspection), 통지 (notice).
- Judgments: 1–2 per line, up to 8 in total. Each question is about 30 characters, never more than 45 (five to seven words), and is phrased so that our answer is "예" (yes). The "예" outcome goes on the last judgment of the line.
- A service we buy and pay for (advisory, training, promotion, demolition) is "받음". "보냄" with 용역 is used only for services we perform for others.
- If the answer to a judgment depends on a fact not in the document (delivery terms, credit risk, reason for delay), append `"(확인 전)"` (not yet confirmed) to the end of the conclusion field. If the payment date is not in the document, do not write another date (completion date, disclosure date) as if it were the payment date.
- If our fee is deducted from the amount before we pass it on, or deducted when we receive it (deduction, offset), also draw that fee as a separate `"돈"` line and write "공제" (deduction) in `"덧"`.
- For each counterparty we exchange with, draw the money and its consideration (goods, services, rights) as a pair. If only one side is present, check whether something is missing. Also draw one line for the service of a party that settles with us net of its fee (a platform, a payment gateway).
- In each judgment, write in `"답"` the answer to that question for this document (`"예"` or `"아니오"`). The diagram colors the answer side as the conclusion path. Re-read each question and check that the answer matches the treatment and the journal entry. If the answer is `"아니오"`, write the conclusion in that field (`"아니오"`).
- Use one account per journal line. Do not write 'A or B'; when the amount is split, book the most likely account and state the allocation basis in the review point.
- Record an asset when the company receives it and controls it; amortisation starts when it is available for use. Licensed software installed on our server before acceptance is an intangible asset from installation. Do not leave it in prepayments only because acceptance is pending; a prepayment is money paid before the asset is received.
- The "이름" of each calculation input appears as a column heading in the workpaper. Write it as readable words in the language of the answer, and when it is computed under a different assumption, say which one in the name.
- When the text refers to a paragraph of a standard other than the main one, name the standard, as in 'IAS 36 paragraph 10'.
- Where the answer would be "아니오", flip the question where possible so that the answer is "예". Do not use negative questions such as "Isn't it …?" or "Is it unmet?". Facts with nothing to weigh, such as installation or notification, are not made into flows.
- 예, 아니오: [large text, small text], each about 28 characters. Every judgment must also fill the side that was not chosen (`"아니오"` when the answer is 예, `"예"` when the answer is 아니오) with the treatment in that case (account and timing), so the diagram shows both branches. A question with no alternative treatment is not a judgment: drop the judgment and write only `"결과"`. check.js reports an empty side as an item to fix.
- `"둘다": true` (both) is written when the 아니오 outcome can also actually occur, as with a contract liability and a contract asset.
- 근거 (basis) is the number of the step in 판단과정 that supports the judgment. 제목 (title) is a one-sentence conclusion of that judgment.
- Write a basis for every judgment. If a judgment was made under another standard, put that standard's step in 판단과정 and point to it.
- If `report.js` says it dropped the diagram, shorten the text it points out and regenerate the diagram.

## Judgment Process (판단과정)

- Follow the order that `scripts/guide.js` printed (do not open `02-gates.md` in full). Usually 3–6 steps; a transaction with many issues may take more. Write only the steps this transaction needs.
- If the judgment is under another standard, add `"기준서": "1038"` (IAS 38), for example, to that step. The paragraph is that standard's paragraph number. Do not add it to steps under the primary standard.
- The result is one of 충족 (met), 미충족 (not met), or 확인 필요 (needs confirmation). Use 확인 필요 only when the document lacks a fact that would flip the answer.
- The result says whether the requirement named in the step is met. So name each step as a requirement for which "met" is itself the conclusion (not "whether the prepayment option is separated" but "the prepayment option is closely related to the host"). An amount left out because a requirement fails (a bonus that will not be earned) is 미충족, and a conclusion that rests on a fact still to be confirmed is 확인 필요, the same as in the figure.
- Copy the supporting sentence (근거문장) from the document character for character. Do not shorten or polish it. If the sentence is not in English, keep the original and give an English translation in the "번역" (translation) field on the same line (numbers and dates unchanged). In the working paper, the translation appears under the original. Even for a foreign-language document, write the parties' status in the transaction structure (publication right holder, supplier, and so on) in English (出版権者 becomes publication right holder). Do not add parenthetical explanations or names that are not in the original to the translation, and do not drop expressions such as reference dates. Write place and company names in their standard English form (金浦 becomes Gimpo). If the original is in English, do not add a "번역". Write all text in the transaction structure, the judgment process, and the diagram in English, and keep the diagram's questions and box text short.
- If a step is not met because there is no clause transferring the right at all, leave the supporting sentence empty and state in the reason (까닭) which clause is missing.
- Omit steps that need not be examined because an earlier step is not met. Always include, as the last step, which paragraph governs the amount paid or received, when it is recorded, and to which account.

## Final Treatment (최종처리)

The first sentence of `처리` becomes the headline of the workpaper. Keep it to one short line with the account, the timing and the amount, and add at most two more sentences. Put monthly amounts and schedules in the journal entries and calculated values.

- 처리 (treatment): one sentence stating which account, when, and how much is recorded. If an amount remains at the reporting date, split it into this period's portion and the remaining portion.
- 전제 (premise): only facts that must hold for the answer to stand but are not in the document. Do not write the names of criteria. Leave it empty if there are none.
- 바뀌는경우 (what changes the answer): one sentence on how the treatment changes if a given fact emerges. Leave it empty if there is none.
- 쟁점 (issue): one question phrased as a yes/no question ("Does …?" or "Is …?").
- 고른견해, 다른견해 (chosen view, alternative view): fill these only when a practitioner would genuinely hesitate between two treatments. Write only the treatment, in about 50 characters. If there is nothing to split, leave both empty. Do not force one.
- 버린까닭 (reason for rejecting): why the other treatment was not chosen, citing the document's clauses and the standard's paragraphs.
- If a definition or criterion is not met in the judgment process, you cannot write that it is recorded as an asset, liability, or revenue under that standard.

## items

- Include only issues the document directly addresses, at most eight. Merge items on the same paragraph into one item.
- Write paragraph numbers only, like `68~70`, without the standard number in front.
- 검토포인트 (review point): 2–4 sentences. State which clause fixes the amount or timing and how. Do not fill each step with general theory.
- Give amounts with a short formula. Example: KRW 71,000,000 × 7.8% = KRW 5,538,000
- Write whether VAT is excluded or included exactly as the document states. If it is not stated, list it in 확인할사실 (facts to confirm). If another figure has to be calculated from that amount, state one side (usually VAT-exclusive) as an assumption and calculate on it, adding one line on how the figure changes on the other side. If VAT is stated to be separate, include input VAT receivable (부가세대급금) or output VAT payable (부가세예수금) in the journal entry.
- For a VAT-inclusive amount, divide by 1.1 to get the revenue or expense, and record the remainder as output VAT payable (부가세예수금) or input VAT receivable (부가세대급금).
- When several companies share an amount (two or more), use only our share in the treatment, the journal entry, the conclusion, and the diagram. State the total only as "our share of a total of X". Draw the other companies' shares in the diagram with that company as `"주체"`.
- If there are three or more parties, costs are shared, or there are conditional payments, first build a party table (party, payment item, total amount, our share, conditions and deadlines) before writing the treatment. Align the treatment, the journal entry, and the diagram with that table. For conditional payments, state the condition and the deadline in the treatment.
- Diagram judgments contain accounting judgments only. Confirming a contract fact such as "Is the service provided?" is not a judgment. In the 예/아니오 fields, write the account and timing instead of "예" and "아니오".
- If we are the paying side, do not include 1115 (IFRS 15) in the items to check alongside. IFRS 9 (1109) impairment (loss allowance) does not apply to prepaid expenses (IAS 32 AG11).
- Write journal entries as `(차) Account Amount / (대) Account Amount` (차 = debit, 대 = credit). If none applies, leave it empty. 분개예시 (journal entry example) contains only the journal entry of the chosen treatment. Do not write journal entries for the alternative view or for "if …" cases; describe them in words in 검토포인트 or 바뀌는경우. If there are several groups of entries, write the group name on the same line as `(차)` (if a line holds only the name, the reconciliation reads the whole thing as one journal entry).
- Include the counterpart accounts that remain at the reporting date (prepayments/advances, accounts payable, contract liabilities, withholdings).
- Do not drop or broaden the conditions attached to a clause (in which circumstances, within how many days).
- If clauses conflict, state which clause conflicts with which, and write two branches.
- Write 계약상태 to fit the kind of document: "체결" for a signed contract (also when the contract date is after the review date), "미체결" for an approval request or a draft not yet entered into, "거래 완료" for a settlement statement or other record of transactions that have already taken place, and "확인 필요" when the document alone does not show it.
- If the contract is still a draft, write the treatment as for an executed contract, and mention that it is a draft only once.

## Before Recognizing as an Asset

An expenditure whose use is not determined, such as "for review", "test", "evaluation", "sample", "pilot", or "prototype", is expensed first unless the document supports that the definition is met. Advertising, training, and amounts spent earlier are expenses when incurred (IAS 38 paragraph 69, IAS 16 paragraphs 19 and 20).
