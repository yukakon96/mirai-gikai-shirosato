import { describe, expect, it } from "vitest";
import {
  type SortableBill,
  sortBillsForDisplay,
} from "./sort-bills-for-display";

function bill(bill_number: string, published_at: string | null): SortableBill {
  return { bill_number, published_at };
}

const numbers = (bills: SortableBill[]) => bills.map((b) => b.bill_number);

describe("sortBillsForDisplay", () => {
  it("議会に出された日の新しい順に並べる", () => {
    const sorted = sortBillsForDisplay([
      bill("議案第52号", "2026-10-14T10:00:00+09:00"),
      bill("議案第74号", "2026-12-08T10:00:00+09:00"),
      bill("議案第51号", "2026-09-25T10:00:00+09:00"),
    ]);

    expect(numbers(sorted)).toEqual(["議案第74号", "議案第52号", "議案第51号"]);
  });

  it("同じ日なら議案番号を数として比べる", () => {
    const day = "2026-10-14T10:00:00+09:00";
    const sorted = sortBillsForDisplay([
      bill("議案第60号", day),
      bill("議案第9号", day),
      bill("議案第52号", day),
    ]);

    expect(numbers(sorted)).toEqual(["議案第9号", "議案第52号", "議案第60号"]);
  });

  it("同じ日に種別が混ざるときは議案・陳情・発議・報告の順にする", () => {
    const day = "2026-12-08T10:00:00+09:00";
    const sorted = sortBillsForDisplay([
      bill("報告第31号", day),
      bill("陳情第2号", day),
      bill("発議第3号", day),
      bill("議案第74号", day),
    ]);

    expect(numbers(sorted)).toEqual([
      "議案第74号",
      "陳情第2号",
      "発議第3号",
      "報告第31号",
    ]);
  });

  it("日付がないものは最後に回す", () => {
    const sorted = sortBillsForDisplay([
      bill("議案第73号", null),
      bill("発議第1号", null),
      bill("議案第51号", "2026-09-25T10:00:00+09:00"),
    ]);

    expect(numbers(sorted)).toEqual(["議案第51号", "議案第73号", "発議第1号"]);
  });

  it("読めない日付は日付がないものと同じ扱いにする", () => {
    const sorted = sortBillsForDisplay([
      bill("議案第2号", "not-a-date"),
      bill("議案第1号", "2026-10-14T10:00:00+09:00"),
    ]);

    expect(numbers(sorted)).toEqual(["議案第1号", "議案第2号"]);
  });

  it("数字を含まない議案番号は同じ種別の中で最後に回す", () => {
    const day = "2026-10-14T10:00:00+09:00";
    const sorted = sortBillsForDisplay([
      bill("議案", day),
      bill("議案第52号", day),
    ]);

    expect(numbers(sorted)).toEqual(["議案第52号", "議案"]);
  });

  it("同じ日なら時刻が違っても議案番号順にする", () => {
    const sorted = sortBillsForDisplay([
      bill("議案第60号", "2026-10-14T18:30:00+09:00"),
      bill("議案第9号", "2026-10-14T09:00:00+09:00"),
      bill("議案第52号", "2026-10-14T23:59:00+09:00"),
    ]);

    expect(numbers(sorted)).toEqual(["議案第9号", "議案第52号", "議案第60号"]);
  });

  it("日本時間で日をまたぐと別の日として扱う", () => {
    // UTC では同じ 2026-10-14 だが、日本時間では 14日 と 15日
    const sorted = sortBillsForDisplay([
      bill("議案第1号", "2026-10-14T10:00:00Z"),
      bill("議案第99号", "2026-10-14T16:00:00Z"),
    ]);

    expect(numbers(sorted)).toEqual(["議案第99号", "議案第1号"]);
  });

  it("全角の議案番号も半角と同じに扱う", () => {
    const day = "2026-10-14T10:00:00+09:00";
    const sorted = sortBillsForDisplay([
      bill("議案第６０号", day),
      bill("議案第9号", day),
      bill("議案第５２号", day),
    ]);

    expect(numbers(sorted)).toEqual([
      "議案第9号",
      "議案第５２号",
      "議案第６０号",
    ]);
  });

  it("元の配列は変えない", () => {
    const original = [
      bill("議案第52号", "2026-10-14T10:00:00+09:00"),
      bill("議案第74号", "2026-12-08T10:00:00+09:00"),
    ];
    const before = numbers(original);

    sortBillsForDisplay(original);

    expect(numbers(original)).toEqual(before);
  });
});
