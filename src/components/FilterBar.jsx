import { STATUS_OPTIONS } from '../lib/games.js';

// 목록 거르기. 상태 버튼·검색어는 부모(목록 페이지)의 state 이고, 여기서는 바꾸자고 알리기만 한다.
// counts 를 주면 버튼마다 개수를 붙인다.
export default function FilterBar({ status, query, onStatusChange, onQueryChange, counts = {} }) {
  const tabs = [{ value: 'all', label: '전체' }, ...STATUS_OPTIONS];
  return (
    <div className="filter-bar">
      <div className="filter-tabs" role="group" aria-label="기록 상태로 거르기">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            className={`chip${status === tab.value ? ' chip-active' : ''}`}
            aria-pressed={status === tab.value}
            onClick={() => onStatusChange(tab.value)}
          >
            {tab.label}
            {counts[tab.value] !== undefined && <span className="chip-count">{counts[tab.value]}</span>}
          </button>
        ))}
      </div>
      <input
        type="search"
        className="filter-search"
        placeholder="게임 이름·장르 검색"
        aria-label="게임 이름·장르 검색"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
    </div>
  );
}
