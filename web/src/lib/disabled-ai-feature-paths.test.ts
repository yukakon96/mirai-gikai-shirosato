import fs from "node:fs";
import path from "node:path";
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

describe("一部をエンコードした URL", () => {
  it.each([
    "/bills/abc/%69nterview",
    "/%72eport/r1",
    "/api/%69nterview/chat",
  ])("%s も閉じる", (pathname) => {
    expect(isDisabledAiFeaturePath(pathname, allOff)).toBe(true);
  });

  it("%2F を含む URL も閉じる", () => {
    expect(isDisabledAiFeaturePath("/bills/a%2Fb/interview", allOff)).toBe(
      true
    );
  });

  it("壊れたエンコードでも例外にしない", () => {
    expect(isDisabledAiFeaturePath("/bills/%E0%A4%A", allOff)).toBe(false);
  });
});

/**
 * app/ 以下の page.tsx と route.ts(x) を集め、ルートグループ (main) を除いた URL を返す。
 * 動的セグメント [id] などは "x" に置き換える。/dev は middleware で別に閉じているので除く。
 */
function collectAppPaths(appDir: string): string[] {
  const results: string[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/^(page\.tsx|route\.tsx?)$/.test(entry.name)) {
        const rel = path.relative(appDir, dir).split(path.sep).join("/");
        const route =
          `/${rel.replace(/\([^)]+\)\/?/g, "")}`.replace(/\/+$/, "") || "/";
        results.push(route.replace(/\[[^\]]+\]/g, "x"));
      }
    }
  }
  walk(appDir);
  return results.filter((p) => !p.startsWith("/dev")).sort();
}

describe("app 以下の実際のルート", () => {
  const appPaths = collectAppPaths(path.resolve(__dirname, "../app"));

  /** AI機能を全部使わないときに閉じるルート（ルートを足したら、ここと判定の両方を直す） */
  const EXPECTED_CLOSED = [
    "/api/chat",
    "/api/interview/chat",
    "/api/interview/complete",
    "/api/og/report",
    "/bills/x/interview",
    "/bills/x/interview/chat",
    "/bills/x/interview/disclosure",
    "/bills/x/opinions",
    "/preview/bills/x/interview",
    "/preview/bills/x/interview/chat",
    "/preview/bills/x/interview/disclosure",
    "/report/x",
    "/report/x/chat-log",
    "/report/x/complete",
  ];

  it("AI機能を全部使わないときに閉じるルートが、想定の一覧と一致する", () => {
    const closed = appPaths.filter((p) => isDisabledAiFeaturePath(p, allOff));
    expect(closed).toEqual(EXPECTED_CLOSED);
  });

  it("AI機能らしい名前のルートが、閉じる一覧から漏れていない", () => {
    const aiLike = /interview|report|opinion|chat|expert|reaction/;
    const leaked = appPaths.filter(
      (p) => aiLike.test(p) && !isDisabledAiFeaturePath(p, allOff)
    );
    expect(leaked).toEqual([]);
  });
});
