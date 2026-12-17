import { useId } from 'react';

// 한 줄 입력칸(controlled). value·onChange 를 부모가 쥐고, error 가 있으면 칸 아래에 빨간 글씨.
// multiline 이면 여러 줄(textarea) — 같은 라벨·오류 표시 규칙을 공유한다.
export default function TextField({
  label,
  name,
  value,
  onChange,
  error,
  required = false,
  maxLength,
  multiline = false,
  placeholder,
  disabled = false,
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <div className={`field${error ? ' field-invalid' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && <span className="required" aria-hidden="true"> *</span>}
      </label>
      <Tag
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        rows={multiline ? 4 : undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      <div className="field-meta">
        {error ? (
          <span id={errorId} className="field-error" role="alert">
            {error}
          </span>
        ) : (
          <span />
        )}
        {maxLength && (
          <span className={`counter${String(value).length > maxLength ? ' counter-over' : ''}`}>
            {String(value).length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}
