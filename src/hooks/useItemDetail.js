import { useCallback, useEffect, useState } from 'react';
import { useRepository } from '../context/RepositoryContext.jsx';

// 상세 1건. 라우트 파라미터 id 가 바뀌면(다른 책으로 이동) 의존성 배열이 바뀌어 다시 요청한다.
//   status: 'loading' → 'success' | 'notfound' | 'error'
//
// 결과에 「어느 요청(저장소·id·재시도 번호)의 답인지」 꼬리표를 붙여 둔다. 지금 key 와 다르면 아직
// 답이 안 온 것으로 보고 loading 을 낸다 — id 가 바뀐 직후 한 번의 렌더에서도 옛 책이 「성공」으로
// 보이지 않는다(그 순간 [삭제]를 누르면 화면과 다른 책이 지워질 수 있었다).
const LOADING = { item: null, status: 'loading', error: null };

export function useItemDetail(id) {
  const repository = useRepository();
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, repository: null, ...LOADING });
  const key = `${id}#${reloadKey}`;

  useEffect(() => {
    let ignore = false; // 화면이 사라지거나 새 요청이 시작되면 늦게 온 옛 응답을 버린다
    repository
      .get(id)
      .then((game) => {
        if (!ignore) setResult({ key, repository, item: game, status: game ? 'success' : 'notfound', error: null });
      })
      .catch((error) => {
        if (!ignore) setResult({ key, repository, item: null, status: 'error', error });
      });
    return () => {
      ignore = true;
    };
  }, [repository, id, key]);

  const reload = useCallback(() => setReloadKey((n) => n + 1), []);
  // 저장소가 바뀌어도(테스트·설정 교체) 같은 이유로 옛 결과를 버린다 — useItems 와 같은 규칙
  const current = result.key === key && result.repository === repository ? result : LOADING;

  return { item: current.item, status: current.status, error: current.error, reload };
}
