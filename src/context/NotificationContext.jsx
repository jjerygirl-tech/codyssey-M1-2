import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

// 보너스 1 — 전역 상태(알림). 저장·삭제 성공 메시지는 페이지를 옮겨 다녀도 보여야 해서
// 특정 페이지가 아니라 앱 전체가 공유하는 Context 에 둔다.
const NotificationContext = createContext(null);

let nextId = 1;

export function NotificationProvider({ children, duration = 3000 }) {
  const [notifications, setNotifications] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    setNotifications((list) => list.filter((n) => n.id !== id));
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  const notify = useCallback(
    (message, tone = 'success') => {
      const id = nextId++;
      setNotifications((list) => [...list, { id, message, tone }]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), duration),
      );
      return id;
    },
    [dismiss, duration],
  );

  // 화면이 사라질 때 남은 타이머를 정리한다(사라진 컴포넌트의 상태를 바꾸지 않게).
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer) => clearTimeout(timer));
      pending.clear();
    };
  }, []);

  // useMemo: notifications 가 그대로면 value 객체도 그대로 → notify 만 쓰는 컴포넌트가 덜 다시 그려진다.
  const value = useMemo(() => ({ notifications, notify, dismiss }), [notifications, notify, dismiss]);
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const value = useContext(NotificationContext);
  if (!value) throw new Error('useNotifications 는 <NotificationProvider> 안에서만 쓸 수 있습니다.');
  return value;
}
