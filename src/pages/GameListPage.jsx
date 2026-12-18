import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AsyncView from '../components/AsyncView.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SessionGroups from '../components/SessionGroups.jsx';
import { useMembers } from '../hooks/useMembers.js';
import { useSessions } from '../hooks/useSessions.js';

export default function GameListPage() {
  const sessions = useSessions();
  const members = useMembers();
  const [query, setQuery] = useState('');
  const visible = useMemo(() => {
    const value = query.trim().toLocaleLowerCase('ko-KR');
    return sessions.sessions.filter((session) => !value || session.title.toLocaleLowerCase('ko-KR').includes(value));
  }, [sessions.sessions, query]);
  const loading = sessions.status === 'loading' || members.status === 'loading';
  const error = sessions.error ?? members.error;
  function retry() { sessions.reload(); members.reload(); }

  return (
    <div className="page list-page">
      <div className="page-title-row"><div><p className="eyebrow">ALL THE GOOD TIMES</p><h1>모임 기록</h1><p className="page-intro">날짜별로 모아둔 게임 기록을 살펴보세요.</p></div><Link className="btn btn-primary" to="/records/new">＋ 기록 추가</Link></div>
      <div className="search-row"><label className="search-box"><span aria-hidden="true">⌕</span><span className="sr-only">게임 이름 검색</span><input type="search" placeholder="게임 이름으로 검색" value={query} onChange={(event) => setQuery(event.target.value)} /></label><p className="result-count" aria-live="polite">{visible.length}개 기록</p></div>
      <AsyncView status={loading ? 'loading' : error ? 'error' : 'success'} error={error} onRetry={retry} loadingMessage="모임 기록을 불러오는 중이에요.">
        {!sessions.sessions.length ? <EmptyState icon="🎲" message="아직 모임 기록이 없어요." action={<Link className="btn btn-secondary" to="/records/new">첫 기록 만들기</Link>} />
          : visible.length ? <SessionGroups sessions={visible} members={members.members} openLatest />
            : <EmptyState icon="⌕" message="해당 게임 이름의 기록을 찾지 못했어요." action={<button className="btn btn-secondary" type="button" onClick={() => setQuery('')}>검색 지우기</button>} />}
      </AsyncView>
    </div>
  );
}
