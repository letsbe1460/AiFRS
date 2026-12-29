# Reading the Transaction and Choosing the Standard

Created by: AiFRS, Jiho Kim (김지호), © 2026

## 1. Nature of the Material

| Type | Meaning | Look first at |
|---|---|---|
| Transaction type | Money or goods change hands with a counterparty | Who pays the money? |
| Internal type | Assets and liabilities are measured or allocated with no counterparty (amortization, inventory, impairment, translation, provisions) | What is being measured? |
| Issue/inquiry type | The user asks something like "Is this allowed?" or "Which standard applies?" | Answer what is asked first |
| Mixed/other | Several transactions are mixed together, or the material is ambiguous | Don't draw a single conclusion. Split it by transaction |

A document with no transaction to account for (HR regulations, a simple notice, a nondisclosure agreement) may be given to you; first-time users upload these too. However, if it has even one clause where money changes hands, such as wages, payment for goods, loans or penalties, review it even if it is a blank form.

When there is no transaction, do not pick a standard. Produce no standard number, judgment steps, journal entry, diagram, `answer.json` or workpaper. Answer in chat only, in this order.

1. First sentence: "There is no transaction to account for in this document at present."
2. One or two sentences of reason, saying from the document that no clause exchanges money, goods or services. If the user asked for a workpaper or journal entries, say here once that none was made. Spending that is only planned (to be outsourced, to be booked) is not a transaction until the amount and the counterparty are fixed; list it under item 3.
3. Two or three events that would make you look again, for example: the other party claims damages for a breach (IAS 37), or a follow-on contract with consideration is signed.
4. Last line: "If you still want it reviewed against a particular standard, tell me." Review it only if they ask.

A standard contract, terms and conditions, general conditions, blank form, or customer notice is not an executed transaction if the parties, amounts, and execution are blank. In the first sentence of the answer, state that it is "a form (terms and conditions), not an executed transaction". Add a one-line conclusion on how it would be treated once executed. Set `"계약상태"` (contract status) to `"해당없음"` (not applicable) and in the diagram `"흐름"` (flow) show what the clauses say passes between the parties, using the names the clauses use and no invented amounts. Do not write as if a transaction had taken place. State which standard would apply because of which clause once the contract is executed, and which documents must be collected at that time. If you show a journal entry, add "once executed".

## 2. Our Company's Position

Always view it from our company's books. Do not write the counterparty's accounting in its place. If the user did not name our company and you decided it yourself, state whom you took to be our company on the line right after the conclusion. If neither the document nor the user gave a closing date and you assumed December 31, state that too.

- Find the parties in "hereinafter Party A" and "hereinafter Party B" at the start of the contract, and match which one is the company the user named. If the document alone does not settle it, ask the user once. If you cannot ask, take it to be the company the document calls "the Company", the company in the drafting department or approval box, or the company that wrote the internal approval request, and write that this is how you read it.
- If we receive or bill money, we are the selling side (supplier). If we pay or buy, we are the buying side (purchaser).
- Who issues the tax invoice to whom is the clearest signal. It takes precedence over words like "partnership", "revenue sharing", or "joint venture".
- If the counterparty first gives points to users and then bills us for that money, it is not money we receive. It is a cost we bear.

Not all money received is revenue.

| Money received | Where to look |
|---|---|
| Incentives and rebates received from suppliers | Deduct from purchase cost. IAS 2 paragraph 11 |
| Grants from the government or public bodies (including assets bought with the grant) | IAS 20 first. Amortization of the asset goes with IAS 16 |
| Borrowed money, and proceeds from issuing bonds or shares | IFRS 9, IAS 32 |
| Deposits to be returned | IFRS 9 |

State our role as one of the following: supplier, purchaser, creditor, debtor, guarantor, guaranteed party, investor, issuer, grant recipient, or other.

## 3. First-Priority Standard

