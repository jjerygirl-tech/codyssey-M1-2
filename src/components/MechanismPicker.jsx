import { MECHANISM_OPTIONS } from '../lib/sessions.js';

export default function MechanismPicker({ value = [], onChange, error, disabled = false }) {
  return (
    <fieldset className={`field-set${error ? ' has-error' : ''}`} aria-describedby={error ? 'mechanism-error' : undefined}>
      <legend>분류 <span className="required">*</span><small>여러 개 선택 가능</small></legend>
      <div className="choice-grid mechanism-grid">
        {MECHANISM_OPTIONS.map((option) => (
          <label className={`choice-chip${value.includes(option.value) ? ' is-selected' : ''}`} key={option.value}>
            <input type="checkbox" checked={value.includes(option.value)} disabled={disabled} onChange={() => onChange(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error && <p id="mechanism-error" className="field-error" role="alert">{error}</p>}
    </fieldset>
  );
}
