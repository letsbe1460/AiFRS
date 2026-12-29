# 그림 규칙과 출처

만든 사람: AiFRS, 김지호(Jiho Kim), © 2026

그림을 고치는 사람이 보는 글이다. 검토 답을 만들 때는 읽지 않는다. 자료를 적는 법은 `04-answer-shape.md`에 있고, 그리기는 `scripts/figure.js`가 한다.

## 배치

- 두 당사자를 양쪽 기둥으로 세운다. 왼쪽이 상대방, 오른쪽이 우리 회사다.
- 오가는 것 하나가 한 줄이다. 줄은 왼쪽에서 오른쪽으로 읽고, 거래, 판단, 결과 순서다.
- 판단은 마름모, 결과는 둥근 상자다. 상자는 글이 길면 커지고, 글은 상자를 넘지 않는다.

## 선

- 선은 가로와 세로만 쓰고 꺾는 곳만 둥글린다. 다른 상자를 가로지르지 않는다.
- 돈과 우리 답이 지나는 길은 굵은 남색, 나머지는 가는 회색이다.
- 우리가 끼지 않은 다른 회사끼리의 거래는 상자로 그리지 않고 그림 아래 '다른 회사끼리의 거래' 목록에 한 줄씩 낸다. 자료는 전과 같이 `"주체"`를 적으면 된다.
- 가지 않은 길은 점선 상자다. 실제로 함께 생기는 처리는 실선 상자다.

## 색과 그림자

- 색은 남색 한 갈래와 회색만 쓴다. 눈이 먼저 갈 곳은 결과 상자다.
- 상자 그림자는 두 겹이다. 가까운 곳에 옅게 한 번, 아래로 넓게 흐리게 한 번. 윗면에 밝은 줄을 하나 넣는다.
- 어두운 화면에서는 그림자를 더 진하게 한다.

## 점검

- 밝은 화면과 어두운 화면 모두에서 글자 대비를 본다. 좁은 화면에서는 옆으로 밀어 본다.
- 장식으로 넣는 그라데이션, 이모지, 빛나는 효과는 쓰지 않는다.

## 고칠 수 있는 파일

`거래흐름도.drawio`는 draw.io 기본 도형으로 만든다. 선은 상자에 붙어 있어 상자를 옮기면 따라온다. 그림자는 빠진다.

## 출처와 라이선스

아래 디자인 스킬의 배치, 선, 그림자, 점검 규칙을 참고해 우리 말로 다시 적었다. 도형을 그리는 코드는 AiFRS용으로 새로 썼다.

| 이름 | 저작권자 | 라이선스 | 참고한 것 |
|---|---|---|---|
| drawio-design ([MitchStares/drawio-design](https://github.com/MitchStares/drawio-design)) | © 2026 Mitchell Stares | MIT | 오가는 것을 선으로 나누기, 고칠 수 있는 draw.io 파일 |
| diagram-design ([cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design)) | © 2025 Cathryn Lavery | MIT | 직각 선, 겹치지 않는 배치, 강조를 아끼기 |
| beautiful-shadows ([MengTo/Skills](https://github.com/MengTo/Skills)) | © 2026 Meng To | MIT | 두 겹 그림자 |
| impeccable ([pbakaus/impeccable](https://github.com/pbakaus/impeccable)) | Copyright 2025 Paul Bakaus | [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0) | 글자 대비와 넘침 점검 |
| unslop-ui ([heydamir/unslop](https://github.com/heydamir/unslop)) | Damir Sokolovsky | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 색을 한 갈래로 줄이고 눈이 갈 곳 하나 남기기. 원문을 줄여 우리 말로 고쳐 적었다 |

MIT로 공개된 위 세 가지에는 다음 조건이 붙는다.

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

- 판단마다 근거로 다는 "판단과정" 줄을 따로 둔다. 두 판단이 한 줄을 함께 쓰면 뒤 판단의 근거 설명이 비어 보인다.
- 결과 칸에 적는 수량과 금액은 그 칸의 처리에 해당하는 몫만 적는다. 전체 중 일부만 비용이면 전체 인원이나 총액을 적지 않는다.
