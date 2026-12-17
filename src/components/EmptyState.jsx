// 빈 상태 표시(공통). action 에 버튼·링크를 넘기면 「첫 기록 쓰기」 같은 다음 행동을 안내한다.
export default function EmptyState({ message = '표시할 데이터가 없습니다.', icon = '📭', action }) {
  return (
    <div className="state state-empty">
      <p className="state-icon" aria-hidden="true">
        {icon}
      </p>
      <p>{message}</p>
      {action}
    </div>
  );
}
