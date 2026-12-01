import {
  adminClient,
  cleanupTestBill,
  cleanupTestUser,
  createTestInterviewData,
  createTestUser,
} from "@test-utils/utils";
import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site.config";
import { fetchMorePublicReports } from "@/features/interview-report/server/actions/fetch-more-public-reports";
import { registerExpert } from "@/features/interview-report/server/actions/register-expert";
import { updatePublicSetting } from "@/features/interview-report/server/actions/update-public-setting";
import { toggleReaction } from "@/features/report-reaction/server/actions/toggle-reaction";
import type { ReactionType } from "@/features/report-reaction/shared/types";
import { AI_FEATURE_DISABLED_MESSAGE } from "@/lib/disabled-ai-feature-paths";
import { archiveInterviewSession } from "./archive-interview-session";
import { createInterviewSession } from "./create-interview-session";
import { submitInterviewFeedback } from "./submit-interview-feedback";
import { submitInterviewRating } from "./submit-interview-rating";

/**
 * AIインタビューを使わない設定のとき、インタビュー系の Server Action が
 * 入口で止まることを確かめる（URL を閉じても Server Action は呼べるため）。
 * 入口の止め方を外すと、認証や DB の処理に進んで別の結果になり、このテストが落ちる。
 * 城里町版は AIインタビューを使わない設定。設定を有効にしたときはこのテストを飛ばす。
 */
describe.skipIf(siteConfig.features.aiInterview)(
  "AIインタビューを使わないときの Server Action",
  () => {
    const sessionId = "00000000-0000-0000-0000-000000000000";

    it.each([
      ["toggleReaction", () => toggleReaction(sessionId, "x" as ReactionType)],
      [
        "registerExpert",
        () =>
          registerExpert({
            name: "テスト",
            affiliation: "テスト",
            email: "test@example.com",
            privacyAgreed: true,
          }),
      ],
      ["submitInterviewRating", () => submitInterviewRating(sessionId, 5)],
      ["submitInterviewFeedback", () => submitInterviewFeedback(sessionId, [])],
      ["archiveInterviewSession", () => archiveInterviewSession(sessionId)],
      ["updatePublicSetting", () => updatePublicSetting(sessionId, true)],
    ])("%s は「この機能は提供していません」を返す", async (_name, run) => {
      const result = await run();
      expect(result.success).toBe(false);
      expect(result.error).toBe(AI_FEATURE_DISABLED_MESSAGE);
    });

    it("fetchMorePublicReports は、公開レポートがある議案でも何も返さない", async () => {
      // 公開レポートを1件持つ議案を作る（止め方を外すと、このレポートが返ってきて落ちる）
      let userId: string | undefined;
      let billId: string | undefined;
      try {
        const user = await createTestUser();
        userId = user.id;
        const { bill, session } = await createTestInterviewData(user.id);
        billId = bill.id;
        const { error } = await adminClient.from("interview_report").insert({
          interview_session_id: session.id,
          is_public_by_admin: true,
          is_public_by_user: true,
        });
        if (error)
          throw new Error(`interview_report 作成失敗: ${error.message}`);

        const result = await fetchMorePublicReports(bill.id, 0);
        expect(result).toEqual({
          reports: [],
          reactionsRecord: {},
          hasMore: false,
        });
      } finally {
        // 途中で失敗しても、作れたものは消す
        if (billId) await cleanupTestBill(billId);
        if (userId) await cleanupTestUser(userId);
      }
    });

    it("createInterviewSession は受け付けない", async () => {
      await expect(
        createInterviewSession({ interviewConfigId: sessionId })
      ).rejects.toThrow(AI_FEATURE_DISABLED_MESSAGE);
    });
  }
);
