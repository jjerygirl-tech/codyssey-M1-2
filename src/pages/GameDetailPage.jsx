import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import AsyncView from '../components/AsyncView.jsx';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import ConfirmButton from '../components/ConfirmButton.jsx';
import ImageGallery from '../components/ImageGallery.jsx';
import { mechanismLabel, participantLabel } from '../lib/sessions.js';
import { useMembers } from '../hooks/useMembers.js';
import { useSessionDetail } from '../hooks/useSessionDetail.js';
import { useAsyncAction } from '../hooks/useAsyncAction.js';
import { useNotifications } from '../context/NotificationContext.jsx';
import { useRepository } from '../context/RepositoryContext.jsx';

function formatDate(value) {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(new Date(`${value}T00:00:00`));
}

export default function GameDetailPage() {
  const { id } = useParams();
  const detail = useSessionDetail(id);
  const members = useMembers();
  const repository = useRepository();
  const { notify } = useNotifications();
  const navigate = useNavigate();
  const remove = useCallback(() => repository.remove(id), [repository, id]);
  const deletion = useAsyncAction(remove);
  const loading = detail.status === 'loading' || members.status === 'loading';
  const error = detail.error ?? members.error;
  function retry() { detail.reload(); members.reload(); }

  async function handleDelete() {
    const { ok } = await deletion.run();
    if (ok) { notify('모임 기록을 삭제했어요.'); navigate('/records', { replace: true }); }
  }

  return (
    <div className="page detail-page">
      <Link className="back-link" to="/records">← 모임 기록 모두 보기</Link>
      <AsyncView status={loading ? 'loading' : error ? 'error' : detail.status} error={error} onRetry={retry} loadingMessage="기록을 불러오는 중이에요." emptyMessage="기록을 찾을 수 없습니다." emptyAction={<Link className="btn btn-secondary" to="/records">목록으로 돌아가기</Link>}>
        {detail.session && <>
          <div className="page-title-row detail-title-row"><div><p className="eyebrow">{formatDate(detail.session.playedOn)}</p><h1>{detail.session.title}</h1><div className="mechanism-tags detail-tags">{detail.session.mechanisms.map((value) => <span className="mechanism-tag" key={value}>{mechanismLabel(value)}</span>)}</div></div><div className="detail-actions"><Link className="btn btn-secondary" to={`/records/${id}/edit`}>수정</Link><ConfirmButton label="삭제" confirmMessage="이 모임 기록을 삭제할까요?" confirmLabel="기록 삭제" loading={deletion.pending} onConfirm={handleDelete} /></div></div>
          {deletion.error && <Alert tone="error">삭제하지 못했어요. {deletion.error.message}</Alert>}
          <div className="detail-layout">
            <Card className="detail-card">
              <div className="detail-summary-grid"><div><span>총 진행시간</span><strong>{detail.session.durationMinutes}분</strong></div><div><span>플레이 판 수</span><strong>{detail.session.rounds.length}판</strong></div><div><span>참여 인원</span><strong>{detail.session.participants.length}명</strong></div></div>
              <section className="detail-section"><h2>함께한 사람</h2><div className="member-pills">{detail.session.participants.map((member) => <span className="member-pill" key={member.id}>{participantLabel(member, members.members)}</span>)}</div></section>
              <section className="detail-section"><h2>판별 승자</h2><ol className="round-results">{detail.session.rounds.map((round) => {
                const winners = round.winnerIds.map((winnerId) => detail.session.participants.find((member) => member.id === winnerId)).filter(Boolean);
                return <li key={round.id}><span>{round.roundNumber}판</span><strong>{winners.length ? winners.map((member) => participantLabel(member, members.members)).join(' · ') : '승자 미기록'}</strong></li>;
              })}</ol></section>
              {detail.session.memo && <section className="detail-section"><h2>모임 메모</h2><p className="memo-copy">{detail.session.memo}</p></section>}
              <p className="detail-timestamps">기록일 {formatDate(detail.session.playedOn)} · 등록 {new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' }).format(new Date(detail.session.createdAt))}</p>
            </Card>
            <div className="detail-galleries"><ImageGallery title="플레이 사진" images={detail.session.playPhotos} /><ImageGallery title="게임 룰북" images={detail.session.rulebookImages} />{!detail.session.playPhotos.length && !detail.session.rulebookImages.length && <div className="gallery-empty"><span aria-hidden="true">📷</span><p>추가한 이미지가 없어요.</p></div>}</div>
          </div>
        </>}
      </AsyncView>
      <Button className="detail-back-button" variant="quiet" onClick={() => navigate('/records')}>기록 목록으로</Button>
    </div>
  );
}
