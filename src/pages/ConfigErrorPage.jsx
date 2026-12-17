// 환경변수가 빠진 채 배포됐을 때 빈 화면 대신 원인을 보여 준다(라우터·저장소를 만들기 전 단계).
export default function ConfigErrorPage({ problems }) {
  return (
    <main className="main">
      <div className="state state-error" role="alert">
        <p className="state-icon" aria-hidden="true">🔧</p>
        <h1>설정이 빠져 있어 앱을 시작할 수 없습니다</h1>
        <ul className="problems">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
        <p className="state-detail">
          로컬: .env.local 을 채우거나 npm run dev:memory 로 실행 · 배포: GitHub 저장소 Settings → Secrets 에 값을 등록
        </p>
      </div>
    </main>
  );
}
