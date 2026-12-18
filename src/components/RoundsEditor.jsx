import { LIMITS } from '../lib/sessions.js';
import { participantLabel } from '../lib/sessions.js';
import Button from './Button.jsx';

export default function RoundsEditor({ rounds, participants, members, onAdd, onRemove, onWinnersChange, error, disabled = false }) {
  const selectedIds = new Set(participants.map((member) => member.id));
  const available = members.filter((member) => selectedIds.has(member.id));
  return (
    <fieldset className={`field-set rounds-set${error ? ' has-error' : ''}`}>
      <legend>판별 결과 <small>승자는 선택 입력 · 공동 승리 가능</small></legend>
      <div className="round-list">
        {rounds.map((round) => (
          <section className="round-row" key={round.id} aria-label={`${round.roundNumber}판 결과`}>
            <div className="round-heading">
              <h3>{round.roundNumber}판</h3>
              {rounds.length > 1 && <button type="button" className="text-button danger-text" disabled={disabled} onClick={() => onRemove(round.id)}>판 삭제</button>}
            </div>
            {available.length ? (
              <div className="winner-grid">
                {available.map((member) => (
                  <label className={`choice-chip winner-chip${round.winnerIds.includes(member.id) ? ' is-selected winner-selected' : ''}`} key={member.id}>
                    <input type="checkbox" checked={round.winnerIds.includes(member.id)} disabled={disabled} onChange={() => {
                      const next = round.winnerIds.includes(member.id) ? round.winnerIds.filter((id) => id !== member.id) : [...round.winnerIds, member.id];
                      onWinnersChange(round.id, next);
                    }} />
                    <span>{participantLabel(member, members)}</span>
                  </label>
                ))}
              </div>
            ) : <p className="field-hint">참여자를 먼저 선택해 주세요.</p>}
            {!round.winnerIds.length && <p className="field-hint round-no-winner">승자를 기록하지 않을 수 있어요.</p>}
          </section>
        ))}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
      <Button type="button" variant="secondary" disabled={disabled || rounds.length >= LIMITS.rounds} onClick={onAdd}>＋ 판 추가</Button>
    </fieldset>
  );
}
