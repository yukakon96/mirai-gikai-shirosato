import { parseMarkdown } from "@/lib/markdown";
import { AiSummaryNotice } from "../../../client/components/bill-detail/ai-summary-notice";
import type { BillWithContent } from "../../../shared/types";

interface BillContentProps {
  bill: BillWithContent;
}

export async function BillContent({ bill }: BillContentProps) {
  const markdownContent = bill.bill_content?.content;

  if (!markdownContent) {
    return null;
  }

  const content = await parseMarkdown(markdownContent);

  // 表まわり（末尾4行）：.table-scroll と .cell-nowrap は
  // lib/markdown/rehype-wrap-tables.ts が付ける。列が5本以上の表だけ最小幅を
  // 36rem（576px）にしてスマホでは表だけを横スクロールさせる。パソコン幅の
  // 本文枠（604px）より小さくして、ふつうの表ではパソコンで横スクロールが
  // 出ないようにしている（長い金額が何列も並ぶ表は、表の中だけスクロールする）
  return (
    <>
      <AiSummaryNotice />
      <div
        className="
            markdown-content max-w-none text-base
            [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-4
            [&_h2]:text-[22px] [&_h2]:font-bold [&_h2]:mb-4
            [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mb-2
            [&_p]:mb-4 [&_p]:leading-relaxed
            [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4
            [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4
            [&_li]:mb-4
            [&_a]:!underline [&_a]:!underline-offset-[3px]
            [&_a:hover]:opacity-70
            [&_blockquote]:border-l-4 [&_blockquote]:border-gray-300
            [&_blockquote]:pl-4
            [&_pre]:bg-gray-100 [&_pre]:p-4 [&_pre]:rounded [&_pre]:overflow-x-auto
            [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:rounded
            [&_section]:bg-white [&_section]:px-4 [&_section]:py-8 [&_section]:rounded-md [&_section]:mb-9
            [&_section]:break-all
            [&_section>*:last-child]:mb-0
            [&_section:has(>iframe)]:p-0
            [&_iframe.youtube-embed]:w-full [&_iframe.youtube-embed]:aspect-video [&_iframe.youtube-embed]:mb-4
            [&_iframe.youtube-embed]:rounded-lg [&_iframe.youtube-embed]:shadow-md
            [&_table]:w-full [&_table]:border-collapse [&_table]:mb-4 [&_table]:text-sm
            [&_th]:border [&_th]:border-gray-300 [&_th]:px-3 [&_th]:py-2 [&_th]:bg-gray-50 [&_th]:font-semibold [&_th]:text-left
            [&_td]:border [&_td]:border-gray-300 [&_td]:px-3 [&_td]:py-2
            [&_tr:nth-child(even)]:bg-gray-50
            [&_.table-scroll]:overflow-x-auto [&_.table-scroll]:mb-4 [&_.table-scroll>table]:mb-0
            [&_table]:[word-break:normal] [&_table]:[overflow-wrap:anywhere]
            [&_table:has(th:nth-child(5))]:min-w-[36rem]
            [&_.cell-nowrap]:whitespace-nowrap
          "
      >
        {content}
      </div>
    </>
  );
}
