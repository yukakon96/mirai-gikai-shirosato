"use server";

import { siteConfig } from "@/config/site.config";
import { AI_FEATURE_DISABLED_MESSAGE } from "@/lib/disabled-ai-feature-paths";
import { verifySessionOwnership } from "@/features/interview-session/server/utils/verify-session-ownership";
import {
  findReportBySessionId,
  updateReportPublicSetting,
} from "../repositories/interview-report-repository";

interface UpdatePublicSettingResult {
  success: boolean;
  error?: string;
}

/**
 * インタビューレポートの公開設定を更新する
 */
export async function updatePublicSetting(
  sessionId: string,
  isPublic: boolean
): Promise<UpdatePublicSettingResult> {
  // AIインタビューを使わない設定のときは受け付けない（URL を閉じても Server Action は呼べるため）
  if (!siteConfig.features.aiInterview) {
    return { success: false, error: AI_FEATURE_DISABLED_MESSAGE };
  }

  const ownershipResult = await verifySessionOwnership(sessionId);

  if (!ownershipResult.authorized) {
    return { success: false, error: ownershipResult.error };
  }

  try {
    const report = await findReportBySessionId(sessionId);
    await updateReportPublicSetting(report.id, isPublic);
    return { success: true };
  } catch {
    return { success: false, error: "公開設定の更新に失敗しました" };
  }
}
