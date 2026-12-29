"use client";

import { Search } from "lucide-react";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DesktopNav } from "@/components/layouts/navigation/desktop-nav";
import { siteConfig } from "@/config/site.config";
import { DifficultySelector } from "@/features/bill-difficulty/client/components/difficulty-selector";
import type { DifficultyLevelEnum } from "@/features/bill-difficulty/shared/types";
import type { CouncilSession } from "@/features/council-sessions/shared/types";
import { InterviewHeaderActions } from "@/features/interview-session/client/components/interview-header-actions";
import {
  isInterviewPage,
  shouldShowDifficultySelector,
} from "@/lib/page-layout-utils";
import { routes } from "@/lib/routes";
import { HamburgerMenu } from "./hamburger-menu";

interface HeaderClientProps {
  difficultyLevel: DifficultyLevelEnum;
  sessions: CouncilSession[];
}

export function HeaderClient({ difficultyLevel, sessions }: HeaderClientProps) {
  const pathname = usePathname();
  const isArchiveLayout = siteConfig.homeLayout === "archive";
  const showDifficultySelector = shouldShowDifficultySelector(pathname);
  const showInterviewActions = isInterviewPage(pathname);

  return (
    <header className="px-3 fixed top-4 left-0 right-0 z-40 max-w-[1440px] mx-auto">
      <div className="rounded-2xl bg-white shadow-sm mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo / Site Title */}
          <div className="flex items-center">
            <Link
              href={routes.home()}
              className="flex items-center space-x-2"
              aria-label="ホーム"
            >
              {/*
                城里町版のロゴ（稲穂）。ひな形ではここがチームみらいの
                ロゴだったため showTeamMiraiSection で隠していたが、
                独自ロゴに差し替えたので常に出す
              */}
              {/*
                unoptimized が要る理由は FooterLogoSection のコメントを参照
              */}
              <Image
                src="/img/logo.svg"
                alt=""
                width={36}
                height={36}
                className="h-9 w-9 shrink-0"
                unoptimized
              />
              <div
                className={
                  isArchiveLayout
                    ? "text-sm sm:text-base font-bold whitespace-nowrap"
                    : // 375px では text-xl のままだと、サイト名と難易度切替が
                      // 押し合ってどちらも折れる。狭い画面だけ1段小さくする
                      "text-base sm:text-xl font-bold"
                }
              >
                {siteConfig.siteName}
              </div>
            </Link>
          </div>

          {isArchiveLayout && <DesktopNav />}

          {/* Navigation */}
          {/*
            狭い画面では間隔を詰める。難易度切替が出るページ（トップ・議案
            詳細）では、sm（このリポジトリでは 500px）未満だとサイト名に
            使える幅が足りず、2〜3文字ずつ折り返してしまうため
            （360px で サイト名3行→2行）
          */}
          <nav
            className="flex items-center space-x-1 sm:space-x-2"
            aria-label="補助ナビゲーション"
          >
            {showDifficultySelector && (
              <DifficultySelector currentLevel={difficultyLevel} />
            )}
            {showInterviewActions && <InterviewHeaderActions />}
            {siteConfig.features.search && (
              <Link
                href={routes.search() as Route}
                aria-label="検索"
                className="p-2 text-mirai-text-muted hover:text-mirai-text transition-colors"
              >
                <Search className="size-5" />
              </Link>
            )}
            <HamburgerMenu sessions={sessions} />
          </nav>
        </div>
      </div>
    </header>
  );
}
