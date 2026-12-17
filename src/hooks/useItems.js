import { useCallback, useEffect, useState } from 'react';
import { useRepository } from '../context/RepositoryContext.jsx';

// 목록 데이터 + 요청 상태. 화면은 status 하나만 보고 로딩/에러/성공을 고른다.
//   status: 'loading' → 'success' | 'error'
// useItemDetail 과 같은 방식: 결과에 요청 번호(reloadKey)를 붙여, 번호가 다르면 loading 으로 본다.
const LOADING = { items: [], status: 'loading', error: null };

export function useItems() {
  const repository = useRepository();
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, repository: null, ...LOADING });

  // [repository, reloadKey] 가 바뀔 때마다(=처음 그려질 때, 「다시 시도」를 눌렀을 때) 다시 요청한다.
  useEffect(() => {
    let ignore = false; // 화면이 사라지거나 새 요청이 시작되면 늦게 온 옛 응답을 버린다
    repository
      .list()
      .then((items) => {
        if (!ignore) setResult({ key: reloadKey, repository, items, status: 'success', error: null });
      })
      .catch((error) => {
        if (!ignore) setResult({ key: reloadKey, repository, items: [], status: 'error', error });
      });
    return () => {
      ignore = true;
    };
  }, [repository, reloadKey]);

  const reload = useCallback(() => setReloadKey((n) => n + 1), []);
  const current = result.key === reloadKey && result.repository === repository ? result : LOADING;

  return { items: current.items, status: current.status, error: current.error, reload };
}
