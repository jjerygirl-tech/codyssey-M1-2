// 환경변수 → 앱 설정. 브라우저(import.meta.env)와 빌드(vite.config.js) 가 같은 함수를 쓴다.
// 누락을 「조용히 memory 로 대체」하지 않는 게 핵심이다 — 배포본이 원격 저장소 없이
// 동작하는 척하면 과제의 「설정 누락 = 불합격」 조건을 숨기게 된다.

export const BACKENDS = ['supabase', 'memory'];

// 정규식 대신 브라우저·Node 공용 URL 파서로 검사한다(포트 `:abc`, 자리표시 `<…>` 같은 값을 걸러 낸다).
// Supabase 주소는 「프로젝트 루트」여야 한다 — /rest/v1 같은 경로를 붙이면 supabase-js 가 경로를 겹쳐 쓴다.
function isProjectUrl(text) {
  // URL 파서는 끝에 붙은 빈 `?`·`#` 를 search·hash 빈 값으로 보므로 글자로 한 번 더 막는다.
  if (/[?#]/.test(text)) return false;
  let url;
  try {
    url = new URL(text);
  } catch {
    return false;
  }
  return (
    (url.protocol === 'https:' || url.protocol === 'http:') &&
    url.hostname !== '' &&
    url.pathname === '/' &&
    !url.search &&
    !url.hash &&
    !url.username &&
    !url.password
  );
}

export function readConfig(env = {}) {
  const defaultBackend = env.MODE === 'memory' ? 'memory' : 'supabase';
  const backend = String(env.VITE_DATA_BACKEND ?? defaultBackend).trim().toLowerCase() || defaultBackend;
  const supabaseUrl = String(env.VITE_SUPABASE_URL ?? '').trim();
  const supabaseAnonKey = String(env.VITE_SUPABASE_ANON_KEY ?? '').trim();
  const problems = [];

  if (!BACKENDS.includes(backend)) {
    problems.push(`VITE_DATA_BACKEND 값 "${backend}" 는 supabase 또는 memory 여야 합니다.`);
  }
  if (backend === 'supabase') {
    if (!supabaseUrl) {
      problems.push('VITE_SUPABASE_URL 이 비어 있습니다.');
    } else if (!isProjectUrl(supabaseUrl)) {
      problems.push('VITE_SUPABASE_URL 이 https://xxxx.supabase.co 형태의 주소가 아닙니다.');
    }
    if (!supabaseAnonKey) {
      problems.push('VITE_SUPABASE_ANON_KEY 가 비어 있습니다.');
    } else if (/[<>\s]/.test(supabaseAnonKey)) {
      problems.push('VITE_SUPABASE_ANON_KEY 에 자리표시(<...>)나 공백이 남아 있습니다.');
    }
  }
  return { backend, supabaseUrl, supabaseAnonKey, problems };
}

// 빌드 관문: production 빌드(=배포본)는 supabase 설정이 완전해야만 통과한다.
export function buildEnvProblems(env, mode) {
  const config = readConfig(env);
  const problems = [...config.problems];
  if (mode === 'production' && config.backend === 'memory') {
    problems.push(
      '배포용(production) 빌드에 memory 백엔드를 쓸 수 없습니다. 로컬 확인은 npm run build:memory 를 쓰세요.',
    );
  }
  return problems;
}
