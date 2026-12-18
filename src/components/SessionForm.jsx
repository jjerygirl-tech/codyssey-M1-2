import { useSessionForm } from '../hooks/useSessionForm.js';
import { LIMITS, localDateString } from '../lib/sessions.js';
import Alert from './Alert.jsx';
import Button from './Button.jsx';
import ImageUploadField from './ImageUploadField.jsx';
import MechanismPicker from './MechanismPicker.jsx';
import ParticipantsPicker from './ParticipantsPicker.jsx';
import RoundsEditor from './RoundsEditor.jsx';

export default function SessionForm({ initialValues, members, onAddMember, onSubmit, submitLabel, submitting = false, submitError, onCancel }) {
  const form = useSessionForm(initialValues);
  const { values, errors, validation } = form;

  async function handleSubmit(event) {
    event.preventDefault();
    form.markSubmitted();
    if (validation.valid && !submitting) await onSubmit(validation.value);
  }

  return (
    <form className="session-form" onSubmit={handleSubmit} noValidate>
      {submitError && <Alert tone="error">저장하지 못했어요. {submitError.message}</Alert>}
      {Object.keys(errors).length > 0 && <Alert tone="warning">필수 항목과 입력 내용을 확인해 주세요.</Alert>}

      <section className="form-section">
        <div className="section-heading"><span className="section-number">01</span><div><h2>모임 정보</h2><p>언제, 누가 함께했는지 남겨요.</p></div></div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="played-on">모임 날짜 <span className="required">*</span></label>
            <input id="played-on" type="date" value={values.playedOn} max={localDateString()} disabled={submitting} aria-invalid={Boolean(errors.playedOn)} aria-describedby={errors.playedOn ? 'played-on-error' : undefined} onChange={(event) => form.setField('playedOn', event.target.value)} />
            {errors.playedOn && <p id="played-on-error" className="field-error" role="alert">{errors.playedOn}</p>}
          </div>
          <div className="field">
            <label htmlFor="game-title">게임 이름 <span className="required">*</span></label>
            <input id="game-title" value={values.title} maxLength={LIMITS.title} placeholder="예: 스플렌더" disabled={submitting} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'title-error' : undefined} onChange={(event) => form.setField('title', event.target.value)} />
            <div className="field-meta">{errors.title ? <span id="title-error" className="field-error" role="alert">{errors.title}</span> : <span />}<span>{values.title.length}/{LIMITS.title}</span></div>
          </div>
          <div className="field">
            <label htmlFor="duration-minutes">총 진행시간(분) <span className="required">*</span></label>
            <input id="duration-minutes" type="number" min="1" max="999" inputMode="numeric" value={values.durationMinutes} placeholder="예: 75" disabled={submitting} aria-invalid={Boolean(errors.durationMinutes)} aria-describedby={errors.durationMinutes ? 'duration-error' : undefined} onChange={(event) => form.setField('durationMinutes', event.target.value)} />
            {errors.durationMinutes && <p id="duration-error" className="field-error" role="alert">{errors.durationMinutes}</p>}
          </div>
        </div>
        <MechanismPicker value={values.mechanisms} onChange={form.toggleMechanism} error={errors.mechanisms} disabled={submitting} />
        <ParticipantsPicker members={members} selected={values.participants} onChange={form.setParticipants} onAdd={onAddMember} error={errors.participants} disabled={submitting} />
      </section>

      <section className="form-section">
        <div className="section-heading"><span className="section-number">02</span><div><h2>판별 결과</h2><p>같은 게임을 여러 판 했다면 판마다 승자를 기록해요.</p></div></div>
        <RoundsEditor rounds={values.rounds} participants={values.participants} members={members} onAdd={form.addRound} onRemove={form.removeRound} onWinnersChange={form.setRoundWinners} error={errors.rounds} disabled={submitting} />
        <div className="field">
          <label htmlFor="session-memo">모임 메모 <span className="optional">선택</span></label>
          <textarea id="session-memo" rows="4" maxLength={LIMITS.memo} value={values.memo} placeholder="기억하고 싶은 순간이나 다음에 다시 할 때 참고할 점" disabled={submitting} onChange={(event) => form.setField('memo', event.target.value)} />
          <div className="field-meta">{errors.memo ? <span className="field-error" role="alert">{errors.memo}</span> : <span />}<span>{values.memo.length}/{LIMITS.memo}</span></div>
        </div>
      </section>

      <section className="form-section">
        <div className="section-heading"><span className="section-number">03</span><div><h2>사진과 룰북</h2><p>이미지는 선택 항목이며 저장 전에 자동으로 압축돼요.</p></div></div>
        <ImageUploadField label="플레이 사진" name="play-photos" images={values.playPhotos} onChange={(images) => form.updateImages('playPhotos', images)} disabled={submitting} error={errors.images} />
        <ImageUploadField label="게임 룰북" name="rulebook-images" images={values.rulebookImages} onChange={(images) => form.updateImages('rulebookImages', images)} reorder disabled={submitting} error={errors.images} />
      </section>

      <div className="form-actions">
        <Button type="submit" loading={submitting}>{submitting ? '저장 중…' : submitLabel}</Button>
        {onCancel && <Button type="button" variant="quiet" disabled={submitting} onClick={onCancel}>취소</Button>}
      </div>
    </form>
  );
}
