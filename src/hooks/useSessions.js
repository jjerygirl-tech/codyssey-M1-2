import { useCallback, useEffect, useState } from 'react';
import { useRepository } from '../context/RepositoryContext.jsx';

const LOADING = { sessions: [], status: 'loading', error: null };

// 목록 데이터와 요청 상태를 화면에서 분리하고, 재시도 키가 바뀌면 목록을 다시 읽는다.
export function useSessions() {
  const repository = useRepository();
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, repository: null, ...LOADING });

  useEffect(() => {
    let ignore = false;
    repository.list()
      .then((sessions) => { if (!ignore) setResult({ key: reloadKey, repository, sessions, status: 'success', error: null }); })
      .catch((error) => { if (!ignore) setResult({ key: reloadKey, repository, sessions: [], status: 'error', error }); });
    return () => { ignore = true; };
  }, [repository, reloadKey]);

  const reload = useCallback(() => setReloadKey((value) => value + 1), []);
  const current = result.key === reloadKey && result.repository === repository ? result : LOADING;
  return { ...current, reload };
}
