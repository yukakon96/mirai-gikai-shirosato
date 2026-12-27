import type { BillStatusEnum } from "../types";

export type BillStatusVariant = "light" | "default" | "dark" | "muted";

/**
 * 件数集計用の簡略化されたステータスラベル（審議中の3状態をまとめる）。
 * カードや詳細ヘッダーのバッジが出すのは bill-status-badge.tsx 側のラベル。
 * Record にしているのは、状態が増えたときに
 * 分岐漏れを型検査で止めるため（default で握りつぶさない）。
 */
const CARD_STATUS_LABELS: Record<BillStatusEnum, string> = {
  preparing: "議案上程前",
  submitted: "議会審議中",
  in_committee: "議会審議中",
  plenary_session: "議会審議中",
  approved: "可決",
  rejected: "否決",
  adopted: "採択",
  partially_adopted: "趣旨採択",
  reported: "報告",
};

/** ステータスに対応するBadgeのvariant */
const STATUS_VARIANTS: Record<BillStatusEnum, BillStatusVariant> = {
  preparing: "muted",
  submitted: "light",
  in_committee: "light",
  plenary_session: "light",
  approved: "default",
  rejected: "dark",
  adopted: "default",
  partially_adopted: "default",
  reported: "default",
};

/** 件数集計用の簡略化されたステータスラベルを取得 */
export function getCardStatusLabel(status: BillStatusEnum): string {
  return CARD_STATUS_LABELS[status];
}

/** ステータスに対応するBadgeのvariantを取得 */
export function getStatusVariant(status: BillStatusEnum): BillStatusVariant {
  return STATUS_VARIANTS[status];
}
