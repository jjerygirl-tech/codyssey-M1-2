// 로딩 표시(공통). message 로 「무엇을」 불러오는 중인지 바꿔 적는다.
export default function Loading({ message = '불러오는 중…' }) {
  return (
    <div className="state state-loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
