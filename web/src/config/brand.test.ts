// @vitest-environment jsdom
// logo.svg を実際に XML として読んで確かめるため（DOMParser を使う）。
// jsdom は devDependencies に入っているが @types/jsdom は無いので、
// 直接 import せず、この環境指定で入る DOMParser を使う。
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { brandColors, brandGradient } from "./brand";

/**
 * brandColors は globals.css の CSS 変数を参照できない箇所（OGP 画像生成など）のために
 * 同じ色を二重に持っている。手で揃える運用なのでズレても誰も気づけない。
 * ここで実ファイルを読んで突き合わせ、片方だけ変えたら落ちるようにしておく。
 *
 * 参照: web/src/config/brand.ts の fork 時チェックリスト
 */
const repoRoot = join(__dirname, "..", "..");

function readFileFromWebRoot(relativePath: string): string {
  return readFileSync(join(repoRoot, relativePath), "utf-8");
}

/** `:root { ... }` ブロック内の CSS 変数を読む（`.dark` 等の再定義は拾わない） */
function readRootCssVariable(css: string, name: string): string | undefined {
  const rootBlock = css.match(/:root\s*\{([\s\S]*?)\n\}/);
  if (!rootBlock) {
    return undefined;
  }
  const matched = rootBlock[1].match(
    new RegExp(`--${name}\\s*:\\s*([^;]+);`, "i")
  );
  return matched?.[1].trim();
}

function readThemeVariable(css: string, name: string): string | undefined {
  const matched = css.match(new RegExp(`--${name}\\s*:\\s*([^;]+);`, "i"));
  return matched?.[1].trim();
}

describe("brandColors", () => {
  const globalsCss = readFileFromWebRoot("src/app/globals.css");

  it("primary が globals.css の --primary と一致する", () => {
    expect(readRootCssVariable(globalsCss, "primary")).toBe(
      brandColors.primary
    );
  });

  it("primaryAccent が globals.css の --primary-accent と一致する", () => {
    expect(readRootCssVariable(globalsCss, "primary-accent")).toBe(
      brandColors.primaryAccent
    );
  });

  it("gradientStart が globals.css の --color-mirai-gradient-start と一致する", () => {
    expect(readThemeVariable(globalsCss, "color-mirai-gradient-start")).toBe(
      brandColors.gradientStart
    );
  });

  it("gradientEnd が globals.css の --color-mirai-gradient-end と一致する", () => {
    expect(readThemeVariable(globalsCss, "color-mirai-gradient-end")).toBe(
      brandColors.gradientEnd
    );
  });

  it("layout.tsx の themeColor と一致する", () => {
    const layout = readFileFromWebRoot("src/app/layout.tsx");
    const themeColor = layout.match(/themeColor:\s*"([^"]+)"/)?.[1];

    expect(themeColor).toBe(brandColors.primary);
  });

  it("manifest.json の theme_color と一致する", () => {
    const manifest = JSON.parse(readFileFromWebRoot("public/manifest.json"));

    expect(manifest.theme_color).toBe(brandColors.primary);
  });

  it("本家（team-mirai）の配色をそのまま使っていない", () => {
    // 本家の primary。fork 時に差し替え漏れがあれば落とす
    expect(brandColors.primary).not.toBe("#2aa693");
    expect(brandColors.primaryAccent).not.toBe("#0f8472");
  });
});

/**
 * ロゴも CSS 変数を読めないので、同じ色を SVG に直接書いている。
 * しかも SVG から書き出した PNG/JPG が6枚あり、ズレても画面では気づきにくい。
 * （タイルの地は --primary ではなく --color-mirai-green。brand.ts の注記を参照）
 */
describe("logo.svg", () => {
  const globalsCss = readFileFromWebRoot("src/app/globals.css");
  const logoSvg = readFileFromWebRoot("public/img/logo.svg");

  /** `<rect ... fill="#xxxxxx"/>` の塗り色（タイルの地） */
  function readTileFill(svg: string): string | undefined {
    return svg.match(/<rect[^>]*fill="([^"]+)"/)?.[1].toLowerCase();
  }

  /** `<g fill="#xxxxxx">` の塗り色をすべて拾う（穂） */
  function readGrainFills(svg: string): string[] {
    return [...svg.matchAll(/<g\s+fill="([^"]+)"/g)].map((m) =>
      m[1].toLowerCase()
    );
  }

  /**
   * 壊れていても見た目では気づけないので、実際に読んで確かめる。
   * 2026/12/29 に、コメントに `--primary` と書いて XML を壊した
   * （XML はコメントの中にハイフン2つを許さない。終端と同じ並びのため）。
   */
  it("XML として読める", () => {
    const parsed = new DOMParser().parseFromString(logoSvg, "image/svg+xml");

    // 壊れていると parsererror 要素が入る（例外にはならない）
    expect(parsed.querySelector("parsererror")?.textContent ?? null).toBeNull();
    expect(parsed.documentElement.tagName).toBe("svg");
  });

  /**
   * next/image は先頭 1024 バイトだけを見て画像かどうかを決める
   * （next/dist/server/image-optimizer.js の detectContentType）。
   * 開きタグがそこに収まっていないと「画像ではない」と見なされ 400 になる。
   * 2026/12/29 に、説明を <svg> の前に置いて実際に越えた。
   * 「1024 以内」ではなく「先頭」を見るのは、バイト位置を探す書き方だと
   * 説明文の中の <svg> という字を拾ってしまい、本当に越えていても
   * 気づけないため。説明は開きタグの後ろに置く。
   */
  it("<svg> で始まる", () => {
    expect(logoSvg.startsWith("<svg ")).toBe(true);
  });

  it("タイルの地が globals.css の --color-mirai-green と一致する", () => {
    const green = readThemeVariable(globalsCss, "color-mirai-green");

    expect(readTileFill(logoSvg)).toBe(green?.toLowerCase());
  });

  it("穂の金が gradientStart と一致する", () => {
    expect(readGrainFills(logoSvg)).toContain(
      brandColors.gradientStart.toLowerCase()
    );
  });
});

describe("brandGradient", () => {
  it("グラデーションの両端に brandColors の値を使う", () => {
    expect(brandGradient).toContain(brandColors.gradientStart);
    expect(brandGradient).toContain(brandColors.gradientEnd);
  });
});
