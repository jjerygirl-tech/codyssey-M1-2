// 저장소가 던지는 오류는 전부 RepositoryError 하나다. 화면은 kind 로 문구를 고르지 않고
// message 를 그대로 보여 주면 된다 — 네트워크/권한/없음을 사람이 읽을 말로 여기서 바꾼다.

export class RepositoryError extends Error {
  constructor(kind, message, { cause, details } = {}) {
    super(message);
    this.name = 'RepositoryError';
    this.kind = kind; // 'network' | 'permission' | 'not_found' | 'validation' | 'unknown'
    this.details = details;
    if (cause) this.cause = cause;
  }
}

// supabase-js 의 { error } 객체(PostgrestError) 또는 fetch 예외 → RepositoryError
export function fromSupabaseError(error, status) {
  if (error instanceof RepositoryError) return error;
  const code = error?.code ?? '';
  const text = `${error?.message ?? ''} ${error?.details ?? ''}`;

  if (status === 401 || status === 403 || code === '42501' || /row-level security|permission denied|JWT|Invalid API key/i.test(text)) {
    return new RepositoryError('permission', '권한이 없습니다. Supabase 키나 RLS 정책을 확인하세요.', { cause: error });
  }
  if (code === 'PGRST116') {
    return new RepositoryError('not_found', '해당 기록을 찾을 수 없습니다.', { cause: error });
  }
  if (code === 'PGRST205' || code === '42P01') {
    return new RepositoryError('unknown', 'games 테이블이 없습니다. supabase/schema.sql 을 실행했는지 확인하세요.', { cause: error });
  }
  if (!status || /Failed to fetch|NetworkError|fetch failed|ECONN|ENOTFOUND/i.test(text)) {
    return new RepositoryError('network', '네트워크 오류로 서버에 닿지 못했습니다.', { cause: error });
  }
  return new RepositoryError('unknown', `서버 오류(${status}${code ? ` ${code}` : ''}): ${error?.message ?? '알 수 없는 오류'}`, {
    cause: error,
  });
}
