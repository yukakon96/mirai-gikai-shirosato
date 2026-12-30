import type { MetadataRoute } from "next";
import { getBills } from "@/features/bills/server/loaders/get-bills";
import { env } from "@/lib/env";
import { routes } from "@/lib/routes";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // VERCEL_URL はデプロイごとに変わる一時的なURLで、本番の公開URLではない。
  // sitemap.xml は検索エンジンに渡す正規のURLを載せる場所なので、
  // layout.tsx の metadataBase と同じ NEXT_PUBLIC_WEB_URL を使う。
  const baseUrl = env.webUrl;

  const bills = await getBills();

  // 末尾スラッシュ付きの baseUrl でも二重スラッシュにならないよう、
  // 他のページのOGPと同じく new URL で組み立てる。
  const billUrls = bills.map((bill) => ({
    url: new URL(routes.billDetail(bill.id), baseUrl).toString(),
    lastModified: new Date(bill.updated_at),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: new URL(routes.home(), baseUrl).toString(),
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1,
    },
    ...billUrls,
  ];
}
