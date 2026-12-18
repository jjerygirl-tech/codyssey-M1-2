import { useCallback, useEffect, useState } from 'react';
import { useRepository } from '../context/RepositoryContext.jsx';

export function useMembers() {
  const repository = useRepository();
  const [members, setMembers] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    setStatus('loading');
    repository.listMembers()
      .then((result) => { if (!ignore) { setMembers(result); setStatus('success'); setError(null); } })
      .catch((cause) => { if (!ignore) { setStatus('error'); setError(cause); } });
    return () => { ignore = true; };
  }, [repository, reloadKey]);

  const addMember = useCallback(async (name) => {
    const member = await repository.addMember(name);
    setMembers((current) => [...current, member]);
    return member;
  }, [repository]);
  const reload = useCallback(() => setReloadKey((value) => value + 1), []);
  return { members, status, error, addMember, reload };
}
