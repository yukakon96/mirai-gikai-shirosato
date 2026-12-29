import type { BillWithContent } from "../types";

const MAX_DISPLAY_COUNT = 3;

export type BillDisplayResult = {
  /** 表示する議案 */
  displayBills: BillWithContent[];
  /** 「その他議案」リンクを表示するか（4件以上の場合） */
  showMoreLink: boolean;
};

/**
 * タグ別セクションに表示する議案を選択する
 *
 * 渡された順（sortBillsForDisplay で並べた順）の上から選ぶ。見るたびに
 * 並びが変わらないようにするため、ランダムには選ばない。
 *
 * ロジック:
 * - 3件以下: 全て掲載、「その他議案」リンクなし
 * - 4件以上: 注目の議案で掲載済みのものを除き、上から3件。リンクあり
 *
 * @param bills - そのタグに紐づく全議案（表示順に並んでいること）
 * @param featuredBillIds - 注目の議案セクションで掲載済みの議案ID
 */
export function selectBillsForDisplay(
  bills: BillWithContent[],
  featuredBillIds: Set<string>
): BillDisplayResult {
  if (bills.length <= MAX_DISPLAY_COUNT) {
    return { displayBills: bills, showMoreLink: false };
  }

  // 注目の議案で掲載済みのものを除外
  const candidates = bills.filter((bill) => !featuredBillIds.has(bill.id));

  return {
    displayBills: candidates.slice(0, MAX_DISPLAY_COUNT),
    showMoreLink: true,
  };
}
