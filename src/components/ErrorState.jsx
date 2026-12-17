import Button from './Button.jsx';

// 요청 실패 표시(공통). onRetry 를 주면 「다시 시도」 버튼이 생긴다. detail 은 원인(작은 글씨).
export default function ErrorState({ message = '요청에 실패했습니다. 다시 시도하세요.', detail, onRetry }) {
  return (
    <div className="state state-error" role="alert">
      <p className="state-icon" aria-hidden="true">⚠️</p>
      <p>{message}</p>
      {detail && <p className="state-detail">{detail}</p>}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </div>
  );
}
