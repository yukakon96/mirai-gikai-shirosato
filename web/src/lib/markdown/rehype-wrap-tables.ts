import type { Element, ElementContent, Root } from "hast";
import { visit } from "unist-util-visit";

/** 表を包む要素に付けるクラス名（bill-content.tsx のスタイル指定と対応） */
export const TABLE_SCROLL_CLASS = "table-scroll";

/** 改行させないマスに付けるクラス名（bill-content.tsx のスタイル指定と対応） */
export const NOWRAP_CELL_CLASS = "cell-nowrap";

/** これ以下の長さで数字を含むマスは、金額や人数とみなして改行させない */
const NOWRAP_MAX_LENGTH = 12;

/**
 * 表のマスの文字を、途中で改行させずに1行で出すかを決める
 *
 * 「24万5千円」「687,172」「1人目」のような、数字を含む短い値だけを対象にする。
 * 長い文章のマスは、これまでどおり折り返す。
 */
export function shouldKeepCellOnOneLine(text: string): boolean {
  const trimmed = text.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= NOWRAP_MAX_LENGTH &&
    /[0-9０-９]/.test(trimmed)
  );
}

function textOf(node: ElementContent): string {
  if (node.type === "text") return node.value;
  if (node.type === "element") return node.children.map(textOf).join("");
  return "";
}

function markShortNumericCells(table: Element) {
  visit(table, "element", (cell: Element) => {
    if (cell.tagName !== "td" && cell.tagName !== "th") return;
    if (!shouldKeepCellOnOneLine(cell.children.map(textOf).join(""))) return;

    const current = cell.properties?.className;
    const classes = Array.isArray(current) ? current : [];
    cell.properties = {
      ...cell.properties,
      className: [...classes, NOWRAP_CELL_CLASS],
    };
  });
}

/**
 * table要素を、横スクロールできる div で包むrehypeプラグイン
 *
 * 列の多い表がスマホの幅に収まらないとき、ページ全体ではなく表だけを
 * 横にスクロールできるようにする。スクロールできる領域はキーボードでも
 * 操作できるよう tabIndex と role を付ける。あわせて、金額などの短い値の
 * マスが途中で改行されないよう印を付ける。
 */
export function rehypeWrapTables() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName !== "table" || !parent || typeof index !== "number") {
        return;
      }

      markShortNumericCells(node);

      const wrapper: Element = {
        type: "element",
        tagName: "div",
        properties: {
          className: [TABLE_SCROLL_CLASS],
          role: "region",
          ariaLabel: "表（横にスクロールできます）",
          tabIndex: 0,
        },
        children: [node],
      };

      parent.children[index] = wrapper;
      // 包んだ table の中は見に行かない（入れ子の表は Markdown では作られない）
      return "skip";
    });
  };
}
