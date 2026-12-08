# professor-recruit — 한평생원격교육원 교강사 상시 모집 지원폼

- 첫 화면(`/`)이 지원폼, 제출하면 `/api/apply` 가 오피스(KorhrdGroupDB)와 같은 Supabase 의 `professor_applicants` 표에 넣는다.
- 오피스에서는 학점은행제 사업부 › 「교수 DB」(`/edu/professors`)에서 본다 — 학사팀 · 사업본부장만.
- 지원 분야 · 최종학력 글자는 오피스 `src/lib/professors/shared.ts` 와 같아야 한다.
- 유입경로: 광고마다 매체 주소를 건다 (매체 표는 `lib/sources.ts`, 새 매체는 한 줄 추가).
  - `/daangn` → 「당근」, `/daangn/C001` → 「당근_소재_C001」, 주소 없이 `/` → 「지원폼」
  - 매체 주소: daangn 당근 · naver 네이버 · naverblog 네이버블로그 · navercafe 네이버카페 · naverreward 네이버리워드 ·
    insta 인스타(instagram 도 됨) · facebook 페이스북 · meta 메타 · google 구글 · youtube 유튜브 · kakao 카카오 · tiktok 틱톡 ·
    toss 토스 · mamcafe 맘카페 · cashslide 캐시슬라이드 · cashwalk 캐시워크 · hibrain 하이브레인넷 · saramin 사람인 ·
    jobkorea 잡코리아 · incruit 인크루트 · work24 고용24 · albamon 알바몬 · threads 스레드 · band 밴드 · blog 블로그 ·
    sms 문자 · email 이메일 · homepage 홈페이지
  - 표에 없는 주소(`/abc`)도 버리지 않고 「abc」로 남긴다.

## 실행
```bash
cp .env.example .env.local   # NEXT_PUBLIC_SUPABASE_URL · SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev
```

## 약관
- `/terms` 이용약관 · `/privacy` 개인정보처리방침 (barosocial 것을 교강사 지원서에 맞게 고침, 2026-12-08 시행). 지원폼 하단에 링크.
