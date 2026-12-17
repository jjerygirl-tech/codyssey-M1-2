import { Link, useLocation } from 'react-router-dom';
import EmptyState from '../components/EmptyState.jsx';

// `*` — 어느 라우트에도 맞지 않는 주소.
export default function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <div className="page">
      <h1>404 — 페이지를 찾을 수 없습니다</h1>
      <EmptyState icon="🧭" message={`「${pathname}」 주소에는 페이지가 없습니다.`} action={<Link className="btn btn-primary btn-md" to="/">홈으로</Link>} />
    </div>
  );
}
