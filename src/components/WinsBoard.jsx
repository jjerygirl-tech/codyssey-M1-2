import { participantWins, participantLabel } from '../lib/sessions.js';

export default function WinsBoard({ sessions, members }) {
  const wins = participantWins(sessions);
  const ranked = members.map((member, index) => ({ member, index, wins: wins.get(member.id) ?? 0 }))
    .sort((a, b) => b.wins - a.wins || a.index - b.index);
  return (
    <section className="wins-panel" aria-labelledby="wins-title">
      <div className="section-heading compact-heading"><span className="section-icon" aria-hidden="true">🏆</span><div><h2 id="wins-title">함께한 사람들의 승리</h2><p>공동 승자는 각자 1승으로 집계해요.</p></div></div>
      {ranked.length ? <ol className="wins-list">{ranked.map(({ member, wins: count }, index) => <li className="wins-item" key={member.id}><span className="wins-rank">{index + 1}</span><span className="wins-name">{participantLabel(member, members)}</span><strong>{count}<small>승</small></strong></li>)}</ol> : <p className="field-hint">참여자를 불러오면 승리 통계를 볼 수 있어요.</p>}
    </section>
  );
}
