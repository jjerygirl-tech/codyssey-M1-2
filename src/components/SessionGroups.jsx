import { Link } from 'react-router-dom';
import { groupSessionsByDate } from '../lib/sessions.js';
import SessionCard from './SessionCard.jsx';

function formatDate(value) {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(new Date(`${value}T00:00:00`));
}

export default function SessionGroups({ sessions, members, openLatest = true, limitGroups = Infinity }) {
  const groups = groupSessionsByDate(sessions).slice(0, limitGroups);
  if (!groups.length) return null;
  return (
    <div className="date-groups">
      {groups.map((group, index) => (
        <details className="date-group" key={group.date} open={openLatest && index === 0}>
          <summary><span className="date-group-title">{formatDate(group.date)}</span><span className="date-group-count">{group.records.length}개 기록</span><span className="disclosure-mark" aria-hidden="true">⌄</span></summary>
          <div className="session-card-list">{group.records.map((session) => <SessionCard key={session.id} session={session} members={members} />)}</div>
        </details>
      ))}
      {limitGroups !== Infinity && groupSessionsByDate(sessions).length > limitGroups && <Link className="text-link" to="/records">기록 모두 보기 <span aria-hidden="true">→</span></Link>}
    </div>
  );
}
