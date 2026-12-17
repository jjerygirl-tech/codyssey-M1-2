// 별점. onChange 를 주면 누를 수 있는 입력, 안 주면 읽기 전용 표시로 바뀐다.
export default function RatingStars({ value, onChange, max = 5, disabled = false, error }) {
  const stars = Array.from({ length: max }, (_, i) => i + 1);

  if (!onChange) {
    return (
      <span className="stars" role="img" aria-label={value ? `별점 ${value}점` : '별점 없음'}>
        {stars.map((n) => (
          <span key={n} className={n <= value ? 'star star-on' : 'star'} aria-hidden="true">
            ★
          </span>
        ))}
      </span>
    );
  }

  return (
    <fieldset className={`field stars-input${error ? ' field-invalid' : ''}`} disabled={disabled}>
      <legend>별점</legend>
      <div className="stars">
        {stars.map((n) => (
          <button
            key={n}
            type="button"
            className={n <= value ? 'star star-on' : 'star'}
            aria-label={`${n}점`}
            aria-pressed={n === value}
            // 같은 별을 한 번 더 누르면 0(별점 없음)으로 되돌린다
            onClick={() => onChange('rating', n === value ? 0 : n)}
          >
            ★
          </button>
        ))}
        <span className="stars-caption">{value ? `${value} / ${max}` : '별점 없음'}</span>
      </div>
      {error && (
        <span className="field-error" role="alert">
          {error}
        </span>
      )}
    </fieldset>
  );
}
