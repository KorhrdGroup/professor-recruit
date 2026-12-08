import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// 오피스(KorhrdGroupDB)와 같은 Supabase — 서버에서만 쓴다(서비스 키). 화면 코드에서 불러오지 말 것.
// 빌드 때 환경값이 없어도 깨지지 않게, 처음 부를 때 만든다
let client: SupabaseClient | null = null;
export function supabaseAdmin(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL · SUPABASE_SERVICE_ROLE_KEY 가 없습니다.');
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}
