import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import NotificationArea from './NotificationArea.jsx';

const NAV = [
  { to: '/', label: '홈', end: true },
  { to: '/records', label: '모임 기록', end: true },
  { to: '/records/new', label: '기록 추가', end: true },
  { to: '/about', label: '소개', end: true },
];

export default function Layout({ backend }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="app-shell">
      {backend === 'memory' && <div className="dev-banner">개발용 저장소 · 데이터는 이 브라우저에만 저장됩니다</div>}
      <header className="site-header">
        <NavLink to="/" className="brand" onClick={() => setMenuOpen(false)} aria-label="보드로그 홈">
          <span className="brand-mark" aria-hidden="true">✦</span><span>보드로그</span>
        </NavLink>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'} aria-expanded={menuOpen} aria-controls="primary-nav" onClick={() => setMenuOpen((open) => !open)}>
          <span /><span /><span />
        </button>
        <nav id="primary-nav" className={`primary-nav${menuOpen ? ' is-open' : ''}`} aria-label="주 메뉴">
          {NAV.map((item) => <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`} onClick={() => setMenuOpen(false)}>{item.label}</NavLink>)}
        </nav>
      </header>
      <main className="main-content"><Outlet /></main>
      <footer className="site-footer">보드로그 · 보드게임 모임 기록 · {backend === 'memory' ? '브라우저 저장소' : 'Supabase'}</footer>
      <NotificationArea />
    </div>
  );
}
