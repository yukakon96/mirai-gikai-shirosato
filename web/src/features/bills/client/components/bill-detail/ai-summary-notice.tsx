import { Info } from "lucide-react";

/**
 * 解説のすぐ上に出す、AI 要約であることの注意書き。
 *
 * 同じ内容をページ下部の BillDisclaimer でも伝えているが、そちらは読み終える
 * まで目に入らない。読む前に見える位置にも置く。
 * 文面を変えるときは BillDisclaimer と /faq も合わせること。
 */
export function AiSummaryNotice() {
  return (
    <div className="mb-6 flex items-start gap-2 rounded-md bg-mirai-surface-warm px-4 py-3">
      <Info
        aria-hidden="true"
        className="mt-0.5 h-4 w-4 shrink-0 text-primary-accent"
      />
      <p className="text-xs leading-relaxed text-mirai-text-note">
        この解説は、AIが自動で要約したものです。人によるファクトチェックは行っていません。詳しくは、必ず町の議案書などの一次ソースをご確認ください。
      </p>
    </div>
  );
}
