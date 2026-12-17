import { createContext, useContext } from 'react';

// 「어느 저장소(Supabase 냐 memory 냐)를 쓰는가」를 앱 맨 위에서 한 번 정해 아래로 내려준다.
// 훅·페이지는 저장소 종류를 모른다 → 테스트는 memory 저장소를 끼워 넣기만 하면 된다.
const RepositoryContext = createContext(null);

export function RepositoryProvider({ repository, children }) {
  return <RepositoryContext.Provider value={repository}>{children}</RepositoryContext.Provider>;
}

export function useRepository() {
  const repository = useContext(RepositoryContext);
  if (!repository) throw new Error('useRepository 는 <RepositoryProvider> 안에서만 쓸 수 있습니다.');
  return repository;
}
