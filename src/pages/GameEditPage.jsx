import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AsyncView from '../components/AsyncView.jsx';
import SessionForm from '../components/SessionForm.jsx';
import { useMembers } from '../hooks/useMembers.js';
import { useSessionDetail } from '../hooks/useSessionDetail.js';
import { useAsyncAction } from '../hooks/useAsyncAction.js';
import { useNotifications } from '../context/NotificationContext.jsx';
import { useRepository } from '../context/RepositoryContext.jsx';

export default function GameEditPage() {
  const { id } = useParams();
  const detail = useSessionDetail(id);
  const members = useMembers();
  const repository = useRepository();
  const { notify } = useNotifications();
  const navigate = useNavigate();
  const update = useCallback((values) => repository.update(id, values), [repository, id]);
  const save = useAsyncAction(update);
  const loading = detail.status === 'loading' || members.status === 'loading';
  const error = detail.error ?? members.error;
  function retry() { detail.reload(); members.reload(); }

  async function handleSubmit(values) {
    const { ok, result } = await save.run(values);
    if (ok) { notify(`${result.title} 기록을 수정했어요.`); navigate(`/records/${result.id}`); }
  }

  return (
    <div className="page form-page">
      <Link className="back-link" to={`/records/${id}`}>← 기록으로 돌아가기</Link>
      <div className="page-title-row form-title"><div><p className="eyebrow">EDIT SESSION</p><h1>모임 기록 수정</h1></div></div>
      <AsyncView status={loading ? 'loading' : error ? 'error' : 'success'} error={error} onRetry={retry} loadingMessage="기록을 불러오는 중이에요." emptyMessage="기록을 찾을 수 없습니다.">
        {detail.session && <SessionForm key={detail.session.id} initialValues={detail.session} members={members.members} onAddMember={members.addMember} onSubmit={handleSubmit} submitLabel="수정 내용 저장" submitting={save.pending} submitError={save.error} onCancel={() => navigate(`/records/${id}`)} />}
      </AsyncView>
    </div>
  );
}
