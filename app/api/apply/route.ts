import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { formatSource } from '@/lib/sources';

/**
 * 학점은행제 지도교수 모집 지원 (2026-12-08) — 첫 화면(app/page.tsx) 지원폼이 부른다.
 * 오피스 「교수 DB」(professor_applicants 표)에 한 줄을 넣는다. 표 · 화면은 오피스(KorhrdGroupDB)가 주인:
 *   supabase/migrations/20261208_professor_applicants.sql · lib/professors/shared.ts (지원 분야 · 학위 글자를 맞춘다)
 * 학력은 여러 줄(degrees) — 가장 높은 학위 줄을 education · school · major 에도 적어 오피스 목록 · 검색에 쓴다.
 * 12-08 사용자: 생년월일 · 강의가능과목 · 보유자격증은 받지 않는다(오피스에서 과목을 직접 넣는다).
 */

const FIELDS = ['사회복지학', '경영학'];
/** 낮은 것 → 높은 것 순서 — 가장 높은 학위를 고를 때 쓴다 */
const DEGREES = ['전문학사', '학사', '석사', '박사 수료', '박사'];

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** 학력 줄 — { degree, school, major }. 잘못된 줄이 있으면 문구 */
function parseDegrees(raw: unknown): { list: { degree: string; school: string; major: string }[]; error: string | null } {
  if (!Array.isArray(raw) || raw.length === 0) return { list: [], error: '학력을 하나 이상 입력해주세요.' };
  if (raw.length > 10) return { list: [], error: '학력은 10줄까지 적을 수 있습니다.' };
  const list: { degree: string; school: string; major: string }[] = [];
  for (const r of raw) {
    const o = (r ?? {}) as Record<string, unknown>;
    const degree = str(o.degree, 10);
    const school = str(o.school, 60);
    const major = str(o.major, 60);
    if (!DEGREES.includes(degree)) return { list: [], error: '학위를 골라주세요.' };
    if (!school || !major) return { list: [], error: '학교명과 전공명을 입력해주세요.' };
    list.push({ degree, school, major });
  }
  return { list, error: null };
}

const YM = /^(19[6-9]\d|20\d\d)-(0[1-9]|1[0-2])$/;

/** 주요 경력 줄 — { org, role, start:'YYYY-MM', end:'YYYY-MM' | null(재직 중) }. 잘못된 줄이 있으면 문구 */
function parseCareers(raw: unknown): { list: { org: string; role: string; start: string; end: string | null }[]; error: string | null } {
  if (!Array.isArray(raw)) return { list: [], error: '주요 경력을 입력해주세요.' };
  const list = [];
  for (const x of raw.slice(0, 20)) {
    const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
    const org = str(o.org, 60);
    const role = str(o.role, 80);
    const start = str(o.start, 7);
    const end = o.end === null ? null : str(o.end, 7);
    if (!org || !role || !YM.test(start) || (end !== null && (!YM.test(end) || end < start))) {
      return { list: [], error: '주요 경력의 기관명 · 담당 업무 · 기간을 확인해주세요.' };
    }
    list.push({ org, role, start, end });
  }
  if (!list.length) return { list, error: '주요 경력을 하나 이상 입력해주세요.' };
  return { list, error: null };
}

export async function POST(request: NextRequest) {
  const body = ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;

  // 사람은 못 보는 칸이 채워졌으면 기계 — 저장하지 않고 성공처럼 답한다
  if (str(body.website, 100)) return NextResponse.json({ ok: true });

  const name = str(body.name, 40);
  const digits = str(body.contact, 20).replace(/\D/g, '');
  const email = str(body.email, 120).replace(/\s/g, '').toLowerCase();
  const fields = Array.isArray(body.fields) ? FIELDS.filter((f) => (body.fields as unknown[]).map(String).includes(f)) : [];
  const degrees = parseDegrees(body.degrees);
  const careers = parseCareers(body.careers);

  if (!name) return NextResponse.json({ error: '이름을 입력해주세요.' }, { status: 400 });
  if (!/^01[01]\d{7,8}$/.test(digits)) return NextResponse.json({ error: '연락처를 확인해주세요.' }, { status: 400 });
  // 서류 제출 안내(오피스 자료실 전자계약 링크) 메일 받는 주소 — 오피스 isValidEmail 과 같은 규칙 (12-08 사용자 「이메일 필수」)
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ error: '이메일 주소를 확인해주세요.' }, { status: 400 });
  if (!fields.length) return NextResponse.json({ error: '지원 분야를 하나 이상 골라주세요.' }, { status: 400 });
  if (degrees.error) return NextResponse.json({ error: degrees.error }, { status: 400 });
  // 가장 높은 학위 줄(같은 학위면 먼저 적은 줄) — 오피스 목록 · 검색용 최종학력
  const top = degrees.list.reduce((a, b) => (DEGREES.indexOf(b.degree) > DEGREES.indexOf(a.degree) ? b : a));
  if (careers.error) return NextResponse.json({ error: careers.error }, { status: 400 });
  if (body.privacyAgreed !== true) return NextResponse.json({ error: '개인정보 수집 및 이용에 동의해주세요.' }, { status: 400 });

  const phone = digits.length === 11 ? `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}` : `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;

  // 같은 번호로 10분 안에 또 누른 것(두 번 누름)은 한 번만 남긴다
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { data: recent } = await supabaseAdmin()
    .from('professor_applicants')
    .select('id')
    .eq('phone', phone)
    .gte('created_at', since)
    .is('deleted_at', null)
    .limit(1);
  if (recent && recent.length) return NextResponse.json({ ok: true });

  const source = formatSource(str(body.source, 40), str(body.material, 30));
  const { error } = await supabaseAdmin().from('professor_applicants').insert({
    name,
    phone,
    email,
    fields,
    education: top.degree,
    school: top.school,
    major: top.major,
    degrees: degrees.list,
    careers: careers.list,
    privacy_agreed_at: new Date().toISOString(),
    source,
    created_via: 'form',
  });
  if (error) {
    console.error('[apply] insert failed', error.message);
    return NextResponse.json({ error: '지원서를 저장하지 못했습니다. 잠시 후 다시 시도해주세요.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
