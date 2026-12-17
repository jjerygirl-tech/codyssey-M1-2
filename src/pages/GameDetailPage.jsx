import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import AsyncView from '../components/AsyncView.jsx';
import Card from '../components/Card.jsx';
import ConfirmButton from '../components/ConfirmButton.jsx';
import RatingStars from '../components/RatingStars.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { categoryLabel } from '../lib/games.js';
import { useNotifications } from '../context/NotificationContext.jsx';
import { useRepository } from '../context/RepositoryContext.jsx';
import { useAsyncAction } from '../hooks/useAsyncAction.js';
import { useItemDetail } from '../hooks/useItemDetail.js';

const dateText = (iso) => new Date(iso).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });
export default function GameDetailPage() {
  const { id } = useParams(); const { item, status, error, reload } = useItemDetail(id);
  const repository = useRepository(); const { notify } = useNotifications(); const navigate = useNavigate();
  const remove = useCallback(() => repository.remove(id), [repository, id]); const removal = useAsyncAction(remove);
  async function handleDelete() { const { ok } = await removal.run(); if (ok) { notify('기록을 삭제했어요.'); navigate('/items', { replace: true }); } }
  return <div className="page"><p><Link to="/items">← 전체 기록</Link></p>
    <AsyncView status={status} error={error} onRetry={reload} loadingMessage="기록을 불러오는 중이에요." emptyMessage="기록을 찾을 수 없습니다." emptyAction={<Link to="/items">목록으로 돌아가기</Link>}>
      {item && <Card title={item.title} footer={<div className="detail-actions"><Link className="btn btn-secondary btn-md" to={`/items/${item.id}/edit`}>수정</Link><ConfirmButton label="삭제" confirmMessage="이 기록을 삭제할까요?" confirmLabel="삭제" loading={removal.pending} onConfirm={handleDelete} /></div>}>
        {removal.error && <Alert tone="error">삭제하지 못했어요. {removal.error.message}</Alert>}
        <dl className="detail"><dt>장르</dt><dd>{categoryLabel(item.category)}</dd><dt>인원</dt><dd>{item.playerCount}</dd><dt>플레이 시간</dt><dd>{item.playMinutes}분</dd><dt>기록 상태</dt><dd><StatusBadge status={item.status} /></dd><dt>별점</dt><dd><RatingStars value={item.rating} /></dd><dt>플레이 메모</dt><dd className="detail-memo">{item.memo || '메모 없음'}</dd><dt>기록한 날짜</dt><dd>{dateText(item.createdAt)} · 수정 {dateText(item.updatedAt)}</dd></dl>
      </Card>}
    </AsyncView>
  </div>;
}
