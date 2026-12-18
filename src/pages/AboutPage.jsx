import Card from '../components/Card.jsx';

const STACK = [
  ['화면', 'React 함수 컴포넌트와 Hooks'],
  ['주소 이동', 'React Router HashRouter'],
  ['저장소', 'Supabase PostgreSQL과 Storage'],
  ['개발 저장소', 'localStorage memory 모드'],
  ['배포', 'GitHub Pages와 GitHub Actions'],
];

export default function AboutPage({ backend }) {
  return (
    <div className="page about-page">
      <p className="eyebrow">ABOUT BOARDLOG</p><h1>한 판의 기억을 모으는 곳</h1>
      <p className="page-intro">보드로그는 게임 모임의 날짜와 참여자, 플레이한 게임, 판별 승자를 기록하는 작은 모임 기록장입니다.</p>
      <Card title="기술 구성"><table className="stack-table"><tbody>{STACK.map(([area, tech]) => <tr key={area}><th scope="row">{area}</th><td>{tech}</td></tr>)}<tr><th scope="row">현재 연결</th><td>{backend === 'memory' ? 'memory · 현재 브라우저에 저장' : 'Supabase · 공개 과제용 저장소'}</td></tr></tbody></table></Card>
      <Card title="기록하는 정보"><p>모임 날짜, 게임 이름과 복수 분류, 전체 진행시간, 참여자, 판별 승자, 선택 사진과 룰북 이미지를 담습니다. 여러 판을 했다면 총 시간은 한 번 입력하고 판별 승자만 기록합니다.</p></Card>
    </div>
  );
}
