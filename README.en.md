# AiFRS

[한국어](README.md)

An AI skill that reads contracts, approval requests and settlement statements and reviews the accounting treatment under K-IFRS / IFRS.
It answers which standard applies, when and how much to recognise, the journal entries and the paragraph references, and builds an HTML review workpaper.

## Download

| Where you use it | File |
|---|---|
| Claude | [aifrs-review.zip](https://github.com/letsbe1460/AiFRS/raw/main/aifrs-review.zip) |
| Gemini and others | [aifrs-review-gemini.zip](https://github.com/letsbe1460/AiFRS/raw/main/aifrs-review-gemini.zip) (follow GUIDE.md inside) |

## Install in Claude

1. Download `aifrs-review.zip`. Do not unzip it.
2. Open the Skills screen in claude.ai settings and upload the file. Code execution must be on for the calculations and checks to run.
3. Attach a document in a new chat and write `Review the accounting treatment with AiFRS`.

## Install in Claude Code

```
/plugin marketplace add letsbe1460/AiFRS
/plugin install aifrs-review@aifrs
```

## Please note

- The text of the standards is not included, only paragraph numbers and short titles. Check the original text yourself.
- The answer is a draft review. You are responsible for the final accounting judgment.
- Tax law and commercial law are not covered.
- Check for personal data or trade secrets before you upload a document.

## License

© 2026 Jiho Kim. CC BY-NC 4.0. See [LICENSE.txt](LICENSE.txt).
