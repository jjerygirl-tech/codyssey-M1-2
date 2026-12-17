import { CATEGORY_OPTIONS, STATUS_OPTIONS, LIMITS } from '../lib/games.js';
import { useGameForm } from '../hooks/useGameForm.js';
import Alert from './Alert.jsx';
import Button from './Button.jsx';
import Card from './Card.jsx';
import RatingStars from './RatingStars.jsx';
import SelectField from './SelectField.jsx';
import StatusBadge from './StatusBadge.jsx';
import TextField from './TextField.jsx';

export default function GameForm({ initialValues, onSubmit, submitLabel, submitting = false, submitError, onCancel }) {
  const { values, setField, errors, validation, markSubmitted } = useGameForm(initialValues);
  function handleSubmit(event) {
    event.preventDefault(); markSubmitted();
    if (validation.valid && !submitting) onSubmit(validation.value);
  }
  return (
    <div className="form-layout">
      <form className="game-form" onSubmit={handleSubmit} noValidate>
        {submitError && <Alert tone="error">저장하지 못했어요. {submitError.message}</Alert>}
        {Object.keys(errors).length > 0 && <Alert tone="warning">입력 내용을 확인해 주세요.</Alert>}
        <TextField label="게임 이름" name="title" value={values.title} onChange={setField} error={errors.title} required maxLength={LIMITS.title} disabled={submitting} />
        <SelectField label="장르" name="category" value={values.category} onChange={setField} options={CATEGORY_OPTIONS} error={errors.category} disabled={submitting} />
        <TextField label="인원" name="playerCount" value={values.playerCount} onChange={setField} error={errors.playerCount} required maxLength={LIMITS.playerCount} placeholder="예: 2~4명" disabled={submitting} />
        <TextField label="플레이 시간 (분)" name="playMinutes" value={values.playMinutes} onChange={setField} error={errors.playMinutes} required disabled={submitting} />
        <SelectField label="기록 상태" name="status" value={values.status} onChange={setField} options={STATUS_OPTIONS} error={errors.status} disabled={submitting} />
        <RatingStars value={values.rating} onChange={setField} error={errors.rating} disabled={submitting} />
        <TextField label="메모" name="memo" value={values.memo} onChange={setField} error={errors.memo} maxLength={LIMITS.memo} multiline placeholder="플레이 소감이나 다음에 기억할 점" disabled={submitting} />
        <div className="form-actions">
          <Button type="submit" loading={submitting}>{submitting ? '저장 중…' : submitLabel}</Button>
          {onCancel && <Button variant="ghost" onClick={onCancel} disabled={submitting}>취소</Button>}
        </div>
      </form>
      <Card title="기록 미리보기" className="preview">
        <div className="game-card-head"><h3>{values.title.trim() || '(게임 이름)'}</h3><StatusBadge status={values.status} /></div>
        <p className="game-card-meta">{values.category} · {values.playerCount || '인원 미정'} · {values.playMinutes || '—'}분</p>
        <RatingStars value={values.rating} />
        {values.memo.trim() && <p className="game-card-memo">{values.memo}</p>}
      </Card>
    </div>
  );
}
