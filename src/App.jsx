import { HashRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';
import { RepositoryProvider } from './context/RepositoryContext.jsx';
import AboutPage from './pages/AboutPage.jsx';
import GameCreatePage from './pages/GameCreatePage.jsx';
import GameDetailPage from './pages/GameDetailPage.jsx';
import GameEditPage from './pages/GameEditPage.jsx';
import GameListPage from './pages/GameListPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// 라우트 표 — 주소 하나에 페이지 하나. Layout 안에 들어 있어 모든 페이지에 머리글·메뉴가 붙는다.
// (테스트는 HashRouter 대신 MemoryRouter 로 감싸 이 표를 그대로 쓴다)
export function AppRoutes({ backend }) {
  return (
    <Routes>
      <Route element={<Layout backend={backend} />}>
        <Route index element={<HomePage />} />
        <Route path="items" element={<GameListPage />} />
        <Route path="items/new" element={<GameCreatePage />} />
        <Route path="items/:id" element={<GameDetailPage />} />
        <Route path="items/:id/edit" element={<GameEditPage />} />
        <Route path="about" element={<AboutPage backend={backend} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

// GitHub Pages 는 /items 같은 주소를 모른다(새로고침하면 404). HashRouter 는 주소를 #/items 로
// 만들어 서버는 늘 index.html 하나만 주고, # 뒤는 브라우저 안의 React Router 가 읽는다.
export default function App({ repository, backend }) {
  return (
    <RepositoryProvider repository={repository}>
      <NotificationProvider>
        <HashRouter>
          <AppRoutes backend={backend} />
        </HashRouter>
      </NotificationProvider>
    </RepositoryProvider>
  );
}
