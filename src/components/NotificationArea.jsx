import { useNotifications } from '../context/NotificationContext.jsx';

// 화면 오른쪽 아래 알림 더미. 전역 Context 의 notifications 가 바뀔 때마다 다시 그려진다.
export default function NotificationArea() {
  const { notifications, dismiss } = useNotifications();
  return (
    <div className="toasts" aria-live="polite">
      {notifications.map((n) => (
        <div key={n.id} className={`toast toast-${n.tone}`} role="status">
          <span>{n.message}</span>
          <button type="button" aria-label="알림 닫기" onClick={() => dismiss(n.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
