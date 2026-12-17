import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import GameForm from '../components/GameForm.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';
import { useRepository } from '../context/RepositoryContext.jsx';
import { useAsyncAction } from '../hooks/useAsyncAction.js';
import { EMPTY_GAME } from '../lib/games.js';

export default function GameCreatePage() {
  const repository = useRepository(); const { notify } = useNotifications(); const navigate = useNavigate();
  const createGame = useCallback((values) => repository.create(values), [repository]);
  const { run, pending, error } = useAsyncAction(createGame);
  async function handleSubmit(values) { const { ok, result } = await run(values); if (ok) { notify(`${result.title} 기록을 저장했어요.`); navigate(`/items/${result.id}`); } }
  return <div className="page"><h1>새 플레이 기록</h1><p className="lead">게임과 플레이 정보를 적어 두세요.</p><GameForm initialValues={EMPTY_GAME} onSubmit={handleSubmit} submitLabel="기록 저장" submitting={pending} submitError={error} onCancel={() => navigate('/items')} /></div>;
}
