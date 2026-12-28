/**
 * 議案の表示順
 *
 * 1. 議会に出された日（published_at）の新しい順。日付がないものは最後
 * 2. 同じ日なら議案番号順（種別は読みの順、番号は数の順）
 *
 * 議案番号は "議案第52号" のような文字列で、数値の列を持たない。DB の
 * order だけだと "議案第9号" が "議案第52号" より後ろに来てしまうため、
 * 取得したあとにこの関数で並べ直す。
 */

/** 並べ替えに要る最小限の形 */
export type SortableBill = {
  published_at: string | null;
  bill_number: string;
};

/** "議案第52号" → "議案"（最初の数字より前から「第」「号」を抜いた種別） */
function billNumberLabel(billNumber: string): string {
  return billNumber.split(/\d/)[0].replace(/[第号]/g, "");
}

/** "議案第52号" → 52。数字がなければ Infinity（同じ種別の中で最後） */
function billNumberValue(billNumber: string): number {
  const matched = billNumber.match(/\d+/);
  return matched ? Number(matched[0]) : Number.POSITIVE_INFINITY;
}

/** published_at をミリ秒に。無いもの・読めないものは null */
function publishedAtValue(publishedAt: string | null): number | null {
  if (!publishedAt) {
    return null;
  }
  const parsed = Date.parse(publishedAt);
  return Number.isNaN(parsed) ? null : parsed;
}

export function compareBillsForDisplay(
  a: SortableBill,
  b: SortableBill
): number {
  const timeA = publishedAtValue(a.published_at);
  const timeB = publishedAtValue(b.published_at);

  if (timeA === null || timeB === null) {
    // 日付がないものは最後に回す
    if (timeA !== timeB) {
      return timeA === null ? 1 : -1;
    }
  } else if (timeA !== timeB) {
    return timeB - timeA;
  }

  // 種別は読みの順（議案 → 陳情 → 発議 → 報告）
  const byLabel = billNumberLabel(a.bill_number).localeCompare(
    billNumberLabel(b.bill_number),
    "ja"
  );
  if (byLabel !== 0) {
    return byLabel;
  }

  return billNumberValue(a.bill_number) - billNumberValue(b.bill_number);
}

/** 元の配列は変えずに、表示順に並べ直したものを返す */
export function sortBillsForDisplay<T extends SortableBill>(bills: T[]): T[] {
  return [...bills].sort(compareBillsForDisplay);
}
