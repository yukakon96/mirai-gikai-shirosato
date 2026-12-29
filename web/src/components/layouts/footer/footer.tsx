"use client";

import Image from "next/image";
import type { Route } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site.config";
import { usePathname } from "next/navigation";
import { isInterviewPage } from "@/lib/page-layout-utils";
import { routes } from "@/lib/routes";
import { policyLinks, primaryLinks } from "./footer.config";

export function Footer() {
  const pathname = usePathname();

  if (isInterviewPage(pathname)) {
    return null;
  }

  return (
    <footer className="bg-mirai-green text-mirai-footer-text">
      <div className="mx-auto flex w-full max-w-[500px] flex-col items-center px-6 py-14 pb-20 text-center">
        {siteConfig.features.showTeamMiraiSection && <FooterLogoSection />}
        <FooterPrimaryLinks />
        <FooterPolicies />
        <FooterOperator />
        {siteConfig.features.showTeamMiraiSection ? (
          <FooterCopyright />
        ) : (
          <FooterDisclaimer />
        )}
      </div>
    </footer>
  );
}

function FooterLogoSection() {
  return (
    <div className="flex flex-col items-center text-center mb-9">
      <Link
        href={routes.home()}
        aria-label={`${siteConfig.siteName} トップページ`}
      >
        {/*
          SVG は unoptimized で素のまま配る。next/image は
          dangerouslyAllowSVG が false のとき SVG を自動で素通しするので、
          本番はこれが無くても素通し。next.config.ts はこれを開発中だけ
          true にしているため、何も書かないと開発中だけ /_next/image を
          通り、本番と違う経路になる。
          ロゴとヒーロー背景はこの fork でときどき描き直す SVG で、
          描き直しが /_next/image 側の制約（先頭1024バイトに開きタグ・
          XMLの整形式）に触れると、そのとき画像が壊れるだけでなく、
          壊れた中身が .next/cache/images に残って直したあとも返り続ける
          （2026/12/29 に発生。実物を直しても、再起動しても戻らなかった）。
          素通しにしておけばその経路に入らない。SVG は最適化しても
          縮まないので、失うものはない。
          付けているのはロゴ3か所と top/hero.tsx。icons/ などほかの SVG は
          描き直さないので、付けていない。
        */}
        <Image
          src="/img/logo.svg"
          alt={siteConfig.siteName}
          width={128}
          height={128}
          className="h-auto"
          unoptimized
        />
      </Link>
    </div>
  );
}

function FooterPrimaryLinks() {
  return (
    <nav aria-label="主要リンク" className="w-full mb-5">
      <ul
        className="
      flex flex-col items-center gap-3 text-[14px] font-semibold text-mirai-footer-link
      md:flex-row md:justify-center md:gap-5
      "
      >
        {primaryLinks.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href as Route}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noreferrer" : undefined}
              className="transition-colors hover:text-mirai-footer-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mirai-footer-text"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function FooterPolicies() {
  return (
    <div className="flex flex-col items-center text-[12px] font-semibold text-mirai-footer-link mb-5">
      <ul className="flex flex-wrap justify-center gap-x-2 gap-y-1">
        {policyLinks.map((policy, index) => (
          <li key={policy.label} className="flex items-center gap-2">
            <Link
              href={policy.href as Route}
              target={policy.external ? "_blank" : undefined}
              rel={policy.external ? "noreferrer" : undefined}
              className="transition-colors hover:text-mirai-footer-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mirai-footer-text"
            >
              {policy.label}
            </Link>
            {index < policyLinks.length - 1 ? <span>｜</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * 運営者名の表示。
 * 利用規約・プライバシーポリシーでは siteConfig.operator.name を名乗っているので、
 * どのページからでも誰が運営しているか分かるようフッターにも出す。
 *
 * 消すときは siteConfig.features.showOperatorInFooter を false にする。
 * operator.name は規約・ポリシーの本文で主語に使っていて空にできないため、
 * フッターに出すかどうかは別のフラグで持っている。
 */
function FooterOperator() {
  if (!siteConfig.features.showOperatorInFooter || !siteConfig.operator.name) {
    return null;
  }
  return (
    <p className="mb-5 text-[12px] font-semibold text-mirai-footer-link">
      運営者：{siteConfig.operator.name}
    </p>
  );
}

/**
 * 非公式運営時の免責表示。
 * 本家サービスとの混同を防ぐため、FORK_GUIDELINES で表示が required とされている文言と、
 * 自治体・議会の公式サイトではないことの表示を並べる。
 * 運営者の立場（議員・会派等の利益相反）を開示する場合は siteConfig.operator.disclosure に設定する。
 * @see FORK_GUIDELINES.md 5. 免責文言の表示
 */
function FooterDisclaimer() {
  return (
    <div className="mt-1 mb-3 flex flex-col gap-1 text-center text-[11px] text-mirai-footer-note">
      <p>このサービスは政党チームみらいが運営しているものではありません</p>
      <p>
        {siteConfig.cityName}、{siteConfig.councilName}
        の公式サイトではありません。
      </p>
      {siteConfig.operator.disclosure && (
        <p>{siteConfig.operator.disclosure}</p>
      )}
    </div>
  );
}

function FooterCopyright() {
  return (
    <div className="text-center text-sm font-medium text-mirai-footer-link">
      © 2025 Team Mirai All rights Reserved
    </div>
  );
}
