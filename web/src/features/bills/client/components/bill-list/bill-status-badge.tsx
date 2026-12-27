import { Badge } from "@/components/ui/badge";
import type { BillStatusEnum } from "../../../shared/types";
import { getStatusVariant } from "../../../shared/utils/bill-status";

interface BillStatusBadgeProps {
  status: BillStatusEnum;
  className?: string;
}

/**
 * バッジ用のステータスラベル。
 * 件数集計用（shared/utils/bill-status の getCardStatusLabel）は
 * 審議中の3状態を「議会審議中」にまとめるが、こちらは1つずつ出す。
 * Record にしているのは、状態が増えたときに分岐漏れを型検査で止めるため。
 */
const BADGE_STATUS_LABELS: Record<BillStatusEnum, string> = {
  preparing: "議案上程前",
  submitted: "上程済み",
  in_committee: "委員会審査中",
  plenary_session: "本会議採決中",
  approved: "可決",
  rejected: "否決",
  adopted: "採択",
  partially_adopted: "趣旨採択",
  reported: "報告",
};

export function BillStatusBadge({ status, className }: BillStatusBadgeProps) {
  return (
    <Badge variant={getStatusVariant(status)} className={className}>
      {BADGE_STATUS_LABELS[status]}
    </Badge>
  );
}
