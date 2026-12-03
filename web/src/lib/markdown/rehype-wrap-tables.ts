import type { Element, ElementContent, Root } from "hast";
import { visit } from "unist-util-visit";

/** 表を包む要素に付けるクラス名（bill-content.tsx のスタイル指定と対応） */
export const TABLE_SCROLL_CLASS = "table-scroll";

/** 改行させないマスに付けるクラス名（bill-content.tsx のスタイル指定と対応） */
export const NOWRAP_CELL_CLASS = "cell-nowrap";

/** 1行で出すマスの文字数の上限（これより長いマスは折り返す） */
const NOWRAP_MAX_LENGTH = 20;

/** 数字・記号・単位として扱う文字（これを除いた残りで「値らしさ」を見る） */
const NUMERIC_AND_UNIT_CHARS =
  /[0-9０-９,，.．/\s△▲+\-−%％円億万千百人件個戸台回年月日歳㎥㎡]/g;

/** 数字・単位を除いたあとに残ってよい文字（「1人目」の「目」、「第1子」の「第・子」など） */
const ALLOWED_LEFTOVER_CHARS = /^[第目子号次期]{0,2}$/;

/**
 * 表のマスの文字を、途中で改行させずに1行で出すかを決める
 *
 * 「24万5千円」「1,234,567,890円」「△5,707」「1人目」のような、
 * 数字と単位でできた値だけを対象にする。「令和8年度予算」のような
 * 言葉のマスや長い文章のマスは、これまでどおり折り返す。
 */
export function shouldKeepCellOnOneLine(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length === 0 || trimmed.length > NOWRAP_MAX_LENGTH) {
    return false;
  }
  if (!/[0-9０-９]/.test(trimmed)) {
    return false;
  }
  const rest = trimmed.replace(NUMERIC_AND_UNIT_CHARS, "");
  return ALLOWED_LEFTOVER_CHARS.test(rest);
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
          // 収まる表もあるので、スクロールできるかは言い切らない
          ariaLabel: "表",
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
