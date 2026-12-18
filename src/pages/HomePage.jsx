import { Link } from 'react-router-dom';
import AsyncView from '../components/AsyncView.jsx';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SessionGroups from '../components/SessionGroups.jsx';
import WinsBoard from '../components/WinsBoard.jsx';
import { useMembers } from '../hooks/useMembers.js';
import { useSessions } from '../hooks/useSessions.js';

export default function HomePage() {
  const sessions = useSessions();
  const members = useMembers();
  const loading = sessions.status === 'loading' || members.status === 'loading';
  const error = sessions.error ?? members.error;
  function retry() { sessions.reload(); members.reload(); }

  return (
    <div className="home-page">
      <section className="hero-panel">
        <div className="hero-copy"><p className="eyebrow">BOARD GAME CLUB LOG</p><h1>같이한 한 판,<br /><span>즐거운 기록으로.</span></h1><p>모임 날짜와 게임, 판별 승자를 한곳에 차곡차곡 남겨요.</p><Link className="btn btn-primary btn-lg" to="/records/new">＋ 새 모임 기록</Link></div>
        <div className="hero-dice" aria-hidden="true"><span className="die die-one">⚄</span><span className="die die-two">⚅</span><i className="sparkle sparkle-one">✦</i><i className="sparkle sparkle-two">✳</i></div>
      </section>

      <section className="home-section recent-section">
        <div className="section-heading"><span className="section-number">01</span><div><h2>최근 모임 기록</h2><p>날짜를 눌러 그날 플레이한 게임을 확인해요.</p></div><Link className="text-link heading-link" to="/records">전체 기록 <span aria-hidden="true">→</span></Link></div>
        <AsyncView status={loading ? 'loading' : error ? 'error' : 'success'} error={error} onRetry={retry} loadingMessage="최근 기록을 불러오는 중이에요.">
          {sessions.sessions.length ? <SessionGroups sessions={sessions.sessions} members={members.members} openLatest limitGroups={3} /> : <EmptyState icon="🎲" message="아직 기록이 없어요. 첫 모임을 기록해 보세요." action={<Link className="btn btn-secondary" to="/records/new">첫 기록 추가</Link>} />}
        </AsyncView>
      </section>

      <section className="home-section wins-section"><WinsBoard sessions={sessions.sessions} members={members.members} /></section>
      <div className="home-bottom-cta"><span>오늘의 한 판도 기록해 볼까요?</span><Button type="button" variant="quiet" onClick={() => window.location.assign('#/records/new')}>기록 남기기 <span aria-hidden="true">→</span></Button></div>
    </div>
  );
}
