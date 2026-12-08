import { notFound, redirect } from "next/navigation";
import { SLUG_RE, channelSlug } from "@/lib/sources";

/** 매체 주소 — /daangn → /?utm_source=daangn (유입경로 「당근」). 매체 이름표는 lib/sources.ts */
export default async function ChannelRedirect({ params }: { params: Promise<{ channel: string }> }) {
  const { channel } = await params;
  const slug = channelSlug(decodeURIComponent(channel));
  if (!SLUG_RE.test(slug)) notFound();
  redirect(`/?utm_source=${encodeURIComponent(slug)}`);
}
