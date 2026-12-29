import { formatDateWithDots } from "@/lib/utils/date";
import type { CouncilSession } from "../../shared/types";

type CurrentCouncilSessionProps = {
  session: CouncilSession | null;
};

export function CurrentCouncilSession({ session }: CurrentCouncilSessionProps) {
  return (
    <div className="w-full bg-mirai-surface-muted px-6 py-6">
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-4 flex-1">
          <h2 className="text-xl font-bold text-gray-800 leading-[0.9]">
            本日は
          </h2>
          {/*
            開会中は深緑に白抜き（10.6:1）で目立たせ、閉会中は白地に深緑の文字
            （10.6:1）で静かに見せる。淡い緑の帯の上で、どちらも AA を満たす。
          */}
          <div
            className={`
            inline-flex items-center justify-center px-5 py-1.5 rounded-[50px]  shrink-0
            ${
              session == null
                ? "bg-white text-mirai-green"
                : "bg-mirai-green text-white"
            }
            `}
          >
            <span className="text-base font-bold leading-[1.48]">
              {session == null ? "閉会中" : "開会中"}
            </span>
          </div>
        </div>
        {session != null && (
          <div className="text-sm leading-[1.5] shrink-0">
            <div>{session.name}</div>
            <div>{formatDateWithDots(session.start_date)}〜</div>
          </div>
        )}
      </div>
    </div>
  );
}
