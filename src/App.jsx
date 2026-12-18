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

export function AppRoutes({ backend }) {
  return (
    <Routes>
      <Route element={<Layout backend={backend} />}>
        <Route index element={<HomePage />} />
        <Route path="records" element={<GameListPage />} />
        <Route path="records/new" element={<GameCreatePage />} />
        <Route path="records/:id" element={<GameDetailPage />} />
        <Route path="records/:id/edit" element={<GameEditPage />} />
        <Route path="about" element={<AboutPage backend={backend} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default function App({ repository, backend }) {
  return (
    <RepositoryProvider repository={repository}>
      <NotificationProvider>
        <HashRouter><AppRoutes backend={backend} /></HashRouter>
      </NotificationProvider>
    </RepositoryProvider>
  );
}
