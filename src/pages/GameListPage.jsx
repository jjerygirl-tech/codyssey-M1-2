import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AsyncView from '../components/AsyncView.jsx';
import GameList from '../components/GameList.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FilterBar from '../components/FilterBar.jsx';
import { useItems } from '../hooks/useItems.js';

export default function GameListPage() {
  const { items, status, error, reload } = useItems(); const [statusFilter, setStatusFilter] = useState('all'); const [query, setQuery] = useState('');
  const visible = useMemo(() => { const q = query.trim().toLowerCase(); return items.filter((game) => (statusFilter === 'all' || game.status === statusFilter) && (!q || game.title.toLowerCase().includes(q) || game.category.toLowerCase().includes(q))); }, [items, statusFilter, query]);
  const counts = useMemo(() => { const result = { all: items.length }; for (const game of items) result[game.status] = (result[game.status] ?? 0) + 1; return result; }, [items]);
  const resetFilters = useCallback(() => { setStatusFilter('all'); setQuery(''); }, []);
  return <div className="page"><div className="page-head"><div><p className="eyebrow">YOUR COLLECTION</p><h1>보드게임 기록</h1></div><Link className="btn btn-primary btn-md" to="/items/new">+ 기록 추가</Link></div>
    <AsyncView status={status} error={error} onRetry={reload} isEmpty={items.length === 0} loadingMessage="기록 목록을 불러오는 중이에요." emptyAction={<Link className="btn btn-primary btn-md" to="/items/new">첫 기록 남기기</Link>}>
      <FilterBar status={statusFilter} query={query} onStatusChange={setStatusFilter} onQueryChange={setQuery} counts={counts} />
      <p className="result-count" aria-live="polite">{visible.length}개 기록</p>
      {visible.length === 0 ? <EmptyState icon="⌕" message="조건에 맞는 기록이 없어요." action={<button type="button" className="btn btn-secondary btn-md" onClick={resetFilters}>필터 초기화</button>} /> : <GameList games={visible} />}
    </AsyncView>
  </div>;
}
