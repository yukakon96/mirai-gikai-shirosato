/**
 * サイト設定ファイル（Admin）
 *
 * Fork して別の地方議会向けに使用する場合はこのファイルを変更してください。
 * web 側の `web/src/config/site.config.ts` と値を揃える必要があります。
 *
 * @see FORK_GUIDELINES.md
 * @see docs/20260304_1000_別地域向けfork手順.md
 */
export const siteConfig = {
  /** 「みらい議会」の名称を使う場合は「みらい議会＠地域名」形式にすること */
  siteName: "みらい議会＠城里町",
  /** 自治体名（例: "サンプル市" / "サンプル県" / "サンプル町"） */
  cityName: "城里町",
  /** 議会名（例: "サンプル市議会" / "サンプル県議会"） */
  councilName: "城里町議会",
  /** 住民の呼称（例: "市民" / "県民" / "区民" / "町民"）。AIプロンプトから参照する */
  residentTerm: "町民",
  councilBaseUrl: "https://www.town.shirosato.lg.jp/section.php?code=1",
  councilBillsDetailUrl:
    "https://www.town.shirosato.lg.jp/shiroatomachigikai/giansyo/",
  /**
   * 会派名の例。AI情報収集のプロンプトで、会派名の表記ゆれを吸収するために使う。
   * fork 先の議会で実際に使われている会派名を列挙すること。
   * 城里町版は会派がないため、会派名の例の代わりに収集しない旨の指示文を入れている。
   */
  councilFactionExamples:
    "城里町議会の議員名簿には会派の記載がないため、会派見解は収集不要。factionStances は空配列で返す",
} as const;
