import { Link } from 'react-router-dom';
import AsyncView from '../components/AsyncView.jsx';
import GameList from '../components/GameList.jsx';
import Card from '../components/Card.jsx';
import { useItems } from '../hooks/useItems.js';
import { STATUS_OPTIONS } from '../lib/games.js';

export default function HomePage() {
  const { items, status, error, reload } = useItems();
  return <div className="page">
    <section className="hero-panel">
      <p className="eyebrow">PLAYLOG · BOARD GAME JOURNAL</p>
      <h1>한 판의 기억을<br />차곡차곡 기록해요.</h1>
      <p className="lead">함께한 사람, 플레이 시간, 다시 꺼내고 싶은 순간을 한곳에 모아 보세요.</p>
      <Link className="btn btn-primary btn-md" to="/items/new">첫 기록 남기기</Link>
    </section>
    <AsyncView status={status} error={error} onRetry={reload} isEmpty={items.length === 0} loadingMessage="기록을 불러오는 중이에요." emptyAction={<Link className="btn btn-primary btn-md" to="/items/new">첫 기록 남기기</Link>}>
      <div className="stats">{STATUS_OPTIONS.map((option) => <Card key={option.value} className="stat"><p className="stat-number">{items.filter((game) => game.status === option.value).length}</p><p>{option.label}</p></Card>)}</div>
      <h2>최근 플레이 기록</h2>
      <GameList games={items.slice(0, 3)} compact />
      <p><Link to="/items">전체 기록 {items.length}개 보기 →</Link></p>
    </AsyncView>
  </div>;
}
