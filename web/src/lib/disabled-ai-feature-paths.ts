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

/** %69nterview のように一部をエンコードした URL も、元の文字に戻してから判定する */
function decodePathname(pathname: string): string {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

export function isDisabledAiFeaturePath(
  rawPathname: string,
  flags: AiFeatureFlags
): boolean {
  const pathname = decodePathname(rawPathname);
  if (
    !flags.aiInterview &&
    INTERVIEW_PATH_PATTERNS.some((pattern) => pattern.test(pathname))
  ) {
    return true;
  }
  if (
    !flags.aiChat &&
    CHAT_PATH_PATTERNS.some((pattern) => pattern.test(pathname))
  ) {
    return true;
  }
  return false;
}
