import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { parseMarkdown } from "./index";

describe("parseMarkdown", () => {
  it("should not allow malicious iframe elements", async () => {
    const markdown = `<iframe src="https://malicious.com/evil" onload="alert('XSS')"></iframe>

https://www.youtube.com/watch?v=safe123`;

    const result = await parseMarkdown(markdown);
    const html = renderToStaticMarkup(result);

    // 悪意のあるiframeは削除され、YouTube埋め込みだけが残ることを確認
    expect(html).not.toContain("malicious.com");
    expect(html).not.toContain("onload");
    expect(html).toContain('src="https://www.youtube.com/embed/safe123"');
  });

  it("表は sanitize の後で横スクロール用の div に包まれ、印が残る", async () => {
    // ## 見出しを入れると議案ページ用の部品（非同期）が差し込まれ、
    // renderToStaticMarkup では描画できないため、表だけで確かめる
    const markdown = `| 区分 | 合計 | 生まれたとき | 1歳 | 2歳 | 3歳 |
|---|---|---|---|---|---|
| 1人目 | 25万円 | 5万円 | 5万円 | 5万円 | 10万円 |`;

    const html = renderToStaticMarkup(await parseMarkdown(markdown));

    expect(html).toContain(
      '<div class="table-scroll" role="region" aria-label="表" tabindex="0"><table>'
    );
    expect(html).toContain('<td class="cell-nowrap">25万円</td>');
  });
});
