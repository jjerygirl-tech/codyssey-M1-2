import { useCallback, useEffect, useState } from 'react';
import { useRepository } from '../context/RepositoryContext.jsx';

const LOADING = { session: null, status: 'loading', error: null };

// 상세 화면의 요청·재시도 상태를 관리하고 id가 바뀌면 이전 응답을 버린다.
export function useSessionDetail(id) {
  const repository = useRepository();
  const [reloadKey, setReloadKey] = useState(0);
  const key = `${id}:${reloadKey}`;
  const [result, setResult] = useState({ key: null, repository: null, ...LOADING });

  useEffect(() => {
    let ignore = false;
    repository.get(id)
      .then((session) => { if (!ignore) setResult({ key, repository, session, status: session ? 'success' : 'notfound', error: null }); })
      .catch((error) => { if (!ignore) setResult({ key, repository, session: null, status: 'error', error }); });
    return () => { ignore = true; };
  }, [repository, id, key]);

  const reload = useCallback(() => setReloadKey((value) => value + 1), []);
  const current = result.key === key && result.repository === repository ? result : LOADING;
  return { ...current, reload };
}
