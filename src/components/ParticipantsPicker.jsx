import { useMemo, useState } from 'react';
import { participantLabel } from '../lib/sessions.js';
import Button from './Button.jsx';

export default function ParticipantsPicker({ members, selected, onChange, onAdd, error, disabled = false }) {
  const [name, setName] = useState('');
  const [addError, setAddError] = useState('');
  const selectedIds = useMemo(() => new Set(selected.map((member) => member.id)), [selected]);

  function toggle(member) {
    const next = selectedIds.has(member.id)
      ? selected.filter((entry) => entry.id !== member.id)
      : [...selected, { id: member.id, name: member.name }];
    onChange(next);
  }

  async function handleAdd(event) {
    event.preventDefault();
    try {
      const member = await onAdd(name);
      onChange([...selected, { id: member.id, name: member.name }]);
      setName('');
      setAddError('');
    } catch (cause) {
      setAddError(cause.message);
    }
  }

  return (
    <fieldset className={`field-set${error ? ' has-error' : ''}`}>
      <legend>참여자 <span className="required">*</span><small>한 명 이상 선택</small></legend>
      <div className="choice-grid people-grid">
        {members.map((member) => (
          <label className={`choice-chip person-chip${selectedIds.has(member.id) ? ' is-selected' : ''}`} key={member.id}>
            <input type="checkbox" checked={selectedIds.has(member.id)} disabled={disabled} onChange={() => toggle(member)} />
            <span>{participantLabel(member, members)}</span>
          </label>
        ))}
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="inline-add" role="group" aria-label="참여자 추가">
        <label className="sr-only" htmlFor="add-participant">새 참여자 이름</label>
        <input id="add-participant" value={name} maxLength={40} placeholder="새 참여자 이름" disabled={disabled} onChange={(event) => setName(event.target.value)} />
        <Button type="button" variant="secondary" disabled={disabled || !name.trim()} onClick={handleAdd}>참여자 추가</Button>
      </div>
      {addError && <p className="field-error" role="alert">{addError}</p>}
      <p className="field-hint">추가한 참여자는 다음 기록에서도 선택할 수 있어요.</p>
    </fieldset>
  );
}
