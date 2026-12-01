/**
 * AI機能（AIチャット・AIインタビュー）を使わない設定のときに閉じる URL かを判定する。
 *
 * 画面のボタンやリンクを消すだけでは、URL を直接開けば機能を使えてしまう
 * （公開設定のあるインタビューに参加して回答を送れる、など）。
 * middleware でこの判定を使い、該当する URL を 404 にする。
 */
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

export function isDisabledAiFeaturePath(
  pathname: string,
  flags: AiFeatureFlags
): boolean {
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
