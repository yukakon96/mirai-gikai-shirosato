import { describe, expect, it } from "vitest";
import type { BillWithContent } from "../types";
import { selectBillsForDisplay } from "./select-bills-for-display";

/** テスト用の議案を作成するヘルパー */
function makeBill(id: string): BillWithContent {
  return {
    id,
    thumbnail_url: null,
    tags: [],
  } as unknown as BillWithContent;
}

const ids = (bills: BillWithContent[]) => bills.map((b) => b.id);

describe("selectBillsForDisplay", () => {
  describe("3件以下の場合", () => {
    it("全て掲載し、showMoreLinkはfalse", () => {
      const bills = [makeBill("1"), makeBill("2"), makeBill("3")];
      const result = selectBillsForDisplay(bills, new Set());
      expect(ids(result.displayBills)).toEqual(["1", "2", "3"]);
      expect(result.showMoreLink).toBe(false);
    });

    it("1件でもそのまま表示", () => {
      const bills = [makeBill("1")];
      const result = selectBillsForDisplay(bills, new Set());
      expect(result.displayBills).toHaveLength(1);
      expect(result.showMoreLink).toBe(false);
    });
  });

  describe("4件以上の場合", () => {
    it("渡された順の上から3件を選び、showMoreLinkはtrue", () => {
      const bills = [
        makeBill("1"),
        makeBill("2"),
        makeBill("3"),
        makeBill("4"),
      ];
      const result = selectBillsForDisplay(bills, new Set());
      expect(ids(result.displayBills)).toEqual(["1", "2", "3"]);
      expect(result.showMoreLink).toBe(true);
    });

    it("何度呼んでも同じ結果になる", () => {
      const bills = [
        makeBill("1"),
        makeBill("2"),
        makeBill("3"),
        makeBill("4"),
        makeBill("5"),
      ];
      const first = selectBillsForDisplay(bills, new Set());
      const second = selectBillsForDisplay(bills, new Set());
      expect(ids(first.displayBills)).toEqual(ids(second.displayBills));
    });

    it("注目議案を除いた上から3件を選ぶ", () => {
      const bills = [
        makeBill("1"),
        makeBill("2"),
        makeBill("3"),
        makeBill("4"),
        makeBill("5"),
      ];
      const result = selectBillsForDisplay(bills, new Set(["1", "2"]));
      expect(ids(result.displayBills)).toEqual(["3", "4", "5"]);
      expect(result.showMoreLink).toBe(true);
    });

    it("注目議案除外後に3件以下になった場合は全て表示", () => {
      const bills = [
        makeBill("1"),
        makeBill("2"),
        makeBill("3"),
        makeBill("4"),
      ];
      // 2件除外で残り2件
      const result = selectBillsForDisplay(bills, new Set(["1", "2"]));
      expect(ids(result.displayBills)).toEqual(["3", "4"]);
      expect(result.showMoreLink).toBe(true);
    });
  });
});
