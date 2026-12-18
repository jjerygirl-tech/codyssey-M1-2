import { Link, useLocation } from 'react-router-dom';
import EmptyState from '../components/EmptyState.jsx';

export default function NotFoundPage() {
  const { pathname } = useLocation();
  return <div className="page not-found-page"><p className="eyebrow">WRONG TURN</p><h1>이 주소엔 기록이 없어요.</h1><EmptyState icon="🧭" message={`「${pathname}」 페이지를 찾을 수 없습니다.`} action={<Link className="btn btn-primary" to="/">보드로그 홈으로</Link>} /></div>;
}
