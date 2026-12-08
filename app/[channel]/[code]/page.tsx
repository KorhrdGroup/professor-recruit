import { notFound, redirect } from "next/navigation";
import { SLUG_RE, channelSlug } from "@/lib/sources";

/** 매체 + 소재 번호 — /daangn/C001 → /?utm_source=daangn&material_id=C001 (유입경로 「당근_소재_C001」) */
export default async function ChannelCodeRedirect({ params }: { params: Promise<{ channel: string; code: string }> }) {
  const { channel, code } = await params;
  const slug = channelSlug(decodeURIComponent(channel));
  if (!SLUG_RE.test(slug)) notFound();
  const q = new URLSearchParams({ utm_source: slug, material_id: decodeURIComponent(code).slice(0, 30) });
  redirect(`/?${q.toString()}`);
}
