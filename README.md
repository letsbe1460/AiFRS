# AiFRS

[English](README.en.md)

계약서, 품의서, 정산서를 읽고 K-IFRS 회계처리를 검토해 주는 AI 스킬입니다.
어느 기준서를 볼지, 언제 얼마를 잡는지, 분개와 근거 문단까지 답하고 HTML 검토 조서를 만듭니다.

## 내려받기

| 쓰는 곳 | 파일 |
|---|---|
| Claude | [aifrs-review.zip](https://github.com/letsbe1460/AiFRS/raw/main/aifrs-review.zip) |
| Gemini 등 | [aifrs-review-gemini.zip](https://github.com/letsbe1460/AiFRS/raw/main/aifrs-review-gemini.zip) (압축 안의 GUIDE.md 를 따름) |

## Claude 에 설치

1. 위에서 `aifrs-review.zip` 을 받습니다. 압축은 풀지 않습니다.
2. claude.ai 의 설정에서 Skills 화면을 열고 압축 파일을 올립니다. 코드 실행 기능이 켜져 있어야 계산과 검사가 돌아갑니다.
3. 새 대화에 문서를 붙이고 `AiFRS로 회계처리 검토해줘` 라고 씁니다.

## Claude Code 에 설치

```
/plugin marketplace add letsbe1460/AiFRS
/plugin install aifrs-review@aifrs
```

## 알아 둘 것

- 기준서 원문은 담지 않았습니다. 문단 번호와 짧은 제목만 있으니 원문은 직접 확인하세요.
- 답은 검토 초안입니다. 회계처리의 최종 판단과 책임은 사용자에게 있습니다.
- 세법과 상법은 다루지 않습니다.
- 올리는 문서에 개인정보나 영업비밀이 있는지 먼저 확인하세요.

## 라이선스

© 2026 김지호 (Jiho Kim). CC BY-NC 4.0 입니다. 조건은 [LICENSE.txt](LICENSE.txt) 를 보세요.
