import type { Metadata } from "next";
import { Container } from "@/components/layouts/container";
import {
  LegalList,
  LegalPageLayout,
  LegalParagraph,
  LegalSectionTitle,
} from "@/components/layouts/legal-page-layout";
import { siteConfig } from "@/config/site.config";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: `プライバシーポリシー | ${siteConfig.siteName}`,
  description: `${siteConfig.siteName}のプライバシーポリシー`,
};

/**
 * 本文中で繰り返し使う定義語。
 * 第1節で（AIインタビュー有効時のみ）「以下『○○AIインタビュー機能』といいます。」と定義し、以降はこれを参照する。
 * サービス名はfork先ごとに変わるため、文言を直書きしない。
 */
const interviewFeatureName = `${siteConfig.siteName}AIインタビュー機能`;

/** AIインタビューを使うときだけ、その取り扱いの記述（第1・2・3・8節）を出す */
const showInterview = siteConfig.features.aiInterview;

/** 対話ログ（AIチャット・AIインタビュー）を扱うか。第6節の「および対話ログ」を出すかどうか */
const keepsConversationLogs =
  siteConfig.features.aiChat || siteConfig.features.aiInterview;
/** 第4節の、AI処理（対話）に伴うデータ保管の一文。対話ログを扱わないときは出さない */
const aiDataSecurityNote = keepsConversationLogs
  ? siteConfig.managingParty
    ? "AI処理に伴うデータ保管についても、最新のセキュリティ対策を講じます。"
    : "AI処理に伴うデータ保管についても、必要なセキュリティ対策を講じます。"
  : "";
const storedDataLabel = keepsConversationLogs
  ? "取得した個人情報および対話ログ"
  : "取得した個人情報";

