import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AsyncView from '../components/AsyncView.jsx';
import GameForm from '../components/GameForm.jsx';
import { useNotifications } from '../context/NotificationContext.jsx';
import { useRepository } from '../context/RepositoryContext.jsx';
import { useAsyncAction } from '../hooks/useAsyncAction.js';
import { useItemDetail } from '../hooks/useItemDetail.js';

export default function GameEditPage() {
  const { id } = useParams(); const { item, status, error, reload } = useItemDetail(id);
  const repository = useRepository(); const { notify } = useNotifications(); const navigate = useNavigate();
  const updateGame = useCallback((values) => repository.update(id, values), [repository, id]); const save = useAsyncAction(updateGame);
  async function handleSubmit(values) { const { ok, result } = await save.run(values); if (ok) { notify(`${result.title} 기록을 수정했어요.`); navigate(`/items/${result.id}`); } }
  return <div className="page"><h1>기록 수정</h1><AsyncView status={status} error={error} onRetry={reload} loadingMessage="기록을 불러오는 중이에요." emptyMessage="기록을 찾을 수 없습니다.">
    {item && <GameForm initialValues={{ title: item.title, category: item.category, playerCount: item.playerCount, playMinutes: String(item.playMinutes), status: item.status, rating: item.rating, memo: item.memo }} onSubmit={handleSubmit} submitLabel="수정 내용 저장" submitting={save.pending} submitError={save.error} onCancel={() => navigate(`/items/${item.id}`)} />}
  </AsyncView></div>;
}
