# Verifying Source Text with AccountingWiki

Created by: AiFRS, Jiho Kim, © 2026

AccountingWiki (https://accountingwiki.co.kr) is a site where you can look up and read K-IFRS paragraphs, interpretive Q&As (질의회신), and audit findings (감리지적사례). It is a separate service from AiFRS. It can be attached to Claude as a custom connector.

- Address: `https://accountingwiki.co.kr/api/mcp` (no login)

## Order of use

1. Ask `find_evidence`, restating the transaction in standards terminology. If the results are weak, rephrase and ask again.
2. Read the paragraphs listed in `02-gates.md` directly with `get_paragraphs`. If you don't know the number, find it with `search` and open it with `fetch`.
3. If you need similar cases, use `get_related`. For audit findings, use `list_audit_cases`.
4. Before sending out an answer, put the draft into `check_citations`. To check a single sentence, use `verify_quote`.

## Rules to follow

- A paragraph carrying a "기준서 상태" (standard status) notice has been changed or is not yet effective. Write it separately from the current standard.
- When you cite, include the address of that page.
- Quote only the sentences you need, and keep them short. Do not collect whole standards or accumulate them in files.
- Do not put company names, personal names, amounts, or contract sentences in search queries. Ask only about the nature of the transaction, such as "software subscription setup fee asset expense".
- AccountingWiki's articles are for practical reference and are not official interpretations. It does not cover laws or tax law.

## When the connector is not available

If the user provides a standards file or paragraphs, read those. If not, write only the paragraph number and title, and do not invent the text of the standard. In the answer, write "I could not verify the original text of the standard," and tell the user to open two or three key paragraphs themselves.
