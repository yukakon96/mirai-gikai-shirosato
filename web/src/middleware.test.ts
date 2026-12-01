import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { siteConfig } from "./config/site.config";
import {
  config,
  createFeatureDisabledResponse,
  isHtmlAcceptHeader,
  isValidDifficultyLevel,
  middleware,
} from "./middleware";

describe("isValidDifficultyLevel", () => {
  it("should return true for 'normal'", () => {
    expect(isValidDifficultyLevel("normal")).toBe(true);
  });

  it("should return true for 'hard'", () => {
    expect(isValidDifficultyLevel("hard")).toBe(true);
  });

  it("should return false for invalid value", () => {
    expect(isValidDifficultyLevel("easy")).toBe(false);
  });

  it("should return false for empty string", () => {
    expect(isValidDifficultyLevel("")).toBe(false);
  });

  it("should return false for null", () => {
    expect(isValidDifficultyLevel(null)).toBe(false);
  });
});

describe("isHtmlAcceptHeader", () => {
  it("should return true for text/html", () => {
    expect(isHtmlAcceptHeader("text/html")).toBe(true);
  });

  it("should return true for accept header with text/html among others", () => {
    expect(
      isHtmlAcceptHeader(
        "text/html,application/xhtml+xml,application/xml;q=0.9"
      )
    ).toBe(true);
  });

  it("should return false for application/json", () => {
    expect(isHtmlAcceptHeader("application/json")).toBe(false);
  });

  it("should return false for image/png", () => {
    expect(isHtmlAcceptHeader("image/png")).toBe(false);
  });

  it("should return false for empty string", () => {
    expect(isHtmlAcceptHeader("")).toBe(false);
  });
});

describe("createFeatureDisabledResponse", () => {
  it("404 の応答を作る（トップへの redirect にしない）", () => {
    const response = createFeatureDisabledResponse();
    expect(response.status).toBe(404);
    expect(response.headers.get("location")).toBeNull();
  });
});

describe("middleware の入口", () => {
  // 城里町版は AIインタビューを使わない設定。設定を有効にしたときはこのテストを飛ばす
  it.skipIf(siteConfig.features.aiInterview)(
    "使わない設定の AIインタビューの画面と API に 404 を返す",
    async () => {
      for (const url of [
        "http://localhost/bills/abc/interview",
        "http://localhost/report/r1",
        "http://localhost/api/interview/chat",
      ]) {
        const response = await middleware(new NextRequest(url));
        expect(response.status).toBe(404);
      }
    }
  );

  // 城里町版は AIチャットも使わない設定。設定を有効にしたときはこのテストを飛ばす
  it.skipIf(siteConfig.features.aiChat)(
    "使わない設定の AIチャットの API に 404 を返す",
    async () => {
      const response = await middleware(
        new NextRequest("http://localhost/api/chat", { method: "POST" })
      );
      expect(response.status).toBe(404);
    }
  );
});

describe("middleware の matcher", () => {
  it.each([
    "/report/r1.png",
    "/report/r1",
    "/bills/abc/interview",
    "/bills/abc/interview/chat.png",
    "/bills/abc/opinions",
    "/preview/bills/abc/interview/chat",
    "/api/interview/chat",
    "/api/og/report",
    "/api/chat",
  ])("AI機能のルート %s は、末尾が画像の拡張子でも middleware を通る", (url) => {
    expect(unstable_doesMiddlewareMatch({ config, url })).toBe(true);
  });

  it.each([
    "/logo.png",
    "/_next/static/chunk.js",
    "/favicon.ico",
  ])("静的なファイル %s は、これまでどおり middleware を通らない", (url) => {
    expect(unstable_doesMiddlewareMatch({ config, url })).toBe(false);
  });
});
