/**
 * 議案の表示順
 *
 * 1. 議会に出された日（published_at）の新しい順。日付がないものは最後
 * 2. 同じ日なら議案番号順（種別は読みの順、番号は数の順）
 *
 * 議案番号は "議案第52号" のような文字列で、数値の列を持たない。DB の
 * order だけだと "議案第9号" が "議案第52号" より後ろに来てしまうため、
 * 取得したあとにこの関数で並べ直す。
 *
 * published_at は日時だが、画面に出しているのは日付だけ（formatDateJST）
 * なので、ここでも日本時間の日付に丸めてから比べる。同じ日に時刻だけ違う
 * 議案が、画面上は同じ日付なのに番号順に並ばない、という見え方を防ぐ。
 */

/** 並べ替えに要る最小限の形 */
export type SortableBill = {
  published_at: string | null;
  bill_number: string;
};

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** 全角の数字・記号を半角にそろえる（"議案第５２号" → "議案第52号"） */
function normalize(billNumber: string): string {
  return billNumber.normalize("NFKC");
}

/** "議案第52号" → "議案"（最初の数字より前から「第」「号」を抜いた種別） */
function billNumberLabel(billNumber: string): string {
  return normalize(billNumber)
    .split(/\d/)[0]
    .replace(/[第号]/g, "");
}

/** "議案第52号" → 52。数字がなければ Infinity（同じ種別の中で最後） */
function billNumberValue(billNumber: string): number {
  const matched = normalize(billNumber).match(/\d+/);
  return matched ? Number(matched[0]) : Number.POSITIVE_INFINITY;
}

/** published_at を日本時間の日付（通し日数）に。無いもの・読めないものは null */
function publishedDayValue(publishedAt: string | null): number | null {
  if (!publishedAt) {
    return null;
  }
  const parsed = Date.parse(publishedAt);
  return Number.isNaN(parsed)
    ? null
    : Math.floor((parsed + JST_OFFSET_MS) / DAY_MS);
}

export function compareBillsForDisplay(
  a: SortableBill,
  b: SortableBill
): number {
  const dayA = publishedDayValue(a.published_at);
  const dayB = publishedDayValue(b.published_at);

  if (dayA === null || dayB === null) {
    // 日付がないものは最後に回す
    if (dayA !== dayB) {
      return dayA === null ? 1 : -1;
    }
  } else if (dayA !== dayB) {
    return dayB - dayA;
  }

  // 種別は読みの順。議案・陳情・発議・報告のほか、新しい種別が出てきた
  // ときも読みの順に入る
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
