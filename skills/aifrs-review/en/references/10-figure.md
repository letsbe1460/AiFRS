# Figure Rules and Sources

Created by: AiFRS, 김지호 (Jiho Kim), © 2026

This page is for people who edit the figure. Don't read it when you are producing a review answer. How to enter the data is in `04-answer-shape.md`, and `scripts/figure.js` does the drawing.

## Layout

- Place the two parties as pillars on either side. The counterparty is on the left and our company is on the right.
- Each item that passes between them gets one row. Rows read from left to right, in the order transaction, judgment, result.
- A judgment is a diamond and a result is a rounded box. A box grows when its text is long, and the text never spills outside the box.

## Lines

- Lines run only horizontally and vertically, and only the corners are rounded. A line never crosses another box.
- The path that money and our answer travel along is a thick navy line. All other paths are thin gray lines.
- Dealings between other companies that we are not part of are not drawn as boxes. They appear one per line in the list under the diagram. The data is the same as before: write `"주체"` on the flow.
- A path not taken is a dashed box. Treatment that actually arises together is a solid box.

## Color and shadow

- Use only one family of navy, plus gray. The eye should land on the result box first.
- Box shadows have two layers: one light, close shadow, and one wide, blurred shadow cast downward. Add one light line along the top edge.
- On a dark screen, make the shadows darker.

## Checks

- Check text contrast on both light and dark screens. On a narrow screen, scroll sideways to check.
- Do not use gradients, emoji, or glow effects as decoration.

## Editable file

`transaction-flow.drawio` is built from draw.io's basic shapes. Lines are attached to the boxes, so they follow when you move a box. Shadows are dropped.

## Sources and licenses

The rules for layout, lines, shadows, and checks from the design skills below were used as references and rewritten in our own words. The code that draws the shapes was newly written for AiFRS.

| Name | Copyright holder | License | What was referenced |
|---|---|---|---|
| drawio-design ([MitchStares/drawio-design](https://github.com/MitchStares/drawio-design)) | © 2026 Mitchell Stares | MIT | Splitting what passes between parties into lines, and editable draw.io files |
| diagram-design ([cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design)) | © 2025 Cathryn Lavery | MIT | Right-angle lines, non-overlapping layout, using emphasis sparingly |
| beautiful-shadows ([MengTo/Skills](https://github.com/MengTo/Skills)) | © 2026 Meng To | MIT | Two-layer shadows |
| impeccable ([pbakaus/impeccable](https://github.com/pbakaus/impeccable)) | Copyright 2025 Paul Bakaus | [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0) | Checks for text contrast and overflow |
| unslop-ui ([heydamir/unslop](https://github.com/heydamir/unslop)) | Damir Sokolovsky | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Reducing color to one family and leaving a single place for the eye to go. The original was shortened and rewritten in our own words |

The three items above that are released under the MIT license carry the following condition.

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

- Keep a separate "판단과정" (judgment process) row to serve as the basis for each judgment. If two judgments share one row, the basis explanation for the later judgment looks empty.
- In a result cell, write only the quantity and amount that belong to the treatment in that cell. If only part of the total is an expense, do not write the total headcount or total amount.
