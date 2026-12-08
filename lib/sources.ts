/**
 * 유입경로 (2026-12-08 사용자 「당근 · 네이버 · 인스타 … 다 연결」).
 * 광고마다 매체 주소를 건다 → 그 주소가 `/?utm_source=매체` 로 넘기고 → 지원하면
 * 오피스 교수 DB 「유입경로」에 한글 이름이 들어간다.
 *
 *   https://도메인/daangn          → 「당근」
 *   https://도메인/daangn/C001     → 「당근_소재_C001」 (소재 · 광고 번호를 붙이면 소재별로 셀 수 있다)
 *   https://도메인/                → 「지원폼」 (링크 없이 바로 들어온 분)
 *
 * 매체 이름은 barosocial 과 같게 두었다(오피스 문의 DB 와 글자가 같아야 나중에 같이 셀 수 있다).
 * 새 매체는 아래 표에 한 줄 더하면 된다.
 */
export const CHANNELS: Record<string, string> = {
  // barosocial 과 같은 매체
  daangn: "당근",
  naver: "네이버",
  naverblog: "네이버블로그",
  navercafe: "네이버카페",
  naverreward: "네이버리워드",
  insta: "인스타",
  facebook: "페이스북",
  meta: "메타",
  google: "구글",
  youtube: "유튜브",
  kakao: "카카오",
  tiktok: "틱톡",
  toss: "토스",
  mamcafe: "맘카페",
  cashslide: "캐시슬라이드",
  cashwalk: "캐시워크",
  // 교강사 모집에 쓰는 곳
  hibrain: "하이브레인넷",
  saramin: "사람인",
  jobkorea: "잡코리아",
  incruit: "인크루트",
  work24: "고용24",
  albamon: "알바몬",
  threads: "스레드",
  band: "밴드",
  blog: "블로그",
  sms: "문자",
  email: "이메일",
  homepage: "홈페이지",
};

/** 다른 이름으로 들어와도 같은 매체로 (instagram → insta 등) */
const ALIASES: Record<string, string> = {
  instagram: "insta",
  ig: "insta",
  fb: "facebook",
  yt: "youtube",
  carrot: "daangn",
  kakaotalk: "kakao",
  worknet: "work24",
  mail: "email",
};

export const SLUG_RE = /^[a-z0-9_-]{1,30}$/;
const CODE_RE = /^[A-Za-z0-9가-힣_-]{1,30}$/;

export function channelSlug(raw: string): string {
  const s = raw.trim().toLowerCase();
  return ALIASES[s] ?? s;
}

/** 주소의 utm_source · material_id → 오피스에 남길 유입경로 글자 */
export function formatSource(utmSource: string, materialId: string): string {
  const slug = channelSlug(utmSource);
  if (!slug || !SLUG_RE.test(slug)) return "지원폼";
  const name = CHANNELS[slug] ?? slug; // 표에 없는 매체도 버리지 않고 그대로 남긴다
  const code = materialId.trim();
  return code && CODE_RE.test(code) ? `${name}_소재_${code}` : name;
}