/** 問い合わせ先がGoogleフォームか（フォームの扱いの段落を出すかどうか）。短縮URL（forms.gle）も含める */
const isGoogleFormContact = [
  "https://docs.google.com/forms/",
  "https://forms.gle/",
].some((prefix) => siteConfig.operator.contactUrl.startsWith(prefix));

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      className="bg-transparent pt-24 md:pt-12"
      title="プライバシーポリシー"
      description={`${siteConfig.siteName}における個人情報の取り扱いについてご説明します。`}
    >
      <Container className="space-y-8">
        <p className="text-sm text-mirai-text-muted">
          最終更新日：2026年12月1日
        </p>

        <LegalParagraph>
          {siteConfig.siteName}
          は、{siteConfig.operator.name}
          （以下「運営者」といいます。）が運営しています。本ポリシーは、運営者による個人情報の取り扱いを定めるものです。
        </LegalParagraph>

        <section className="space-y-4">
          <LegalSectionTitle>1. 個人情報の定義</LegalSectionTitle>
          <LegalParagraph>
            個人情報とは、以下のような情報であって、特定の個人を識別することができるものを指します。
          </LegalParagraph>
          <LegalList
            items={[
              "氏名、年齢、性別、住所、電話番号、職業、メールアドレス",
              "個人ごとに割り当てられたIDやパスワード、その他識別可能な記号",
              ...(showInterview
                ? [
                    `運営者の提供するサービスである${siteConfig.siteName}におけるAIインタビュー機能（以下「${interviewFeatureName}」といいます。）を通じて取得される対話ログ、音声データ、および行動履歴`,
                  ]
                : []),
              "他の情報と容易に照合することができ、それにより特定の個人を識別できることとなるもの",
            ]}
          />
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>2. 個人情報の収集方法と使用範囲</LegalSectionTitle>
          <LegalParagraph>
            個人情報をご提供いただく際には、ユーザーの同意に基づいて行うことを原則とします。また、運営者は、以下に定める目的での利用を除き、個人情報を無断で利用することはありません。
          </LegalParagraph>
          <LegalList
            items={[
              "ユーザーが利用する運営者のサービス（以下「本サービス」といいます。）の運営およびそれに伴うユーザーとのやりとり・情報提供",
              "本サービスの安全な運営に必要な不正対策",
              "本サービスの改善・新規開発",
              // 政党が運営主体の場合のみ政策立案を利用目的に含める
              ...(siteConfig.managingParty ? ["運営者による政策立案"] : []),
              "本サービスに係る情報提供",
              "上記の各利用目的に必要な各種調査・分析",
              "「3. 第三者への情報提供について」に定める場合における第三者への開示・提供",
            ]}
          />
          {/* 問い合わせ先がGoogleフォームのときだけ出す（別のサービスに替えたら、この段落も直す） */}
          {isGoogleFormContact && (
            <LegalParagraph>
              お問い合わせフォーム（Googleフォームを使用しています。回答はGoogleのサービス上に保存されます）でいただいた内容とメールアドレスは、お問い合わせへの対応、掲載内容の訂正、本サービスの改善のためにだけ使います（「3.
              第三者への情報提供について」に定める場合を除きます）。
            </LegalParagraph>
          )}
          {showInterview && (
            <>
              <LegalParagraph>
                なお、{interviewFeatureName}
                を通じて運営者が取得した回答内容については、運営者は、以下の通り取り扱います。
              </LegalParagraph>
              <LegalList
                items={[
                  "ユーザーが回答した内容は、本人が明示的に拒否した場合を除き、当ウェブサイトや報告書等で公開される可能性があります。",
                  "統計的利用：取得したデータは、個人を特定できない統計情報に加工した上で、第三者へ公表する場合があります。",
                ]}
              />
            </>
          )}
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>3. 第三者への情報提供について</LegalSectionTitle>
          <LegalParagraph>
            以下のいずれかに該当する場合を除き、個人情報を第三者に開示・提供することはありません。
          </LegalParagraph>
          <LegalList
            items={[
              ...(showInterview
                ? [
                    `「2. 個人情報の収集方法と使用範囲」に定める${interviewFeatureName}を通じて運営者が取得した回答内容の公開`,
                  ]
                : []),
              "利用者本人の同意がある場合",
              "統計的なデータなど、個人を特定できない状態で提供する場合",
              "法令に基づく開示請求（裁判所・警察等）があった場合",
              "不正アクセスや規約違反など、緊急の対応が必要と判断された場合",
            ]}
          />
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>4. 安全管理措置</LegalSectionTitle>
          <LegalParagraph>
            {siteConfig.managingParty
              ? `個人情報の適切な管理を行うために、責任者を定め、厳正な管理体制を構築しています。${aiDataSecurityNote}`
              : `個人情報は運営者が責任をもって適切に管理します。${aiDataSecurityNote}`}
          </LegalParagraph>
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>5. Cookie（クッキー）について</LegalSectionTitle>
          <LegalParagraph>
            {env.analytics.gaTrackingId
              ? "当ウェブサイトでは、利便性向上とアクセス解析（Googleアナリティクス等）のためにCookieを使用しています。これらは匿名で収集され、個人を特定するものではありません。"
              : "当ウェブサイトでは、利便性向上のためにCookie等を使用することがあります。Googleアナリティクス等のアクセス解析ツールは使用していません。"}
            表示速度の計測（Vercel Speed
            Insights）のため、ページの読み込みに関する情報を送信することがありますが、個人を特定するものではありません。
          </LegalParagraph>
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>6. 保管期間と廃棄</LegalSectionTitle>
          {/* 政治資金規正法は政党に適用される法令のため、政党運営時のみ言及する */}
          <LegalParagraph>
            {siteConfig.managingParty
              ? `${storedDataLabel}は、法令（政治資金規正法等）に基づき必要な期間（原則7年間）保管した後、適切な方法で廃棄・削除します。`
              : `${storedDataLabel}は、利用目的の達成に必要な期間および法令で保管が求められる期間に限り保管し、その後は適切な方法で廃棄・削除します。`}
          </LegalParagraph>
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>7. 改訂と通知</LegalSectionTitle>
          <LegalParagraph>
            本ポリシーは必要に応じて改訂されます。改訂内容はウェブサイトへの掲載をもって効力を生じるものとし、個別の通知は行いません。
          </LegalParagraph>
        </section>

        <section className="space-y-4">
          <LegalSectionTitle>8. お問い合わせ窓口</LegalSectionTitle>
          <LegalParagraph>
            個人情報の確認・修正・削除
            {showInterview &&
              `、または${interviewFeatureName}の回答公開に関する取り消し等`}
            のご相談は、下記までご連絡ください。
          </LegalParagraph>
          <LegalParagraph>お問い合わせ窓口</LegalParagraph>
          <LegalParagraph>
            {siteConfig.operator.name}
            {siteConfig.managingParty
              ? " 個人情報保護管理責任者"
              : "（運営者）"}
          </LegalParagraph>
          <LegalParagraph>
            <a
              href={siteConfig.operator.contactUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 break-all"
            >
              {siteConfig.operator.contactUrl}
            </a>
          </LegalParagraph>
        </section>
      </Container>
    </LegalPageLayout>
  );
}
