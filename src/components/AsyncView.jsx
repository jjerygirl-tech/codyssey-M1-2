import EmptyState from './EmptyState.jsx';
import ErrorState from './ErrorState.jsx';
import Loading from './Loading.jsx';

// 모든 데이터 화면의 「로딩 → 에러 / 빈 상태 / 내용」 분기를 한 곳에 모았다.
// 페이지는 status 만 넘기면 되고, 같은 상황엔 어느 페이지든 같은 모양이 나온다.
export default function AsyncView({
  status,
  error,
  onRetry,
  isEmpty = false,
  loadingMessage,
  emptyMessage,
  emptyAction,
  children,
}) {
  if (status === 'loading') return <Loading message={loadingMessage} />;
  if (status === 'error') return <ErrorState detail={error?.message} onRetry={onRetry} />;
  if (status === 'notfound' || isEmpty) return <EmptyState message={emptyMessage} action={emptyAction} />;
  return children;
}