| Transaction | Our company | Standard to look at first |
|---|---|---|
| Sell goods, services, subscriptions, or ad space | Supplier | IFRS 15 |
| Payment processing, intermediation, consignment sales | Supplier | IFRS 15 (gross or net). Money held on behalf of others: IFRS 9 |
| Let others use intellectual property | Supplier | IFRS 15 |
| Transfer an intangible asset we have been using, as a whole | Supplier | IAS 38. If it is a work created for sale, IFRS 15 |
| Pay advertising or promotion costs | Purchaser | IAS 38 paragraph 69. Expense when incurred |
| Buy as materials for resale or for making products | Purchaser | IAS 2 |
| Buy equipment or devices for our own use | Purchaser | IAS 16. If for testing or samples, expense comes first |
| Buy software, patents, copyrights, or development services | Purchaser | IAS 38 |
| Rent space, equipment, or vehicles | Purchaser | IFRS 16. First determine whether it is a lease |
| Lease out | Supplier | IFRS 16 |
| Borrow money | Debtor | IFRS 9. If used for an asset that takes a long time to build, IAS 23 as well |
| Convertible bonds, redeemable preference shares, capital increase | Issuer | IAS 32, IFRS 9 |
| Guarantee another party's debt | Guarantor | IFRS 9. If it does not fall under it, IAS 37 |
| Litigation, restoration, defects, onerous contracts | The company concerned | IAS 37 |
| Salaries, bonuses, severance pay | Company | IAS 19. If paid in shares, IFRS 2 |
| Acquire a company or business | Investor | IFRS 3, IFRS 10. For a partial interest, IAS 28 |
| Assets that have declined in value | Holder | IAS 36 |
| Foreign currency transactions | The company concerned | IAS 21 (after the standard for the main transaction) |
| Timing differences in income tax | Company | IAS 12 |

Rules to follow when choosing

- The first-priority standard is the one that directly determines the main transaction. Do not put first a standard whose name merely appears in the document.
- If we are the paying side, do not use IFRS 15. There is no such thing as "IFRS 15 from the customer's perspective".
- For physical goods, IAS 16 or expense comes before IAS 38. Do not treat something as development cost because of words like "AI" or "new business".
- Choose IAS 1 and IAS 8 only when presentation, a change in policy, or an error is actually at issue.
- If the key issue matches the subject of an interpretation, the interpretation is first priority: website costs SIC-32, debt-for-equity swaps IFRIC 19, foreign currency advance consideration IFRIC 22, levies IFRIC 21.
- If the document cites a superseded standard such as IAS 39, answer under the current standard and note that the document uses the old one.
- If a standard not on this skill's list (IAS 41 Agriculture, IFRS 6 Exploration, IFRIC 12 Service Concession Arrangements, etc.) is central, say so rather than forcing the case into another standard.

## 4. Transactions Involving Several Companies

For each party, write the name, role, and flow of money and services. The customer is the party that contracts with us and gives us the consideration. It is not the party the money first comes from.

If we are the selling side and another company is involved in the supply, determine whether we are principal or agent (IFRS 15 paragraphs B34–B38). Before the goods or services pass to the customer, look one by one at whether we control them, using primary responsibility, inventory risk, and pricing discretion, and attach the sentences from the document. If we are the principal, recognize the gross amount as revenue, and the fee paid to the other company is a separate expense. If we are the agent, only the fee is revenue. An answer that "records the gross amount and deducts the fee from revenue" is internally inconsistent.

- If an open market handles only payment and exposure, and we handle price, delivery, and returns, the customer is the consumer who bought the goods.
- If the other party sells our goods on consignment and returns what is left over, check whether it is a consignment (IFRS 15 paragraphs B77, B78).
- If we sell another party's goods on consignment, those goods are not our inventory.

## 5. Clauses That Change the Accounting

For a long document, read the clauses below first. If there is a clause you have not read, do not write "the document has none".

Price and adjustment, payment timing, inspection and delivery (including a clause deeming acceptance if there is no response), ownership and risk, returns and refunds, defects and warranty, ownership of intellectual property, termination and settlement, penalties and liquidated damages for delay, term and renewal, interest and collateral, restoration, supply of materials, points and advances received.

Clauses on good faith, confidentiality, jurisdiction, and notices usually do not change the accounting.
