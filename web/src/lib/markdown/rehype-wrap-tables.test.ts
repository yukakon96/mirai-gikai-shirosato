import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { describe, expect, it } from "vitest";
import {
  rehypeWrapTables,
  shouldKeepCellOnOneLine,
} from "./rehype-wrap-tables";

function normalizeHTML(html: string): string {
  return html.replace(/>\s+</g, "><").replace(/\s+/g, " ").trim();
}

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(rehypeWrapTables)
  .use(rehypeStringify);

const WRAPPER_OPEN =
  '<div class="table-scroll" role="region" aria-label="表" tabindex="0">';

describe("shouldKeepCellOnOneLine", () => {
  it.each([
    ["24万5千円"],
    ["687,172"],
    ["△5,707"],
    ["1人目"],
    ["第1子"],
    ["１２３"],
    ["1,234,567,890円"],
    ["  50,000円  "],
    ["12345678901234567890"],
  ])("数字と単位でできた値「%s」は1行にする", (text) => {
    expect(shouldKeepCellOnOneLine(text)).toBe(true);
  });

  it.each([
    ["区分"],
    [""],
    ["令和8年度予算"],
    ["1 保健衛生費"],
    ["1月実績"],
    ["123456789012345678901"],
    ["令和8年度から令和11年度までの常北学校給食センター配送委託業務"],
  ])("数字のない値・言葉のマス・長いマス「%s」は折り返す", (text) => {
    expect(shouldKeepCellOnOneLine(text)).toBe(false);
  });
});

describe("rehypeWrapTables", () => {
  it("表を横スクロール用の div で包み、数字の短いマスに印を付ける", async () => {
    const input = `| 区分 | 金額 |
|---|---|
| 1人目 | 25万円 |`;

    const output = (await processor.process(input)).toString();

    expect(normalizeHTML(output)).toBe(
      normalizeHTML(`${WRAPPER_OPEN}<table>
<thead><tr><th>区分</th><th>金額</th></tr></thead>
<tbody><tr><td class="cell-nowrap">1人目</td><td class="cell-nowrap">25万円</td></tr></tbody>
</table></div>`)
    );
  });

  it("太字などの中の文字も数えて判定する", async () => {
    const input = `| 項目 | 額 |
|---|---|
| 合計 | **42,372** |`;

    const output = normalizeHTML((await processor.process(input)).toString());

    expect(output).toContain(
      '<td class="cell-nowrap"><strong>42,372</strong></td>'
    );
    expect(output).toContain("<td>合計</td>");
  });

  it("複数の表をそれぞれ包み、表以外の要素はそのまま", async () => {
    const input = `前の段落

| a | b |
|---|---|
| x | y |

あいだの段落

| c | d |
|---|---|
| z | w |`;

    const output = normalizeHTML((await processor.process(input)).toString());

    expect(output.split(WRAPPER_OPEN).length - 1).toBe(2);
    expect(output.startsWith("<p>前の段落</p>")).toBe(true);
    expect(output).toContain("</table></div><p>あいだの段落</p>");
  });

  it("表がなければ何も変えない", async () => {
    const input = `# 見出し

本文`;

    const output = (await processor.process(input)).toString();

    expect(normalizeHTML(output)).toBe(
      normalizeHTML("<h1>見出し</h1><p>本文</p>")
    );
  });
});
