/**
 * AI機能（AIチャット・AIインタビュー）を使わない設定のときに閉じる URL かを判定する。
 *
 * 画面のボタンやリンクを消すだけでは、URL を直接開けば機能を使えてしまう
 * （公開設定のあるインタビューに参加して回答を送れる、など）。
 * middleware でこの判定を使い、該当する URL を 404 にする。
 *
 * URL を閉じても、開いているページから呼べる Server Action は止まらない。
 * インタビュー系の Server Action（"use server" のファイル）は、それぞれの入口でも
 * features.aiInterview を見て止める（中の処理は統合テストで使うので、入口だけで止める）。
 */
/** 使わない設定の機能の Server Action が返すエラー文 */
export const AI_FEATURE_DISABLED_MESSAGE = "この機能は提供していません";

export interface AiFeatureFlags {
  aiChat: boolean;
  aiInterview: boolean;
}

/** AIインタビューに関わる画面・API（インタビュー本体、当事者の意見、レポート、その OGP 画像） */
const INTERVIEW_PATH_PATTERNS: readonly RegExp[] = [
  /^\/(?:preview\/)?bills\/[^/]+\/(?:interview|opinions)(?:\/|$)/,
  /^\/report(?:\/|$)/,
  /^\/api\/interview(?:\/|$)/,
  /^\/api\/og\/report(?:\/|$)/,
];

/** AIチャットの API */
const CHAT_PATH_PATTERNS: readonly RegExp[] = [/^\/api\/chat(?:\/|$)/];

/** %69nterview のように一部をエンコードした URL も、元の文字に戻したものを判定に使う */
function decodePathname(pathname: string): string {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

function matchesAny(pathname: string, patterns: readonly RegExp[]): boolean {
  return patterns.some((pattern) => pattern.test(pathname));
}

export function isDisabledAiFeaturePath(
  rawPathname: string,
  flags: AiFeatureFlags
): boolean {
  // 元の文字列と、戻したものの両方で判定する（%2F を戻すと区切りが増えて合わなくなることがあるため）
  const candidates = [rawPathname, decodePathname(rawPathname)];
  if (
    !flags.aiInterview &&
    candidates.some((p) => matchesAny(p, INTERVIEW_PATH_PATTERNS))
  ) {
    return true;
  }
  if (
    !flags.aiChat &&
    candidates.some((p) => matchesAny(p, CHAT_PATH_PATTERNS))
  ) {
    return true;
  }
  return false;
}
