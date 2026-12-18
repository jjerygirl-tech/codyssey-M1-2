import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AsyncView from '../components/AsyncView.jsx';
import SessionForm from '../components/SessionForm.jsx';
import { useMembers } from '../hooks/useMembers.js';
import { useAsyncAction } from '../hooks/useAsyncAction.js';
import { createSessionDefaults } from '../hooks/useSessionForm.js';
import { useNotifications } from '../context/NotificationContext.jsx';
import { useRepository } from '../context/RepositoryContext.jsx';

export default function GameCreatePage() {
  const repository = useRepository();
  const members = useMembers();
  const { notify } = useNotifications();
  const navigate = useNavigate();
  const createSession = useCallback((values) => repository.create(values), [repository]);
  const save = useAsyncAction(createSession);

  async function handleSubmit(values) {
    const { ok, result } = await save.run(values);
    if (ok) { notify(`${result.title} 기록을 저장했어요.`); navigate(`/records/${result.id}`); }
  }

  return (
    <div className="page form-page">
      <Link className="back-link" to="/records">← 모임 기록</Link>
      <div className="page-title-row form-title"><div><p className="eyebrow">A NEW SESSION</p><h1>모임 기록하기</h1><p className="page-intro">같이한 사람과 여러 판의 순간을 적어둬요.</p></div></div>
      <AsyncView status={members.status} error={members.error} onRetry={members.reload} loadingMessage="참여자 목록을 불러오는 중이에요.">
        <SessionForm key="new-session" initialValues={createSessionDefaults(members.members)} members={members.members} onAddMember={members.addMember} onSubmit={handleSubmit} submitLabel="기록 저장" submitting={save.pending} submitError={save.error} onCancel={() => navigate('/records')} />
      </AsyncView>
    </div>
  );
}
