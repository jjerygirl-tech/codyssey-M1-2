import Card from '../components/Card.jsx';

const STACK = [
  ['화면', 'React 19 (함수 컴포넌트 + Hooks)'],
  ['주소 이동', 'React Router 7 — HashRouter'],
  ['빌드', 'Vite 8'],
  ['데이터', 'Supabase (PostgreSQL + REST) · @supabase/supabase-js 2'],
  ['테스트', 'Vitest + Testing Library · headless Chromium 스모크'],
  ['배포', 'GitHub Pages (GitHub Actions)'],
];

// `/about` — 서비스 소개와 기술 스택. backend 로 지금 어느 저장소에 붙어 있는지 보여 준다.
export default function AboutPage({ backend }) {
  return (
    <div className="page">
      <h1>소개</h1>
  <p className="lead">PLAYLOG는 보드게임 소장 목록과 플레이 경험을 기록하는 SPA입니다. 화면을 옮겨도 새로고침 없이 필요한 부분만 바뀝니다.</p>
      <Card title="기술 스택">
        <table className="stack">
          <tbody>
            {STACK.map(([area, tech]) => (
              <tr key={area}>
                <th scope="row">{area}</th>
                <td>{tech}</td>
              </tr>
            ))}
            <tr>
              <th scope="row">지금 저장소</th>
              <td>{backend === 'memory' ? 'memory — 개발·테스트용(이 브라우저 localStorage)' : 'Supabase(원격)'}</td>
            </tr>
          </tbody>
        </table>
      </Card>
    </div>
  );
}
