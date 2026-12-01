import { describe, expect, it } from "vitest";
import { isDisabledAiFeaturePath } from "./disabled-ai-feature-paths";

const allOff = { aiChat: false, aiInterview: false };
const allOn = { aiChat: true, aiInterview: true };

describe("isDisabledAiFeaturePath", () => {
  describe("AIインタビューを使わないとき", () => {
    it.each([
      "/bills/abc/interview",
      "/bills/abc/interview/chat",
      "/bills/abc/interview/disclosure",
      "/bills/abc/opinions",
      "/preview/bills/abc/interview",
      "/preview/bills/abc/interview/chat",
      "/report/r1",
      "/report/r1/chat-log",
      "/report/r1/complete",
      "/api/interview/chat",
      "/api/interview/complete",
      "/api/og/report",
    ])("%s を閉じる", (pathname) => {
      expect(isDisabledAiFeaturePath(pathname, allOff)).toBe(true);
    });

    it.each([
      "/",
      "/bills",
      "/bills/abc",
      "/preview/bills/abc",
      "/bills/abc/interviewer",
      "/reports",
      "/privacy",
      "/terms",
      "/api/revalidate",
    ])("%s は閉じない", (pathname) => {
      expect(isDisabledAiFeaturePath(pathname, allOff)).toBe(false);
    });
  });

  describe("AIチャットを使わないとき", () => {
    it("/api/chat を閉じる", () => {
      expect(isDisabledAiFeaturePath("/api/chat", allOff)).toBe(true);
    });

    it("/api/chatbot のような別の URL は閉じない", () => {
      expect(isDisabledAiFeaturePath("/api/chatbot", allOff)).toBe(false);
    });
  });

  describe("機能を使うとき", () => {
    it.each([
      "/bills/abc/interview/chat",
      "/report/r1",
      "/api/interview/chat",
      "/api/chat",
    ])("%s は閉じない", (pathname) => {
      expect(isDisabledAiFeaturePath(pathname, allOn)).toBe(false);
    });

    it("AIインタビューだけ使うときは、チャットの API だけを閉じる", () => {
      const flags = { aiChat: false, aiInterview: true };
      expect(isDisabledAiFeaturePath("/api/chat", flags)).toBe(true);
      expect(isDisabledAiFeaturePath("/api/interview/chat", flags)).toBe(false);
    });
  });
});
