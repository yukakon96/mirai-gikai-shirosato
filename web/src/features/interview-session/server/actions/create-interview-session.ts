"use server";

import { siteConfig } from "@/config/site.config";
import { AI_FEATURE_DISABLED_MESSAGE } from "@/lib/disabled-ai-feature-paths";
import type { InterviewSession } from "../../shared/types";
import { createInterviewSessionCore } from "../services/create-interview-session-core";

export async function createInterviewSession({
  interviewConfigId,
}: {
  interviewConfigId: string;
}): Promise<InterviewSession> {
  // AIインタビューを使わない設定のときは受け付けない（URL を閉じても Server Action は呼べるため）
  if (!siteConfig.features.aiInterview) {
    throw new Error(AI_FEATURE_DISABLED_MESSAGE);
  }

  return createInterviewSessionCore({ interviewConfigId });
}
