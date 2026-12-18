import { Link } from 'react-router-dom';
import { mechanismLabel, participantLabel } from '../lib/sessions.js';

export default function SessionCard({ session, members }) {
  return (
    <article className="session-card">
      <Link className="session-card-link" to={`/records/${session.id}`}>
        <div className="session-card-top"><span className="game-mark" aria-hidden="true">🎲</span><span className="session-duration">{session.durationMinutes}분</span></div>
        <h3>{session.title}</h3>
        <div className="mechanism-tags">{session.mechanisms.map((value) => <span className="mechanism-tag" key={value}>{mechanismLabel(value)}</span>)}</div>
        <div className="session-card-meta"><span>{session.participants.map((member) => participantLabel(member, members)).join(' · ')}</span><span>{session.rounds.length}판</span></div>
      </Link>
    </article>
  );
}
