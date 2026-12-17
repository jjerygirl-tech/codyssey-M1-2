import { NavLink, Outlet } from 'react-router-dom';
import NotificationArea from './NotificationArea.jsx';

const NAV = [
  { to: '/', label: '홈', end: true },
  { to: '/items', label: '게임 기록', end: true },
  { to: '/items/new', label: '기록 추가', end: true },
  { to: '/about', label: '소개', end: true },
];

// 모든 페이지 공통 틀: 머리글(로고·메뉴) + 본문(Outlet = 지금 주소의 페이지) + 알림.
// backend 가 memory 면 「개발용 저장소」 띠를 띄워 배포본과 헷갈리지 않게 한다.
export default function Layout({ backend }) {
  return (
    <div className="app">
      {backend === 'memory' && (
        <div className="dev-banner" role="note">
          개발용 memory 모드 — 데이터는 이 브라우저에만 저장됩니다(Supabase 미연결)
        </div>
      )}
      <header className="header">
        <NavLink to="/" className="logo">
          ◉ PLAYLOG
        </NavLink>
        <nav aria-label="주 메뉴">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">React SPA 과제 · 데이터 저장소: {backend === 'memory' ? 'memory(개발용)' : 'Supabase'}</footer>
      <NotificationArea />
    </div>
  );
}
