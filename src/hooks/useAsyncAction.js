import { useCallback, useEffect, useRef, useState } from 'react';

// 저장·삭제처럼 「버튼을 눌러 시작하는」 비동기 작업의 진행 중/실패 상태.
// pending 동안 버튼을 비활성화하고, 실패하면 error 를 화면에 보여 준다.
export function useAsyncAction(action) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const mounted = useRef(true);
  const running = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(
    async (...args) => {
      if (running.current) return { ok: false, skipped: true }; // 두 번 클릭 → 두 번 저장 방지
      running.current = true;
      setPending(true);
      setError(null);
      try {
        const result = await action(...args);
        return { ok: true, result };
      } catch (err) {
        if (mounted.current) setError(err);
        return { ok: false, error: err };
      } finally {
        running.current = false;
        if (mounted.current) setPending(false);
      }
    },
    [action],
  );

  return { run, pending, error };
}
